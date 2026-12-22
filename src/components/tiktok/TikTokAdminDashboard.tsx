import React, { useCallback, useEffect, useState } from 'react';
import {
  Crown,
  Users,
  FileText,
  Sparkles,
  HeartCrack,
  Pin,
  PinOff,
  Trash2,
  Megaphone,
  Send,
  Zap,
  ShieldCheck,
  RefreshCw,
  Plus,
  Minus,
  Loader2,
  X,
  Lock,
  ExternalLink,
} from 'lucide-react';
import {
  AdminMemberSummary,
  AdminOverviewData,
  SocialFeedPost,
  SystemAnnouncement,
  formatRelativeTimeVi,
} from '../../data/tiktokHubStore';
import { FounderAdminBadge } from './AdminIdentityBadge';

interface TikTokAdminDashboardProps {
  adminToken: string | null;
  currentUserName: string;
  currentUserId: string;
  onVerifyPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onNotify: (msg: string) => void;
  onOpenCommunityFeed: () => void;
  onAnnouncementChange: (ann: SystemAnnouncement | null) => void;
}

export const TikTokAdminDashboard: React.FC<TikTokAdminDashboardProps> = ({
  adminToken,
  currentUserName,
  currentUserId,
  onVerifyPin,
  onNotify,
  onOpenCommunityFeed,
  onAnnouncementChange,
}) => {
  const [section, setSection] = useState<'overview' | 'posts' | 'members' | 'broadcast'>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);

  // PIN unlock screen when token not yet verified in this session
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);

  // Broadcast form
  const [announceText, setAnnounceText] = useState('');
  const [announceSeverity, setAnnounceSeverity] = useState<'urgent' | 'celebration' | 'info'>('urgent');
  const [broadcasting, setBroadcasting] = useState(false);

  // Member search & action state
  const [memberSearch, setMemberSearch] = useState('');
  const [customXpAmount, setCustomXpAmount] = useState(500);
  const [testingBreak, setTestingBreak] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  const authHeaders = useCallback((): HeadersInit => {
    return {
      'Content-Type': 'application/json',
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
    };
  }, [adminToken]);

  const fetchOverview = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    try {
      const res = await fetch('/api/social-hub/admin/overview', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success) {
        setData({
          stats: json.stats,
          members: json.members || [],
          posts: json.posts || [],
          announcements: json.announcements || [],
        });
      }
    } catch {
      // ignore transient errors
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setVerifyingPin(true);
    setPinError('');
    const res = await onVerifyPin(pinInput.trim());
    setVerifyingPin(false);
    if (!res.ok) {
      setPinError(res.error || 'Mã PIN chưa chính xác.');
    } else {
      setPinInput('');
    }
  };

  const handleTogglePin = async (post: SocialFeedPost) => {
    try {
      const res = await fetch(`/api/social-hub/admin/posts/${post.id}/pin`, {
        method: 'POST',
        headers: authHeaders(),
      });
      const json = await res.json();
      if (json?.success) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts
                  .map((p) => (p.id === post.id ? { ...p, pinned: json.pinned } : p))
                  .sort((a, b) => (Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))) || (b.createdAt - a.createdAt)),
              }
            : prev
        );
        onNotify(json.pinned ? '📌 Đã ghim bài viết lên đầu Bảng tin!' : 'Đã bỏ ghim bài viết.');
      }
    } catch {
      onNotify('Lỗi khi ghim bài viết.');
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/social-hub/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (res.ok) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                stats: { ...prev.stats, totalPosts: Math.max(0, prev.stats.totalPosts - 1) },
                posts: prev.posts.filter((p) => p.id !== postId),
              }
            : prev
        );
        onNotify('🗑️ Đã xóa bài đăng khỏi hệ thống.');
      }
    } catch {
      onNotify('Không thể xóa bài đăng.');
    }
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    try {
      const res = await fetch(`/api/social-hub/admin/posts/${postId}/comments/${commentId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (res.ok) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts.map((p) =>
                  p.id === postId
                    ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
                    : p
                ),
              }
            : prev
        );
        onNotify('Đã xóa bình luận vi phạm.');
      }
    } catch {
      onNotify('Không thể xóa bình luận.');
    }
  };

  const handleGrantMember = async (
    member: AdminMemberSummary,
    xpDelta: number,
    plan?: 'free' | 'plus' | 'premium'
  ) => {
    try {
      const res = await fetch(`/api/social-hub/admin/members/${member.id}/grant`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ xpDelta, ...(plan ? { plan } : {}) }),
      });
      const json = await res.json();
      if (json?.success && json.override) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                members: prev.members.map((m) =>
                  m.id === member.id
                    ? { ...m, xpDelta: json.override.xpDelta, plan: json.override.plan }
                    : m
                ),
              }
            : prev
        );
        if (plan) {
          onNotify(`👑 Đã cập nhật gói ${plan === 'premium' ? 'Premium' : plan === 'plus' ? 'VIP' : 'Miễn phí'} cho ${member.name}!`);
        } else {
          onNotify(`⚡ Đã ${xpDelta >= 0 ? 'cấp +' : 'trừ '}${xpDelta} XP cho ${member.name}!`);
        }
      }
    } catch {
      onNotify('Lỗi cập nhật quyền lợi thành viên.');
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announceText.trim()) return;
    setBroadcasting(true);
    try {
      const res = await fetch('/api/social-hub/admin/announcements', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          content: announceText.trim(),
          severity: announceSeverity,
          authorName: currentUserName,
          authorId: currentUserId,
        }),
      });
      const json = await res.json();
      if (json?.success && json.announcement) {
        setAnnounceText('');
        onAnnouncementChange(json.announcement);
        fetchOverview();
        onNotify('📢 Đã phát Thông báo Toàn server & ghim vào Hộp thư!');
      } else {
        onNotify(json?.error || 'Không thể phát thông báo.');
      }
    } catch {
      onNotify('Lỗi kết nối khi phát thông báo.');
    } finally {
      setBroadcasting(false);
    }
  };

  const handleClearAnnouncement = async (annId: string) => {
    try {
      const res = await fetch(`/api/social-hub/admin/announcements/${annId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (res.ok) {
        onAnnouncementChange(null);
        fetchOverview();
        onNotify('Đã gỡ banner thông báo chạy chữ.');
      }
    } catch {}
  };

  const handleTestStreakBreak = async () => {
    setTestingBreak(true);
    try {
      const res = await fetch('/api/social-hub/admin/test-streak-break', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ userName: currentUserName }),
      });
      const json = await res.json();
      if (json?.success) {
        fetchOverview();
        onNotify(`💔 Đã giả lập mất chuỗi với ${json.conversation?.name || 'bạn bè'} & tự động đăng cảnh báo!`);
      } else {
        onNotify(json?.error || 'Không thể giả lập mất chuỗi.');
      }
    } catch {
      onNotify('Lỗi khi chạy Test Mất Chuỗi.');
    } finally {
      setTestingBreak(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#060811] px-4 pb-20">
        <form
          onSubmit={handlePinSubmit}
          className="w-full max-w-sm rounded-3xl bg-[#0c1120] border border-amber-400/40 p-6 space-y-5 shadow-[0_0_40px_-10px_rgba(251,191,36,0.35)] text-center"
        >
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 flex items-center justify-center text-[#050814] shadow-[0_0_24px_rgba(251,191,36,0.5)]">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-lg font-black text-white">
              Xác thực Quản trị viên Tối cao
            </h1>
            <p className="text-xs text-slate-400">
              Nhập mã PIN bí mật của Founder <strong className="text-amber-300">Mạc Khánh Duy</strong> để mở Bảng điều khiển toàn năng.
            </p>
          </div>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Nhập mã PIN..."
            className="w-full text-center font-mono text-xl tracking-[0.35em] px-4 py-3 rounded-2xl bg-black/40 border border-amber-400/40 text-amber-200 placeholder-slate-500 focus:outline-none focus:border-amber-300"
          />
          {pinError && <p className="text-xs font-semibold text-rose-400">{pinError}</p>}
          <button
            type="submit"
            disabled={verifyingPin || !pinInput.trim()}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 text-[#050814] font-black text-sm cursor-pointer disabled:opacity-50"
          >
            {verifyingPin ? 'Đang kiểm tra...' : 'Mở Bảng điều khiển'}
          </button>
        </form>
      </div>
    );
  }

  const filteredMembers = (data?.members || []).filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.handle.toLowerCase().includes(q);
  });

  return (
    <div className="w-full h-full overflow-y-auto bg-[#060811] text-slate-100 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Royal Gold Header */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-[#1f1606] via-[#0c1120] to-[#0a1728] border border-amber-400/40 shadow-[0_0_40px_-14px_rgba(251,191,36,0.45)] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Crown className="w-6 h-6 text-amber-300 fill-amber-400/30" />
              <h1 className="font-display text-xl sm:text-2xl font-black text-white">
                Trung tâm Quản trị Tối cao
              </h1>
              <FounderAdminBadge />
            </div>
            <p className="text-xs text-amber-100/80">
              Đặc quyền toàn năng dành riêng cho tác giả <strong className="text-amber-300">Mạc Khánh Duy</strong> · Kiểm soát nội dung, XP, VIP và thông báo toàn hệ thống.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={testingBreak}
              onClick={handleTestStreakBreak}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white text-xs font-black cursor-pointer shadow-[0_0_18px_rgba(244,63,94,0.45)] hover:brightness-110 disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>{testingBreak ? 'Đang giả lập...' : 'Test Mất Chuỗi'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCommunityFeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Xem Bảng tin</span>
            </button>
            <button
              type="button"
              onClick={fetchOverview}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-amber-300 flex items-center justify-center cursor-pointer"
              title="Làm mới số liệu"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 4 System Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'Tổng thành viên',
              value: data?.stats.totalMembers ?? '—',
              icon: Users,
              accent: 'text-cyan-300 border-cyan-400/30 bg-cyan-500/10',
            },
            {
              label: 'Tổng bài đăng',
              value: data?.stats.totalPosts ?? '—',
              icon: FileText,
              accent: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10',
            },
            {
              label: 'Câu hỏi AI đã giải',
              value: data?.stats.aiQuestionsSolved ?? '—',
              icon: Sparkles,
              accent: 'text-amber-300 border-amber-400/30 bg-amber-500/10',
            },
            {
              label: 'Lần mất chuỗi',
              value: data?.stats.streakBreaksToday ?? '—',
              icon: HeartCrack,
              accent: 'text-rose-300 border-rose-400/30 bg-rose-500/10',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl p-4 bg-[#0b101f] border border-white/10 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-400 truncate">
                    {kpi.label}
                  </div>
                  <div className="font-mono text-2xl font-black text-white tabular-nums mt-0.5">
                    {kpi.value}
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${kpi.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 tt-no-scrollbar">
          {[
            { id: 'overview' as const, label: 'Tổng quan & Test nhanh', icon: ShieldCheck },
            { id: 'posts' as const, label: `Bài đăng & Ghim (${data?.posts.length || 0})`, icon: FileText },
            { id: 'members' as const, label: `Thành viên & XP/VIP (${data?.members.length || 0})`, icon: Users },
            { id: 'broadcast' as const, label: 'Phát Thông báo Toàn server', icon: Megaphone },
          ].map((t) => {
            const Icon = t.icon;
            const active = section === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-300 to-orange-400 text-[#050814] shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                    : 'bg-white/[0.05] text-slate-300 border border-white/10 hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Section 1: Overview & Quick System Tests */}
        {section === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#0b101f] border border-amber-400/25 p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Công cụ Test Nhanh Hệ thống</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Kiểm tra tức thì các tính năng tự động mà không cần chờ qua ngày mới:
              </p>
              <button
                type="button"
                disabled={testingBreak}
                onClick={handleTestStreakBreak}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <HeartCrack className="w-4 h-4" />
                <span>{testingBreak ? 'Đang giả lập đứt chuỗi...' : 'Test Mất Chuỗi (Tự động đăng cảnh báo công khai)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSection('broadcast')}
                className="w-full py-3 rounded-2xl bg-white/[0.06] hover:bg-white/12 border border-white/12 text-amber-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Megaphone className="w-4 h-4" />
                <span>Soạn Thông báo Toàn server ngay</span>
              </button>
            </div>

            <div className="rounded-3xl bg-[#0b101f] border border-white/10 p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-cyan-300" />
                <span>Banner thông báo đang chạy</span>
              </h2>
              {(data?.announcements || []).filter((a) => a.active).length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  Hiện chưa có banner thông báo khẩn nào đang phát.
                </p>
              ) : (
                (data?.announcements || [])
                  .filter((a) => a.active)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-bold text-amber-100 leading-relaxed">
                          {a.content}
                        </p>
                        <span className="text-[10.5px] text-slate-400">
                          {a.authorName} · {formatRelativeTimeVi(a.createdAt)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleClearAnnouncement(a.id)}
                        className="p-1.5 rounded-full bg-white/10 hover:bg-rose-500/30 text-slate-300 hover:text-rose-200 cursor-pointer shrink-0"
                        title="Tắt banner"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* Section 2: Content Moderation (Pin / Delete Posts & Comments) */}
        {section === 'posts' && (
          <div className="space-y-3">
            {(data?.posts || []).map((post) => (
              <div
                key={post.id}
                className={`rounded-2xl p-4 border space-y-3 ${
                  post.pinned
                    ? 'bg-amber-950/20 border-amber-400/50'
                    : 'bg-[#0b101f] border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.pinned && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-[#050814] text-[10px] font-black">
                          <Pin className="w-3 h-3" />
                          <span>ĐÃ GHIM</span>
                        </span>
                      )}
                      <span className="text-xs font-bold text-white">{post.authorName}</span>
                      <span className="text-[10.5px] text-slate-500">
                        {formatRelativeTimeVi(post.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
                      {post.content}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePin(post)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        post.pinned
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      {post.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                      <span>{post.pinned ? 'Bỏ ghim' : 'Ghim'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-300 hover:bg-rose-500/30 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </div>

                {post.comments.length > 0 && (
                  <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPostId((id) => (id === post.id ? null : post.id))
                      }
                      className="text-[11px] font-bold text-cyan-300 cursor-pointer"
                    >
                      {expandedPostId === post.id
                        ? 'Ẩn bình luận'
                        : `Quản lý ${post.comments.length} bình luận`}
                    </button>
                    {expandedPostId === post.id &&
                      post.comments.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/30 text-xs"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-slate-200">{c.authorName}: </span>
                            <span className="text-slate-300">{c.content}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(post.id, c.id)}
                            className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer shrink-0"
                            title="Xóa bình luận"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Section 3: Member Management (XP Grant/Deduct + VIP/Premium) */}
        {section === 'members' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Tìm tên thành viên..."
                className="flex-1 min-w-[200px] px-4 py-2.5 rounded-2xl bg-[#0b101f] border border-white/15 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
              />
              <div className="flex items-center gap-2 bg-[#0b101f] border border-white/15 rounded-2xl px-3 py-2">
                <span className="text-xs text-slate-400 whitespace-nowrap">Mức XP:</span>
                <input
                  type="number"
                  min={50}
                  max={50000}
                  step={50}
                  value={customXpAmount}
                  onChange={(e) => setCustomXpAmount(Math.max(10, Number(e.target.value) || 500))}
                  className="w-20 bg-transparent text-sm font-mono font-bold text-amber-300 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredMembers.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl bg-[#0b101f] border border-white/10 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">{m.name}</span>
                        {m.plan !== 'free' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase">
                            {m.plan === 'premium' ? 'PREMIUM' : 'VIP'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {m.handle} · {m.grade || 'Lớp 9'} · Điều chỉnh XP:{' '}
                        <span className={`font-mono font-bold ${m.xpDelta >= 0 ? 'text-[#00f59b]' : 'text-rose-400'}`}>
                          {m.xpDelta >= 0 ? `+${m.xpDelta}` : m.xpDelta}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleGrantMember(m, customXpAmount)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold cursor-pointer hover:bg-emerald-500/30"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{customXpAmount} XP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGrantMember(m, -customXpAmount)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-300 text-[11px] font-bold cursor-pointer hover:bg-rose-500/25"
                    >
                      <Minus className="w-3 h-3" />
                      <span>{customXpAmount} XP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGrantMember(m, 0, 'plus')}
                      className="px-2.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[11px] font-bold cursor-pointer hover:bg-cyan-500/25"
                    >
                      Tặng VIP
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGrantMember(m, 0, 'premium')}
                      className="px-2.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold cursor-pointer hover:bg-amber-400/30"
                    >
                      Tặng Premium
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: Global Server-wide Announcement Broadcast */}
        {section === 'broadcast' && (
          <form
            onSubmit={handleBroadcast}
            className="rounded-3xl bg-[#0b101f] border border-amber-400/35 p-5 sm:p-6 space-y-4 max-w-2xl"
          >
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-amber-300" />
                <span>Phát Thông báo Toàn server</span>
              </h2>
              <p className="text-xs text-slate-400">
                Tin nhắn sẽ lập tức hiển thị dưới dạng <strong>Banner chạy chữ</strong> trên đầu màn hình của mọi người dùng và tự động ghim vào mục <em>Thông báo hệ thống</em> trong Hộp thư.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'urgent' as const, label: 'Khẩn cấp' },
                { id: 'celebration' as const, label: 'Giáng sinh / Sự kiện' },
                { id: 'info' as const, label: 'Cập nhật tính năng' },
              ].map((sev) => (
                <button
                  key={sev.id}
                  type="button"
                  onClick={() => setAnnounceSeverity(sev.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    announceSeverity === sev.id
                      ? 'bg-amber-400 text-[#050814]'
                      : 'bg-white/[0.06] text-slate-300 border border-white/10'
                  }`}
                >
                  {sev.label}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              required
              value={announceText}
              onChange={(e) => setAnnounceText(e.target.value)}
              placeholder="Ví dụ: Chúc mừng Giáng sinh 24/12! Max10 AI vừa mở khóa chế độ Gia sư vẽ sơ đồ SVG siêu mượt..."
              className="w-full px-4 py-3 rounded-2xl bg-black/40 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-300 resize-none"
            />

            <button
              type="submit"
              disabled={broadcasting || !announceText.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 text-[#050814] font-black text-sm cursor-pointer disabled:opacity-50"
            >
              {broadcasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Phát tới tất cả người dùng ngay</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
