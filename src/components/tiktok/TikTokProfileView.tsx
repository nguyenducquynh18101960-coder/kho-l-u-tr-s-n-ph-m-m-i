import React, { useMemo, useState } from 'react';
import {
  RotateCw,
  Crown,
  Bookmark,
  PenTool,
  Grid,
  Award,
  Settings,
  Download,
  Heart,
  LogIn,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { FounderAdminBadge, FounderCrownAvatar } from './AdminIdentityBadge';
import {
  SavedSvgDiagram,
  SocialFeedPost,
  SocialFollowEdge,
  UserShopInventory,
  encodeSvgToDataUrl,
  getFilterCssById,
} from '../../data/tiktokHubStore';
import { StudentAchievementStats, formatLevelLabel } from '../../types/achievements';
import { getAvatarFrameById, AvatarFrameId } from '../../data/profileDecorations';

interface TikTokProfileViewProps {
  currentUserId: string;
  displayName: string;
  avatarUrl?: string;
  gradeLabel: string;
  isAdmin: boolean;
  stats: StudentAchievementStats;
  posts: SocialFeedPost[];
  follows: SocialFollowEdge[];
  savedSvgs: SavedSvgDiagram[];
  inventory: UserShopInventory;
  equippedFrameId: AvatarFrameId;
  onOpenSpin: () => void;
  onOpenEditProfile: () => void;
  onOpenAuthModal: () => void;
  onOpenAchievements: () => void;
  onOpenSvgStudio: () => void;
  onNotify: (msg: string) => void;
  adminModeActive?: boolean;
  onVerifyAdminPin?: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onDisableAdminMode?: () => void;
  onOpenAdminDashboard?: () => void;
}

export const TikTokProfileView: React.FC<TikTokProfileViewProps> = ({
  currentUserId,
  displayName,
  avatarUrl,
  gradeLabel,
  isAdmin,
  stats,
  posts,
  follows,
  savedSvgs,
  inventory,
  equippedFrameId,
  onOpenSpin,
  onOpenEditProfile,
  onOpenAuthModal,
  onOpenAchievements,
  onOpenSvgStudio,
  onNotify,
  adminModeActive = false,
  onVerifyAdminPin,
  onDisableAdminMode,
  onOpenAdminDashboard,
}) => {
  const [activeTab, setActiveTab] = useState<'my_posts' | 'saved' | 'svgs' | 'badges'>('my_posts');
  const [showPinForm, setShowPinForm] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);

  const isSupremeAdmin = isAdmin || adminModeActive;

  const frame = getAvatarFrameById(equippedFrameId);
  const myPosts = useMemo(
    () => posts.filter((p) => p.authorId === currentUserId || p.authorName === displayName),
    [posts, currentUserId, displayName]
  );
  const savedPosts = useMemo(
    () => posts.filter((p) => p.saves.includes(currentUserId)),
    [posts, currentUserId]
  );
  const followingCount = useMemo(
    () => follows.filter((f) => f.followerId === currentUserId).length,
    [follows, currentUserId]
  );
  const followersCount = useMemo(
    () => follows.filter((f) => f.targetId === currentUserId).length,
    [follows, currentUserId]
  );
  const unlockedBadges = useMemo(
    () => stats.badges.filter((b) => b.isUnlocked),
    [stats.badges]
  );

  const hasCrownBadge = inventory.ownedBadges.includes('badge-crown') || isSupremeAdmin;

  const handleToggleAdminPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onVerifyAdminPin || !pinInput.trim()) return;
    setVerifyingPin(true);
    setPinError('');
    const res = await onVerifyAdminPin(pinInput.trim());
    setVerifyingPin(false);
    if (res.ok) {
      setPinInput('');
      setShowPinForm(false);
      onNotify('👑 Đã kích hoạt Chế độ Quản trị viên Tối cao (FOUNDER / ADMIN)!');
    } else {
      setPinError(res.error || 'Mã PIN chưa chính xác.');
    }
  };

  const handleDownloadSvg = (svg: SavedSvgDiagram) => {
    const blob = new Blob([svg.svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${svg.title.toLowerCase().replace(/\s+/g, '-')}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Đã tải sơ đồ SVG về máy!');
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-[#05070e] text-slate-100 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Top Profile Actions */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-400">
            Cấp {formatLevelLabel(stats.level)} · {gradeLabel}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-slate-200 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Tài khoản</span>
            </button>
            <button
              type="button"
              onClick={onOpenEditProfile}
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Chỉnh sửa hồ sơ"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Centered Avatar, Name & Stats */}
        <div className="flex flex-col items-center text-center space-y-4">
          {isSupremeAdmin ? (
            <FounderCrownAvatar
              avatarUrl={avatarUrl}
              name={displayName}
              sizeClass="w-28 h-28"
              textSizeClass="text-3xl"
              isFounder={true}
              fallbackGradient="from-amber-500 via-orange-500 to-rose-600"
            />
          ) : (
            <div
              className={`relative w-28 h-28 rounded-full p-1 ${frame.spin ? 'avatar-frame-spin' : ''}`}
              style={{
                background:
                  equippedFrameId !== 'none'
                    ? frame.ringGradientCss
                    : 'conic-gradient(from 0deg, #00f59b, #00f0ff, #ff2e93, #00f59b)',
                boxShadow: '0 0 32px rgba(0, 240, 255, 0.35)',
              }}
            >
              <div className="w-full h-full rounded-full bg-[#05070e] p-1">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-600 to-sky-600 flex items-center justify-center text-white text-3xl font-black overflow-hidden">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    displayName.trim().slice(0, 1).toUpperCase()
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-white inline-flex flex-wrap items-center gap-2 justify-center">
              <span>{displayName}</span>
              {isSupremeAdmin ? (
                <FounderAdminBadge />
              ) : (
                hasCrownBadge && <Crown className="w-5 h-5 text-amber-300 fill-amber-300/20" />
              )}
            </h1>
            <p className="text-xs text-slate-400">
              {isSupremeAdmin ? 'Nhà sáng lập & Quản trị viên tối cao · Max10 AI' : `${stats.levelTitle} · Max10 AI Studio`}
            </p>
          </div>

          {/* 3-Column TikTok Stats */}
          <div className="grid grid-cols-3 gap-6 sm:gap-12 pt-1">
            <div>
              <div className="font-mono text-xl font-bold text-white tabular-nums">{followingCount}</div>
              <div className="text-xs text-slate-400">Đang theo dõi</div>
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-white tabular-nums">{followersCount}</div>
              <div className="text-xs text-slate-400">Người theo dõi</div>
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-[#00f59b] tabular-nums">
                {stats.totalXp.toLocaleString('vi-VN')}
              </div>
              <div className="text-xs text-slate-400">Tổng XP · {unlockedBadges.length} HH</div>
            </div>
          </div>

          {/* Action Buttons: Quay XP + Chỉnh sửa + Huy hiệu */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenSpin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00f59b] via-[#00f0ff] to-[#ff2e93] text-[#050814] text-sm font-black shadow-[0_0_24px_rgba(0,240,255,0.35)] cursor-pointer active:scale-95 transition-transform"
            >
              <RotateCw className="w-4 h-4" />
              <span>Quay XP</span>
            </button>
            <button
              type="button"
              onClick={onOpenEditProfile}
              className="px-4 py-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-white cursor-pointer"
            >
              Sửa hồ sơ
            </button>
            <button
              type="button"
              onClick={onOpenAchievements}
              className="px-4 py-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-amber-300 cursor-pointer"
            >
              Huy hiệu ({unlockedBadges.length})
            </button>
          </div>

          {/* Secret Founder / Admin Mode Switch */}
          {onVerifyAdminPin && (
            <div className="w-full max-w-md rounded-2xl p-3.5 bg-[#0b101d] border border-amber-400/25 space-y-2.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${isSupremeAdmin ? 'text-amber-300' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-white truncate">
                    Chế độ Quản trị viên (Admin)
                  </span>
                </div>
                {adminModeActive ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onOpenAdminDashboard && (
                      <button
                        type="button"
                        onClick={onOpenAdminDashboard}
                        className="px-2.5 py-1 rounded-full bg-amber-400 text-[#050814] text-[11px] font-black cursor-pointer"
                      >
                        👑 Mở Quản trị
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDisableAdminMode?.()}
                      className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-bold cursor-pointer"
                    >
                      Tắt
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPinForm((v) => !v)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-bold cursor-pointer"
                  >
                    <Lock className="w-3 h-3" />
                    <span>{showPinForm ? 'Đóng' : 'Bật bằng PIN'}</span>
                  </button>
                )}
              </div>

              {showPinForm && !adminModeActive && (
                <form onSubmit={handleToggleAdminPin} className="flex items-center gap-2 pt-1">
                  <input
                    type="password"
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Nhập mã PIN bí mật..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-black/40 border border-amber-400/35 text-xs font-mono tracking-widest text-amber-200 placeholder-slate-500 focus:outline-none focus:border-amber-300"
                  />
                  <button
                    type="submit"
                    disabled={verifyingPin || !pinInput.trim()}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-orange-400 text-[#050814] text-xs font-black cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {verifyingPin ? '...' : 'Mở khóa'}
                  </button>
                </form>
              )}
              {pinError && <p className="text-[11px] font-semibold text-rose-400">{pinError}</p>}
            </div>
          )}
        </div>

        {/* Profile Tabs */}
        <div className="border-b border-white/10 grid grid-cols-4">
          {[
            { id: 'my_posts' as const, label: 'Bài đăng', icon: Grid },
            { id: 'saved' as const, label: 'Đã lưu', icon: Bookmark },
            { id: 'svgs' as const, label: 'Sơ đồ SVG', icon: PenTool },
            { id: 'badges' as const, label: 'Huy hiệu', icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs font-bold cursor-pointer border-b-2 transition-colors ${
                  active
                    ? 'border-[#00f0ff] text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        {activeTab === 'my_posts' && (
          myPosts.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Bạn chưa đăng bài viết công khai nào. Bấm nút <strong className="text-white">+</strong> để chia sẻ mẹo học tập nhé!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {myPosts.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#0b101d] border border-white/10"
                >
                  {p.type === 'image' && p.mediaUrl ? (
                    <img
                      src={p.mediaUrl}
                      alt={p.content}
                      style={{ filter: getFilterCssById(p.mediaFilter) }}
                      className="w-full h-full object-cover"
                    />
                  ) : p.type === 'svg' && p.svgMarkup ? (
                    <img
                      src={encodeSvgToDataUrl(p.svgMarkup)}
                      alt={p.content}
                      className="w-full h-full object-contain bg-[#050814] p-2"
                    />
                  ) : (
                    <div
                      className="w-full h-full p-4 flex items-center justify-center text-center"
                      style={{ background: p.gradientBg || 'linear-gradient(145deg,#041c1b,#065f46)' }}
                    >
                      <p className="text-xs sm:text-sm font-bold text-white line-clamp-5">{p.content}</p>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 text-white text-[11px] font-bold tabular-nums">
                    <Heart className="w-3 h-3 text-[#ff2e93] fill-[#ff2e93]" />
                    {p.likes.length}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'saved' && (
          savedPosts.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Chưa có bài học nào được lưu. Bấm biểu tượng Lưu trên Trang chủ để ôn tập nhanh!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {savedPosts.map((p) => (
                <div
                  key={p.id}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#0b101d] border border-white/10"
                >
                  {p.type === 'image' && p.mediaUrl ? (
                    <img src={p.mediaUrl} alt={p.content} className="w-full h-full object-cover" />
                  ) : p.type === 'svg' && p.svgMarkup ? (
                    <img src={encodeSvgToDataUrl(p.svgMarkup)} alt={p.content} className="w-full h-full object-contain bg-[#050814] p-2" />
                  ) : (
                    <div
                      className="w-full h-full p-4 flex items-center justify-center text-center"
                      style={{ background: p.gradientBg || 'linear-gradient(145deg,#041c1b,#065f46)' }}
                    >
                      <p className="text-xs font-bold text-white line-clamp-5">{p.content}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'svgs' && (
          savedSvgs.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-slate-400">Bạn chưa lưu sơ đồ SVG nào.</p>
              <button
                type="button"
                onClick={onOpenSvgStudio}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-xs font-bold cursor-pointer"
              >
                Vẽ sơ đồ SVG ngay
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedSvgs.map((svg) => (
                <div
                  key={svg.id}
                  className="rounded-2xl bg-[#0b101d] border border-white/10 overflow-hidden p-3 space-y-2.5"
                >
                  <img
                    src={encodeSvgToDataUrl(svg.svgMarkup)}
                    alt={svg.title}
                    className="w-full h-48 object-contain bg-[#050814] rounded-xl"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">{svg.title}</span>
                    <button
                      type="button"
                      onClick={() => handleDownloadSvg(svg)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-cyan-200 cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'badges' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stats.badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-2xl p-4 border flex items-center gap-3 ${
                  b.isUnlocked
                    ? 'bg-emerald-500/10 border-emerald-400/35'
                    : 'bg-white/[0.03] border-white/10 opacity-65'
                }`}
              >
                <span className="text-2xl shrink-0">{b.icon}</span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">{b.title}</div>
                  <div className="text-xs text-slate-400 line-clamp-1">{b.description}</div>
                  <div className="text-[11px] font-mono text-[#00f59b] mt-0.5 tabular-nums">
                    {b.isUnlocked ? 'Đã mở khóa' : `${b.current}/${b.target}`} · +{b.xpReward} XP
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
