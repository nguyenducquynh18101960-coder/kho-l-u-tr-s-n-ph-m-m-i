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
          className="mt-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
        >
          <Check className="w-3 h-3" />
          <span>Đang follow</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onToggleFollow(authorId)}
        className={`mt-1.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer whitespace-nowrap shadow-md transition-transform active:scale-95 ${
          followsMe
            ? 'bg-gradient-to-r from-[#00f0ff] to-[#00f59b] text-[#050814]'
            : 'bg-[#ff2e93] text-white'
        }`}
      >
        {!followsMe && <Plus className="w-3 h-3" />}
        <span>{followsMe ? 'Follow lại' : 'Follow'}</span>
      </button>
    );
  };

  return (
    <div className="relative w-full h-full bg-[#05070e] overflow-hidden">
      {/* Subtle Christmas Snowfall on Home Feed */}
      <ChristmasSnowfall isDark={true} />

      {/* Top Feed Mode Switcher */}
      {lockMode !== 'friends_only' && (
        <div className="absolute top-3 inset-x-0 z-20 flex items-center justify-center pointer-events-none px-4">
          <div className="pointer-events-auto flex items-center gap-4 px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/10">
            {lockMode !== 'discover_all' && (
              <>
                <button
                  type="button"
                  onClick={() => setFeedMode('following')}
                  className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    feedMode === 'following'
                      ? 'text-white underline decoration-2 decoration-[#00f59b] underline-offset-8'
                      : 'text-slate-300/80 hover:text-white'
                  }`}
                >
                  Đang follow
                </button>
                <span className="text-white/25 text-xs">|</span>
              </>
            )}
            <button
              type="button"
              onClick={() => setFeedMode('for_you')}
              className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                feedMode === 'for_you'
                  ? 'text-white underline decoration-2 decoration-[#00f0ff] underline-offset-8'
                  : 'text-slate-300/80 hover:text-white'
              }`}
            >
              {lockMode === 'discover_all' ? 'Video Khám phá' : 'Đề xuất'}
            </button>
            <span className="text-white/25 text-xs">|</span>
            <button
              type="button"
              onClick={() => setFeedMode('live')}
              className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                feedMode === 'live'
                  ? 'text-[#ff59a7] underline decoration-2 decoration-[#ff2e93] underline-offset-8'
                  : 'text-slate-300/80 hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>LIVE</span>
              {livestreams.length > 0 && (
                <span className="text-[11px] font-bold text-[#ff59a7] tabular-nums">
                  ({livestreams.length})
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* LIVE Rooms Grid */}
      {feedMode === 'live' ? (
        <div className="w-full h-full overflow-y-auto pt-20 pb-24 px-4 sm:px-8 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Phòng Livestream Học tập
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Học nhóm trực tiếp, giải đề cùng bạn bè và tương tác theo thời gian thực.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCreate('live')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ff2e93] to-rose-600 text-white text-sm font-bold shadow-[0_0_24px_rgba(255,46,147,0.45)] cursor-pointer hover:brightness-110 active:scale-95 transition-all"
            >
              <Radio className="w-4 h-4" />
              <span>Bắt đầu Livestream</span>
            </button>
          </div>

          {livestreams.length === 0 ? (
            <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-10 text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-[#ff2e93]/15 border border-[#ff2e93]/30 flex items-center justify-center">
                <Radio className="w-8 h-8 text-[#ff2e93]" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Hiện chưa có phiên LIVE nào</h2>
                <p className="text-sm text-slate-400 max-w-md mx-auto">
                  Hãy là người đầu tiên mở phòng học trực tiếp để ôn bài, vẽ sơ đồ hoặc trò chuyện cùng cộng đồng Max10 AI!
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCreate('live')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-sm font-bold cursor-pointer active:scale-95 transition-transform"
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
                  className="group relative text-left rounded-2xl overflow-hidden bg-gradient-to-br from-[#071826] via-[#090d16] to-[#1e0b2b] border border-white/10 hover:border-[#ff2e93]/60 transition-all cursor-pointer p-5 min-h-[220px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#ff2e93] text-white text-[11px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-200 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-cyan-300" />
                      {room.viewerIds.length}
                    </span>
                  </div>
                  <div className="space-y-1.5 my-4">
                    <div className="text-xs font-semibold text-cyan-300">{room.subjectTag}</div>
                    <h3 className="text-base font-bold text-white line-clamp-2 group-hover:text-[#00f59b] transition-colors">
                      {room.title}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden">
                        {room.hostAvatar ? (
                          <img src={room.hostAvatar} alt={room.hostName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          room.hostName.trim().slice(0, 1).toUpperCase()
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-200 truncate">{room.hostName}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 tabular-nums">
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
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
            <Users className="w-8 h-8 text-cyan-300" />
          </div>
          <h2 className="text-xl font-bold text-white">Chưa có bài đăng nào ở mục này</h2>
          <p className="text-sm text-slate-400 max-w-sm">
            Hãy theo dõi thêm bạn bè ở mục Đề xuất hoặc bấm nút + để chia sẻ mẹo học tập đầu tiên nhé!
          </p>
          <button
            type="button"
            onClick={() => setFeedMode('for_you')}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-sm font-bold cursor-pointer"
          >
            Xem bảng tin Đề xuất
          </button>
        </div>
      ) : (
        /* Full-Screen Vertical Snap-Scroll Feed */
        <div className="w-full h-full overflow-y-auto tt-snap-feed tt-no-scrollbar">
          {visiblePosts.map((post) => {
            const liked = post.likes.includes(currentUserId);
            const saved = post.saves.includes(currentUserId);
            const filterCss = getFilterCssById(post.mediaFilter);
            const svgDataUrl = post.svgMarkup ? encodeSvgToDataUrl(post.svgMarkup) : '';

            return (
              <section
                key={post.id}
                className="tt-snap-item relative w-full h-full flex items-center justify-center bg-[#05070e] overflow-hidden"
              >
                {/* Ambient blurred backdrop on wide desktop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden lg:block absolute inset-0 opacity-25 blur-3xl scale-110"
                  style={{
                    background:
                      post.type === 'text' && post.gradientBg
                        ? post.gradientBg
                        : 'radial-gradient(circle at 35% 40%, rgba(0,240,255,0.3), transparent 55%), radial-gradient(circle at 65% 65%, rgba(255,46,147,0.28), transparent 55%)',
                  }}
                />

                {/* Central Portrait Stage (Full screen on mobile, crisp vertical frame on desktop) */}
                <div className="relative w-full h-full lg:w-[460px] lg:h-[calc(100vh-36px)] lg:my-4 lg:rounded-3xl overflow-hidden bg-[#090d16] lg:border lg:border-white/10 lg:shadow-[0_24px_64px_rgba(0,0,0,0.8)]">
                  {/* Visual Content */}
                  {post.type === 'image' && post.mediaUrl ? (
                    <img
                      src={post.mediaUrl}
                      alt={post.content}
                      referrerPolicy="no-referrer"
                      style={{ filter: filterCss }}
                      className="w-full h-full object-cover"
                    />
                  ) : post.type === 'video' && post.mediaUrl ? (
                    <video
                      src={post.mediaUrl}
                      controls
                      loop
                      playsInline
                      style={{ filter: filterCss }}
                      className="w-full h-full object-cover bg-black"
                    />
                  ) : post.type === 'svg' && svgDataUrl ? (
                    <div className="w-full h-full bg-[#050814] flex flex-col items-center justify-center p-4 pb-28">
                      <img
                        src={svgDataUrl}
                        alt={post.content}
                        className="w-full max-h-[70vh] object-contain rounded-2xl border border-cyan-400/20 bg-[#050814]"
                      />
                      {post.svgMarkup && (
                        <button
                          type="button"
                          onClick={() => handleDownloadSvg(post.svgMarkup!, post.id)}
                          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold cursor-pointer backdrop-blur-md"
                        >
                          <Download className="w-3.5 h-3.5 text-cyan-300" />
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

                  {/* Right Vertical Interaction Rail */}
                  <div className="absolute bottom-20 lg:bottom-6 right-2.5 z-20 flex flex-col items-center gap-4">
                    {/* Author Avatar + Follow / Follow lại / Bạn bè */}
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
                        <div className="w-12 h-12 rounded-full p-0.5 bg-gradient-to-tr from-[#00f59b] via-[#00f0ff] to-[#ff2e93] shadow-[0_0_16px_rgba(0,240,255,0.4)]">
                          <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-base overflow-hidden">
                            {post.authorAvatar ? (
                              <img
                                src={post.authorAvatar}
                                alt={post.authorName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              post.authorName.trim().slice(0, 1).toUpperCase()
                            )}
                          </div>
                        </div>
                      )}
                      {renderFollowStateButton(post.authorId)}
                    </div>

                    {/* Like */}
                    <button
                      type="button"
                      onClick={() => onToggleLike(post.id)}
                      className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer active:scale-90 transition-transform"
                      aria-label="Thả tim"
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border ${
                          liked
                            ? 'bg-[#ff2e93]/25 border-[#ff2e93]/60 text-[#ff2e93]'
                            : 'bg-black/45 border-white/15 text-white'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${liked ? 'fill-[#ff2e93]' : ''}`} />
                      </span>
                      <span className="text-[11px] font-bold text-white tabular-nums">
                        {post.likes.length}
                      </span>
                    </button>

                    {/* Comment */}
                    <button
                      type="button"
                      onClick={() => setCommentPostId(post.id)}
                      className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer active:scale-90 transition-transform"
                      aria-label="Bình luận"
                    >
                      <span className="w-11 h-11 rounded-full bg-black/45 border border-white/15 text-white flex items-center justify-center backdrop-blur-md">
                        <MessageCircle className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-white tabular-nums">
                        {post.comments.length}
                      </span>
                    </button>

                    {/* Save */}
                    <button
                      type="button"
                      onClick={() => onToggleSave(post.id)}
                      className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer active:scale-90 transition-transform"
                      aria-label="Lưu bài"
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border ${
                          saved
                            ? 'bg-amber-500/25 border-amber-400/60 text-amber-300'
                            : 'bg-black/45 border-white/15 text-white'
                        }`}
                      >
                        <Bookmark className={`w-5 h-5 ${saved ? 'fill-amber-300' : ''}`} />
                      </span>
                      <span className="text-[11px] font-bold text-white tabular-nums">
                        {post.saves.length}
                      </span>
                    </button>

                    {/* Share */}
                    <button
                      type="button"
                      onClick={() => handleShare(post)}
                      className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer active:scale-90 transition-transform"
                      aria-label="Chia sẻ"
                    >
                      <span className="w-11 h-11 rounded-full bg-black/45 border border-white/15 text-white flex items-center justify-center backdrop-blur-md">
                        <Share2 className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-white">Chia sẻ</span>
                    </button>

                    {/* Ask AI Tutor */}
                    <button
                      type="button"
                      onClick={() => onAskAiForPost(post)}
                      className="flex flex-col items-center gap-1 min-w-[44px] cursor-pointer active:scale-90 transition-transform"
                      aria-label="Hỏi Gia sư AI"
                    >
                      <span className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center shadow-[0_0_16px_rgba(0,245,155,0.45)]">
                        <Sparkles className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold text-[#00f59b]">Hỏi AI</span>
                    </button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Comments Bottom Sheet / Side Drawer */}
      {activeCommentPost && (
        <div
          className="fixed inset-0 z-[10050] bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setCommentPostId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full md:max-w-lg h-[65vh] md:h-[560px] rounded-t-3xl md:rounded-3xl bg-[#0b101d] border border-white/10 flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                Bình luận ({activeCommentPost.comments.length})
              </h3>
              <button
                type="button"
                onClick={() => setCommentPostId(null)}
                className="w-9 h-9 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                aria-label="Đóng bình luận"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
              {activeCommentPost.comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400">
                  <p>Chưa có bình luận nào cho bài viết này.</p>
                  <p className="mt-1 text-slate-500">Để lại góp ý hoặc đáp án của bạn nhé!</p>
                </div>
              ) : (
                activeCommentPost.comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00f0ff] to-[#ff2e93] text-white text-xs font-bold flex items-center justify-center shrink-0 overflow-hidden">
                      {c.authorAvatar ? (
                        <img src={c.authorAvatar} alt={c.authorName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        c.authorName.trim().slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-white">{c.authorName}</span>
                        <span className="text-slate-500">{formatRelativeTimeVi(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-slate-200 mt-0.5 break-words">{c.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="p-3.5 border-t border-white/10 flex items-center gap-2 bg-[#070a13]"
            >
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Viết bình luận thảo luận..."
                className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-white/[0.06] border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#00f0ff]/60"
              />
              <button
                type="submit"
                className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-transform"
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
