import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  GraduationCap,
  MessageCircle,
  ShoppingBag,
  User,
  Crown,
  Megaphone,
  X,
  ChevronLeft,
  Sun,
  Moon,
  Sparkles,
  Gamepad2,
  Layers,
  Home,
  Plus,
} from 'lucide-react';
import { VIP_UPDATED_EVENT } from '../../utils/vipLicenseStore';
import {
  formatBytesVi,
  loadLocalMediaPostsFromIndexedDb,
  saveLocalMediaPostToIndexedDb,
  saveMediaBlobToIndexedDb,
  updateLocalMediaPostInIndexedDb,
} from '../../utils/mediaIndexedDb';
import { MiniGamesArenaView } from './MiniGamesArenaView';
import { LiveAiTelemetryBar } from './LiveAiTelemetryBar';
import { SystemArchitectureModal } from './SystemArchitectureModal';
import { PWAInstallButton } from '../chatgpt/PWAInstallButton';
import {
  CHAT_BUBBLE_STYLES,
  ChatBubbleStyleId,
  LiveGiftEvent,
  LiveGiftOption,
  LivestreamRoom,
  SavedSvgDiagram,
  SocialFeedPost,
  SocialFollowEdge,
  SocialStoryItem,
  SystemAnnouncement,
  TikTokNavTab,
  UserShopInventory,
  awardBonusXp,
  loadSavedSvgDiagrams,
  loadShopInventory,
  saveShopInventory,
  spendXp,
} from '../../data/tiktokHubStore';
import { loadStudentAchievements, StudentAchievementStats } from '../../data/initialAchievements';
import { loadLocalDecorations, AvatarFrameId } from '../../data/profileDecorations';
import { GradeLevel } from '../../types';
import { UserAccount } from '../../types/auth';
import { BirthdayGiftButton } from '../chatgpt/ChristmasSnowAndGift';
import { TikTokFeedView } from './TikTokFeedView';
import { TikTokCreateStudio, PostComposeMode, StudioTopTab } from './TikTokCreateStudio';
import { TikTokShopView } from './TikTokShopView';
import { TikTokInboxView } from './TikTokInboxView';
import { TikTokProfileView } from './TikTokProfileView';
import { TikTokLivestreamModal } from './TikTokLivestreamModal';
import { TutorHomeView } from './TutorHomeView';
import { TikTokAdminDashboard } from './TikTokAdminDashboard';
import { FounderAdminBadge } from './AdminIdentityBadge';
import { ZaloPayPlanChoice, ZaloPayUpgradeModal } from './ZaloPayUpgradeModal';
import { BubblePickerModal } from './BubblePickerModal';

interface TikTokAppShellProps {
  currentUser: UserAccount | null;
  userName: string;
  userAvatar?: string;
  isAdmin: boolean;
  currentGrade: GradeLevel;
  unreadCount?: number;
  renderTutorChat: () => React.ReactNode;
  onAskAiPrompt: (prompt: string) => void;
  onOpenSpin: () => void;
  onOpenEditProfile: () => void;
  onOpenAuthModal: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  onLogout: () => void;
  onOpenAvatarModal: () => void;
  onOpenAchievements: () => void;
  onOpenBirthdayGift: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onOpenWelcomePage?: () => void;
  subscriptionPlan?: 'free' | 'plus' | 'premium';
  onPlanUpgraded?: (appPlan: 'plus' | 'premium') => void;
  latestAssistantMessage?: string;
  latestAssistantSvg?: string;
  onSelectGradeMemory?: (grade: GradeLevel) => void;
}

