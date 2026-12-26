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
  Sparkles,
  KeyRound,
  Copy,
  Check,
  Layers,
  Play,
} from 'lucide-react';
import { PWAInstallButton } from '../chatgpt/PWAInstallButton';
import {
  VIP_UPDATED_EVENT,
  loadVipLicense,
  saveVipLicense,
  validateAndRedeemBackupKey,
  VipLicenseRecord,
} from '../../utils/vipLicenseStore';
import { FounderAdminBadge, FounderCrownAvatar } from './AdminIdentityBadge';
import { IndexedDbImage, IndexedDbVideo } from './IndexedDbMedia';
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
import { HolidaySettingsCard } from './HolidayBannerAndControls';
import { HOLIDAY_SETTINGS_EVENT, loadHolidaySettings } from '../../utils/vietnamHolidays';
import {
  APPEARANCE_UPDATED_EVENT,
  NAME_COLOR_PRESETS,
  getLightReadableNameColor,
  loadUserAppearance,
  saveUserAppearance,
} from '../../utils/appearanceSync';

interface TikTokProfileViewProps {
  currentUserId: string;
  displayName: string;
  avatarUrl?: string;
  gradeLabel: string;
  isAdmin: boolean;
  userPlan?: 'free' | 'plus' | 'premium';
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
  onOpenUpgrade?: (plan: 'pro' | 'premium') => void;
  onPlanUpgraded?: (appPlan: 'plus' | 'premium') => void;
  onOpenArchitecture?: () => void;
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
  userPlan = 'free',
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
  onOpenUpgrade,
  onPlanUpgraded,
  onOpenArchitecture,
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
  const [vipLicense, setVipLicense] = useState<VipLicenseRecord | null>(() => loadVipLicense());
  const [restoreKeyInput, setRestoreKeyInput] = useState('');
  const [restoreKeyMsg, setRestoreKeyMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [restoringKey, setRestoringKey] = useState(false);
  const [copiedLicense, setCopiedLicense] = useState(false);

  const [holidaySettings, setHolidaySettings] = useState(() => loadHolidaySettings());
  const [appearance, setAppearance] = useState(() => loadUserAppearance());

  React.useEffect(() => {
    const syncLicense = () => setVipLicense(loadVipLicense());
    const syncHolidays = () => setHolidaySettings(loadHolidaySettings());
    const syncAppearance = () => setAppearance(loadUserAppearance());
    window.addEventListener(VIP_UPDATED_EVENT, syncLicense);
    window.addEventListener(HOLIDAY_SETTINGS_EVENT, syncHolidays);
    window.addEventListener(APPEARANCE_UPDATED_EVENT, syncAppearance);
    return () => {
      window.removeEventListener(VIP_UPDATED_EVENT, syncLicense);
      window.removeEventListener(HOLIDAY_SETTINGS_EVENT, syncHolidays);
      window.removeEventListener(APPEARANCE_UPDATED_EVENT, syncAppearance);
    };
  }, []);

  const handleRestoreLicenseKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = restoreKeyInput.trim();
    if (!raw) return;
    setRestoringKey(true);
    setRestoreKeyMsg(null);
    try {
      const res = await fetch('/api/payment/redeem-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: raw }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        const saved = saveVipLicense({
          plan: json.plan,
          transactionId: json.transactionId || `RESTORE-${json.backupKey}`,
          backupKey: json.backupKey,
          studentName: displayName,
          activatedAt: json.activatedAt,
          expiresAt: json.expiresAt,
        });
        setVipLicense(saved);
        setRestoreKeyInput('');
        setRestoreKeyMsg({ ok: true, text: `Đã kích hoạt lại gói ${saved.plan === 'premium' ? 'PREMIUM' : 'PRO'} thành công!` });
        onPlanUpgraded?.(saved.appPlan);
        onNotify(`Đã khôi phục gói ${saved.plan === 'premium' ? 'PREMIUM' : 'PRO'}!`);
        setRestoringKey(false);
        return;
      }
    } catch {}
    setRestoringKey(false);
    const localRes = validateAndRedeemBackupKey(raw, displayName);
    if (localRes.ok && localRes.license) {
      setVipLicense(localRes.license);
      setRestoreKeyInput('');
      setRestoreKeyMsg({ ok: true, text: `Đã kích hoạt lại gói ${localRes.license.plan === 'premium' ? 'PREMIUM' : 'PRO'} thành công!` });
      onPlanUpgraded?.(localRes.license.appPlan);
      onNotify(`Đã khôi phục gói ${localRes.license.plan === 'premium' ? 'PREMIUM' : 'PRO'}!`);
    } else {
      setRestoreKeyMsg({ ok: false, text: localRes.error || 'Mã kích hoạt không hợp lệ.' });
    }
  };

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
  const totalLikesReceived = useMemo(
    () => myPosts.reduce((sum, p) => sum + p.likes.length, 0),
    [myPosts]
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
    <div className="w-full h-full overflow-y-auto bg-[#f6f8fc] text-slate-900 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Top Profile Actions */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Cấp {formatLevelLabel(stats.level)} · {gradeLabel}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer shadow-2xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Tài khoản</span>
            </button>
            <button
              type="button"
              onClick={onOpenEditProfile}
              className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shadow-2xs"
              aria-label="Chỉnh sửa hồ sơ"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Centered Profile Card (Bright White) */}
        <div className="rounded-3xl bg-white border border-slate-200 shadow-xs p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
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
                    : 'conic-gradient(from 0deg, #10b981, #0ea5e9, #ec4899, #10b981)',
              }}
            >
              <div className="w-full h-full rounded-full bg-white p-1">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-emerald-500 to-sky-600 flex items-center justify-center text-white text-3xl font-black overflow-hidden">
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
            <h1 className="font-display text-2xl font-extrabold text-slate-900 inline-flex flex-wrap items-center gap-2 justify-center">
              <span style={{ color: getLightReadableNameColor(appearance.nameColor) }}>
                {appearance.displayNameOverride || displayName}
              </span>
              {isSupremeAdmin ? (
                <FounderAdminBadge />
              ) : (
                <>
                  {userPlan === 'premium' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-extrabold">
                      PREMIUM
                    </span>
                  )}
                  {userPlan === 'plus' && (
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-300 text-[10px] font-extrabold">
                      PRO
                    </span>
                  )}
                  {hasCrownBadge && <Crown className="w-5 h-5 text-amber-500 fill-amber-300/30" />}
                </>
              )}
            </h1>
            <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10.5px] font-semibold text-slate-500 mr-1">Màu tên LIVE:</span>
              {NAME_COLOR_PRESETS.map((preset) => {
                const selected = appearance.nameColor.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      saveUserAppearance({ nameColor: preset.hex });
                      onNotify(`Đã đổi màu tên hiển thị sang ${preset.label}! Đồng bộ ngay trên phòng LIVE.`);
                    }}
                    title={preset.label}
                    aria-label={`Chọn màu tên ${preset.label}`}
                    className={`w-5 h-5 rounded-full cursor-pointer transition-transform border-2 ${
                      selected ? 'scale-125 border-slate-900 shadow-xs' : 'border-slate-300 hover:scale-110'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
            </div>
            <p className="text-xs text-slate-500">
              {isSupremeAdmin ? 'Nhà sáng lập & Quản trị viên tối cao · Max10 AI' : `${stats.levelTitle} · Max10 AI Studio`}
            </p>
          </div>

          {/* 4-Column TikTok Stats: Đang follow · Follower · Lượt thích · Số dư XP */}
          <div className="grid grid-cols-4 gap-2 sm:gap-8 pt-1 w-full max-w-lg mx-auto">
            <div>
              <div className="font-mono text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">{followingCount}</div>
              <div className="text-[11px] sm:text-xs text-slate-500">Đang follow</div>
            </div>
            <div>
              <div className="font-mono text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums">{followersCount}</div>
              <div className="text-[11px] sm:text-xs text-slate-500">Follower</div>
            </div>
            <div>
              <div className="font-mono text-lg sm:text-xl font-extrabold text-rose-600 tabular-nums">{totalLikesReceived}</div>
              <div className="text-[11px] sm:text-xs text-slate-500">Lượt thích</div>
            </div>
            <div>
              <div className="font-mono text-lg sm:text-xl font-extrabold text-emerald-600 tabular-nums">
                {stats.totalXp.toLocaleString('vi-VN')}
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500">Số dư XP</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenSpin}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-sky-600 text-white text-sm font-bold shadow-sm cursor-pointer hover:brightness-105 active:scale-95 transition-all"
            >
              <RotateCw className="w-4 h-4" />
              <span>Quay XP</span>
            </button>
            {onOpenUpgrade && (
              <button
                type="button"
                onClick={() => onOpenUpgrade(userPlan === 'plus' ? 'premium' : 'pro')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-extrabold shadow-sm cursor-pointer hover:brightness-105 active:scale-95 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nâng PRO / PREMIUM</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenEditProfile}
              className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
            >
              Sửa hồ sơ
            </button>
            <button
              type="button"
              onClick={onOpenAchievements}
              className="px-4 py-2.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-800 cursor-pointer"
            >
              Huy hiệu ({unlockedBadges.length})
            </button>
            {onOpenArchitecture && (
              <button
                type="button"
                onClick={onOpenArchitecture}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-800 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Kiến trúc Hệ thống 4.0</span>
              </button>
            )}
            <PWAInstallButton variant="header" className="rounded-full px-4 py-2.5" />
          </div>

          {/* Backup License Key & Restore Card */}
          <div className="w-full max-w-md rounded-2xl p-3.5 bg-sky-50/70 border border-sky-200 space-y-2.5 text-left">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <KeyRound className="w-4 h-4 text-sky-600 shrink-0" />
                <span className="text-xs font-extrabold text-slate-900 truncate">
                  Mã kích hoạt bản quyền (PRO / PREMIUM)
                </span>
              </div>
              {vipLicense && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  vipLicense.plan === 'premium'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-sky-100 text-sky-800 border border-sky-300'
                }`}>
                  {vipLicense.plan === 'premium' ? 'PREMIUM' : 'PRO'}
                </span>
              )}
            </div>

            {vipLicense?.backupKey && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-sky-200">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-slate-500">Mã cá nhân đang hoạt động</div>
                  <div className="font-mono text-sm font-black text-slate-900 tracking-wide truncate">
                    {vipLicense.backupKey}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(vipLicense.backupKey);
                      setCopiedLicense(true);
                      window.setTimeout(() => setCopiedLicense(false), 1800);
                      onNotify(`Đã sao chép mã: ${vipLicense.backupKey}`);
                    } catch {}
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold cursor-pointer shrink-0"
                >
                  {copiedLicense ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLicense ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>
            )}

            <form onSubmit={handleRestoreLicenseKey} className="flex items-center gap-2">
              <input
                type="text"
                value={restoreKeyInput}
                onChange={(e) => setRestoreKeyInput(e.target.value)}
                placeholder="Nhập mã kích hoạt bản quyền (MAX10-PRO-XXXX)"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-sky-300 text-xs font-mono uppercase text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                disabled={restoringKey || !restoreKeyInput.trim()}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0 disabled:opacity-50"
              >
                {restoringKey ? '...' : 'Khôi phục'}
              </button>
            </form>
            {restoreKeyMsg && (
              <p className={`text-[11px] font-semibold ${restoreKeyMsg.ok ? 'text-emerald-700' : 'text-rose-600'}`}>
                {restoreKeyMsg.text}
              </p>
            )}
          </div>

          {/* Secret Founder / Admin Mode Switch */}
          {onVerifyAdminPin && (
            <div className="w-full max-w-md rounded-2xl p-3.5 bg-slate-50 border border-amber-200 space-y-2.5 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${isSupremeAdmin ? 'text-amber-600' : 'text-slate-500'}`} />
                  <span className="text-xs font-bold text-slate-900 truncate">
                    Chế độ Quản trị viên (Admin)
                  </span>
                </div>
                {adminModeActive ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onOpenAdminDashboard && (
                      <button
                        type="button"
                        onClick={onOpenAdminDashboard}
                        className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black cursor-pointer"
                      >
                        👑 Mở Quản trị
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDisableAdminMode?.()}
                      className="px-2.5 py-1 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer"
                    >
                      Tắt
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPinForm((v) => !v)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold cursor-pointer"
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
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-amber-300 text-xs font-mono tracking-widest text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={verifyingPin || !pinInput.trim()}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {verifyingPin ? '...' : 'Mở khóa'}
                  </button>
                </form>
              )}
              {pinError && <p className="text-[11px] font-semibold text-rose-600">{pinError}</p>}
            </div>
          )}
        </div>

        {/* Profile Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="border-b border-slate-200 grid grid-cols-4">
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
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5">
            {activeTab === 'my_posts' && (
              myPosts.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Bạn chưa đăng bài viết công khai nào. Chia sẻ mẹo học tập cùng bạn bè nhé!
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {myPosts.map((p) => (
                    <div
                      key={p.id}
                      className="relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
                    >
                      {p.type === 'video' && (p.mediaId || p.mediaUrl) ? (
                        <>
                          <IndexedDbVideo
                            mediaId={p.mediaId}
                            fallbackUrl={p.mediaUrl}
                            controls={false}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full"
                          />
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/55 text-white flex items-center justify-center">
                            <Play className="w-3 h-3 fill-white ml-0.5" />
                          </div>
                        </>
                      ) : p.type === 'image' && (p.mediaId || p.mediaUrl) ? (
                        <IndexedDbImage
                          mediaId={p.mediaId}
                          fallbackUrl={p.mediaUrl}
                          alt={p.content}
                          style={{ filter: getFilterCssById(p.mediaFilter) }}
                          className="w-full h-full object-cover"
                        />
                      ) : p.type === 'svg' && p.svgMarkup ? (
                        <img
                          src={encodeSvgToDataUrl(p.svgMarkup)}
                          alt={p.content}
                          className="w-full h-full object-contain bg-white p-2"
                        />
                      ) : (
                        <div
                          className="w-full h-full p-3 flex items-center justify-center text-center"
                          style={{ background: p.gradientBg || 'linear-gradient(145deg,#047857,#0284c7)' }}
                        >
                          <p className="text-[11px] sm:text-sm font-bold text-white line-clamp-5">{p.content}</p>
                        </div>
                      )}
                      <div className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold tabular-nums">
                        <Heart className="w-2.5 h-2.5 text-pink-400 fill-pink-400" />
                        {p.likes.length}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'saved' && (
              savedPosts.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Chưa có bài học nào được lưu. Bấm biểu tượng Lưu trên Video học tập để ôn nhanh!
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {savedPosts.map((p) => (
                    <div
                      key={p.id}
                      className="relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 border border-slate-200"
                    >
                      {p.type === 'video' && (p.mediaId || p.mediaUrl) ? (
                        <>
                          <IndexedDbVideo
                            mediaId={p.mediaId}
                            fallbackUrl={p.mediaUrl}
                            controls={false}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full"
                          />
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/55 text-white flex items-center justify-center">
                            <Play className="w-3 h-3 fill-white ml-0.5" />
                          </div>
                        </>
                      ) : p.type === 'image' && (p.mediaId || p.mediaUrl) ? (
                        <IndexedDbImage
                          mediaId={p.mediaId}
                          fallbackUrl={p.mediaUrl}
                          alt={p.content}
                          className="w-full h-full object-cover"
                        />
                      ) : p.type === 'svg' && p.svgMarkup ? (
                        <img src={encodeSvgToDataUrl(p.svgMarkup)} alt={p.content} className="w-full h-full object-contain bg-white p-2" />
                      ) : (
                        <div
                          className="w-full h-full p-3 flex items-center justify-center text-center"
                          style={{ background: p.gradientBg || 'linear-gradient(145deg,#047857,#0284c7)' }}
                        >
                          <p className="text-[11px] font-bold text-white line-clamp-5">{p.content}</p>
                        </div>
                      )}
                      <div className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold tabular-nums">
                        <Heart className="w-2.5 h-2.5 text-pink-400 fill-pink-400" />
                        {p.likes.length}
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'svgs' && (
              savedSvgs.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-sm text-slate-500">Bạn chưa lưu sơ đồ SVG nào.</p>
                  <button
                    type="button"
                    onClick={onOpenSvgStudio}
                    className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Vẽ sơ đồ SVG ngay
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {savedSvgs.map((svg) => (
                    <div
                      key={svg.id}
                      className="rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden p-3 space-y-2.5"
                    >
                      <img
                        src={encodeSvgToDataUrl(svg.svgMarkup)}
                        alt={svg.title}
                        className="w-full h-48 object-contain bg-white rounded-xl border border-slate-100"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">{svg.title}</span>
                        <button
                          type="button"
                          onClick={() => handleDownloadSvg(svg)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer shrink-0"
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
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-slate-50 border-slate-200 opacity-70'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{b.icon}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{b.title}</div>
                      <div className="text-xs text-slate-600 line-clamp-1">{b.description}</div>
                      <div className="text-[11px] font-mono text-emerald-700 mt-0.5 tabular-nums font-bold">
                        {b.isUnlocked ? 'Đã mở khóa' : `${b.current}/${b.target}`} · +{b.xpReward} XP
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Vietnam Holiday Effects Toggle & Admin Preview Controls */}
        <HolidaySettingsCard
          effectsEnabled={holidaySettings.effectsEnabled}
          previewHolidayId={holidaySettings.previewHolidayId}
          isSupremeAdmin={isSupremeAdmin}
          onNotify={onNotify}
        />
      </div>
    </div>
  );
};
