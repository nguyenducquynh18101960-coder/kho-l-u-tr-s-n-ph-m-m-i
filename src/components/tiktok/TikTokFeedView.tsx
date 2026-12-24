import React, { useMemo, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Sparkles,
  Plus,
  Check,
  Radio,
  Users,
  X,
  Send,
  UserCheck,
  Play,
  Download,
  Pin,
} from 'lucide-react';
import {
  ADMIN_FOUNDER_ID,
  SocialFeedPost,
  SocialFollowEdge,
  LivestreamRoom,
  encodeSvgToDataUrl,
  formatRelativeTimeVi,
  getFilterCssById,
  isFounderIdentity,
} from '../../data/tiktokHubStore';
import { ChristmasSnowfall } from '../chatgpt/ChristmasSnowAndGift';
import { FounderAdminBadge, FounderCrownAvatar } from './AdminIdentityBadge';
import { IndexedDbImage, IndexedDbVideo } from './IndexedDbMedia';

interface TikTokFeedViewProps {
  posts: SocialFeedPost[];
  follows: SocialFollowEdge[];
  livestreams: LivestreamRoom[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onToggleFollow: (targetId: string) => void;
  onAskAiForPost: (post: SocialFeedPost) => void;
  onOpenCreate: (mode?: 'text' | 'image' | 'video' | 'live') => void;
  onJoinLive: (room: LivestreamRoom) => void;
  onNotify: (msg: string) => void;
  onOpenTutor?: () => void;
  initialMode?: 'for_you' | 'following' | 'live';
  lockMode?: 'friends_only' | 'discover_all';
}

export const TikTokFeedView: React.FC<TikTokFeedViewProps> = ({
  posts,
  follows,
  livestreams,
  currentUserId,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onToggleFollow,
  onAskAiForPost,
  onOpenCreate,
  onJoinLive,
  onNotify,
  onOpenTutor,
  initialMode = 'for_you',
  lockMode,
}) => {
  const [feedMode, setFeedMode] = useState<'for_you' | 'following' | 'live'>(
    lockMode === 'friends_only' ? 'following' : initialMode
  );
  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  const activeCommentPost = useMemo(
    () => posts.find((p) => p.id === commentPostId) || null,
    [posts, commentPostId]
  );

  const followingSet = useMemo(() => {
    const s = new Set<string>();
    follows.forEach((f) => {
      if (f.followerId === currentUserId) s.add(f.targetId);
    });
    return s;
  }, [follows, currentUserId]);

  const followersSet = useMemo(() => {
    const s = new Set<string>();
    follows.forEach((f) => {
      if (f.targetId === currentUserId) s.add(f.followerId);
    });
    return s;
  }, [follows, currentUserId]);

  const visiblePosts = useMemo(() => {
    if (lockMode === 'friends_only') {
      // Strictly mutual friends (Follow qua lại) + Admin + self
      return posts.filter(
        (p) =>
          p.authorId === currentUserId ||
          p.authorId === ADMIN_FOUNDER_ID ||
          (followingSet.has(p.authorId) && followersSet.has(p.authorId))
      );
    }
    if (feedMode === 'following') {
      return posts.filter((p) => followingSet.has(p.authorId) || p.authorId === currentUserId);
    }
    return posts;
  }, [posts, feedMode, lockMode, followingSet, followersSet, currentUserId]);

  const handleShare = (post: SocialFeedPost) => {
    const text = `${post.authorName}: ${post.content}`;
    navigator?.clipboard?.writeText(text).catch(() => {});
    onNotify('Đã sao chép nội dung bài đăng để chia sẻ!');
  };

  const handleDownloadSvg = (svgMarkup: string, id: string) => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `max10-so-do-${id}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Đã tải sơ đồ SVG về máy!');
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPost || !commentInput.trim()) return;
    onAddComment(activeCommentPost.id, commentInput.trim());
    setCommentInput('');
  };

  const renderFollowStateButton = (authorId: string) => {
    if (authorId === currentUserId) return null;
    if (authorId === ADMIN_FOUNDER_ID) {
      return (
        <span
          className="mt-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/55 text-amber-200 text-[10px] font-bold whitespace-nowrap select-none"
          title="Kết nối mặc định với Admin (Không thể hủy/chặn)"
        >
          <UserCheck className="w-3 h-3" />
          <span>Bạn bè · Admin</span>
        </span>
      );
    }
    const isFollowing = followingSet.has(authorId);
    const followsMe = followersSet.has(authorId);
    const isFriends = isFollowing && followsMe;

    if (isFriends) {
      return (
        <button
          type="button"
          onClick={() => onToggleFollow(authorId)}
          className="mt-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-bold cursor-pointer whitespace-nowrap"
          title="Hai bạn đã theo dõi nhau"
        >
          <UserCheck className="w-3 h-3" />
          <span>Bạn bè</span>
        </button>
      );
    }

    if (isFollowing) {
      return (
        <button
          type="button"
          onClick={() => onToggleFollow(authorId)}
          className="-mt-2.5 relative z-10 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white text-white flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-90"
          title="Đang follow (bấm để bỏ)"
          aria-label="Đang follow"
        >
          <Check className="w-3 h-3 stroke-[3]" />
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onToggleFollow(authorId)}
        className="-mt-2.5 relative z-10 w-5 h-5 rounded-full bg-[#FE2C55] border-2 border-white text-white flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-90 hover:scale-110"
        title={followsMe ? 'Follow lại' : 'Theo dõi tác giả'}
        aria-label={followsMe ? 'Follow lại' : 'Theo dõi'}
      >
        <Plus className="w-3 h-3 stroke-[3]" />
      </button>
    );
  };

  return (
    <div className="relative w-full h-full bg-[#f6f8fc] text-slate-900 overflow-hidden">
      {/* Subtle Christmas Snowfall on Feed */}
      <ChristmasSnowfall isDark={false} />

      {/* Top Feed Mode Switcher (TikTok Light Mode) */}
      {lockMode !== 'friends_only' && (
        <div className="absolute top-3 inset-x-0 z-20 flex items-center justify-between pointer-events-none px-3 sm:px-5">
          <div className="w-10 sm:w-28 shrink-0" />
          <div className="pointer-events-auto flex items-center gap-4 px-4 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm">
            {lockMode !== 'discover_all' && (
              <>
                <button
                  type="button"
                  onClick={() => setFeedMode('following')}
                  className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    feedMode === 'following'
                      ? 'text-slate-900 underline decoration-2 decoration-slate-900 underline-offset-8'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Đang follow
                </button>
                <span className="text-slate-300 text-xs">|</span>
              </>
            )}
            <button
              type="button"
              onClick={() => setFeedMode('for_you')}
              className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                feedMode === 'for_you'
                  ? 'text-slate-900 underline decoration-2 decoration-[#FE2C55] underline-offset-8'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {lockMode === 'discover_all' ? 'Video Khám phá' : 'Dành cho bạn'}
            </button>
            <span className="text-slate-300 text-xs">|</span>
            <button
              type="button"
              onClick={() => setFeedMode('live')}
              className={`inline-flex items-center gap-1 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                feedMode === 'live'
                  ? 'text-[#FE2C55] underline decoration-2 decoration-[#FE2C55] underline-offset-8'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>LIVE</span>
              {livestreams.length > 0 && (
                <span className="text-[11px] font-bold text-[#FE2C55] tabular-nums">
                  ({livestreams.length})
                </span>
              )}
            </button>
          </div>
          <div className="pointer-events-auto flex items-center justify-end w-auto sm:w-28 shrink-0">
            {onOpenTutor && (
              <button
                type="button"
                onClick={onOpenTutor}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-emerald-50 border border-emerald-300 text-emerald-700 text-xs font-extrabold shadow-sm cursor-pointer whitespace-nowrap transition-colors"
                title="Mở Gia sư AI THCS"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Gia sư AI</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* LIVE Rooms Grid (Light Mode) */}
      {feedMode === 'live' ? (
        <div className="w-full h-full overflow-y-auto pt-20 pb-24 px-4 sm:px-8 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Phòng Livestream Học tập
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Học nhóm trực tiếp, giải đề cùng bạn bè và tương tác theo thời gian thực.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCreate('live')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-bold shadow-md cursor-pointer hover:brightness-105 active:scale-95 transition-all"
            >
              <Radio className="w-4 h-4" />
              <span>Bắt đầu Livestream</span>
            </button>
          </div>

          {livestreams.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-4 shadow-xs">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
                <Radio className="w-8 h-8 text-rose-500" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900">Hiện chưa có phiên LIVE nào</h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Hãy là người đầu tiên mở phòng học trực tiếp để ôn bài, vẽ sơ đồ hoặc trò chuyện cùng cộng đồng Max10 AI!
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCreate('live')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-sky-600 text-white text-sm font-bold cursor-pointer active:scale-95 transition-transform shadow-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Mở phòng LIVE ngay</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {livestreams.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onJoinLive(room)}
                  className="group relative text-left rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-rose-400 shadow-xs hover:shadow-md transition-all cursor-pointer p-5 min-h-[220px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-rose-500 text-white text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-600 font-semibold tabular-nums">
                      <Users className="w-3.5 h-3.5 text-sky-600" />
                      {room.viewerIds.length}
                    </span>
                  </div>
                  <div className="space-y-1.5 my-4">
                    <div className="text-xs font-bold text-sky-700">{room.subjectTag}</div>
                    <h3 className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-rose-600 transition-colors">
                      {room.title}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-500 to-sky-500 text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden">
                        {room.hostAvatar ? (
                          <img src={room.hostAvatar} alt={room.hostName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          room.hostName.trim().slice(0, 1).toUpperCase()
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-800 truncate">{room.hostName}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-semibold tabular-nums">
                      {room.likeCount} tim
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : visiblePosts.length === 0 ? (
        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center">
            <Users className="w-8 h-8 text-sky-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Chưa có bài đăng nào ở mục này</h2>
          <p className="text-sm text-slate-500 max-w-sm">
            Hãy theo dõi thêm bạn bè ở mục Đề xuất hoặc bấm nút + để chia sẻ mẹo học tập đầu tiên nhé!
          </p>
          <button
            type="button"
            onClick={() => setFeedMode('for_you')}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-sky-600 text-white text-sm font-bold cursor-pointer shadow-sm"
          >
            Xem bảng tin Đề xuất
          </button>
        </div>
      ) : (
        /* Full-Screen Vertical Snap-Scroll Feed (Light Stage + Right Interaction Column) */
        <div className="w-full h-full overflow-y-auto tt-snap-feed tt-no-scrollbar">
          {visiblePosts.map((post) => {
            const liked = post.likes.includes(currentUserId);
            const saved = post.saves.includes(currentUserId);
            const filterCss = getFilterCssById(post.mediaFilter);
            const svgDataUrl = post.svgMarkup ? encodeSvgToDataUrl(post.svgMarkup) : '';

            return (
              <section
                key={post.id}
                className="tt-snap-item relative w-full h-full flex items-center justify-center bg-[#f6f8fc] overflow-hidden"
              >
                {/* Soft light ambient backdrop on desktop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden lg:block absolute inset-0 opacity-20 blur-3xl scale-110"
                  style={{
                    background:
                      post.type === 'text' && post.gradientBg
                        ? post.gradientBg
                        : 'radial-gradient(circle at 35% 40%, rgba(14,165,233,0.22), transparent 55%), radial-gradient(circle at 65% 65%, rgba(244,63,94,0.18), transparent 55%)',
                  }}
                />

                {/* Central Vertical Video Stage + External Right Action Rail on Desktop */}
                <div className="relative flex items-end gap-3 h-full w-full justify-center">
                <div className="relative w-full h-full lg:w-[440px] lg:h-[calc(100vh-116px)] lg:my-auto lg:rounded-3xl overflow-hidden bg-slate-900 lg:border lg:border-slate-200 lg:shadow-[0_20px_50px_rgba(15,23,42,0.16)]">
                  {/* Visual Content */}
                  {post.type === 'image' && (post.mediaId || post.mediaUrl) ? (
                    <IndexedDbImage
                      mediaId={post.mediaId}
                      fallbackUrl={post.mediaUrl}
                      alt={post.content}
                      referrerPolicy="no-referrer"
                      style={{ filter: filterCss }}
                      className="w-full h-full object-cover"
                    />
                  ) : post.type === 'video' && (post.mediaId || post.mediaUrl) ? (
                    <IndexedDbVideo
                      mediaId={post.mediaId}
                      fallbackUrl={post.mediaUrl}
                      controls
                      loop
                      playsInline
                      preload="metadata"
                      autoPauseOffscreen
                      style={{ filter: filterCss }}
                      className="w-full h-full"
                    />
                  ) : post.type === 'svg' && svgDataUrl ? (
                    <div className="w-full h-full bg-white flex flex-col items-center justify-center p-4 pb-28">
                      <img
                        src={svgDataUrl}
                        alt={post.content}
                        className="w-full max-h-[70vh] object-contain rounded-2xl border border-slate-200 bg-white shadow-xs"
                      />
                      {post.svgMarkup && (
                        <button
                          type="button"
                          onClick={() => handleDownloadSvg(post.svgMarkup!, post.id)}
                          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Tải sơ đồ SVG</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center p-8 pb-36 text-center"
                      style={{
                        background:
                          post.gradientBg ||
                          'linear-gradient(145deg, #041c1b 0%, #053d38 45%, #065f46 100%)',
                      }}
                    >
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug max-w-sm break-words drop-shadow-md">
                        {post.content}
                      </p>
                    </div>
                  )}

                  {/* Custom Overlay Text Sticker on image/video */}
                  {post.overlayText && (post.type === 'image' || post.type === 'video') && (
                    <div className="pointer-events-none absolute top-24 inset-x-6 flex justify-center z-10">
                      <span
                        className="px-4 py-2 rounded-xl bg-black/55 backdrop-blur-sm text-lg sm:text-xl font-extrabold text-center shadow-lg"
                        style={{ color: post.overlayColor || '#00f59b' }}
                      >
                        {post.overlayText}
                      </span>
                    </div>
                  )}

                  {/* Bottom Contrast Scrim for Post Info */}
                  <div className="pointer-events-none absolute bottom-0 inset-x-0 h-56 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-10" />

                  {/* Bottom-Left Author Info, Caption & Hashtags */}
                  <div className="absolute bottom-20 lg:bottom-6 left-4 right-20 z-20 space-y-2 text-white">
                    {post.pinned && (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-[10px] font-extrabold tracking-wide">
                        <Pin className="w-3 h-3" />
                        <span>ĐÃ GHIM</span>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-200">
                      <span className="font-bold text-sm text-white">@{post.authorName}</span>
                      {isFounderIdentity(post.authorName, post.authorRole, post.authorId) && (
                        <FounderAdminBadge compact />
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTimeVi(post.createdAt)}</span>
                      {post.authorRole === 'ai_tutor' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-cyan-300 font-semibold">Gia sư AI</span>
                        </>
                      )}
                    </div>

                    {post.type !== 'text' && (
                      <p className="text-sm text-slate-100 leading-relaxed line-clamp-3 break-words">
                        {post.content}
                      </p>
                    )}

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#00f0ff]">
                        {post.tags.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onAskAiForPost(post)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 text-xs font-bold backdrop-blur-md cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Nhờ Max10 AI giải thích bài này</span>
                    </button>
                  </div>

                  {/* Right Vertical Interaction Rail (inside frame on mobile, clean TikTok Light column beside frame on desktop) */}
                  <div className="absolute bottom-20 lg:hidden right-2.5 z-20 flex flex-col items-center gap-3.5">
                    <div className="flex flex-col items-center">
                      {isFounderIdentity(post.authorName, post.authorRole, post.authorId) ? (
                        <FounderCrownAvatar
                          avatarUrl={post.authorAvatar}
                          name={post.authorName}
                          sizeClass="w-11 h-11"
                          textSizeClass="text-sm"
                          isFounder={true}
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full p-0.5 bg-gradient-to-tr from-emerald-400 via-sky-400 to-rose-500">
                          <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                            {post.authorAvatar ? (
                              <img src={post.authorAvatar} alt={post.authorName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                            ) : (
                              post.authorName.trim().slice(0, 1).toUpperCase()
                            )}
                          </div>
                        </div>
                      )}
                      {renderFollowStateButton(post.authorId)}
                    </div>
                    <button type="button" onClick={() => onToggleLike(post.id)} className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer" aria-label="Thả tim">
                      <span className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border ${liked ? 'bg-rose-500/30 border-rose-400 text-rose-400' : 'bg-black/45 border-white/15 text-white'}`}>
                        <Heart className={`w-5 h-5 ${liked ? 'fill-rose-500' : ''}`} />
                      </span>
                      <span className="text-[11px] font-bold text-white tabular-nums">{post.likes.length}</span>
                    </button>
                    <button type="button" onClick={() => setCommentPostId(post.id)} className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer" aria-label="Bình luận">
                      <span className="w-11 h-11 rounded-full bg-black/45 border border-white/15 text-white flex items-center justify-center backdrop-blur-md">
                        <MessageCircle className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-white tabular-nums">{post.comments.length}</span>
                    </button>
                    <button type="button" onClick={() => onToggleSave(post.id)} className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer" aria-label="Lưu bài">
                      <span className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border ${saved ? 'bg-amber-500/30 border-amber-400 text-amber-300' : 'bg-black/45 border-white/15 text-white'}`}>
                        <Bookmark className={`w-5 h-5 ${saved ? 'fill-amber-300' : ''}`} />
                      </span>
                      <span className="text-[11px] font-bold text-white tabular-nums">{post.saves.length}</span>
                    </button>
                    <button type="button" onClick={() => handleShare(post)} className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer" aria-label="Chia sẻ">
                      <span className="w-11 h-11 rounded-full bg-black/45 border border-white/15 text-white flex items-center justify-center backdrop-blur-md">
                        <Share2 className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-white">Chia sẻ</span>
                    </button>
                    <button type="button" onClick={() => onAskAiForPost(post)} className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer" aria-label="Hỏi AI">
                      <span className="w-11 h-11 rounded-full bg-gradient-to-tr from-emerald-500 to-sky-500 text-white flex items-center justify-center shadow-md">
                        <Sparkles className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold text-emerald-300">Hỏi AI</span>
                    </button>
                  </div>
                </div>

                {/* Desktop External Right-Side Light TikTok Interaction Rail */}
                <div className="hidden lg:flex flex-col items-center gap-4 pb-6 my-auto self-end shrink-0">
                  <div className="flex flex-col items-center">
                    {isFounderIdentity(post.authorName, post.authorRole, post.authorId) ? (
                      <FounderCrownAvatar
                        avatarUrl={post.authorAvatar}
                        name={post.authorName}
                        sizeClass="w-12 h-12"
                        textSizeClass="text-base"
                        isFounder={true}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full p-0.5 bg-gradient-to-tr from-emerald-500 via-sky-500 to-rose-500 shadow-sm">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-slate-900 font-bold text-base overflow-hidden">
                          {post.authorAvatar ? (
                            <img src={post.authorAvatar} alt={post.authorName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            post.authorName.trim().slice(0, 1).toUpperCase()
                          )}
                        </div>
                      </div>
                    )}
                    {renderFollowStateButton(post.authorId)}
                  </div>

                  <button type="button" onClick={() => onToggleLike(post.id)} className="flex flex-col items-center gap-1 cursor-pointer active:scale-90 transition-transform" aria-label="Thả tim">
                    <span className={`w-12 h-12 rounded-full flex items-center justify-center border shadow-xs transition-colors ${liked ? 'bg-rose-50 border-rose-300 text-rose-500' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}`}>
                      <Heart className={`w-6 h-6 ${liked ? 'fill-rose-500' : ''}`} />
                    </span>
                    <span className="text-xs font-bold text-slate-700 tabular-nums">{post.likes.length}</span>
                  </button>

                  <button type="button" onClick={() => setCommentPostId(post.id)} className="flex flex-col items-center gap-1 cursor-pointer active:scale-90 transition-transform" aria-label="Bình luận">
                    <span className="w-12 h-12 rounded-full bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 flex items-center justify-center shadow-xs transition-colors">
                      <MessageCircle className="w-6 h-6" />
                    </span>
                    <span className="text-xs font-bold text-slate-700 tabular-nums">{post.comments.length}</span>
                  </button>

                  <button type="button" onClick={() => onToggleSave(post.id)} className="flex flex-col items-center gap-1 cursor-pointer active:scale-90 transition-transform" aria-label="Lưu bài">
                    <span className={`w-12 h-12 rounded-full flex items-center justify-center border shadow-xs transition-colors ${saved ? 'bg-amber-50 border-amber-300 text-amber-500' : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'}`}>
                      <Bookmark className={`w-6 h-6 ${saved ? 'fill-amber-400' : ''}`} />
                    </span>
                    <span className="text-xs font-bold text-slate-700 tabular-nums">{post.saves.length}</span>
                  </button>

                  <button type="button" onClick={() => handleShare(post)} className="flex flex-col items-center gap-1 cursor-pointer active:scale-90 transition-transform" aria-label="Chia sẻ">
                    <span className="w-12 h-12 rounded-full bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 flex items-center justify-center shadow-xs transition-colors">
                      <Share2 className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-bold text-slate-600">Chia sẻ</span>
                  </button>

                  <button type="button" onClick={() => onAskAiForPost(post)} className="flex flex-col items-center gap-1 cursor-pointer active:scale-90 transition-transform" aria-label="Hỏi AI">
                    <span className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-sky-500 text-white flex items-center justify-center shadow-md hover:brightness-105">
                      <Sparkles className="w-6 h-6" />
                    </span>
                    <span className="text-[11px] font-extrabold text-emerald-700">Hỏi AI</span>
                  </button>
                </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Comments Bottom Sheet / Side Drawer (Light Mode) */}
      {activeCommentPost && (
        <div
          className="fixed inset-0 z-[10050] bg-slate-900/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setCommentPostId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg h-[65vh] md:h-[560px] rounded-t-3xl md:rounded-3xl bg-white border border-slate-200 flex flex-col overflow-hidden shadow-2xl text-slate-900"
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Bình luận ({activeCommentPost.comments.length})
              </h3>
              <button
                type="button"
                onClick={() => setCommentPostId(null)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
                aria-label="Đóng bình luận"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5 bg-[#f8fafc]">
              {activeCommentPost.comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500">
                  <p className="font-semibold text-slate-700">Chưa có bình luận nào cho bài viết này.</p>
                  <p className="mt-1">Để lại góp ý hoặc đáp án của bạn nhé!</p>
                </div>
              ) : (
                activeCommentPost.comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-500 to-rose-500 text-white text-xs font-bold flex items-center justify-center shrink-0 overflow-hidden">
                      {c.authorAvatar ? (
                        <img src={c.authorAvatar} alt={c.authorName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        c.authorName.trim().slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1 bg-white border border-slate-200 rounded-2xl px-3.5 py-2 shadow-xs">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-slate-900">{c.authorName}</span>
                        <span className="text-slate-400">{formatRelativeTimeVi(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-slate-700 mt-0.5 break-words">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="p-3.5 border-t border-slate-200 flex items-center gap-2 bg-white"
            >
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Viết bình luận thảo luận..."
                className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-slate-100 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-400 focus:bg-white"
              />
              <button
                type="submit"
                className="w-11 h-11 rounded-full bg-gradient-to-tr from-emerald-600 to-sky-600 text-white flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-transform shadow-xs"
                aria-label="Gửi bình luận"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
