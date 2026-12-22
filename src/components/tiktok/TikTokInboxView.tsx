import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  UserPlus,
  Users,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Heart,
  Bell,
  Bot,
  Sparkles,
  Flame,
  Snowflake,
  Paintbrush,
  Image as ImageIcon,
  Send,
  X,
  Check,
  AlertTriangle,
  ExternalLink,
  Loader2,
  HeartCrack,
  RotateCcw,
  Lock,
  Shield,
  Trash2,
  Settings,
  Radio,
  Video,
  Monitor,
  Film,
  Compass,
} from 'lucide-react';
import {
  ADMIN_FOUNDER_ID,
  CHAT_BUBBLE_STYLES,
  ChatBubbleStyleId,
  InboxConversation,
  OFFICIAL_COMMUNITY_GROUP_ID,
  InboxFriend,
  InboxMessage,
  LivestreamRoom,
  RealStreakRecord,
  SocialFeedPost,
  SocialFollowEdge,
  SocialStoryItem,
  TEXT_CARD_GRADIENTS,
  UserShopInventory,
  encodeSvgToDataUrl,
  formatRelativeTimeVi,
  getRealStreakColorClasses,
  hasBubbleAccess,
  isFounderIdentity,
  saveShopInventory,
  spendXp,
} from '../../data/tiktokHubStore';
import { FounderAdminBadge, FounderCrownAvatar } from './AdminIdentityBadge';
import { GroupChatStudio } from '../chatgpt/GroupChatStudio';
import { TikTokFeedView } from './TikTokFeedView';
import { GradeLevel } from '../../types';
import { UserAccount } from '../../types/auth';
import { soundEffects } from '../../utils/soundEffects';

interface TikTokInboxViewProps {
  stories: SocialStoryItem[];
  posts: SocialFeedPost[];
  follows: SocialFollowEdge[];
  livestreams?: LivestreamRoom[];
  inventory: UserShopInventory;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  currentGrade: GradeLevel;
  currentUser: UserAccount | null;
  realtimeEvent?: { type: string; payload: any; seq: number } | null;
  onCreateStory: (payload: { content: string; gradientBg: string }) => Promise<boolean>;
  onReactStory: (storyId: string, emoji: string) => void;
  onToggleFollow: (targetId: string) => void;
  onToggleLike?: (postId: string) => void;
  onToggleSave?: (postId: string) => void;
  onAddComment?: (postId: string, content: string) => void;
  onAskAiForPost?: (post: SocialFeedPost) => void;
  onOpenCreate?: (mode?: 'text' | 'image' | 'video' | 'live') => void;
  onStartLive?: (payload: { title: string; subjectTag: string; localStream: MediaStream | null }) => Promise<void>;
  onJoinLive?: (room: LivestreamRoom) => void;
  onInventoryChange: (inv: UserShopInventory) => void;
  onNotify: (msg: string) => void;
  onOpenAuthModal: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  onLogout: () => void;
  onOpenAvatarModal: () => void;
  onSwitchToTutor: () => void;
  onOpenShop: () => void;
  onJumpToHomeFeed: () => void;
  isSupremeAdmin?: boolean;
  adminToken?: string | null;
}

function getInitial(name: string): string {
  const trimmed = (name || 'B').trim();
  return trimmed.slice(0, 1).toUpperCase();
}