export const TikTokAppShell: React.FC<TikTokAppShellProps> = ({
  currentUser,
  userName,
  userAvatar,
  isAdmin,
  currentGrade,
  unreadCount = 0,
  renderTutorChat,
  onAskAiPrompt,
  onOpenSpin,
  onOpenEditProfile,
  onOpenAuthModal,
  onLoginSuccess,
  onLogout,
  onOpenAvatarModal,
  onOpenAchievements,
  onOpenBirthdayGift,
  isDark = false,
  onToggleTheme,
  onOpenWelcomePage,
  subscriptionPlan,
  onPlanUpgraded,
  latestAssistantMessage,
  latestAssistantSvg,
  onSelectGradeMemory,
}) => {
  const displayName =
    currentUser?.name || (userName && userName !== 'Bạn học' ? userName : 'Mạc Khánh Duy');
  const currentUserId =
    currentUser?.id || (isAdmin ? 'admin-mac-khanh-duy' : 'local-' + displayName.toLowerCase().replace(/\s+/g, '-'));
  const avatarSrc = currentUser?.avatar || userAvatar;

  // Main navigation — defaults to 'feed' (Tab 1: Trang chủ TikTok Bảng tin Video/Ảnh học tập!)
  const [activeTab, setActiveTab] = useState<TikTokNavTab>('feed');
  const [showCommunityFeedOverlay, setShowCommunityFeedOverlay] = useState(false);
  const [studioInitTopTab, setStudioInitTopTab] = useState<StudioTopTab>('post');
  const [studioInitPostMode, setStudioInitPostMode] = useState<PostComposeMode>('image');

  // Founder / Admin mode (server-verified Bearer token or SHA-256 unlock kept in React memory only)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminShaUnlocked, setAdminShaUnlocked] = useState(false);
  const isSupremeAdmin = isAdmin || Boolean(adminToken) || adminShaUnlocked;

  useEffect(() => {
    const onShaUnlock = () => setAdminShaUnlocked(true);
    window.addEventListener('max10:admin-sha-unlocked', onShaUnlock);
    return () => window.removeEventListener('max10:admin-sha-unlocked', onShaUnlock);
  }, []);

  // Real-time social & announcement state
  const [posts, setPosts] = useState<SocialFeedPost[]>([]);
  const [stories, setStories] = useState<SocialStoryItem[]>([]);
  const [follows, setFollows] = useState<SocialFollowEdge[]>([]);
  const [livestreams, setLivestreams] = useState<LivestreamRoom[]>([]);
  const [activeAnnouncement, setActiveAnnouncement] = useState<SystemAnnouncement | null>(null);
  const [dismissedAnnId, setDismissedAnnId] = useState<string | null>(null);
  const [activeLiveRoomId, setActiveLiveRoomId] = useState<string | null>(null);
  const [localLiveStream, setLocalLiveStream] = useState<MediaStream | null>(null);
  const [latestGiftEvent, setLatestGiftEvent] = useState<LiveGiftEvent | null>(null);

  // User XP, Inventory, SVGs, Avatar Frame & Real-time Inbox bridge
  const [stats, setStats] = useState<StudentAchievementStats>(() => loadStudentAchievements());
  const [inventory, setInventory] = useState<UserShopInventory>(() => loadShopInventory());
  const [savedSvgs, setSavedSvgs] = useState<SavedSvgDiagram[]>(() => loadSavedSvgDiagrams());
  const [equippedFrameId, setEquippedFrameId] = useState<AvatarFrameId>(
    () => loadLocalDecorations(isAdmin).frameId
  );
  const [inboxRealtimeEvent, setInboxRealtimeEvent] = useState<{
    type: string;
    payload: any;
    seq: number;
  } | null>(null);
  const inboxEventSeqRef = useRef(0);

  // ZaloPay real-money upgrade modal & Zalo-style global bubble picker modal
  const [upgradeModalState, setUpgradeModalState] = useState<{
    open: boolean;
    plan: ZaloPayPlanChoice;
  }>({ open: false, plan: 'pro' });
  const [showGlobalBubblePicker, setShowGlobalBubblePicker] = useState(false);
  const [showArchitectureModal, setShowArchitectureModal] = useState(false);

  const effectivePlan: 'free' | 'plus' | 'premium' =
    subscriptionPlan ||
    (inventory.ownedPlans.includes('premium')
      ? 'premium'
      : inventory.ownedPlans.includes('plus')
      ? 'plus'
      : currentUser?.plan || 'free');

  // Toast
  const [toastMsg, setToastMsg] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3400);
  }, []);

  const handleOpenUpgrade = useCallback((plan: ZaloPayPlanChoice) => {
    setUpgradeModalState({ open: true, plan });
  }, []);

  const handlePlanUpgraded = useCallback(
    (appPlan: 'plus' | 'premium') => {
      const currentInv = loadShopInventory();
      const nextPlans = new Set(currentInv.ownedPlans);
      nextPlans.add('plus');
      if (appPlan === 'premium') nextPlans.add('premium');

      const unlockedBubbleIds = CHAT_BUBBLE_STYLES.filter((b) =>
        appPlan === 'premium' ? b.tier === 'pro' || b.tier === 'premium' : b.tier === 'pro'
      ).map((b) => b.id);

      const nextInv: UserShopInventory = {
        ...currentInv,
        ownedPlans: Array.from(nextPlans),
        ownedBubbles: Array.from(new Set([...currentInv.ownedBubbles, ...unlockedBubbleIds])),
      };
      saveShopInventory(nextInv);
      setInventory(nextInv);
      onPlanUpgraded?.(appPlan);
    },
    [onPlanUpgraded]
  );

  const handleSaveGlobalBubble = useCallback(
    (styleId: ChatBubbleStyleId) => {
      const currentInv = loadShopInventory();
      const nextInv: UserShopInventory = {
        ...currentInv,
        ownedBubbles: Array.from(new Set([...currentInv.ownedBubbles, styleId])),
        activeBubbleStyle: styleId,
      };
      saveShopInventory(nextInv);
      setInventory(nextInv);
    },
    []
  );

  // Sync XP / Inventory / Decorations / SVGs across events
  useEffect(() => {
    const syncStats = () => setStats(loadStudentAchievements());
    const syncInv = () => setInventory(loadShopInventory());
    const syncDec = () => setEquippedFrameId(loadLocalDecorations(isSupremeAdmin).frameId);
    const syncSvgs = () => setSavedSvgs(loadSavedSvgDiagrams());

    window.addEventListener('max10_achievements_updated', syncStats);
    window.addEventListener('max10:inventory-updated', syncInv);
    window.addEventListener('max10:decorations-updated', syncDec);
    window.addEventListener('max10:svgs-updated', syncSvgs);
    window.addEventListener(VIP_UPDATED_EVENT, syncInv);
    return () => {
      window.removeEventListener('max10_achievements_updated', syncStats);
      window.removeEventListener('max10:inventory-updated', syncInv);
      window.removeEventListener('max10:decorations-updated', syncDec);
      window.removeEventListener('max10:svgs-updated', syncSvgs);
      window.removeEventListener(VIP_UPDATED_EVENT, syncInv);
    };
  }, [isSupremeAdmin]);

  // Verify secret Admin PIN on the server and obtain an in-memory Bearer token
  const handleVerifyAdminPin = useCallback(
    async (pin: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/social-hub/admin/verify-pin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin }),
        });
        const data = await res.json();
        if (res.ok && data?.success && data.token) {
          setAdminToken(data.token);
          return { ok: true };
        }
        return { ok: false, error: data?.error || 'Mã PIN chưa chính xác.' };
      } catch {
        return { ok: false, error: 'Lỗi kết nối máy chủ.' };
      }
    },
    []
  );

  const handleDisableAdminMode = useCallback(() => {
    if (adminToken) {
      fetch('/api/social-hub/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken(null);
    setAdminShaUnlocked(false);
    if (activeTab === 'admin') setActiveTab('home');
    notify('Đã tắt Chế độ Quản trị viên.');
  }, [adminToken, activeTab, notify]);

  // Register the current user in the real user directory (zero mock users)
  useEffect(() => {
    if (!currentUserId || !displayName) return;
    fetch('/api/social-hub/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: currentUserId,
        name: displayName,
        avatar: avatarSrc,
        grade: currentGrade,
        role: isSupremeAdmin ? 'admin' : currentUser?.role || 'student',
      }),
    }).catch(() => {});
  }, [currentUserId, displayName, avatarSrc, currentGrade, isSupremeAdmin, currentUser?.role]);

  const mergePostsWithLocal = useCallback(async (serverPosts: SocialFeedPost[]) => {
    const localPosts = await loadLocalMediaPostsFromIndexedDb();
    const map = new Map<string, SocialFeedPost>();
    for (const p of serverPosts) map.set(p.id, p);
    for (const lp of localPosts) map.set(lp.id, lp);
    const merged = Array.from(map.values()).sort(
      (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt - a.createdAt
    );
    setPosts(merged);
  }, []);

  // Bootstrap real-time social data from server + merge IndexedDB media posts
  const fetchBootstrap = useCallback(async () => {
    try {
      // Load local IndexedDB posts immediately so user sees them instantly after F5
      const initialLocal = await loadLocalMediaPostsFromIndexedDb();
      if (initialLocal.length > 0) {
        setPosts((prev) => {
          const map = new Map<string, SocialFeedPost>();
          for (const p of prev) map.set(p.id, p);
          for (const lp of initialLocal) map.set(lp.id, lp);
          return Array.from(map.values()).sort(
            (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt - a.createdAt
          );
        });
      }

      const res = await fetch(
        `/api/social-hub/bootstrap?userId=${encodeURIComponent(currentUserId)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success) {
        await mergePostsWithLocal(Array.isArray(data.posts) ? data.posts : []);
        setStories(Array.isArray(data.stories) ? data.stories : []);
        setFollows(Array.isArray(data.follows) ? data.follows : []);
        setLivestreams(Array.isArray(data.livestreams) ? data.livestreams : []);
        if (Array.isArray(data.announcements) && data.announcements.length > 0) {
          setActiveAnnouncement(data.announcements[0]);
        }
      }
    } catch {}
  }, [currentUserId, mergePostsWithLocal]);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Real-time WebSocket connection (idempotent updates)
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let closedByUnmount = false;

    const connect = () => {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      ws = new WebSocket(`${proto}//${window.location.host}/ws/groups`);
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data));
          if (!msg || typeof msg !== 'object') return;

          if (msg.type === 'hub:post_created' && msg.post) {
            setPosts((prev) => {
              const filtered = prev.filter((p) => p.id !== msg.post.id);
              return [msg.post, ...filtered].sort(
                (a, b) =>
                  Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
                  b.createdAt - a.createdAt
              );
            });
            if (msg.post.authorId === 'max10-streak-bot') {
              notify('💔 Có cảnh báo đứt chuỗi mới vừa được đăng lên Bảng tin!');
            }
          } else if (msg.type === 'hub:post_pinned' && msg.postId) {
            setPosts((prev) =>
              prev
                .map((p) => (p.id === msg.postId ? { ...p, pinned: Boolean(msg.pinned) } : p))
                .sort(
                  (a, b) =>
                    Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
                    b.createdAt - a.createdAt
                )
            );
          } else if (msg.type === 'hub:post_updated' && msg.postId) {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === msg.postId
                  ? {
                      ...p,
                      likes: Array.isArray(msg.likes) ? msg.likes : p.likes,
                      saves: Array.isArray(msg.saves) ? msg.saves : p.saves,
                    }
                  : p
              )
            );
          } else if (msg.type === 'hub:post_comment' && msg.postId && msg.comment) {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === msg.postId && !p.comments.some((c) => c.id === msg.comment.id)
                  ? { ...p, comments: [...p.comments, msg.comment] }
                  : p
              )
            );
          } else if (msg.type === 'hub:post_comment_deleted' && msg.postId && msg.commentId) {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === msg.postId
                  ? { ...p, comments: p.comments.filter((c) => c.id !== msg.commentId) }
                  : p
              )
            );
          } else if (msg.type === 'hub:post_deleted' && msg.postId) {
            setPosts((prev) => prev.filter((p) => p.id !== msg.postId));
          } else if (msg.type === 'hub:follows_updated' && Array.isArray(msg.follows)) {
            setFollows(msg.follows);
          } else if (msg.type === 'hub:story_created' && msg.story) {
            setStories((prev) =>
              prev.some((s) => s.id === msg.story.id) ? prev : [msg.story, ...prev]
            );
          } else if (msg.type === 'hub:story_updated' && msg.story) {
            setStories((prev) =>
              prev.map((s) => (s.id === msg.story.id ? msg.story : s))
            );
          } else if (msg.type === 'hub:announcement_broadcast' && msg.announcement) {
            setActiveAnnouncement(msg.announcement);
            setDismissedAnnId(null);
            notify(`📢 Thông báo từ Admin: ${msg.announcement.content}`);
          } else if (msg.type === 'hub:announcement_cleared' && msg.announcementId) {
            setActiveAnnouncement((curr) =>
              curr && curr.id === msg.announcementId ? null : curr
            );
          } else if (msg.type === 'hub:member_updated' && msg.override) {
            const ov = msg.override;
            const matchesMe =
              ov.memberId === currentUserId ||
              (ov.name && ov.name.toLowerCase() === displayName.toLowerCase());
            if (matchesMe) {
              if (Number(msg.appliedXpDelta)) {
                awardBonusXp(Number(msg.appliedXpDelta));
                setStats(loadStudentAchievements());
              }
              if (ov.plan === 'plus' || ov.plan === 'premium') {
                const inv = loadShopInventory();
                if (!inv.ownedPlans.includes(ov.plan)) {
                  inv.ownedPlans = [...inv.ownedPlans, ov.plan];
                  saveShopInventory(inv);
                  setInventory(inv);
                }
              }
              notify('🎁 Admin vừa cập nhật phần thưởng XP / gói VIP cho bạn!');
            }
          } else if (msg.type === 'hub:live_started' && msg.room) {
            setLivestreams((prev) =>
              prev.some((r) => r.id === msg.room.id) ? prev : [msg.room, ...prev]
            );
          } else if (msg.type === 'hub:live_updated' && msg.room) {
            setLivestreams((prev) =>
              prev.map((r) => (r.id === msg.room.id ? msg.room : r))
            );
          } else if (msg.type === 'hub:live_comment' && msg.roomId && msg.comment) {
            setLivestreams((prev) =>
              prev.map((r) =>
                r.id === msg.roomId && !r.comments.some((c) => c.id === msg.comment.id)
                  ? { ...r, comments: [...r.comments, msg.comment] }
                  : r
              )
            );
          } else if (msg.type === 'hub:live_like' && msg.roomId) {
            setLivestreams((prev) =>
              prev.map((r) =>
                r.id === msg.roomId ? { ...r, likeCount: Number(msg.likeCount || r.likeCount) } : r
              )
            );
          } else if (msg.type === 'hub:live_gift' && msg.giftEvent) {
            const ev: LiveGiftEvent = msg.giftEvent;
            setLatestGiftEvent(ev);
            if (ev.hostId === currentUserId && ev.senderId !== currentUserId) {
              awardBonusXp(ev.xp);
              setStats(loadStudentAchievements());
              notify(`🎁 ${ev.senderName} vừa tặng ${ev.giftName} (+${ev.xp} XP) cho bạn!`);
            }
          } else if (msg.type === 'hub:live_ended' && msg.roomId) {
            setLivestreams((prev) => prev.filter((r) => r.id !== msg.roomId));
            setActiveLiveRoomId((curr) => (curr === msg.roomId ? null : curr));
          } else if (
            msg.type === 'hub:inbox_friend' ||
            msg.type === 'hub:inbox_conversation' ||
            msg.type === 'hub:inbox_message' ||
            msg.type === 'hub:inbox_message_updated' ||
            msg.type === 'hub:inbox_message_deleted' ||
            msg.type === 'hub:official_group_reset' ||
            msg.type === 'hub:streak_updated'
          ) {
            inboxEventSeqRef.current += 1;
            setInboxRealtimeEvent({
              type: msg.type,
              payload: msg,
              seq: inboxEventSeqRef.current,
            });
          }
        } catch {}
      };
      ws.onclose = () => {
        if (!closedByUnmount) {
          reconnectTimer = window.setTimeout(connect, 2500);
        }
      };
    };

    connect();
    return () => {
      closedByUnmount = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      try {
        ws?.close();
      } catch {}
    };
  }, [currentUserId, displayName, notify]);

  // Social Handlers
  const handlePublishPost = async (payload: {
    type: 'text' | 'image' | 'video' | 'svg';
    content: string;
    gradientBg?: string;
    mediaUrl?: string;
    mediaBlob?: Blob;
    mediaFileName?: string;
    mediaSizeBytes?: number;
    mediaFilter?: string;
    overlayText?: string;
    overlayColor?: string;
    svgMarkup?: string;
    tags: string[];
    onUploadProgress?: (percent: number, stageLabel?: string) => void;
  }): Promise<boolean> => {
    // Store uploaded images & videos (up to 200MB) directly in IndexedDB (never localStorage!)
    if (payload.mediaBlob && (payload.type === 'image' || payload.type === 'video')) {
      try {
        const stored = await saveMediaBlobToIndexedDb(
          {
            kind: payload.type,
            blob: payload.mediaBlob,
            fileName: payload.mediaFileName,
          },
          (pct) =>
            payload.onUploadProgress?.(
              pct,
              payload.type === 'video'
                ? 'Đang lưu video vào IndexedDB...'
                : 'Đang lưu ảnh vào IndexedDB...'
            )
        );

        const newLocalPost: SocialFeedPost = {
          id: `local-post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          authorId: currentUserId,
          authorName: displayName,
          authorAvatar: avatarSrc,
          authorRole: isSupremeAdmin ? 'admin' : currentUser?.role || 'student',
          type: payload.type,
          content: payload.content,
          mediaId: stored.id,
          mediaStorage: 'indexeddb',
          mediaSizeBytes: stored.sizeBytes,
          mediaFileName: stored.fileName,
          mediaFilter: payload.mediaFilter,
          overlayText: payload.overlayText,
          overlayColor: payload.overlayColor,
          tags: payload.tags,
          likes: [],
          saves: [],
          comments: [],
          createdAt: Date.now(),
        };

        await saveLocalMediaPostToIndexedDb(newLocalPost);
        setPosts((prev) => [newLocalPost, ...prev.filter((p) => p.id !== newLocalPost.id)]);
        setShowCommunityFeedOverlay(false);
        setActiveTab('feed');
        notify(
          `Đã lưu ${payload.type === 'video' ? 'video' : 'ảnh'} (${formatBytesVi(
            stored.sizeBytes
          )}) vào IndexedDB & đăng lên Bảng tin!`
        );
        return true;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể lưu tệp vào IndexedDB. Trình duyệt có thể đang hết dung lượng trống.';
        notify(msg);
        return false;
      }
    }

    try {
      const res = await fetch('/api/social-hub/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: payload.type,
          content: payload.content,
          gradientBg: payload.gradientBg,
          mediaUrl: payload.mediaUrl,
          mediaFilter: payload.mediaFilter,
          overlayText: payload.overlayText,
          overlayColor: payload.overlayColor,
          svgMarkup: payload.svgMarkup,
          tags: payload.tags,
          authorId: currentUserId,
          authorName: displayName,
          authorAvatar: avatarSrc,
          authorRole: isSupremeAdmin ? 'admin' : currentUser?.role || 'student',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        notify(data?.error || 'Không thể đăng bài. Vui lòng thử lại.');
        return false;
      }
      setPosts((prev) => (prev.some((p) => p.id === data.post.id) ? prev : [data.post, ...prev]));
      setShowCommunityFeedOverlay(false);
      setActiveTab('feed');
      notify('Đã đăng bài lên Bảng tin cộng đồng!');
      return true;
    } catch {
      notify('Lỗi kết nối khi đăng bài.');
      return false;
    }
  };

  const handleToggleLike = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const exists = p.likes.includes(currentUserId);
        return {
          ...p,
          likes: exists ? p.likes.filter((id) => id !== currentUserId) : [...p.likes, currentUserId],
        };
      })
    );
    if (postId.startsWith('local-post-')) {
      updateLocalMediaPostInIndexedDb(postId, (p) => {
        const exists = p.likes.includes(currentUserId);
        return {
          ...p,
          likes: exists ? p.likes.filter((id) => id !== currentUserId) : [...p.likes, currentUserId],
        };
      });
      return;
    }
    fetch(`/api/social-hub/posts/${postId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId }),
    }).catch(() => {});
  };

  const handleToggleSave = async (postId: string) => {
    let savedNow = false;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const exists = p.saves.includes(currentUserId);
        savedNow = !exists;
        return {
          ...p,
          saves: exists ? p.saves.filter((id) => id !== currentUserId) : [...p.saves, currentUserId],
        };
      })
    );
    notify(savedNow ? 'Đã lưu vào Hồ sơ > Đã lưu!' : 'Đã bỏ lưu bài học.');
    if (postId.startsWith('local-post-')) {
      updateLocalMediaPostInIndexedDb(postId, (p) => {
        const exists = p.saves.includes(currentUserId);
        return {
          ...p,
          saves: exists ? p.saves.filter((id) => id !== currentUserId) : [...p.saves, currentUserId],
        };
      });
      return;
    }
    fetch(`/api/social-hub/posts/${postId}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId }),
    }).catch(() => {});
  };

  const handleAddComment = async (postId: string, content: string) => {
    if (postId.startsWith('local-post-')) {
      const comment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        authorId: currentUserId,
        authorName: displayName,
        authorAvatar: avatarSrc,
        content,
        createdAt: Date.now(),
      };
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
        )
      );
      updateLocalMediaPostInIndexedDb(postId, (p) => ({
        ...p,
        comments: [...p.comments, comment],
      }));
      return;
    }
    try {
      const res = await fetch(`/api/social-hub/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUserId,
          authorName: displayName,
          authorAvatar: avatarSrc,
          content,
        }),
      });
      const data = await res.json();
      if (data?.success && data.comment) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId && !p.comments.some((c) => c.id === data.comment.id)
              ? { ...p, comments: [...p.comments, data.comment] }
              : p
          )
        );
      }
    } catch {}
  };

  const handleToggleFollow = async (targetId: string) => {
    try {
      const res = await fetch('/api/social-hub/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followerId: currentUserId, targetId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        notify(data?.error || 'Không thể thay đổi trạng thái theo dõi.');
        return;
      }
      if (Array.isArray(data.follows)) {
        setFollows(data.follows);
        if (data.becameFriends) {
          fetchBootstrap();
          notify('🤝 Hai bạn đã Follow lẫn nhau và trở thành Bạn bè! Giờ có thể nhắn tin, xem Story & cày chuỗi 🔥');
        } else {
          fetchBootstrap();
          notify(data.isFollowing ? 'Đã Follow! Chờ bạn ấy Follow lại để trở thành Bạn bè.' : 'Đã bỏ Follow.');
        }
      }
    } catch {}
  };

  const handleCreateStory = async (payload: { content: string; gradientBg: string }) => {
    try {
      const res = await fetch('/api/social-hub/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUserId,
          authorName: displayName,
          authorAvatar: avatarSrc,
          type: 'text',
          content: payload.content,
          gradientBg: payload.gradientBg,
        }),
      });
      const data = await res.json();
      if (data?.success && data.story) {
        setStories((prev) =>
          prev.some((s) => s.id === data.story.id) ? prev : [data.story, ...prev]
        );
        notify('Đã đăng Story học tập 24h!');
        return true;
      }
    } catch {}
    return false;
  };

  const handleReactStory = (storyId: string, emoji: string) => {
    fetch(`/api/social-hub/stories/${storyId}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId, userName: displayName, emoji }),
    }).catch(() => {});
  };

  const handleStartLive = async (payload: {
    title: string;
    subjectTag: string;
    localStream: MediaStream | null;
  }) => {
    try {
      const res = await fetch('/api/social-hub/live/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostId: currentUserId,
          hostName: displayName,
          hostAvatar: avatarSrc,
          title: payload.title,
          subjectTag: payload.subjectTag,
        }),
      });
      const data = await res.json();
      if (data?.success && data.room) {
        setLocalLiveStream(payload.localStream);
        setLivestreams((prev) =>
          prev.some((r) => r.id === data.room.id) ? prev : [data.room, ...prev]
        );
        setActiveLiveRoomId(data.room.id);
        notify('Đã bắt đầu phát trực tiếp!');
      }
    } catch {
      notify('Không thể khởi tạo phòng Live.');
    }
  };

  const handleJoinLive = async (room: LivestreamRoom) => {
    setActiveLiveRoomId(room.id);
    fetch(`/api/social-hub/live/${room.id}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUserId }),
    }).catch(() => {});
  };

  const handleEndLive = async (roomId: string) => {
    if (localLiveStream) {
      localLiveStream.getTracks().forEach((t) => t.stop());
      setLocalLiveStream(null);
    }
    setActiveLiveRoomId(null);
    setLivestreams((prev) => prev.filter((r) => r.id !== roomId));
    fetch(`/api/social-hub/live/${roomId}/end`, { method: 'POST' }).catch(() => {});
    notify('Đã kết thúc buổi Livestream.');
  };

  const handleCloseLiveModal = () => {
    if (activeLiveRoomId) {
      fetch(`/api/social-hub/live/${activeLiveRoomId}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId }),
      }).catch(() => {});
    }
    setActiveLiveRoomId(null);
  };

  const handleSendLiveGift = async (roomId: string, gift: LiveGiftOption): Promise<boolean> => {
    const debit = spendXp(gift.xp);
    if (!debit.ok) {
      notify(
        `Cần ${gift.xp.toLocaleString('vi-VN')} XP để tặng ${gift.name} (hiện có ${debit.remainingXp.toLocaleString('vi-VN')} XP).`
      );
      return false;
    }
    setStats(loadStudentAchievements());
    try {
      const res = await fetch(`/api/social-hub/live/${roomId}/gift`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          giftId: gift.id,
          senderId: currentUserId,
          senderName: displayName,
          senderAvatar: avatarSrc,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        // Refund local XP if server rejected transfer
        awardBonusXp(gift.xp);
        setStats(loadStudentAchievements());
        notify(data?.error || 'Không thể gửi quà lúc này.');
        return false;
      }
      if (data.giftEvent) {
        setLatestGiftEvent(data.giftEvent);
      }
      return true;
    } catch {
      awardBonusXp(gift.xp);
      setStats(loadStudentAchievements());
      notify('Lỗi kết nối khi tặng quà.');
      return false;
    }
  };

  const handleClaimLiveReward = useCallback(
    async (roomId: string) => {
      try {
        const res = await fetch(`/api/social-hub/live/${roomId}/reward-tick`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hostId: currentUserId }),
        });
        const data = await res.json();
        if (res.ok && data?.success) {
          awardBonusXp(10);
          setStats(loadStudentAchievements());
          notify('🎉 Phát LIVE đủ 5 phút liên tục! Bạn vừa nhận +10 XP.');
        }
      } catch {}
    },
    [currentUserId, notify]
  );

  const handleSendLiveComment = (roomId: string, content: string) => {
    fetch(`/api/social-hub/live/${roomId}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUserId,
        userName: displayName,
        userAvatar: avatarSrc,
        content,
      }),
    }).catch(() => {});
  };

  const handleSendLiveLike = (roomId: string) => {
    fetch(`/api/social-hub/live/${roomId}/like`, { method: 'POST' }).catch(() => {});
  };

  const handleAskAiWithTracking = (prompt: string) => {
    fetch('/api/social-hub/admin/track-ai', { method: 'POST' }).catch(() => {});
    setShowCommunityFeedOverlay(false);
    setActiveTab('home');
    onAskAiPrompt(prompt);
  };

  const handleAskAiForPost = (post: SocialFeedPost) => {
    const prompt = `Hãy giải thích chi tiết, dễ hiểu bài đăng sau từ bạn ${post.authorName}:\n"${post.content}"${
      post.tags.length ? `\nChủ đề: ${post.tags.join(' ')}` : ''
    }`;
    handleAskAiWithTracking(prompt);
  };

  const openCreateWithMode = (mode?: PostComposeMode) => {
    setStudioInitTopTab('post');
    setStudioInitPostMode(mode || 'text');
    setShowCommunityFeedOverlay(false);
    setActiveTab('create');
  };

  const activeLiveRoom = livestreams.find((r) => r.id === activeLiveRoomId) || null;
  const visibleBanner =
    activeAnnouncement && activeAnnouncement.active && activeAnnouncement.id !== dismissedAnnId
      ? activeAnnouncement
      : null;

  // Exact 5 TikTok Primary Tabs (Mobile Bottom Bar + Top of Desktop Rail)
  const primaryTikTokTabs: Array<{
    id: TikTokNavTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    isCreateButton?: boolean;
  }> = [
    { id: 'feed', label: 'Trang chủ', icon: Home },
    { id: 'shop', label: 'Cửa hàng', icon: ShoppingBag },
    { id: 'create', label: 'Đăng bài', icon: Plus, isCreateButton: true },
    { id: 'inbox', label: 'Hộp thư', icon: MessageCircle, badge: unreadCount },
    { id: 'profile', label: 'Hồ sơ', icon: User },
  ];

  // Secondary Studio Shortcuts on Desktop Left Rail (preserves Gia sư AI, Mini Game, Admin)
  const secondaryNavItems: Array<{
    id: TikTokNavTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    isAdminItem?: boolean;
  }> = [
    { id: 'home', label: 'Gia sư AI', icon: GraduationCap },
    { id: 'games', label: 'Mini Game', icon: Gamepad2 },
    ...(isSupremeAdmin
      ? [{ id: 'admin' as const, label: 'Quản trị', icon: Crown, isAdminItem: true }]
      : []),
  ];

  const handleSelectNav = (tab: TikTokNavTab) => {
    setShowCommunityFeedOverlay(false);
    if (tab === 'create') {
      setStudioInitTopTab('post');
      setStudioInitPostMode('image');
    }
    setActiveTab(tab);
  };

  return (
    <div
      className={`relative w-full h-[100dvh] flex flex-col md:flex-row overflow-hidden select-none transition-colors duration-200 ${
        isDark ? 'bg-[#050812] text-slate-100' : 'bg-[#f6f8fc] text-slate-900'
      }`}
    >
      {/* Desktop Left Navigation Rail */}
      <aside
        className={`hidden md:flex flex-col justify-between w-[80px] xl:w-[232px] shrink-0 h-full border-r px-2.5 xl:px-4 py-5 z-30 transition-colors ${
          isDark
            ? 'bg-[#070b15] border-white/10'
            : 'bg-white border-slate-200/90 shadow-xs'
        }`}
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => handleSelectNav('home')}
            className="w-full flex items-center justify-center xl:justify-start gap-2.5 px-1 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00c982] via-[#0ea5e9] to-[#3b82f6] p-[2px] shrink-0">
              <div
                className={`w-full h-full rounded-[10px] flex items-center justify-center font-display font-black text-sm ${
                  isDark ? 'bg-[#050812] text-white' : 'bg-white text-slate-900'
                }`}
              >
                M10
              </div>
            </div>
            <div className="hidden xl:flex flex-col items-start leading-tight min-w-0">
              <span
                className={`font-display text-lg font-extrabold tracking-tight whitespace-nowrap ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Max10 AI
              </span>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-[#00f59b] whitespace-nowrap">
                Gia sư Điểm 10 THCS
              </span>
            </div>
          </button>

          <nav className="space-y-1.5" aria-label="Điều hướng chính Max10 AI">
            {primaryTikTokTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`relative w-full h-11 rounded-2xl flex items-center justify-center xl:justify-start gap-3 px-3 text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    item.isCreateButton
                      ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-[3px_0_0_#FE2C55,-3px_0_0_#25F4EE]'
                      : active
                      ? isDark
                        ? 'bg-white/10 text-white'
                        : 'bg-slate-100 text-slate-900'
                      : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      active && !item.isCreateButton ? 'text-[#FE2C55]' : ''
                    }`}
                  />
                  <span className="hidden xl:inline">{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="absolute top-1.5 right-2 xl:static xl:ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-[#FE2C55] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="my-2 border-t border-slate-200 dark:border-white/10" />

            {secondaryNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`relative w-full h-10 rounded-2xl flex items-center justify-center xl:justify-start gap-3 px-3 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    item.isAdminItem
                      ? active
                        ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 text-[#050814] shadow-sm'
                        : 'bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100'
                      : active
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-900'
                      : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact XP Status Card on Wide Desktop */}
          <div
            className={`hidden xl:block rounded-2xl p-3 border space-y-2 ${
              isDark
                ? 'bg-white/[0.03] border-white/10'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className={isDark ? 'text-slate-400 font-semibold' : 'text-slate-600 font-semibold'}>
                Điểm học tập
              </span>
              <span className={`font-mono font-bold tabular-nums ${isDark ? 'text-[#00f59b]' : 'text-emerald-700'}`}>
                {stats.totalXp.toLocaleString('vi-VN')} XP
              </span>
            </div>
            {isSupremeAdmin && (
              <div className={`pt-1 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
                <FounderAdminBadge compact />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Theme Toggle, Reopen Welcome Page & Author Birthday Gift Shortcut (24/12) */}
        <div className="flex flex-col items-center xl:items-stretch gap-2.5">
          <div className="hidden xl:block">
            <PWAInstallButton variant="sidebar" />
          </div>
          <div className="xl:hidden flex justify-center">
            <PWAInstallButton variant="header" className="w-full justify-center px-1.5" />
          </div>
          <button
            type="button"
            onClick={() => setShowArchitectureModal(true)}
            className={`w-full h-9 rounded-xl border flex items-center justify-center xl:justify-between gap-2 px-3 text-[11px] font-bold cursor-pointer transition-colors ${
              isDark
                ? 'bg-sky-500/10 border-sky-400/25 text-sky-200 hover:bg-sky-500/20'
                : 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100/80'
            }`}
            title="Kiến trúc Hệ thống 4.0 (Báo cáo học thuật)"
          >
            <span className="hidden xl:inline truncate">Kiến trúc 4.0</span>
            <Layers className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          </button>
          {onOpenWelcomePage && (
            <button
              type="button"
              onClick={onOpenWelcomePage}
              className={`w-full h-9 rounded-xl border flex items-center justify-center xl:justify-between gap-2 px-3 text-[11px] font-bold cursor-pointer transition-colors ${
                isDark
                  ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200 hover:bg-emerald-500/20'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/80'
              }`}
              title="Xem lại trang giới thiệu Max10 AI"
            >
              <span className="hidden xl:inline truncate">Xem lại giới thiệu</span>
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            </button>
          )}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className={`w-full h-10 rounded-xl border flex items-center justify-center xl:justify-between gap-2 px-3 text-xs font-bold cursor-pointer transition-colors ${
                isDark
                  ? 'bg-white/[0.04] border-white/10 text-amber-200 hover:bg-white/[0.08]'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70'
              }`}
              title={isDark ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
            >
              <span className="hidden xl:inline">{isDark ? 'Chế độ Tối' : 'Chế độ Sáng'}</span>
              {isDark ? <Moon className="w-4 h-4 text-sky-300" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </button>
          )}
          <div className="flex items-center justify-center xl:justify-between gap-2 px-1">
            <span className={`hidden xl:inline text-[11px] font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Noel 24/12
            </span>
            <BirthdayGiftButton onClick={onOpenBirthdayGift} isDark={isDark} />
          </div>
          <div className={`hidden xl:block text-[11px] px-1 truncate ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
            Tác giả: Mạc Khánh Duy
          </div>
        </div>
      </aside>

      {/* Main Content Area (with optional Server-Wide Marquee Banner on top) */}
      <div className="relative flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        {visibleBanner && (
          <div
            className={`shrink-0 h-9 px-3 flex items-center gap-2 overflow-hidden border-b z-30 ${
              visibleBanner.severity === 'celebration'
                ? 'bg-gradient-to-r from-emerald-900 via-rose-900 to-amber-900 border-amber-400/50 text-amber-100'
                : visibleBanner.severity === 'info'
                ? 'bg-gradient-to-r from-sky-950 via-cyan-900 to-indigo-950 border-cyan-400/40 text-cyan-100'
                : 'bg-gradient-to-r from-rose-950 via-orange-950 to-amber-950 border-amber-400/50 text-amber-100'
            }`}
          >
            <Megaphone className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
            <div className="flex-1 min-w-0 overflow-hidden">
              <div className="animate-max10-marquee text-xs font-bold">
                👑 [{visibleBanner.authorName}] {visibleBanner.content}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDismissedAnnId(visibleBanner.id)}
              className="p-1 text-white/70 hover:text-white cursor-pointer shrink-0"
              aria-label="Đóng thông báo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Live AI Telemetry Bar 4.0 */}
        <LiveAiTelemetryBar
          isDark={isDark}
          onOpenArchitecture={() => setShowArchitectureModal(true)}
        />

        <main className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
          {/* Mobile floating Theme Toggle + 24/12 Gift Button in top-right corner */}
          {activeTab !== 'inbox' && (
            <div className="md:hidden fixed top-3 right-3 z-30 flex items-center gap-1.5">
              {onOpenWelcomePage && (
                <button
                  type="button"
                  onClick={onOpenWelcomePage}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer shadow-xs ${
                    isDark
                      ? 'bg-[#0b1224]/90 border-emerald-400/30 text-emerald-300'
                      : 'bg-white/95 border-emerald-200 text-emerald-600'
                  }`}
                  title="Xem lại giới thiệu"
                  aria-label="Xem lại trang giới thiệu Max10 AI"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              )}
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer shadow-xs ${
                    isDark
                      ? 'bg-[#0b1224]/90 border-white/15 text-sky-300'
                      : 'bg-white/95 border-slate-200 text-amber-500'
                  }`}
                  aria-label={isDark ? 'Chuyển sang Giao diện Sáng' : 'Chuyển sang Giao diện Tối'}
                >
                  {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                </button>
              )}
              <BirthdayGiftButton onClick={onOpenBirthdayGift} isDark={isDark} />
            </div>
          )}

          {/* 1. TAB 1 - TRANG CHỦ: TikTok Vertical Light Feed (Video/Ảnh học tập) */}
          {activeTab === 'feed' && (
            <div className="w-full h-full overflow-hidden pb-[64px] md:pb-0 bg-[#f8fafc]">
              <TikTokFeedView
                posts={posts}
                follows={follows}
                livestreams={livestreams}
                currentUserId={currentUserId}
                currentUserName={displayName}
                currentUserAvatar={avatarSrc}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
                onAddComment={handleAddComment}
                onToggleFollow={handleToggleFollow}
                onAskAiForPost={handleAskAiForPost}
                onOpenCreate={openCreateWithMode}
                onJoinLive={handleJoinLive}
                onOpenTutor={() => handleSelectNav('home')}
                onNotify={notify}
              />
            </div>
          )}

          {/* Gia sư AI THCS Workspace */}
          {activeTab === 'home' && (
            <TutorHomeView
              currentGrade={currentGrade}
              isDark={isDark}
              latestAssistantMessage={latestAssistantMessage}
              latestAssistantSvg={latestAssistantSvg}
              renderTutorChat={renderTutorChat}
              onAskVoicePrompt={handleAskAiWithTracking}
              onGradeMemoryChange={onSelectGradeMemory}
              onNotify={notify}
            />
          )}

          {/* 1.5. GIẢI TRÍ & MINI GAME (Offline XP Arena) */}
          {activeTab === 'games' && (
            <MiniGamesArenaView
              totalXp={stats.totalXp}
              onNotify={notify}
              onXpChanged={() => setStats(loadStudentAchievements())}
            />
          )}

          {/* 2. HỘP THƯ: TikTok-style Vertical Inbox (Stories, Groups, Streaks & Video Cộng đồng) */}
          {activeTab === 'inbox' && (
            showCommunityFeedOverlay ? (
              <div className="w-full h-full flex flex-col overflow-hidden pb-[64px] md:pb-0 bg-[#f6f8fc]">
                <div className="shrink-0 h-12 px-3 flex items-center justify-between bg-white border-b border-slate-200 text-slate-900 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setShowCommunityFeedOverlay(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Quay lại Hộp thư</span>
                  </button>
                  <span className="text-xs font-extrabold text-slate-900 truncate">
                    🎬 Video Cộng đồng
                  </span>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                  <TikTokFeedView
                    posts={posts}
                    follows={follows}
                    livestreams={livestreams}
                    currentUserId={currentUserId}
                    currentUserName={displayName}
                    currentUserAvatar={avatarSrc}
                    onToggleLike={handleToggleLike}
                    onToggleSave={handleToggleSave}
                    onAddComment={handleAddComment}
                    onToggleFollow={handleToggleFollow}
                    onAskAiForPost={handleAskAiForPost}
                    onOpenCreate={openCreateWithMode}
                    onJoinLive={handleJoinLive}
                    onNotify={notify}
                  />
                </div>
              </div>
            ) : (
              <TikTokInboxView
                stories={stories}
                posts={posts}
                follows={follows}
                livestreams={livestreams}
                inventory={inventory}
                currentUserId={currentUserId}
                currentUserName={displayName}
                currentUserAvatar={avatarSrc}
                currentGrade={currentGrade}
                currentUser={currentUser}
                isSupremeAdmin={isSupremeAdmin}
                adminToken={adminToken}
                realtimeEvent={inboxRealtimeEvent}
                onCreateStory={handleCreateStory}
                onReactStory={handleReactStory}
                onToggleFollow={handleToggleFollow}
                onToggleLike={handleToggleLike}
                onToggleSave={handleToggleSave}
                onAddComment={handleAddComment}
                onAskAiForPost={handleAskAiForPost}
                onOpenCreate={openCreateWithMode}
                onStartLive={handleStartLive}
                onJoinLive={handleJoinLive}
                onInventoryChange={setInventory}
                onNotify={notify}
                onOpenAuthModal={onOpenAuthModal}
                onLoginSuccess={onLoginSuccess}
                onLogout={onLogout}
                onOpenAvatarModal={onOpenAvatarModal}
                onSwitchToTutor={() => handleSelectNav('home')}
                onOpenShop={() => handleSelectNav('shop')}
                onOpenUpgrade={handleOpenUpgrade}
                totalXp={stats.totalXp}
                userPlan={effectivePlan}
                onJumpToHomeFeed={() => setShowCommunityFeedOverlay(true)}
              />
            )
          )}

          {/* Tab 3 [+] — Đăng Video hoặc Ảnh học tập */}
          {activeTab === 'create' && (
            <TikTokCreateStudio
              key={`${studioInitTopTab}-${studioInitPostMode}`}
              initialTopTab={studioInitTopTab}
              initialPostMode={studioInitPostMode}
              currentGrade={currentGrade}
              currentUserName={displayName}
              onPublishPost={handlePublishPost}
              onStartLive={handleStartLive}
              onOpenFullTutor={() => handleSelectNav('home')}
              onNotify={notify}
              onClose={() => {
                setShowCommunityFeedOverlay(false);
                setActiveTab('feed');
              }}
              renderTutorContent={renderTutorChat}
            />
          )}

          {/* 3. CỬA HÀNG XP */}
          {activeTab === 'shop' && (
            <TikTokShopView
              totalXp={stats.totalXp}
              inventory={inventory}
              isDark={false}
              userPlan={effectivePlan}
              isSupremeAdmin={isSupremeAdmin}
              onInventoryChange={setInventory}
              onOpenSpin={onOpenSpin}
              onOpenUpgrade={handleOpenUpgrade}
              onOpenBubblePicker={() => setShowGlobalBubblePicker(true)}
              onNotify={notify}
            />
          )}

          {/* 4. HỒ SƠ (with Secret Admin Mode PIN toggle) */}
          {activeTab === 'profile' && (
            <TikTokProfileView
              currentUserId={currentUserId}
              displayName={displayName}
              avatarUrl={avatarSrc}
              gradeLabel={currentGrade}
              isAdmin={isAdmin}
              userPlan={effectivePlan}
              adminModeActive={Boolean(adminToken)}
              stats={stats}
              posts={posts}
              follows={follows}
              savedSvgs={savedSvgs}
              inventory={inventory}
              equippedFrameId={equippedFrameId}
              onOpenSpin={onOpenSpin}
              onOpenEditProfile={onOpenEditProfile}
              onOpenAuthModal={onOpenAuthModal}
              onOpenAchievements={onOpenAchievements}
              onOpenSvgStudio={() => handleSelectNav('home')}
              onOpenUpgrade={handleOpenUpgrade}
              onPlanUpgraded={handlePlanUpgraded}
              onOpenArchitecture={() => setShowArchitectureModal(true)}
              onNotify={notify}
              onVerifyAdminPin={handleVerifyAdminPin}
              onDisableAdminMode={handleDisableAdminMode}
              onOpenAdminDashboard={() => handleSelectNav('admin')}
            />
          )}

          {/* 5. BẢNG ĐIỀU KHIỂN QUẢN TRỊ (ONLY FOR ADMIN / FOUNDER) */}
          {activeTab === 'admin' && isSupremeAdmin && (
            <TikTokAdminDashboard
              adminToken={adminToken}
              currentUserName={displayName}
              currentUserId={currentUserId}
              onVerifyPin={handleVerifyAdminPin}
              onNotify={notify}
              onOpenCommunityFeed={() => {
                setActiveTab('inbox');
                setShowCommunityFeedOverlay(true);
              }}
              onAnnouncementChange={(ann) => {
                setActiveAnnouncement(ann);
                setDismissedAnnId(null);
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile 5-Tab TikTok Bottom Navigation Bar (Light White Theme) */}
      <nav
        aria-label="Điều hướng TikTok 5 tab"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 pb-[env(safe-area-inset-bottom)] bg-white/95 backdrop-blur-xl border-t border-slate-200 grid grid-cols-5 items-center px-1 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      >
        {primaryTikTokTabs.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;

          if (item.isCreateButton) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav('create')}
                aria-label="Đăng video hoặc ảnh học tập mới"
                className="flex items-center justify-center min-h-[44px] cursor-pointer active:scale-95 transition-transform"
              >
                <div className="relative flex items-center justify-center w-[46px] h-[30px]">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0 w-[38px] rounded-[9px] bg-[#25F4EE]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-0 top-0 bottom-0 w-[38px] rounded-[9px] bg-[#FE2C55]"
                  />
                  <span className="relative z-10 flex items-center justify-center w-[38px] h-[30px] rounded-[9px] bg-slate-950 text-white shadow-xs">
                    <Plus className="w-5 h-5 stroke-[2.8]" />
                  </span>
                </div>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer transition-colors ${
                active ? 'text-slate-950' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${
                  active ? 'text-slate-950 stroke-[2.4]' : 'stroke-[1.9]'
                }`}
              />
              <span className={`text-[10px] whitespace-nowrap ${active ? 'font-extrabold' : 'font-semibold'}`}>
                {item.label}
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="absolute top-1 right-4 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FE2C55] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Real-time Livestream Room Modal */}
      {activeLiveRoom && (
        <TikTokLivestreamModal
          room={activeLiveRoom}
          currentUserId={currentUserId}
          currentUserName={displayName}
          currentUserAvatar={avatarSrc}
          currentUserXp={stats.totalXp}
          localStream={activeLiveRoom.hostId === currentUserId ? localLiveStream : null}
          latestGiftEvent={latestGiftEvent}
          onClose={handleCloseLiveModal}
          onEndLive={handleEndLive}
          onSendComment={handleSendLiveComment}
          onSendLike={handleSendLiveLike}
          onSendGift={handleSendLiveGift}
          onClaimLiveReward={handleClaimLiveReward}
          onAskAi={handleAskAiWithTracking}
        />
      )}

      {/* ZaloPay PRO (100.000đ) / PREMIUM (500.000đ) Checkout + Gemini AI Receipt Verifier */}
      <ZaloPayUpgradeModal
        isOpen={upgradeModalState.open}
        initialPlan={upgradeModalState.plan}
        studentName={displayName}
        studentId={currentUserId}
        currentPlan={effectivePlan}
        onClose={() => setUpgradeModalState((s) => ({ ...s, open: false }))}
        onUpgradeSuccess={(appPlan) => {
          handlePlanUpgraded(appPlan);
        }}
        onNotify={notify}
      />

      {/* Global Zalo-style Bubble Style Picker */}
      <BubblePickerModal
        isOpen={showGlobalBubblePicker}
        totalXp={stats.totalXp}
        inventory={inventory}
        activeBubbleId={inventory.activeBubbleStyle}
        userPlan={effectivePlan}
        isSupremeAdmin={isSupremeAdmin}
        onClose={() => setShowGlobalBubblePicker(false)}
        onSaveBubble={handleSaveGlobalBubble}
        onInventoryChange={setInventory}
        onOpenUpgrade={(plan) => {
          setShowGlobalBubblePicker(false);
          handleOpenUpgrade(plan);
        }}
        onNotify={notify}
      />

      {/* Academic 4.0 System Architecture Modal */}
      <SystemArchitectureModal
        isOpen={showArchitectureModal}
        onClose={() => setShowArchitectureModal(false)}
      />

      {/* Clean Toast Banner */}
      {toastMsg && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-[10095] px-4 py-2.5 rounded-full bg-slate-900/95 border border-slate-700 text-white text-xs font-bold shadow-2xl backdrop-blur-md whitespace-nowrap max-w-[92vw] truncate">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