function getAvatarGradient(seed: string): string {
  const palette = [
    'from-emerald-500 to-cyan-500',
    'from-fuchsia-500 to-pink-500',
    'from-sky-500 to-indigo-500',
    'from-amber-500 to-orange-500',
    'from-teal-500 to-emerald-500',
    'from-violet-500 to-purple-500',
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return palette[Math.abs(hash) % palette.length];
}

export const TikTokInboxView: React.FC<TikTokInboxViewProps> = ({
  stories,
  posts,
  follows,
  livestreams = [],
  inventory,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentGrade,
  currentUser,
  realtimeEvent,
  onCreateStory,
  onReactStory,
  onToggleFollow,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onAskAiForPost,
  onOpenCreate,
  onStartLive,
  onJoinLive,
  onInventoryChange,
  onNotify,
  onOpenAuthModal,
  onLoginSuccess,
  onLogout,
  onOpenAvatarModal,
  onSwitchToTutor,
  onOpenShop,
  onJumpToHomeFeed,
  isSupremeAdmin = false,
  adminToken = null,
}) => {
  // Server-backed Inbox state
  const [friends, setFriends] = useState<InboxFriend[]>([]);
  const [conversations, setConversations] = useState<InboxConversation[]>([]);
  const [streaksMap, setStreaksMap] = useState<Record<string, RealStreakRecord>>({});
  const [inboxFollowers, setInboxFollowers] = useState<
    Array<{
      id: string;
      name: string;
      handle: string;
      avatar?: string;
      grade?: string;
      role?: string;
      createdAt: number;
      isFollowingBack: boolean;
      isFriend: boolean;
    }>
  >([]);
  const [loadingInbox, setLoadingInbox] = useState(true);

  // Active thread state
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [draftImageUrl, setDraftImageUrl] = useState<string | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Search & modals
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [newFriendQuery, setNewFriendQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{
      id: string;
      name: string;
      handle: string;
      avatar?: string;
      grade?: string;
      role?: string;
      isFollowing: boolean;
      followsMe: boolean;
      isFriend: boolean;
    }>
  >([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [creatingGroup, setCreatingGroup] = useState(false);

  // Stories
  const [activeStory, setActiveStory] = useState<SocialStoryItem | null>(null);
  const [showCreateStory, setShowCreateStory] = useState(false);
  const [storyText, setStoryText] = useState('');
  const [storyGradient, setStoryGradient] = useState(TEXT_CARD_GRADIENTS[0].css);

  // System rows & panels
  const [systemSheet, setSystemSheet] = useState<'followers' | 'activity' | 'notices' | null>(null);
  const [showLegacyCommunity, setShowLegacyCommunity] = useState(false);

  // Bubble picker & Streak popover/recovery
  const [showBubblePicker, setShowBubblePicker] = useState(false);
  const [showStreakPopover, setShowStreakPopover] = useState(false);
  const [recoverTarget, setRecoverTarget] = useState<{
    convId: string;
    name: string;
    streak: RealStreakRecord;
  } | null>(null);
  const [burstConvId, setBurstConvId] = useState<string | null>(null);
  const [breakingStreak, setBreakingStreak] = useState(false);

  // Admin-only Official Community Group management modal
  const [showOfficialManageModal, setShowOfficialManageModal] = useState(false);
  const [renameGroupDraft, setRenameGroupDraft] = useState('');
  const [busyAdminAction, setBusyAdminAction] = useState(false);

  // Integrated 3-Tab Inbox Switcher & LIVE Room Launcher
  const [inboxSection, setInboxSection] = useState<'messages' | 'friends_video' | 'discover_live'>('messages');
  const [showStartLiveModal, setShowStartLiveModal] = useState(false);
  const [liveTitle, setLiveTitle] = useState('');
  const [liveSubjectTag, setLiveSubjectTag] = useState('#Toán9');
  const [liveCaptureMode, setLiveCaptureMode] = useState<'camera' | 'screen' | 'audio'>('camera');
  const [startingLive, setStartingLive] = useState(false);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeConvId) || null,
    [conversations, activeConvId]
  );

  const getPinnedRank = useCallback((conv: InboxConversation) => {
    if (conv.type === 'direct' && conv.memberIds.includes(ADMIN_FOUNDER_ID)) return 3;
    if (conv.id === OFFICIAL_COMMUNITY_GROUP_ID || conv.isOfficial) return 2;
    if (conv.pinned) return 1;
    return 0;
  }, []);

  const compareConversations = useCallback(
    (a: InboxConversation, b: InboxConversation) => {
      const rDiff = getPinnedRank(b) - getPinnedRank(a);
      if (rDiff !== 0) return rDiff;
      return (b.lastMessageAt || b.createdAt) - (a.lastMessageAt || a.createdAt);
    },
    [getPinnedRank]
  );

  const isLockedOfficialOrAdminConv = useCallback((conv: InboxConversation | null) => {
    if (!conv) return false;
    return Boolean(
      conv.locked ||
        conv.isOfficial ||
        conv.id === OFFICIAL_COMMUNITY_GROUP_ID ||
        (conv.type === 'direct' && conv.memberIds.includes(ADMIN_FOUNDER_ID))
    );
  }, []);

  const activeStreak = activeConvId ? streaksMap[activeConvId] || null : null;

  const activeBubbleSkin: ChatBubbleStyleId =
    (activeConvId && inventory.chatBubbleOverrides?.[activeConvId]) ||
    inventory.activeBubbleStyle ||
    'rounded';

  // Fetch Inbox data from server (strictly mutual friends only)
  const fetchInbox = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/social-hub/inbox?userId=${encodeURIComponent(currentUserId)}&userName=${encodeURIComponent(currentUserName)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success) {
        setFriends(Array.isArray(data.friends) ? data.friends : []);
        setConversations(Array.isArray(data.conversations) ? data.conversations : []);
        setStreaksMap(data.streaks && typeof data.streaks === 'object' ? data.streaks : {});
        setInboxFollowers(Array.isArray(data.followers) ? data.followers : []);
      }
    } catch {
      // ignore network flicker
    } finally {
      setLoadingInbox(false);
    }
  }, [currentUserId, currentUserName]);

  useEffect(() => {
    fetchInbox();
  }, [fetchInbox, follows.length]);

  // Live user search when "Thêm bạn" modal is open
  const fetchSearchUsers = useCallback(
    async (query: string) => {
      setSearchingUsers(true);
      try {
        const res = await fetch(
          `/api/social-hub/users/search?q=${encodeURIComponent(query)}&userId=${encodeURIComponent(currentUserId)}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data?.success && Array.isArray(data.users)) {
            setSearchResults(data.users);
          }
        }
      } catch {
        // ignore
      } finally {
        setSearchingUsers(false);
      }
    },
    [currentUserId]
  );

  useEffect(() => {
    if (!showAddFriendModal) return;
    const timer = window.setTimeout(() => {
      fetchSearchUsers(newFriendQuery);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [showAddFriendModal, newFriendQuery, follows.length, fetchSearchUsers]);

  // Fetch messages when opening a thread
  const openConversation = useCallback(async (convId: string) => {
    setActiveConvId(convId);
    setShowStreakPopover(false);
    setLoadingMessages(true);
    setMessages([]);
    try {
      const res = await fetch(`/api/social-hub/inbox/conversations/${convId}/messages`);
      if (res.ok) {
        const data = await res.json();
        if (data?.success) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);
          if (data.streak) {
            setStreaksMap((prev) => ({ ...prev, [convId]: data.streak }));
          }
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  // Open direct chat with a friend avatar/name tap
  const openFriendChat = useCallback(
    async (friend: InboxFriend) => {
      const existing = conversations.find(
        (c) => c.type === 'direct' && c.memberIds.includes(friend.id)
      );
      if (existing) {
        openConversation(existing.id);
        return;
      }
      try {
        const res = await fetch('/api/social-hub/inbox/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'direct',
            requesterId: currentUserId,
            memberIds: [friend.id],
            name: friend.name,
          }),
        });
        const data = await res.json();
        if (data?.success && data.conversation) {
          setConversations((prev) =>
            prev.some((c) => c.id === data.conversation.id)
              ? prev
              : [data.conversation, ...prev]
          );
          if (data.streak) {
            setStreaksMap((prev) => ({ ...prev, [data.conversation.id]: data.streak }));
          }
          openConversation(data.conversation.id);
        } else {
          onNotify(data?.error || 'Chỉ Bạn bè (Follow lẫn nhau) mới có thể nhắn tin trực tiếp.');
        }
      } catch {
        onNotify('Không thể mở cuộc trò chuyện lúc này.');
      }
    },
    [conversations, currentUserId, openConversation, onNotify]
  );

  // Real-time WebSocket event sync from App Shell
  useEffect(() => {
    if (!realtimeEvent) return;
    const { type, payload } = realtimeEvent;
    if (type === 'hub:inbox_friend' && payload?.friend) {
      setFriends((prev) =>
        prev.some((f) => f.id === payload.friend.id) ? prev : [payload.friend, ...prev]
      );
    } else if (type === 'hub:inbox_conversation' && payload?.conversation) {
      const conv: InboxConversation = payload.conversation;
      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== conv.id);
        return [conv, ...filtered].sort(compareConversations);
      });
    } else if (type === 'hub:inbox_message' && payload?.message) {
      const msg: InboxMessage = payload.message;
      if (msg.conversationId === activeConvId) {
        setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      }
    } else if (type === 'hub:inbox_message_updated' && payload?.message) {
      const updatedMsg: InboxMessage = payload.message;
      if (updatedMsg.conversationId === activeConvId) {
        setMessages((prev) => prev.map((m) => (m.id === updatedMsg.id ? updatedMsg : m)));
      }
    } else if (type === 'hub:inbox_message_deleted' && payload?.messageId) {
      if (payload.conversationId === activeConvId) {
        setMessages((prev) => prev.filter((m) => m.id !== payload.messageId));
      }
    } else if (type === 'hub:official_group_reset' && payload?.conversationId) {
      if (payload.conversationId === activeConvId) {
        setMessages([]);
      }
      fetchInbox();
    } else if (type === 'hub:streak_updated' && payload?.streak) {
      const s: RealStreakRecord = payload.streak;
      setStreaksMap((prev) => {
        const prevRec = prev[s.conversationId];
        if (prevRec && prevRec.state !== 'active' && s.state === 'active') {
          setBurstConvId(s.conversationId);
          setTimeout(() => setBurstConvId(null), 900);
        }
        return { ...prev, [s.conversationId]: s };
      });
    }
  }, [realtimeEvent, activeConvId, compareConversations, fetchInbox]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiThinking]);

  // Derived data for System Rows
  const newFollowers = useMemo(() => {
    return follows.filter((f) => f.targetId === currentUserId);
  }, [follows, currentUserId]);

  const myActivity = useMemo(() => {
    const items: Array<{ id: string; text: string; createdAt: number; kind: 'like' | 'comment' }> = [];
    const myPosts = posts.filter((p) => p.authorId === currentUserId);
    for (const p of myPosts) {
      if (p.likes.length > 0) {
        items.push({
          id: `like-${p.id}`,
          text: `${p.likes.length} người đã thả tim bài viết "${p.content.slice(0, 42)}${p.content.length > 42 ? '...' : ''}"`,
          createdAt: p.createdAt + 1000,
          kind: 'like',
        });
      }
      for (const c of p.comments) {
        items.push({
          id: `cmt-${c.id}`,
          text: `${c.authorName} đã bình luận: "${c.content.slice(0, 60)}"`,
          createdAt: c.createdAt,
          kind: 'comment',
        });
      }
    }
    return items.sort((a, b) => b.createdAt - a.createdAt).slice(0, 25);
  }, [posts, currentUserId]);

  const systemNotices = useMemo(() => {
    return posts
      .filter(
        (p) =>
          p.authorId === 'max10-streak-bot' ||
          p.authorRole === 'admin' ||
          p.tags.includes('#ĐứtChuỗi')
      )
      .slice(0, 20);
  }, [posts]);

  // Filtered conversations list (excluding AI row which has its own pinned system entry)
  const listConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations
      .filter((c) => !c.isAi)
      .filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          (c.lastMessageText || '').toLowerCase().includes(q)
        );
      })
      .sort(compareConversations);
  }, [conversations, searchQuery, compareConversations]);

  const filteredFriendsForModal = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return friends.filter(
      (f) => !q || f.name.toLowerCase().includes(q) || f.handle.toLowerCase().includes(q)
    );
  }, [friends, searchQuery]);

  const aiConv = useMemo(
    () => conversations.find((c) => c.isAi) || null,
    [conversations]
  );

  // Handlers
  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyText.trim()) return;
    const ok = await onCreateStory({ content: storyText.trim(), gradientBg: storyGradient });
    if (ok) {
      setStoryText('');
      setShowCreateStory(false);
    }
  };

  const handleFollowSearchResult = async (targetUserId: string) => {
    await onToggleFollow(targetUserId);
    window.setTimeout(() => {
      fetchInbox();
      fetchSearchUsers(newFriendQuery);
    }, 150);
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || selectedMemberIds.length === 0) {
      onNotify('Vui lòng nhập tên nhóm và chọn ít nhất 1 Bạn bè.');
      return;
    }
    setCreatingGroup(true);
    try {
      const res = await fetch('/api/social-hub/inbox/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'group',
          requesterId: currentUserId,
          name: newGroupName.trim(),
          memberIds: selectedMemberIds,
          creatorName: currentUserName,
        }),
      });
      const data = await res.json();
      if (data?.success && data.conversation) {
        setConversations((prev) => [
          data.conversation,
          ...prev.filter((c) => c.id !== data.conversation.id),
        ]);
        if (data.streak) {
          setStreaksMap((prev) => ({ ...prev, [data.conversation.id]: data.streak }));
        }
        setNewGroupName('');
        setSelectedMemberIds([]);
        setShowCreateGroupModal(false);
        onNotify(`Đã tạo nhóm "${data.conversation.name}" thành công!`);
        openConversation(data.conversation.id);
      } else {
        onNotify(data?.error || 'Không thể tạo nhóm.');
      }
    } catch {
      onNotify('Lỗi kết nối khi tạo nhóm.');
    } finally {
      setCreatingGroup(false);
    }
  };

  const handlePickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4.2 * 1024 * 1024) {
      onNotify('Vui lòng chọn ảnh nhỏ hơn 4MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeConv || (!draftText.trim() && !draftImageUrl) || sendingMsg) return;
    const textToSend = draftText.trim();
    const imgToSend = draftImageUrl;
    setDraftText('');
    setDraftImageUrl(null);
    setSendingMsg(true);

    try {
      const res = await fetch(`/api/social-hub/inbox/conversations/${activeConv.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUserId,
          senderName: currentUserName,
          senderAvatar: currentUserAvatar,
          content: textToSend,
          imageUrl: imgToSend || undefined,
        }),
      });
      const data = await res.json();
      if (data?.success && data.message) {
        setMessages((prev) =>
          prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
        );
        if (data.conversation) {
          setConversations((prev) => {
            const rest = prev.filter((c) => c.id !== data.conversation.id);
            return [data.conversation, ...rest].sort(compareConversations);
          });
        }
        if (data.streak) {
          const prevStreak = streaksMap[activeConv.id];
          setStreaksMap((prev) => ({ ...prev, [activeConv.id]: data.streak }));
          if (prevStreak && prevStreak.state !== 'active' && data.streak.state === 'active') {
            setBurstConvId(activeConv.id);
            setTimeout(() => setBurstConvId(null), 950);
            try {
              soundEffects.playMissionComplete();
            } catch {}
            onNotify(`🔥 Chuỗi lửa với ${activeConv.name} đã bật sáng: ${data.streak.days} ngày!`);
          }
        }
      }

      // If chatting with Max10 AI directly OR mentioning @Max10 AI in any chat/group
      const shouldInvokeAi =
        activeConv.isAi || /@max10\s*ai/i.test(textToSend);

      if (shouldInvokeAi) {
        setAiThinking(true);
        try {
          const cleanPrompt = textToSend.replace(/@max10\s*ai/gi, '').trim() || 'Hãy giúp nhóm giải thích nội dung vừa gửi nhé!';
          let imagePayload: { mimeType: string; data: string } | null = null;
          if (imgToSend && imgToSend.startsWith('data:')) {
            const commaIdx = imgToSend.indexOf(',');
            const meta = imgToSend.slice(5, commaIdx);
            const mimeType = meta.split(';')[0] || 'image/jpeg';
            const b64 = imgToSend.slice(commaIdx + 1);
            imagePayload = { mimeType, data: b64 };
          }

          const aiRes = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              grade: currentGrade,
              subject: 'Tất cả các môn THCS',
              mode: 'tutor',
              message: cleanPrompt,
              image: imagePayload,
              userName: currentUserName,
              communityContext: activeConv.type === 'group' ? `Nhóm chat: ${activeConv.name}` : null,
            }),
          });
          const aiData = await aiRes.json();
          const replyText =
            (aiData?.success && typeof aiData.reply === 'string' && aiData.reply.trim()) ||
            'Mình đã nhận câu hỏi của bạn nhưng tạm thời chưa trả lời được. Bạn thử gửi lại ngắn gọn hơn nhé!';

          // Persist AI reply into the thread
          const saveAiRes = await fetch(
            `/api/social-hub/inbox/conversations/${activeConv.id}/messages`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                senderId: 'max10-ai-tutor',
                senderName: 'Max10 AI',
                content: replyText,
                isAi: true,
              }),
            }
          );
          const saveAiData = await saveAiRes.json();
          if (saveAiData?.success && saveAiData.message) {
            setMessages((prev) =>
              prev.some((m) => m.id === saveAiData.message.id)
                ? prev
                : [...prev, saveAiData.message]
            );
            if (saveAiData.conversation) {
              setConversations((prev) =>
                [
                  saveAiData.conversation,
                  ...prev.filter((c) => c.id !== saveAiData.conversation.id),
                ].sort(compareConversations)
              );
            }
            if (saveAiData.streak) {
              setStreaksMap((prev) => ({ ...prev, [activeConv.id]: saveAiData.streak }));
            }
          }
        } catch {
          onNotify('Không thể gọi @Max10 AI lúc này.');
        } finally {
          setAiThinking(false);
        }
      }
    } catch {
      onNotify('Lỗi gửi tin nhắn. Vui lòng thử lại.');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleSelectBubbleStyle = (styleId: ChatBubbleStyleId) => {
    const styleDef = CHAT_BUBBLE_STYLES.find((b) => b.id === styleId);
    if (!styleDef) return;
    const unlocked = hasBubbleAccess(styleDef, inventory, currentUser?.plan, isSupremeAdmin);
    if (!unlocked) {
      if (styleDef.tier === 'premium') {
        onNotify(`Mẫu "${styleDef.name}" chỉ dành cho gói Max10 Premium. Hãy nâng cấp tại Cửa hàng!`);
      } else if (styleDef.tier === 'pro') {
        onNotify(`Mẫu "${styleDef.name}" chỉ dành cho gói Max10 Pro/VIP. Hãy nâng cấp tại Cửa hàng!`);
      } else {
        onNotify(`Hãy đổi mẫu "${styleDef.name}" ở Cửa hàng bằng điểm XP trước nhé!`);
      }
      setShowBubblePicker(false);
      onOpenShop();
      return;
    }
    const next: UserShopInventory = activeConvId
      ? {
          ...inventory,
          ownedBubbles: Array.from(new Set([...inventory.ownedBubbles, styleId])),
          activeBubbleStyle: styleId,
          chatBubbleOverrides: {
            ...(inventory.chatBubbleOverrides || {}),
            [activeConvId]: styleId,
          },
        }
      : {
          ...inventory,
          ownedBubbles: Array.from(new Set([...inventory.ownedBubbles, styleId])),
          activeBubbleStyle: styleId,
        };
    saveShopInventory(next);
    onInventoryChange(next);
    setShowBubblePicker(false);
    onNotify(`Đã đổi kiểu bong bóng chat sang: ${styleDef.name}!`);
  };

  const handleLaunchLive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onStartLive || startingLive) return;
    const title = liveTitle.trim() || `Cùng học ${liveSubjectTag} với ${currentUserName}`;
    setStartingLive(true);
    let localStream: MediaStream | null = null;
    try {
      if (liveCaptureMode === 'screen' && navigator.mediaDevices?.getDisplayMedia) {
        localStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
      } else if (liveCaptureMode === 'camera' && navigator.mediaDevices?.getUserMedia) {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
      }
    } catch {
      onNotify('Không truy cập được camera/màn hình — sẽ mở phòng LIVE bảng học âm thanh.');
      localStream = null;
    }

    try {
      await onStartLive({
        title,
        subjectTag: liveSubjectTag,
        localStream,
      });
      setLiveTitle('');
      setShowStartLiveModal(false);
    } finally {
      setStartingLive(false);
    }
  };

  const handleBreakStreak = async (conv: InboxConversation) => {
    if (breakingStreak) return;
    setBreakingStreak(true);
    try {
      const res = await fetch(`/api/social-hub/streaks/${conv.id}/break`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: currentUserName }),
      });
      const data = await res.json();
      if (data?.success && data.streak) {
        setStreaksMap((prev) => ({ ...prev, [conv.id]: data.streak }));
        setShowStreakPopover(false);
        onNotify(
          `💔 Đã đứt chuỗi với ${conv.name}! Đã tự động đăng cảnh báo lên Trang chủ.`
        );
      }
    } catch {
      onNotify('Không thể cập nhật trạng thái chuỗi.');
    } finally {
      setBreakingStreak(false);
    }
  };

  const handleRecoverStreak = async (method: 'card' | 'xp') => {
    if (!recoverTarget) return;
    if (method === 'card') {
      if (inventory.recoveryCards <= 0) {
        onNotify('Bạn chưa có Thẻ Khôi Phục Chuỗi. Hãy đổi ở Cửa hàng hoặc dùng 200 XP!');
        return;
      }
      const nextInv = { ...inventory, recoveryCards: inventory.recoveryCards - 1 };
      saveShopInventory(nextInv);
      onInventoryChange(nextInv);
    } else {
      const debit = spendXp(200);
      if (!debit.ok) {
        onNotify(`Cần 200 XP để khôi phục chuỗi (hiện có ${debit.remainingXp} XP).`);
        return;
      }
    }

    try {
      const res = await fetch(`/api/social-hub/streaks/${recoverTarget.convId}/recover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data?.success && data.streak) {
        setStreaksMap((prev) => ({ ...prev, [recoverTarget.convId]: data.streak }));
        setBurstConvId(recoverTarget.convId);
        setTimeout(() => setBurstConvId(null), 950);
        try {
          soundEffects.playMissionComplete();
        } catch {}
        onNotify(
          `🔥 Đã khôi phục thành công chuỗi ${data.restoredDays || data.streak.days} ngày với ${recoverTarget.name}!`
        );
        setRecoverTarget(null);
      }
    } catch {
      onNotify('Lỗi kết nối khi khôi phục chuỗi.');
    }
  };

  const handleFreezeStreak = async (convId: string) => {
    if (inventory.freezeCards <= 0) {
      onNotify('Bạn chưa có Thẻ Đóng Băng Chuỗi. Hãy ghé Cửa hàng để đổi nhé!');
      return;
    }
    const nextInv = { ...inventory, freezeCards: inventory.freezeCards - 1 };
    saveShopInventory(nextInv);
    onInventoryChange(nextInv);
    try {
      const res = await fetch(`/api/social-hub/streaks/${convId}/freeze`, { method: 'POST' });
      const data = await res.json();
      if (data?.success && data.streak) {
        setStreaksMap((prev) => ({ ...prev, [convId]: data.streak }));
        onNotify('❄️ Đã đóng băng bảo vệ chuỗi lửa hôm nay!');
      }
    } catch {
      onNotify('Lỗi kết nối khi đóng băng chuỗi.');
    }
  };

  const handleReactMessage = async (msgId: string, emoji: string) => {
    if (!activeConv) return;
    try {
      const res = await fetch(
        `/api/social-hub/inbox/conversations/${activeConv.id}/messages/${msgId}/react`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUserId, emoji }),
        }
      );
      const data = await res.json();
      if (data?.success && data.message) {
        setMessages((prev) => prev.map((m) => (m.id === msgId ? data.message : m)));
      }
    } catch {
      onNotify('Không thể thả cảm xúc lúc này.');
    }
  };

  const handleAdminDeleteMessage = async (msgId: string) => {
    if (!activeConv || !isSupremeAdmin || !adminToken) return;
    try {
      const res = await fetch(
        `/api/social-hub/admin/inbox/conversations/${activeConv.id}/messages/${msgId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      const data = await res.json();
      if (res.ok && data?.success) {
        setMessages((prev) => prev.filter((m) => m.id !== msgId));
        onNotify('Admin đã xóa tin nhắn.');
      } else {
        onNotify(data?.error || 'Không thể xóa tin nhắn.');
      }
    } catch {
      onNotify('Lỗi kết nối khi xóa tin nhắn.');
    }
  };

  const handleAdminRenameOfficialGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupremeAdmin || !adminToken || !renameGroupDraft.trim() || busyAdminAction) return;
    setBusyAdminAction(true);
    try {
      const res = await fetch('/api/social-hub/admin/official-group/rename', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ name: renameGroupDraft.trim() }),
      });
      const data = await res.json();
      if (res.ok && data?.success && data.conversation) {
        setConversations((prev) =>
          [data.conversation, ...prev.filter((c) => c.id !== data.conversation.id)].sort(
            compareConversations
          )
        );
        setRenameGroupDraft('');
        onNotify('Đã đổi tên nhóm Cộng đồng chính thức!');
      } else {
        onNotify(data?.error || 'Không thể đổi tên nhóm.');
      }
    } catch {
      onNotify('Lỗi kết nối khi đổi tên nhóm.');
    } finally {
      setBusyAdminAction(false);
    }
  };

  const handleAdminKickMember = async (memberId: string) => {
    if (!isSupremeAdmin || !adminToken || busyAdminAction) return;
    setBusyAdminAction(true);
    try {
      const res = await fetch('/api/social-hub/admin/official-group/kick', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ memberId }),
      });
      const data = await res.json();
      if (res.ok && data?.success && data.conversation) {
        setConversations((prev) =>
          [data.conversation, ...prev.filter((c) => c.id !== data.conversation.id)].sort(
            compareConversations
          )
        );
        onNotify('Đã kích thành viên khỏi nhóm chính thức.');
      } else {
        onNotify(data?.error || 'Không thể kích thành viên.');
      }
    } catch {
      onNotify('Lỗi kết nối khi kích thành viên.');
    } finally {
      setBusyAdminAction(false);
    }
  };

  const handleAdminDissolveOfficialGroup = async () => {
    if (!isSupremeAdmin || !adminToken || busyAdminAction) return;
    setBusyAdminAction(true);
    try {
      const res = await fetch('/api/social-hub/admin/official-group/dissolve', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setMessages([]);
        setShowOfficialManageModal(false);
        fetchInbox();
        onNotify('Admin đã đặt lại / giải tán nội dung nhóm chính thức.');
      } else {
        onNotify(data?.error || 'Không thể đặt lại nhóm.');
      }
    } catch {
      onNotify('Lỗi kết nối khi đặt lại nhóm.');
    } finally {
      setBusyAdminAction(false);
    }
  };

  // Optional legacy community view (voice/video calls, duels)
  if (showLegacyCommunity) {
    return (
      <div className="w-full h-full flex flex-col bg-[#05070e] overflow-hidden pb-[64px] md:pb-0">
        <div className="shrink-0 h-12 px-3 flex items-center gap-2 bg-[#080d18] border-b border-white/10">
          <button
            type="button"
            onClick={() => setShowLegacyCommunity(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Quay lại Hộp thư</span>
          </button>
          <span className="text-sm font-bold text-slate-200 truncate">
            Phòng Cộng đồng nâng cao (Gọi thoại &amp; Thách đấu)
          </span>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden">
          <GroupChatStudio
            currentGrade={currentGrade}
            userName={currentUserName}
            currentUser={currentUser}
            isDark={true}
            onOpenAuthModal={onOpenAuthModal}
            onLoginSuccess={onLoginSuccess}
            onLogout={onLogout}
            userAvatar={currentUser?.avatar}
            onOpenAvatarModal={onOpenAvatarModal}
            onSwitchToChat={onSwitchToTutor}
            onOpenPricingModal={onOpenShop}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: DETAILED CHAT THREAD VIEW
  // =========================================================================
  const renderStreakBadge = (conv: InboxConversation, s: RealStreakRecord | undefined) => {
    if (conv.isAi) return null;
    const state = s?.state || 'zero';
    const days = s?.days || 0;
    const lostCount = s?.lostCount || 1;
    const isBursting = burstConvId === conv.id;

    if (state === 'lost') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-400 whitespace-nowrap">
          <HeartCrack className="w-3.5 h-3.5 shrink-0" />
          <span>💔 {lostCount} chuỗi (Đã mất)</span>
        </span>
      );
    }

    // Stage 3: 12+ days (Chuỗi Siêu Cấp — Neon Purple/Cyan!)
    if (state === 'active' && days >= 12) {
      return (
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-fuchsia-500/15 border border-cyan-400/50 text-[11px] font-mono font-extrabold tabular-nums whitespace-nowrap ${getRealStreakColorClasses(
            days,
            state
          )} ${isBursting ? 'animate-tt-streak-burst' : ''}`}
          title="Chuỗi Siêu Cấp bền vững"
        >
          <span>🔥 {days}d+</span>
          {s?.frozen && <Snowflake className="w-3 h-3 text-cyan-300" />}
        </span>
      );
    }

    // Stage 2: 5 to 11 days (Blazing Bright Flame WITH Day Count!)
    if (state === 'active' && days >= 5) {
      return (
        <span
          className={`inline-flex items-center gap-0.5 text-[11.5px] font-mono font-bold tabular-nums whitespace-nowrap ${getRealStreakColorClasses(
            days,
            state
          )} ${isBursting ? 'animate-tt-streak-burst' : ''}`}
        >
          <span>🔥 {days}d</span>
          {s?.frozen && <Snowflake className="w-3 h-3 text-cyan-300 ml-0.5" />}
        </span>
      );
    }

    // Stage 1: 1 to 4 days (Small Igniting Flame Icon ONLY — NO Day Count!)
    if (state === 'active' && days >= 1) {
      return (
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            onNotify(
              '🔥 Sắp mở khóa chuỗi! Hãy nhắn tin qua lại thêm vài ngày nữa (đủ 5 ngày liên tiếp) để chính thức kích hoạt chuỗi lửa nhé!'
            );
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              onNotify(
                '🔥 Sắp mở khóa chuỗi! Hãy nhắn tin qua lại thêm vài ngày nữa (đủ 5 ngày liên tiếp) để chính thức kích hoạt chuỗi lửa nhé!'
              );
            }
          }}
          className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 cursor-pointer animate-pulse hover:scale-110 transition-transform"
          title="Bấm để xem tiến độ mở khóa chuỗi lửa"
        >
          <Flame className="w-3 h-3 fill-amber-400/80 text-amber-300" />
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold text-slate-400 tabular-nums whitespace-nowrap">
        🩶 0d
      </span>
    );
  };

  if (activeConv) {
    const memberCount = activeConv.memberIds.length + (activeConv.type === 'group' ? 1 : 0);
    return (
      <div
        className="w-full h-full flex flex-col bg-[#05070e] text-slate-100 overflow-hidden pb-[64px] md:pb-0"
        data-bubble-skin={activeBubbleSkin}
      >
        {/* Chat Thread Header */}
        <header className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-4 h-16 bg-[#080d18]/95 backdrop-blur-xl border-b border-white/10 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveConvId(null);
                setShowStreakPopover(false);
              }}
              className="w-9 h-9 rounded-full hover:bg-white/10 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Quay lại danh sách Hộp thư"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shrink-0 overflow-hidden bg-gradient-to-br ${
                activeConv.isAi
                  ? 'from-[#00f59b] via-[#00f0ff] to-[#3b82f6]'
                  : activeConv.type === 'group'
                  ? 'from-violet-600 to-fuchsia-600'
                  : getAvatarGradient(activeConv.id)
              }`}
            >
              {activeConv.isAi ? (
                <Bot className="w-5 h-5 text-[#050814]" />
              ) : activeConv.type === 'group' ? (
                <Users className="w-5 h-5 text-white" />
              ) : activeConv.avatar ? (
                <img
                  src={activeConv.avatar}
                  alt={activeConv.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                getInitial(activeConv.name)
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="font-display text-sm sm:text-base font-bold text-white truncate">
                  {activeConv.name}
                </h2>
                {!activeConv.isAi && (
                  <button
                    type="button"
                    onClick={() => setShowStreakPopover((v) => !v)}
                    className="cursor-pointer shrink-0 hover:brightness-125 transition-all"
                    title="Chi tiết chuỗi lửa"
                  >
                    {renderStreakBadge(activeConv, activeStreak || undefined)}
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-400 truncate flex items-center gap-1.5">
                {activeConv.isAi ? (
                  'Gia sư AI trực tuyến 24/7'
                ) : activeConv.id === OFFICIAL_COMMUNITY_GROUP_ID || activeConv.isOfficial ? (
                  <>
                    <Lock className="w-3 h-3 text-amber-300 shrink-0" />
                    <span>{memberCount} thành viên · Cộng đồng chính thức (Không thể thoát / chặn)</span>
                  </>
                ) : isLockedOfficialOrAdminConv(activeConv) ? (
                  <>
                    <Lock className="w-3 h-3 text-amber-300 shrink-0" />
                    <span>Kênh Admin mặc định (Không thể hủy / xóa / chặn)</span>
                  </>
                ) : activeConv.type === 'group' ? (
                  `${memberCount} thành viên · Gõ @Max10 AI để hỏi bài`
                ) : activeStreak?.state === 'zero' ? (
                  'Nhắn tin qua lại hôm nay để bật 🔥 1d'
                ) : activeStreak?.state === 'lost' ? (
                  'Chuỗi đã mất · Bấm để khôi phục'
                ) : (
                  'Đang giữ chuỗi lửa học tập'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isSupremeAdmin && adminToken && activeConv.id === OFFICIAL_COMMUNITY_GROUP_ID && (
              <button
                type="button"
                onClick={() => {
                  setRenameGroupDraft(activeConv.name);
                  setShowOfficialManageModal(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold cursor-pointer hover:bg-amber-500/30 whitespace-nowrap"
                title="Quản lý nhóm chính thức (Chỉ Admin)"
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quản lý nhóm</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowBubblePicker(true)}
              className="w-9 h-9 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 flex items-center justify-center cursor-pointer hover:bg-cyan-500/25"
              title="Đổi màu sắc & hình dạng bong bóng chat"
              aria-label="Đổi kiểu bong bóng chat"
            >
              <Paintbrush className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Streak Details & Controls Popover */}
        {showStreakPopover && !activeConv.isAi && (
          <div className="shrink-0 mx-3 mt-2 p-3.5 rounded-2xl bg-[#0e1527] border border-orange-400/30 shadow-xl space-y-2.5 z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>Trạng thái chuỗi lửa</span>
              </div>
              <button
                type="button"
                onClick={() => setShowStreakPopover(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11.5px] text-slate-300 leading-relaxed">
              Mặc định chuỗi là <strong>🩶 0d</strong>. Khi cả hai phía thực sự nhắn tin qua lại trong cùng 1 ngày, chuỗi sẽ tự động sáng lên <strong>🔥 1d</strong> và tăng dần mỗi ngày.
              {activeStreak && activeStreak.sentByToday.length > 0 && (
                <span className="block mt-1 text-cyan-300">
                  Hôm nay đã có {activeStreak.sentByToday.length}/2 phía gửi tin.
                </span>
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              {activeStreak?.state === 'lost' ? (
                <button
                  type="button"
                  onClick={() =>
                    setRecoverTarget({
                      convId: activeConv.id,
                      name: activeConv.name,
                      streak: activeStreak,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục chuỗi</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFreezeStreak(activeConv.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 text-[11px] font-bold cursor-pointer"
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>Đóng băng ({inventory.freezeCards})</span>
                </button>
              )}
              <button
                type="button"
                disabled={breakingStreak}
                onClick={() => handleBreakStreak(activeConv)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-300 text-[11px] font-bold cursor-pointer hover:bg-rose-500/25 disabled:opacity-50"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{breakingStreak ? 'Đang đăng cảnh báo...' : 'Báo mất chuỗi (Đăng Trang chủ)'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-3">
          {loadingMessages ? (
            <div className="h-40 flex items-center justify-center gap-2 text-slate-400 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Đang tải tin nhắn...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center gap-2 px-6">
              <div className="w-12 h-12 rounded-2xl bg-white/[0.06] flex items-center justify-center text-slate-400">
                <Flame className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-200">
                Hãy gửi lời chào đầu tiên!
              </p>
              <p className="text-xs text-slate-400 max-w-xs">
                Khi hai bạn thực sự nhắn tin qua lại trong ngày, chuỗi lửa sẽ bật sáng từ 🩶 0d lên 🔥 1d.
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isMine = m.senderId === currentUserId;
              const isAiCard = Boolean(m.isAi || m.senderId === 'max10-ai-tutor');
              const isAdminMsg =
                !isAiCard &&
                (isFounderIdentity(m.senderName, undefined, m.senderId) ||
                  (isMine && isSupremeAdmin));
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  {(!isMine || isAdminMsg) && (
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span
                        className={`text-[10.5px] font-bold ${
                          isAiCard
                            ? 'text-[#00f59b]'
                            : isAdminMsg
                            ? 'text-amber-300'
                            : 'text-slate-400'
                        }`}
                      >
                        {isAiCard ? '✨ Max10 AI' : m.senderName}
                      </span>
                      {isAdminMsg && <FounderAdminBadge compact />}
                      <span className="text-[10px] text-slate-500">
                        {formatRelativeTimeVi(m.createdAt)}
                      </span>
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[72%] px-3.5 py-2.5 text-sm leading-relaxed break-words border backdrop-blur-md transition-all ${
                      isAdminMsg
                        ? isMine
                          ? 'rounded-2xl rounded-br-[6px] bg-gradient-to-br from-[#2d1e07] via-[#1c1306] to-[#0b1322] border-2 border-amber-400/85 text-amber-50 shadow-[0_0_22px_-4px_rgba(251,191,36,0.5)]'
                          : 'rounded-2xl rounded-bl-[6px] bg-gradient-to-br from-[#2d1e07] via-[#1c1306] to-[#0b1322] border-2 border-amber-400/85 text-amber-50 shadow-[0_0_22px_-4px_rgba(251,191,36,0.5)]'
                        : isMine
                        ? 'rounded-2xl rounded-br-[6px] bg-gradient-to-br from-emerald-600/85 to-cyan-700/85 border-emerald-400/40 text-white'
                        : isAiCard
                        ? 'rounded-2xl rounded-bl-[6px] bg-[#091c26]/90 border-[#00f59b]/50 text-emerald-50 shadow-[0_0_20px_-6px_rgba(0,245,155,0.45)]'
                        : 'rounded-2xl rounded-bl-[6px] bg-white/[0.08] border-white/12 text-slate-100'
                    }`}
                  >
                    {m.imageUrl && (
                      <img
                        src={m.imageUrl}
                        alt="Ảnh đính kèm"
                        className="max-h-64 rounded-xl mb-2 object-cover border border-white/10"
                      />
                    )}
                    {m.content && (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    )}
                  </div>

                  {/* Quick Emoji Reactions + Admin Delete */}
                  <div
                    className={`mt-1 flex items-center gap-1 flex-wrap px-1 ${
                      isMine ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {['❤️', '👍', '🔥', '🎉'].map((emoji) => {
                      const list = Array.isArray(m.reactions)
                        ? m.reactions.filter((r) => r.emoji === emoji)
                        : [];
                      const reacted = list.some((r) => r.userId === currentUserId);
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleReactMessage(m.id, emoji)}
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[11px] border cursor-pointer transition-all hover:scale-105 ${
                            reacted
                              ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-100'
                              : list.length > 0
                              ? 'bg-white/[0.08] border-white/20 text-slate-200'
                              : 'bg-white/[0.03] border-white/5 text-slate-400 opacity-70 hover:opacity-100'
                          }`}
                          title={`Thả cảm xúc ${emoji}`}
                        >
                          <span>{emoji}</span>
                          {list.length > 0 && (
                            <span className="text-[10px] font-bold tabular-nums">{list.length}</span>
                          )}
                        </button>
                      );
                    })}
                    {isSupremeAdmin && adminToken && (
                      <button
                        type="button"
                        onClick={() => handleAdminDeleteMessage(m.id)}
                        className="ml-1 inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-300 cursor-pointer transition-colors"
                        title="Admin: Xóa tin nhắn này"
                        aria-label="Admin xóa tin nhắn"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {aiThinking && (
            <div className="flex items-center gap-2 text-xs text-[#00f59b] pl-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Max10 AI đang suy nghĩ &amp; giải bài...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Floating Bottom Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="shrink-0 px-3 sm:px-4 pt-2 pb-3 bg-[#05070e]"
        >
          {draftImageUrl && (
            <div className="relative inline-block mb-2">
              <img
                src={draftImageUrl}
                alt="Xem trước ảnh"
                className="h-20 rounded-xl border border-cyan-400/50 object-cover"
              />
              <button
                type="button"
                onClick={() => setDraftImageUrl(null)}
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer shadow"
                aria-label="Xóa ảnh"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-full bg-[#0d1424]/95 border border-white/15 backdrop-blur-xl shadow-2xl">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handlePickImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="w-9 h-9 rounded-full hover:bg-white/10 text-cyan-300 flex items-center justify-center cursor-pointer shrink-0"
              title="Gửi ảnh đề bài hoặc hình minh họa"
              aria-label="Tải ảnh lên"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            {!activeConv.isAi && (
              <button
                type="button"
                onClick={() =>
                  setDraftText((prev) =>
                    prev.includes('@Max10 AI') ? prev : `@Max10 AI ${prev}`.trimStart()
                  )
                }
                className="px-2.5 h-8 rounded-full bg-[#00f59b]/15 border border-[#00f59b]/40 text-[#00f59b] text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap hover:bg-[#00f59b]/25"
                title="Gọi trợ lý @Max10 AI hỗ trợ trong chat"
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden sm:inline">@Max10 AI</span>
                <span className="sm:hidden">AI</span>
              </button>
            )}

            <input
              type="text"
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder={
                activeConv.isAi
                  ? 'Hỏi bài Toán, Lý, Hóa hoặc gửi ảnh...'
                  : 'Nhắn tin... (gõ @Max10 AI để gọi trợ lý)'
              }
              className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder-slate-400 px-1.5 focus:outline-none"
            />

            <button
              type="submit"
              disabled={sendingMsg || (!draftText.trim() && !draftImageUrl)}
              className="w-9 h-9 rounded-full bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-40"
              aria-label="Gửi tin nhắn"
            >
              {sendingMsg ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </form>

        {/* Bubble Style Picker Modal inside Thread */}
        {showBubblePicker && (
          <div
            className="fixed inset-0 z-[10060] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowBubblePicker(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[82vh] flex flex-col rounded-3xl bg-[#0b101d] border border-white/15 p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between shrink-0">
                <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                  <Paintbrush className="w-4 h-4 text-cyan-300" />
                  <span>16 Bong bóng chat (XP &amp; Pro/Premium)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBubblePicker(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
                {CHAT_BUBBLE_STYLES.map((style) => {
                  const unlocked = hasBubbleAccess(style, inventory, currentUser?.plan, isSupremeAdmin);
                  const active = activeBubbleSkin === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleSelectBubbleStyle(style.id)}
                      className={`w-full text-left p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        active
                          ? 'border-[#00f59b] bg-[#00f59b]/10'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                          <span>{style.name}</span>
                          {style.tier === 'premium' && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-extrabold">
                              PREMIUM
                            </span>
                          )}
                          {style.tier === 'pro' && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-400/20 text-cyan-300 text-[9px] font-extrabold">
                              PRO
                            </span>
                          )}
                          {active && <Check className="w-3.5 h-3.5 text-[#00f59b]" />}
                        </div>
                        <div className="text-[11px] text-slate-400">{style.description}</div>
                      </div>
                      <span className={`px-2.5 py-1 text-[10px] font-bold shrink-0 ${style.previewClass}`}>
                        {unlocked
                          ? 'Chọn'
                          : style.tier === 'premium'
                          ? 'Premium'
                          : style.tier === 'pro'
                          ? 'Pro'
                          : `${style.priceXp} XP`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Recovery Modal */}
        {recoverTarget && (
          <div
            className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setRecoverTarget(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#0b101d] border border-orange-400/35 p-6 text-center space-y-4 shadow-2xl"
            >
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-[0_0_24px_rgba(249,115,22,0.5)]">
                <Flame className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Khôi phục chuỗi với {recoverTarget.name}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Hồi sinh chuỗi lửa <strong className="text-orange-300">{recoverTarget.streak.lostDaysBackup || 1} ngày</strong> (Tổng số lần mất: {recoverTarget.streak.lostCount || 1} lần).
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleRecoverStreak('card')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Dùng Thẻ Khôi Phục Chuỗi (Đang có: {inventory.recoveryCards})
                </button>
                <button
                  type="button"
                  onClick={() => handleRecoverStreak('xp')}
                  className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold cursor-pointer"
                >
                  Dùng 200 XP để khôi phục
                </button>
                <button
                  type="button"
                  onClick={() => setRecoverTarget(null)}
                  className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Để sau
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Admin-Only Official Community Group Management Modal */}
        {showOfficialManageModal && isSupremeAdmin && adminToken && (
          <div
            className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowOfficialManageModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#0b101d] border border-amber-400/45 p-5 space-y-4 shadow-2xl max-h-[84vh] flex flex-col"
            >
              <div className="flex items-center justify-between shrink-0">
                <h3 className="font-display text-base font-bold text-amber-200 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-300" />
                  <span>Quản lý Nhóm Chính Thức</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowOfficialManageModal(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAdminRenameOfficialGroup} className="space-y-2 shrink-0">
                <label className="block text-xs font-semibold text-slate-300">
                  Đổi tên nhóm
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={renameGroupDraft}
                    onChange={(e) => setRenameGroupDraft(e.target.value)}
                    placeholder="Nhập tên nhóm mới..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={busyAdminAction || !renameGroupDraft.trim()}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 text-[#050814] text-xs font-bold cursor-pointer disabled:opacity-45 shrink-0"
                  >
                    Lưu tên
                  </button>
                </div>
              </form>

              <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
                <div className="text-xs font-semibold text-slate-300">
                  Danh sách thành viên ({activeConv.memberIds.length})
                </div>
                {activeConv.memberIds.filter((id) => id !== ADMIN_FOUNDER_ID).length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">
                    Hiện chưa có thành viên nào khác ngoài Admin.
                  </p>
                ) : (
                  activeConv.memberIds
                    .filter((id) => id !== ADMIN_FOUNDER_ID)
                    .map((memberId) => {
                      const friend = friends.find((f) => f.id === memberId);
                      return (
                        <div
                          key={memberId}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {friend?.name || memberId}
                            </div>
                            <div className="text-[10.5px] text-slate-400 truncate">
                              {friend?.handle || memberId}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={busyAdminAction}
                            onClick={() => handleAdminKickMember(memberId)}
                            className="px-2.5 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[11px] font-bold cursor-pointer disabled:opacity-45 shrink-0"
                          >
                            Kích
                          </button>
                        </div>
                      );
                    })
                )}
              </div>

              <div className="pt-3 border-t border-white/10 shrink-0">
                <button
                  type="button"
                  disabled={busyAdminAction}
                  onClick={handleAdminDissolveOfficialGroup}
                  className="w-full py-2.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/50 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Giải tán / Đặt lại nhóm chính thức</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: TIKTOK VERTICAL INBOX LIST VIEW (DEFAULT)
  // =========================================================================
  return (
    <div className="w-full h-full flex flex-col bg-[#05070e] text-slate-100 overflow-hidden pb-[64px] md:pb-0">
      {/* Top TikTok Inbox Header */}
      <header className="shrink-0 bg-[#080d18]/95 backdrop-blur-xl border-b border-white/10 px-3 sm:px-5 pt-3 pb-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowAddFriendModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/10 text-slate-100 text-xs font-bold cursor-pointer whitespace-nowrap"
            title="Thêm bạn bè"
          >
            <UserPlus className="w-4 h-4 text-[#00f0ff]" />
            <span className="hidden sm:inline">Thêm bạn</span>
          </button>

          <h1 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
            Hộp thư
          </h1>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowStartLiveModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 text-xs font-bold cursor-pointer whitespace-nowrap"
              title="Mở phòng học trực tiếp / phát LIVE"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span className="hidden sm:inline">Phát LIVE</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateGroupModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#00f59b]/15 hover:bg-[#00f59b]/25 border border-[#00f59b]/40 text-[#00f59b] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nhóm</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSearch((v) => !v);
                if (showSearch) setSearchQuery('');
              }}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Tìm kiếm bạn bè hoặc nhóm chat"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Compact 3-Tab Switcher inside Hộp thư: Tin nhắn | Video Bạn bè | Khám phá & LIVE */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
          <button
            type="button"
            onClick={() => setInboxSection('messages')}
            className={`h-8 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
              inboxSection === 'messages'
                ? 'bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <span>Tin nhắn</span>
          </button>
          <button
            type="button"
            onClick={() => setInboxSection('friends_video')}
            className={`h-8 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
              inboxSection === 'friends_video'
                ? 'bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span>Video Bạn bè</span>
          </button>
          <button
            type="button"
            onClick={() => setInboxSection('discover_live')}
            className={`h-8 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
              inboxSection === 'discover_live'
                ? 'bg-gradient-to-r from-[#ff2e93] to-rose-500 text-white shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Khám phá &amp; LIVE</span>
            {livestreams.length > 0 && (
              <span className="px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold tabular-nums">
                {livestreams.length}
              </span>
            )}
          </button>
        </div>

        {/* Toggleable Live Search Input */}
        {inboxSection === 'messages' && showSearch && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/[0.06] border border-white/12">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên bạn bè, nhóm chat..."
              className="flex-1 bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* Embedded Video Bạn bè (Mutual Friends Only) */}
      {inboxSection === 'friends_video' && (
        <div className="flex-1 min-h-0 overflow-hidden">
          <TikTokFeedView
            posts={posts}
            follows={follows}
            livestreams={livestreams}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatar={currentUserAvatar}
            lockMode="friends_only"
            onToggleLike={onToggleLike || (() => {})}
            onToggleSave={onToggleSave || (() => {})}
            onAddComment={onAddComment || (() => {})}
            onToggleFollow={onToggleFollow}
            onAskAiForPost={onAskAiForPost || (() => {})}
            onOpenCreate={onOpenCreate || (() => setShowStartLiveModal(true))}
            onJoinLive={onJoinLive || (() => {})}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* Embedded Khám phá & LIVE (All Community Videos + All Active LIVE Rooms) */}
      {inboxSection === 'discover_live' && (
        <div className="flex-1 min-h-0 overflow-hidden">
          <TikTokFeedView
            posts={posts}
            follows={follows}
            livestreams={livestreams}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            currentUserAvatar={currentUserAvatar}
            lockMode="discover_all"
            initialMode={livestreams.length > 0 ? 'live' : 'for_you'}
            onToggleLike={onToggleLike || (() => {})}
            onToggleSave={onToggleSave || (() => {})}
            onAddComment={onAddComment || (() => {})}
            onToggleFollow={onToggleFollow}
            onAskAiForPost={onAskAiForPost || (() => {})}
            onOpenCreate={(mode) => {
              if (mode === 'live') setShowStartLiveModal(true);
              else if (onOpenCreate) onOpenCreate(mode);
            }}
            onJoinLive={onJoinLive || (() => {})}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* Main Scrollable Vertical List (Tin nhắn Tab) */}
      {inboxSection === 'messages' && (
      <div className="flex-1 overflow-y-auto">
        {/* Horizontal Story & LIVE Row */}
        <section className="px-3 sm:px-5 pt-4 pb-3 border-b border-white/[0.07]">
          <div className="flex items-start gap-3.5 overflow-x-auto pb-1 tt-no-scrollbar">
            {/* + Mở phòng LIVE Button */}
            <button
              type="button"
              onClick={() => setShowStartLiveModal(true)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
            >
              <div className="relative w-15 h-15 rounded-full bg-rose-500/12 border-2 border-dashed border-[#ff2e93] group-hover:bg-rose-500/20 flex items-center justify-center transition-colors shadow-[0_0_14px_rgba(255,46,147,0.3)]">
                <Radio className="w-6 h-6 text-[#ff59a7] animate-pulse" />
                <span className="absolute -bottom-1 px-1.5 py-0.5 rounded-full bg-[#ff2e93] text-white text-[9px] font-extrabold leading-none border border-[#05070e]">
                  LIVE
                </span>
              </div>
              <span className="text-[11px] font-bold text-rose-300 max-w-[74px] truncate">
                + Mở LIVE
              </span>
            </button>

            {/* Post Story Button */}
            <button
              type="button"
              onClick={() => setShowCreateStory(true)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
            >
              <div className="relative w-15 h-15 rounded-full bg-white/[0.05] border-2 border-dashed border-cyan-400/60 group-hover:border-[#00f59b] flex items-center justify-center transition-colors">
                <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center overflow-hidden">
                  {currentUserAvatar ? (
                    <img
                      src={currentUserAvatar}
                      alt={currentUserName}
                      className="w-full h-full object-cover opacity-80"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-base font-bold text-slate-200">
                      {getInitial(currentUserName)}
                    </span>
                  )}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-gradient-to-tr from-[#00f0ff] to-[#00f59b] text-[#050814] flex items-center justify-center border-2 border-[#05070e]">
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-300 max-w-[68px] truncate">
                Đăng Story
              </span>
            </button>

            {/* Active LIVE Hosts (blinking 🔴 LIVE badge!) */}
            {livestreams.map((room) => (
              <button
                key={`live-${room.id}`}
                type="button"
                onClick={() => onJoinLive && onJoinLive(room)}
                className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                title={`Xem LIVE: ${room.title}`}
              >
                <div className="relative w-15 h-15 rounded-full p-[2.5px] bg-gradient-to-tr from-[#ff2e93] via-rose-500 to-amber-400 shadow-[0_0_18px_rgba(255,46,147,0.7)] animate-pulse">
                  <div className="w-full h-full rounded-full bg-[#05070e] p-[2px]">
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br ${getAvatarGradient(
                        room.hostId
                      )} flex items-center justify-center text-white font-bold text-base overflow-hidden`}
                    >
                      {room.hostAvatar ? (
                        <img
                          src={room.hostAvatar}
                          alt={room.hostName}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        getInitial(room.hostName)
                      )}
                    </div>
                  </div>
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#ff2e93] text-white text-[9px] font-extrabold leading-none border border-[#05070e] whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    LIVE
                  </span>
                </div>
                <span className="text-[11px] font-bold text-pink-300 max-w-[70px] truncate">
                  {room.hostName.split(' ').slice(-1)[0]}
                </span>
              </button>
            ))}

            {/* Active 24h Story Avatars */}
            {stories.map((story) => {
              const seen = story.viewerIds.includes(currentUserId);
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveStory(story)}
                  className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                >
                  <div
                    className={`w-15 h-15 rounded-full p-[2.5px] transition-transform group-hover:scale-105 ${
                      seen
                        ? 'bg-slate-600'
                        : 'bg-gradient-to-tr from-[#00f0ff] via-[#00f59b] to-[#38bdf8] shadow-[0_0_16px_rgba(0,240,255,0.55)]'
                    }`}
                  >
                    <div className="w-full h-full rounded-full bg-[#05070e] p-[2px]">
                      <div
                        className={`w-full h-full rounded-full bg-gradient-to-br ${getAvatarGradient(
                          story.authorId
                        )} flex items-center justify-center text-white font-bold text-base overflow-hidden`}
                      >
                        {story.authorAvatar ? (
                          <img
                            src={story.authorAvatar}
                            alt={story.authorName}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          getInitial(story.authorName)
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-200 max-w-[68px] truncate">
                    {story.authorName.split(' ').slice(-1)[0]}
                  </span>
                </button>
              );
            })}

            {/* Mutual Friends without active story quick-tap to chat */}
            {friends
              .filter((f) => !stories.some((st) => st.authorId === f.id))
              .map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => openFriendChat(f)}
                  className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                >
                  <div className="relative w-15 h-15 rounded-full p-[2px] bg-white/10 group-hover:bg-cyan-400/60 transition-colors">
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br ${getAvatarGradient(
                        f.id
                      )} flex items-center justify-center text-white font-bold text-base overflow-hidden`}
                    >
                      {f.avatar ? (
                        <img
                          src={f.avatar}
                          alt={f.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        getInitial(f.name)
                      )}
                    </div>
                    {f.isOnline && (
                      <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#00f59b] border-2 border-[#05070e]" />
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-300 max-w-[68px] truncate">
                    {f.name.split(' ').slice(-1)[0]}
                  </span>
                </button>
              ))}

            {/* Empty Story row hint when there are no mutual friends or stories yet */}
            {stories.length === 0 && friends.length === 0 && (
              <div className="flex items-center self-center px-3 py-2 rounded-2xl bg-white/[0.03] border border-dashed border-white/10 text-[11px] text-slate-400 max-w-[260px]">
                Chưa có Story nào từ Bạn bè. Follow lẫn nhau để thấy vòng xanh Story của nhau!
              </div>
            )}
          </div>
        </section>

        {/* System Rows (TikTok Inbox Standard) */}
        {!searchQuery && (
          <section className="divide-y divide-white/[0.05] border-b border-white/[0.07]">
            {/* 1. Những Follower mới */}
            <button
              type="button"
              onClick={() => setSystemSheet('followers')}
              className="w-full flex items-center gap-3.5 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
            >
              <div className="w-12 h-12 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-300 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-white">Những Follower mới</div>
                <div className="text-xs text-slate-400 truncate">
                  {newFollowers.length > 0
                    ? `${newFollowers.length} người đang theo dõi bạn`
                    : 'Chưa có người theo dõi mới'}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>

            {/* 2. Hoạt động */}
            <button
              type="button"
              onClick={() => setSystemSheet('activity')}
              className="w-full flex items-center gap-3.5 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
            >
              <div className="w-12 h-12 rounded-full bg-pink-500/20 border border-pink-400/35 text-pink-300 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-white">Hoạt động</div>
                <div className="text-xs text-slate-400 truncate">
                  {myActivity.length > 0
                    ? myActivity[0].text
                    : 'Lượt thích và bình luận mới trên bài đăng'}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>

            {/* 3. Thông báo hệ thống */}
            <button
              type="button"
              onClick={() => setSystemSheet('notices')}
              className="w-full flex items-center gap-3.5 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
            >
              <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-400/35 text-amber-300 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-white">Thông báo hệ thống</div>
                <div className="text-xs text-slate-400 truncate">
                  {systemNotices.length > 0
                    ? systemNotices[0].content
                    : 'Cập nhật học tập, cảnh báo chuỗi & cộng đồng'}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>

            {/* 4. Trợ lý Max10 AI */}
            <button
              type="button"
              onClick={() =>
                aiConv ? openConversation(aiConv.id) : openConversation('conv-max10-ai')
              }
              className="w-full flex items-center gap-3.5 px-4 sm:px-5 py-3 hover:bg-[#00f59b]/[0.06] transition-colors cursor-pointer text-left"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#00f59b] via-[#00f0ff] to-[#3b82f6] text-[#050814] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(0,245,155,0.4)]">
                <Bot className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white">Trợ lý Max10 AI</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-[#00f59b]/15 text-[#00f59b] text-[10px] font-bold">
                    AI
                  </span>
                </div>
                <div className="text-xs text-slate-400 truncate">
                  {aiConv?.lastMessageText || 'Sẵn sàng giải bài và vẽ sơ đồ SVG 24/7'}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
            </button>
          </section>
        )}

        {/* Personal & Group Chats List */}
        <section className="py-2">
          <div className="px-4 sm:px-5 py-1.5 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tin nhắn &amp; Nhóm chat ({listConversations.length})
            </span>
            <button
              type="button"
              onClick={() => setShowBubblePicker(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              <Paintbrush className="w-3 h-3" />
              <span>Bong bóng chat</span>
            </button>
          </div>

          {loadingInbox ? (
            <div className="py-12 flex items-center justify-center gap-2 text-slate-400 text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Đang tải Hộp thư...</span>
            </div>
          ) : listConversations.length === 0 ? (
            <div className="py-12 text-center px-6 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center text-cyan-300">
                <Users className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-200 max-w-sm mx-auto leading-relaxed">
                {searchQuery
                  ? 'Không tìm thấy cuộc trò chuyện nào phù hợp.'
                  : 'Chưa có bạn bè. Hãy tìm kiếm và Follow lẫn nhau để bắt đầu nhắn tin & cày chuỗi!'}
              </p>
              {!searchQuery && (
                <button
                  type="button"
                  onClick={() => setShowAddFriendModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-xs font-bold cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Tìm kiếm &amp; Follow bạn bè</span>
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {listConversations.map((conv) => {
                const s = streaksMap[conv.id];
                const isLost = s?.state === 'lost';
                const isConvFounder =
                  conv.type === 'direct' &&
                  (conv.memberIds.includes(ADMIN_FOUNDER_ID) ||
                    isFounderIdentity(conv.name, undefined, conv.memberIds[0]));
                const isOfficialGroup =
                  conv.id === OFFICIAL_COMMUNITY_GROUP_ID || Boolean(conv.isOfficial);
                const isPinnedConv = Boolean(conv.pinned || isConvFounder || isOfficialGroup);
                return (
                  <div
                    key={conv.id}
                    className={`flex items-center gap-3 px-4 sm:px-5 py-3 hover:bg-white/[0.04] transition-colors ${
                      isLost
                        ? 'bg-rose-950/15'
                        : isConvFounder || isOfficialGroup
                        ? 'bg-amber-950/10'
                        : ''
                    }`}
                  >
                    {/* Tapping avatar opens chat directly */}
                    {isConvFounder ? (
                      <button
                        type="button"
                        onClick={() => openConversation(conv.id)}
                        className="cursor-pointer shrink-0 pt-1"
                        aria-label={`Mở chat với ${conv.name}`}
                      >
                        <FounderCrownAvatar
                          avatarUrl={conv.avatar}
                          name={conv.name}
                          sizeClass="w-12 h-12"
                          textSizeClass="text-base"
                          isFounder={true}
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openConversation(conv.id)}
                        className={`relative w-12 h-12 rounded-full flex items-center justify-center font-bold text-white shrink-0 overflow-hidden cursor-pointer bg-gradient-to-br ${
                          isOfficialGroup
                            ? 'from-amber-400 via-yellow-500 to-orange-500 text-[#050814] shadow-[0_0_16px_rgba(251,191,36,0.4)]'
                            : conv.type === 'group'
                            ? 'from-violet-600 to-fuchsia-600'
                            : getAvatarGradient(conv.id)
                        }`}
                        aria-label={`Mở chat với ${conv.name}`}
                      >
                        {isOfficialGroup ? (
                          <Shield className="w-5 h-5" />
                        ) : conv.type === 'group' ? (
                          <Users className="w-5 h-5" />
                        ) : conv.avatar ? (
                          <img
                            src={conv.avatar}
                            alt={conv.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          getInitial(conv.name)
                        )}
                        {conv.type === 'direct' && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#00f59b] border-2 border-[#05070e]" />
                        )}
                      </button>
                    )}

                    {/* Tapping name/preview opens chat directly */}
                    <button
                      type="button"
                      onClick={() => openConversation(conv.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                        <span
                          className={`text-sm font-bold truncate max-w-[175px] sm:max-w-[260px] ${
                            isConvFounder || isOfficialGroup ? 'text-amber-200' : 'text-white'
                          }`}
                        >
                          {conv.name}
                        </span>
                        {isConvFounder && <FounderAdminBadge compact />}
                        {isPinnedConv && !isOfficialGroup && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[9.5px] font-bold">
                            📌 Cố định
                          </span>
                        )}
                        {isOfficialGroup && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[9.5px] font-bold">
                            🔒 Chính thức
                          </span>
                        )}
                        {conv.type === 'group' && !isOfficialGroup && (
                          <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 text-[9.5px] font-bold">
                            Nhóm
                          </span>
                        )}
                        {renderStreakBadge(conv, s)}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <p className="text-xs text-slate-400 truncate flex-1">
                          {conv.lastMessageText || 'Chưa có tin nhắn'}
                        </p>
                        {conv.lastMessageAt && (
                          <span className="text-[10px] text-slate-500 shrink-0 whitespace-nowrap">
                            · {formatRelativeTimeVi(conv.lastMessageAt)}
                          </span>
                        )}
                      </div>
                    </button>

                    {/* Inline Recover Streak Button when broken */}
                    {isLost && s ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRecoverTarget({
                            convId: conv.id,
                            name: conv.name,
                            streak: s,
                          });
                        }}
                        className="shrink-0 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap shadow-[0_0_12px_rgba(244,63,94,0.4)] hover:brightness-110"
                      >
                        Khôi phục chuỗi
                      </button>
                    ) : (
                      <ChevronRight
                        onClick={() => openConversation(conv.id)}
                        className="w-4 h-4 text-slate-600 shrink-0 cursor-pointer"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
      )}

      {/* Quick Start LIVE Room Modal (Webcam / Screen Share / Audio Study Board) */}
      {showStartLiveModal && (
        <div
          className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowStartLiveModal(false)}
        >
          <form
            onSubmit={handleLaunchLive}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0b101d] border border-rose-400/45 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#ff59a7] animate-pulse" />
                <span>Mở phòng học trực tiếp / Phát LIVE</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowStartLiveModal(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 px-3 py-2 text-[11px] text-amber-200 font-semibold">
              ✨ Duy trì phát LIVE nhận tự động <strong>+10 XP mỗi 5 phút</strong> &amp; nhận quà XP trực tiếp từ bạn bè!
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Tiêu đề buổi LIVE
              </label>
              <input
                type="text"
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder={`VD: Ôn thi giữa kỳ ${liveSubjectTag} cùng mình!`}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Chủ đề môn học
              </label>
              <div className="flex flex-wrap gap-1.5">
                {['#Toán9', '#VậtLý', '#HóaHọc', '#TiếngAnh', '#NgữVăn', '#HọcCùngNhau'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setLiveSubjectTag(tag)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                      liveSubjectTag === tag
                        ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Chế độ phát
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'camera' as const, label: 'Webcam', icon: Video },
                  { id: 'screen' as const, label: 'Màn hình', icon: Monitor },
                  { id: 'audio' as const, label: 'Bảng học', icon: Radio },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = liveCaptureMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLiveCaptureMode(opt.id)}
                      className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1 text-[11px] font-bold cursor-pointer transition-all ${
                        active
                          ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                          : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={startingLive}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#ff2e93] to-rose-600 text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_22px_rgba(255,46,147,0.45)] disabled:opacity-50"
            >
              <Radio className="w-4 h-4" />
              <span>{startingLive ? 'Đang khởi tạo phòng LIVE...' : 'Bắt đầu phát LIVE ngay'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Search & Follow Users Modal (Mutual Follow = Friends) */}
      {showAddFriendModal && (
        <div
          className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowAddFriendModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0b101d] border border-white/15 p-5 space-y-4 shadow-2xl max-h-[82vh] flex flex-col"
          >
            <div className="flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-cyan-300" />
                <span>Tìm kiếm &amp; Follow bạn bè</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddFriendModal(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="shrink-0 space-y-2">
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-white/[0.06] border border-white/12 focus-within:border-cyan-400">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={newFriendQuery}
                  onChange={(e) => setNewFriendQuery(e.target.value)}
                  placeholder="Tìm theo tên hoặc @handle học sinh..."
                  className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Cơ chế chuẩn TikTok: Khi hai bạn <strong>Follow lẫn nhau</strong>, hai người sẽ chính thức trở thành <strong>Bạn bè</strong> để nhắn tin, xem Story và cày chuỗi 🔥 (0d → 1d).
              </p>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {searchingUsers ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  <span>Đang tìm người dùng...</span>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="py-8 px-4 text-center space-y-1.5">
                  <p className="text-xs font-semibold text-slate-300">
                    {newFriendQuery.trim()
                      ? 'Không tìm thấy học sinh nào khớp với từ khóa.'
                      : 'Hiện chưa có tài khoản học sinh nào khác đăng ký.'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Khi bạn bè của bạn đăng nhập vào Max10 AI, họ sẽ xuất hiện tại đây để bạn Follow!
                  </p>
                </div>
              ) : (
                searchResults.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarGradient(
                          u.id
                        )} flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden`}
                      >
                        {u.avatar ? (
                          <img
                            src={u.avatar}
                            alt={u.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          getInitial(u.name)
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-bold text-white truncate">{u.name}</span>
                          {isFounderIdentity(u.name, u.role, u.id) && (
                            <FounderAdminBadge compact />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {u.handle} · {u.grade || 'Lớp 9'}
                        </div>
                      </div>
                    </div>

                    {u.id === ADMIN_FOUNDER_ID ? (
                      <span
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold shrink-0 select-none"
                        title="Kết nối mặc định với Admin (Không thể hủy/chặn)"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Bạn bè (Admin)</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleFollowSearchResult(u.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0 transition-all ${
                          u.isFriend
                            ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                            : u.isFollowing
                            ? 'bg-white/10 border border-white/20 text-slate-200'
                            : u.followsMe
                            ? 'bg-gradient-to-r from-[#00f0ff] to-[#00f59b] text-[#050814]'
                            : 'bg-[#ff2e93] text-white'
                        }`}
                      >
                        {u.isFriend
                          ? 'Bạn bè'
                          : u.isFollowing
                          ? 'Đang follow'
                          : u.followsMe
                          ? 'Follow lại'
                          : 'Follow'}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateGroupModal && (
        <div
          className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowCreateGroupModal(false)}
        >
          <form
            onSubmit={handleCreateGroup}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0b101d] border border-white/15 p-5 space-y-4 shadow-2xl max-h-[85vh] flex flex-col"
          >
            <div className="flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#00f59b]" />
                <span>Tạo Nhóm chat mới</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateGroupModal(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="shrink-0">
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Tên nhóm học tập / thảo luận
              </label>
              <input
                type="text"
                required
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Ví dụ: Đội tuyển Toán - Lý 9A"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.06] border border-white/12 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00f59b]"
              />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
              <div className="text-xs font-semibold text-slate-300 mb-1">
                Chọn Bạn bè tham gia ({selectedMemberIds.length} đã chọn)
              </div>
              {filteredFriendsForModal.length === 0 ? (
                <div className="py-8 px-4 text-center rounded-2xl bg-white/[0.03] border border-dashed border-white/10 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-300">
                    Chưa có Bạn bè nào để thêm vào nhóm.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Hãy tìm kiếm và Follow lẫn nhau trước khi lập nhóm học tập nhé!
                  </p>
                </div>
              ) : null}
              {filteredFriendsForModal.map((f) => {
                const checked = selectedMemberIds.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() =>
                      setSelectedMemberIds((prev) =>
                        prev.includes(f.id) ? prev.filter((id) => id !== f.id) : [...prev, f.id]
                      )
                    }
                    className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-all cursor-pointer ${
                      checked
                        ? 'bg-[#00f59b]/12 border-[#00f59b]/50'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full bg-gradient-to-br ${getAvatarGradient(
                          f.id
                        )} flex items-center justify-center text-white text-xs font-bold shrink-0`}
                      >
                        {getInitial(f.name)}
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-sm font-bold text-white truncate">{f.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {f.handle} · {f.grade || 'Lớp 9'}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#00f59b] border-[#00f59b] text-[#050814]'
                          : 'border-white/30'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={creatingGroup || !newGroupName.trim() || selectedMemberIds.length === 0}
              className="shrink-0 w-full py-3 rounded-2xl bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-sm font-bold cursor-pointer disabled:opacity-45"
            >
              {creatingGroup ? 'Đang tạo nhóm...' : `Tạo Nhóm (${selectedMemberIds.length + 1} thành viên)`}
            </button>
          </form>
        </div>
      )}

      {/* System Sheets: Followers / Activity / Notices */}
      {systemSheet && (
        <div
          className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSystemSheet(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#0b101d] border border-white/15 p-5 space-y-4 shadow-2xl max-h-[82vh] flex flex-col"
          >
            <div className="flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold text-white">
                {systemSheet === 'followers'
                  ? 'Những Follower mới'
                  : systemSheet === 'activity'
                  ? 'Hoạt động gần đây'
                  : 'Thông báo hệ thống'}
              </h3>
              <button
                type="button"
                onClick={() => setSystemSheet(null)}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
              {systemSheet === 'followers' &&
                (inboxFollowers.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    Chưa có ai theo dõi bạn. Hãy tìm kiếm và Follow lẫn nhau để trở thành Bạn bè nhé!
                  </p>
                ) : (
                  inboxFollowers.map((fl) => (
                    <div
                      key={fl.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/10"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarGradient(
                            fl.id
                          )} flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden`}
                        >
                          {fl.avatar ? (
                            <img
                              src={fl.avatar}
                              alt={fl.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            getInitial(fl.name)
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-sm font-bold text-white truncate">{fl.name}</span>
                            {isFounderIdentity(fl.name, fl.role, fl.id) && (
                              <FounderAdminBadge compact />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {fl.handle} · {formatRelativeTimeVi(fl.createdAt)}
                          </div>
                        </div>
                      </div>
                      {fl.id === ADMIN_FOUNDER_ID ? (
                        <span
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold shrink-0 select-none"
                          title="Kết nối mặc định với Admin (Không thể hủy/chặn)"
                        >
                          <Lock className="w-3 h-3" />
                          <span>Bạn bè (Admin)</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleFollowSearchResult(fl.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0 ${
                            fl.isFriend
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : 'bg-gradient-to-r from-[#ff2e93] to-rose-500 text-white'
                          }`}
                        >
                          {fl.isFriend ? 'Bạn bè' : 'Follow lại'}
                        </button>
                      )}
                    </div>
                  ))
                ))}

              {systemSheet === 'activity' &&
                (myActivity.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    Chưa có lượt thả tim hoặc bình luận mới nào.
                  </p>
                ) : (
                  myActivity.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-start gap-2.5"
                    >
                      <Heart className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-200 leading-relaxed">{item.text}</p>
                        <span className="text-[10px] text-slate-500">
                          {formatRelativeTimeVi(item.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))
                ))}

              {systemSheet === 'notices' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSystemSheet(null);
                      setShowLegacyCommunity(true);
                    }}
                    className="w-full p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/35 text-cyan-200 text-xs font-bold flex items-center justify-between gap-2 cursor-pointer hover:bg-cyan-500/20"
                  >
                    <span>Mở phòng Cộng đồng nâng cao (Gọi thoại / Thách đấu)</span>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </button>
                  {systemNotices.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-300 truncate">
                          {p.authorName}
                        </span>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {formatRelativeTimeVi(p.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">{p.content}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSystemSheet(null);
                          onJumpToHomeFeed();
                        }}
                        className="text-[11px] font-bold text-[#00f0ff] hover:underline cursor-pointer"
                      >
                        Xem trên Trang chủ →
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-[10060] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm h-[76vh] max-h-[680px] rounded-3xl overflow-hidden border border-white/15 flex flex-col justify-between p-5 shadow-2xl"
            style={{
              background:
                activeStory.gradientBg ||
                'linear-gradient(145deg, #064e3b 0%, #0f172a 50%, #9f1239 100%)',
            }}
          >
            <div className="flex items-center justify-between gap-2 z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden">
                  {activeStory.authorAvatar ? (
                    <img
                      src={activeStory.authorAvatar}
                      alt={activeStory.authorName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    getInitial(activeStory.authorName)
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">
                    {activeStory.authorName}
                  </div>
                  <div className="text-[11px] text-white/75">
                    {formatRelativeTimeVi(activeStory.createdAt)} · 24h
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center text-center px-2">
              {activeStory.type === 'svg' && activeStory.svgMarkup ? (
                <img
                  src={encodeSvgToDataUrl(activeStory.svgMarkup)}
                  alt={activeStory.content}
                  className="max-h-full rounded-2xl"
                />
              ) : (
                <p className="font-display text-2xl font-bold text-white leading-snug break-words drop-shadow">
                  {activeStory.content}
                </p>
              )}
            </div>

            <div className="space-y-2 z-10">
              {activeStory.reactions.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-white/90">
                  <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                  <span>{activeStory.reactions.length} cảm xúc</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 bg-black/35 backdrop-blur-md rounded-full px-3 py-2">
                {['❤️', '🔥', '👏', '😂', '🎯'].map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => {
                      onReactStory(activeStory.id, emo);
                      onNotify(`Đã thả ${emo} vào Story của ${activeStory.authorName}!`);
                    }}
                    className="text-xl hover:scale-125 transition-transform cursor-pointer"
                  >
                    {emo}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {showCreateStory && (
        <div
          className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowCreateStory(false)}
        >
          <form
            onSubmit={handlePublishStory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#0b101d] border border-white/15 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white">
                Đăng Story học tập (24h)
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateStory(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              className="h-44 rounded-2xl p-4 flex items-center justify-center text-center"
              style={{ background: storyGradient }}
            >
              <textarea
                rows={4}
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder="Hôm nay bạn đã ôn xong bài gì rồi?..."
                className="w-full bg-transparent text-white text-center font-bold text-lg placeholder-white/60 focus:outline-none resize-none"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 tt-no-scrollbar">
              {TEXT_CARD_GRADIENTS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setStoryGradient(g.css)}
                  className={`w-9 h-9 rounded-full shrink-0 border-2 cursor-pointer ${
                    storyGradient === g.css ? 'border-[#00f59b] scale-105' : 'border-white/20'
                  }`}
                  style={{ background: g.css }}
                  aria-label={g.label}
                />
              ))}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Đăng Story</span>
            </button>
          </form>
        </div>
      )}

      {/* Bubble Picker Modal (List View) */}
      {showBubblePicker && (
        <div
          className="fixed inset-0 z-[10060] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowBubblePicker(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[82vh] flex flex-col rounded-3xl bg-[#0b101d] border border-white/15 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Paintbrush className="w-4 h-4 text-cyan-300" />
                <span>16 Bong bóng Chat (XP &amp; Pro/Premium)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowBubblePicker(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {CHAT_BUBBLE_STYLES.map((style) => {
                const unlocked = hasBubbleAccess(style, inventory, currentUser?.plan, isSupremeAdmin);
                const active = inventory.activeBubbleStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => handleSelectBubbleStyle(style.id)}
                    className={`w-full text-left p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      active
                        ? 'border-[#00f59b] bg-[#00f59b]/10'
                        : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                        <span>{style.name}</span>
                        {style.tier === 'premium' && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px] font-extrabold">
                            PREMIUM
                          </span>
                        )}
                        {style.tier === 'pro' && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-400/20 text-cyan-300 text-[9px] font-extrabold">
                            PRO
                          </span>
                        )}
                        {active && <Check className="w-3.5 h-3.5 text-[#00f59b]" />}
                      </div>
                      <div className="text-[11px] text-slate-400">{style.description}</div>
                    </div>
                    <span className={`px-2.5 py-1 text-[10px] font-bold shrink-0 ${style.previewClass}`}>
                      {unlocked
                        ? 'Chọn'
                        : style.tier === 'premium'
                        ? 'Premium'
                        : style.tier === 'pro'
                        ? 'Pro'
                        : `${style.priceXp} XP`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Streak Recovery Modal (List View) */}
      {recoverTarget && (
        <div
          className="fixed inset-0 z-[10060] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setRecoverTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#0b101d] border border-orange-400/35 p-6 text-center space-y-4 shadow-2xl"
          >
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-[0_0_24px_rgba(249,115,22,0.5)]">
              <Flame className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Khôi phục chuỗi với {recoverTarget.name}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Hồi sinh chuỗi lửa <strong className="text-orange-300">{recoverTarget.streak.lostDaysBackup || 1} ngày</strong> (Tổng số lần mất: {recoverTarget.streak.lostCount || 1} lần).
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleRecoverStreak('card')}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Dùng Thẻ Khôi Phục Chuỗi (Đang có: {inventory.recoveryCards})
              </button>
              <button
                type="button"
                onClick={() => handleRecoverStreak('xp')}
                className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold cursor-pointer"
              >
                Dùng 200 XP để khôi phục
              </button>
              <button
                type="button"
                onClick={() => setRecoverTarget(null)}
                className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Để sau
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
