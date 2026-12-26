import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  QrCode,
  Upload,
  KeyRound,
  Copy,
  Check,
  Receipt,
  CheckCircle2,
  XCircle,
  Banknote,
  RotateCcw,
} from 'lucide-react';
import {
  AdminMemberSummary,
  AdminOverviewData,
  SocialFeedPost,
  SystemAnnouncement,
  formatRelativeTimeVi,
} from '../../data/tiktokHubStore';
import {
  DEFAULT_ZALOPAY_QR_SRC,
  IssuedVipKey,
  ReceiptLogEntry,
  VipPlanTier,
  createAdminVipKey,
  deleteIssuedKey,
  getActiveQrSrc,
  getConfiguredAdminSha256Hash,
  loadIssuedKeys,
  loadReceiptLogs,
  saveAdminCustomQr,
  saveAdminSha256Hash,
  sha256Hex,
  updateReceiptLogStatus,
} from '../../utils/vipLicenseStore';
import { FounderAdminBadge } from './AdminIdentityBadge';
import { HolidaySettingsCard } from './HolidayBannerAndControls';
import { HOLIDAY_SETTINGS_EVENT, loadHolidaySettings } from '../../utils/vietnamHolidays';

interface TikTokAdminDashboardProps {
  adminToken: string | null;
  currentUserName: string;
  currentUserId: string;
  onVerifyPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onNotify: (msg: string) => void;
  onOpenCommunityFeed: () => void;
  onAnnouncementChange: (ann: SystemAnnouncement | null) => void;
}

type AdminSection = 'overview' | 'payments' | 'keys' | 'qr' | 'broadcast' | 'holidays' | 'posts' | 'members';

export const TikTokAdminDashboard: React.FC<TikTokAdminDashboardProps> = ({
  adminToken,
  currentUserName,
  currentUserId,
  onVerifyPin,
  onNotify,
  onOpenCommunityFeed,
  onAnnouncementChange,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);

  // Unlock gate: SHA-256 browser-native digest + server PIN support (zero plaintext password stored!)
  const [shaUnlocked, setShaUnlocked] = useState(false);
  const [configuredHash, setConfiguredHash] = useState<string>(() => getConfiguredAdminSha256Hash());
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [hashInput, setHashInput] = useState('');
  const [newPasswordForHash, setNewPasswordForHash] = useState('');

  // Payments / Receipt logs / Custom QR / VIP Keys
  const [localReceipts, setLocalReceipts] = useState<ReceiptLogEntry[]>(() => loadReceiptLogs());
  const [serverReceipts, setServerReceipts] = useState<ReceiptLogEntry[]>([]);
  const [issuedKeys, setIssuedKeys] = useState<IssuedVipKey[]>(() => loadIssuedKeys());
  const [activeQr, setActiveQr] = useState<string>(() => getActiveQrSrc());
  const [copiedKeyStr, setCopiedKeyStr] = useState<string>('');
  const [keyNote, setKeyNote] = useState('');
  const [previewThumb, setPreviewThumb] = useState<string | null>(null);
  const qrFileInputRef = useRef<HTMLInputElement | null>(null);

  // Broadcast form
  const [announceText, setAnnounceText] = useState('');
  const [announceSeverity, setAnnounceSeverity] = useState<'urgent' | 'celebration' | 'info'>('urgent');
  const [broadcasting, setBroadcasting] = useState(false);

  // Member search & action state
  const [memberSearch, setMemberSearch] = useState('');
  const [customXpAmount, setCustomXpAmount] = useState(500);
  const [testingBreak, setTestingBreak] = useState(false);
  const [holidaySettings, setHolidaySettings] = useState(() => loadHolidaySettings());

  useEffect(() => {
    const syncHolidays = () => setHolidaySettings(loadHolidaySettings());
    window.addEventListener(HOLIDAY_SETTINGS_EVENT, syncHolidays);
    return () => window.removeEventListener(HOLIDAY_SETTINGS_EVENT, syncHolidays);
  }, []);

  const isUnlocked = Boolean(adminToken) || shaUnlocked;

  const authHeaders = useCallback((): HeadersInit => {
    return {
      'Content-Type': 'application/json',
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
    };
  }, [adminToken]);

  const fetchOverview = useCallback(async () => {
    setLocalReceipts(loadReceiptLogs());
    setIssuedKeys(loadIssuedKeys());
    setActiveQr(getActiveQrSrc());
    try {
      const pRes = await fetch('/api/payment/history');
      if (pRes.ok) {
        const pJson = await pRes.json();
        if (pJson?.success && Array.isArray(pJson.history)) {
          setServerReceipts(pJson.history.map((r: any) => ({ ...r, source: 'server' })));
        }
      }
    } catch {}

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
    if (isUnlocked) {
      fetchOverview();
    }
  }, [isUnlocked, fetchOverview]);

  const mergedReceipts = useMemo(() => {
    const byId = new Map<string, ReceiptLogEntry>();
    for (const sr of serverReceipts) {
      byId.set(sr.transactionId || sr.id, sr);
    }
    for (const lr of localReceipts) {
      const key = lr.transactionId || lr.id;
      const existing = byId.get(key);
      byId.set(key, existing ? { ...existing, ...lr, receiptThumb: lr.receiptThumb || existing.receiptThumb } : lr);
    }
    return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
  }, [localReceipts, serverReceipts]);

  const revenueStats = useMemo(() => {
    let totalRevenueVnd = 0;
    let proCount = 0;
    let premiumCount = 0;
    for (const r of mergedReceipts) {
      if (r.status === 'approved') {
        totalRevenueVnd += Number(r.amountVnd || (r.plan === 'premium' ? 500000 : 100000));
        if (r.plan === 'premium') premiumCount += 1;
        else proCount += 1;
      }
    }
    return { totalRevenueVnd, proCount, premiumCount };
  }, [mergedReceipts]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = pinInput.trim();
    if (!val) return;
    setVerifyingPin(true);
    setPinError('');

    // 1. Check browser-native SHA-256 hash if configured (no plaintext password stored!)
    if (configuredHash) {
      const digest = await sha256Hex(val);
      if (digest.toLowerCase() === configuredHash.toLowerCase()) {
        setShaUnlocked(true);
        window.dispatchEvent(new Event('max10:admin-sha-unlocked'));
        setPinInput('');
        setVerifyingPin(false);
        // Also silently attempt server PIN auth if same credential
        onVerifyPin(val).catch(() => {});
        onNotify('🔓 Đã mở khóa Bảng Quản trị qua SHA-256! Mở khóa 100% tất cả bong bóng chat miễn phí.');
        return;
      }
    }

    // 2. Fall back to server-side PIN verification
    const res = await onVerifyPin(val);
    setVerifyingPin(false);
    if (!res.ok) {
      setPinError(res.error || 'Mật khẩu / Mã PIN chưa chính xác (không khớp mã băm SHA-256).');
    } else {
      setShaUnlocked(true);
      window.dispatchEvent(new Event('max10:admin-sha-unlocked'));
      setPinInput('');
    }
  };

  const handleGenerateKey = (plan: VipPlanTier) => {
    const entry = createAdminVipKey(plan, keyNote.trim() || undefined);
    setIssuedKeys(loadIssuedKeys());
    setKeyNote('');
    navigator.clipboard?.writeText(entry.key).catch(() => {});
    onNotify(`🔑 Đã tạo & sao chép Key ${plan === 'premium' ? 'PREMIUM' : 'PRO'}: ${entry.key}`);
  };

  const handleCopyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKeyStr(key);
      window.setTimeout(() => setCopiedKeyStr(''), 1800);
      onNotify(`Đã sao chép mã: ${key}`);
    } catch {}
  };

  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      onNotify('Vui lòng chọn ảnh QR định dạng PNG, JPG hoặc WEBP.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveAdminCustomQr(reader.result);
        setActiveQr(reader.result);
        onNotify('✅ Đã cập nhật ảnh mã QR ZaloPay cố định cho trang thanh toán!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetQr = () => {
    saveAdminCustomQr(null);
    setActiveQr(DEFAULT_ZALOPAY_QR_SRC);
    onNotify('Đã khôi phục mã QR ZaloPay mặc định.');
  };

  const handleReceiptStatus = (entry: ReceiptLogEntry, status: 'approved' | 'revoked') => {
    updateReceiptLogStatus(entry.id, status);
    setLocalReceipts(loadReceiptLogs());
    setServerReceipts((prev) =>
      prev.map((r) => (r.id === entry.id || r.transactionId === entry.transactionId ? { ...r, status } : r))
    );
    onNotify(status === 'approved' ? `✅ Đã duyệt hóa đơn ${entry.transactionId}` : `Đã thu hồi hóa đơn ${entry.transactionId}`);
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
        onNotify(json?.error || 'Cần mở khóa PIN máy chủ để phát thông báo toàn server.');
      }
    } catch {
      onNotify('Lỗi kết nối khi phát thông báo.');
    } finally {
      setBroadcasting(false);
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
                  .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt - a.createdAt),
              }
            : prev
        );
        onNotify(json.pinned ? '📌 Đã ghim bài viết!' : 'Đã bỏ ghim bài viết.');
      }
    } catch {}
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
            ? { ...prev, posts: prev.posts.filter((p) => p.id !== postId) }
            : prev
        );
        onNotify('Đã xóa bài đăng khỏi hệ thống.');
      }
    } catch {}
  };

  const handleGrantMember = async (member: AdminMemberSummary, xpDelta: number, plan?: 'free' | 'plus' | 'premium') => {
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
                  m.id === member.id ? { ...m, xpDelta: json.override.xpDelta, plan: json.override.plan } : m
                ),
              }
            : prev
        );
        onNotify(plan ? `Đã cập nhật gói ${plan} cho ${member.name}` : `Đã cập nhật ${xpDelta >= 0 ? '+' : ''}${xpDelta} XP cho ${member.name}`);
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
        onNotify('Đã giả lập cảnh báo mất chuỗi!');
      } else {
        onNotify(json?.error || 'Cần xác thực PIN máy chủ.');
      }
    } catch {}
    setTestingBreak(false);
  };

  // --- SHA-256 Lock Screen (Light Mode) ---
  if (!isUnlocked) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#f6f8fc] px-4 pb-20">
        <form
          onSubmit={handleUnlockSubmit}
          className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 space-y-5 shadow-lg text-center"
        >
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-md">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-xl font-extrabold text-slate-900">
              Cổng Quản trị Bảo mật SHA-256
            </h1>
            <p className="text-xs text-slate-600">
              Không lưu mật khẩu thô trong mã nguồn — xác thực bằng mã băm <strong className="text-slate-900">SHA-256</strong> của trình duyệt hoặc PIN máy chủ của Founder <strong className="text-amber-700">Mạc Khánh Duy</strong>.
            </p>
          </div>
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Nhập mật khẩu / mã PIN quản trị..."
            className="w-full text-center font-mono text-base tracking-widest px-4 py-3 rounded-2xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
          {pinError && <p className="text-xs font-semibold text-rose-600">{pinError}</p>}
          <button
            type="submit"
            disabled={verifyingPin || !pinInput.trim()}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white font-extrabold text-sm cursor-pointer disabled:opacity-50 shadow-sm"
          >
            {verifyingPin ? 'Đang kiểm tra SHA-256...' : 'Mở khóa Bảng Quản trị'}
          </button>

          <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            {configuredHash
              ? `Đang dùng khóa băm SHA-256: ${configuredHash.slice(0, 12)}...${configuredHash.slice(-6)}`
              : 'Chưa gắn mã băm SHA-256 riêng — hỗ trợ mở khóa bằng PIN máy chủ.'}
          </div>
        </form>
      </div>
    );
  }

  const filteredMembers = (data?.members || []).filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.handle.toLowerCase().includes(q);
  });

  return (
    <div className="w-full h-full overflow-y-auto bg-[#f6f8fc] text-slate-900 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Light Mode Admin Header */}
        <div className="rounded-3xl p-5 bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Crown className="w-6 h-6 text-amber-500" />
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                Bảng Điều Khiển Quản Trị (ADMIN)
              </h1>
              <FounderAdminBadge />
            </div>
            <p className="text-xs text-slate-600">
              Bảo mật SHA-256 · Quản lý doanh thu VIP, mã QR ZaloPay, nhật ký hóa đơn, Key VIP 1 chạm &amp; thông báo hệ thống.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestStreakBreak}
              disabled={testingBreak}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{testingBreak ? 'Đang chạy...' : 'Test Mất Chuỗi'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCommunityFeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Xem Bảng tin</span>
            </button>
            <button
              type="button"
              onClick={fetchOverview}
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              title="Làm mới"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Revenue & VIP KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Tổng doanh thu VIP', value: `${revenueStats.totalRevenueVnd.toLocaleString('vi-VN')}đ`, icon: Banknote, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            { label: 'Hội viên PRO (100k)', value: revenueStats.proCount, icon: ShieldCheck, cls: 'bg-sky-50 text-sky-700 border-sky-200' },
            { label: 'Hội viên PREMIUM (500k)', value: revenueStats.premiumCount, icon: Crown, cls: 'bg-amber-50 text-amber-700 border-amber-200' },
            { label: 'Tổng Key VIP đã cấp', value: issuedKeys.length, icon: KeyRound, cls: 'bg-violet-50 text-violet-700 border-violet-200' },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="rounded-2xl p-4 bg-white border border-slate-200 shadow-xs flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500 truncate">{kpi.label}</div>
                  <div className="font-mono text-xl font-black text-slate-900 tabular-nums mt-0.5">{kpi.value}</div>
                </div>
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${kpi.cls}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto tt-no-scrollbar pb-1">
          {[
            { id: 'overview' as const, label: 'Tổng quan & SHA-256', icon: ShieldCheck },
            { id: 'payments' as const, label: `Nhật ký hóa đơn (${mergedReceipts.length})`, icon: Receipt },
            { id: 'keys' as const, label: `Tạo Key VIP (${issuedKeys.length})`, icon: KeyRound },
            { id: 'qr' as const, label: 'Mã QR ZaloPay', icon: QrCode },
            { id: 'broadcast' as const, label: 'Thông báo hệ thống', icon: Megaphone },
            { id: 'holidays' as const, label: 'Sự kiện & Lễ hội', icon: Sparkles },
            { id: 'posts' as const, label: 'Bài đăng', icon: FileText },
            { id: 'members' as const, label: 'Thành viên', icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-all shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Overview + SHA-256 Hash Configurator */}
        {section === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
              <h2 className="font-display text-base font-extrabold text-slate-900">Chỉ số Cộng đồng &amp; AI</h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Tổng thành viên</div>
                  <div className="font-mono text-lg font-black text-slate-900">{data?.stats.totalMembers ?? '—'}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Tổng bài đăng</div>
                  <div className="font-mono text-lg font-black text-slate-900">{data?.stats.totalPosts ?? '—'}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-slate-500">Câu hỏi AI đã giải</div>
                    <div className="font-mono text-lg font-black text-slate-900">{data?.stats.aiQuestionsSolved ?? '—'}</div>
                  </div>
                  <Sparkles className="w-5 h-5 text-amber-500" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-slate-500">Cảnh báo mất chuỗi</div>
                    <div className="font-mono text-lg font-black text-rose-600">{data?.stats.streakBreaksToday ?? '—'}</div>
                  </div>
                  <HeartCrack className="w-5 h-5 text-rose-500" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
              <h2 className="font-display text-base font-extrabold text-slate-900">Cấu hình khóa băm SHA-256</h2>
              <p className="text-xs text-slate-600">
                Chỉ lưu duy nhất chuỗi hex SHA-256 (64 ký tự) trên trình duyệt — tuyệt đối không lưu mật khẩu thô.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPasswordForHash}
                  onChange={(e) => setNewPasswordForHash(e.target.value)}
                  placeholder="Nhập mật khẩu mới để tạo SHA-256..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newPasswordForHash.trim()) return;
                    const digest = await sha256Hex(newPasswordForHash.trim());
                    setHashInput(digest);
                    saveAdminSha256Hash(digest);
                    setConfiguredHash(digest);
                    setNewPasswordForHash('');
                    onNotify('✅ Đã băm & lưu khóa SHA-256 thành công!');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  Băm &amp; Lưu
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={hashInput}
                  onChange={(e) => setHashInput(e.target.value)}
                  placeholder="Hoặc dán chuỗi SHA-256 (64 hex)..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!/^[a-f0-9]{64}$/i.test(hashInput.trim())) {
                      onNotify('Chuỗi SHA-256 phải gồm đúng 64 ký tự hex (0-9, a-f).');
                      return;
                    }
                    saveAdminSha256Hash(hashInput.trim());
                    setConfiguredHash(hashInput.trim().toLowerCase());
                    onNotify('Đã lưu chuỗi SHA-256 quản trị!');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  Áp dụng
                </button>
              </div>
              {configuredHash && (
                <div className="text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-xl p-2 break-all text-slate-600">
                  SHA-256 đang bật: {configuredHash}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Receipt Journal */}
        {section === 'payments' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="font-display text-base font-extrabold text-slate-900">Bảng nhật ký hóa đơn ZaloPay</h2>
            {mergedReceipts.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">Chưa có giao dịch nâng cấp nào được ghi nhận.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">Ảnh biên lai</th>
                      <th className="py-2 pr-3">Học sinh</th>
                      <th className="py-2 pr-3">Gói / Tiền</th>
                      <th className="py-2 pr-3">Mã GD / Key</th>
                      <th className="py-2 pr-3">Trạng thái</th>
                      <th className="py-2 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mergedReceipts.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 pr-3">
                          {r.receiptThumb ? (
                            <button
                              type="button"
                              onClick={() => setPreviewThumb(r.receiptThumb!)}
                              className="w-12 h-14 rounded-lg overflow-hidden border border-slate-300 cursor-pointer hover:opacity-80"
                            >
                              <img src={r.receiptThumb} alt="Biên lai" className="w-full h-full object-cover" />
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">Đã lưu server</span>
                          )}
                        </td>
                        <td className="py-3 pr-3 font-bold text-slate-900">
                          <div>{r.studentName}</div>
                          <div className="text-[10px] font-medium text-slate-500">{formatRelativeTimeVi(r.createdAt)}</div>
                        </td>
                        <td className="py-3 pr-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${r.plan === 'premium' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}`}>
                            {r.plan === 'premium' ? 'PREMIUM' : 'PRO'}
                          </span>
                          <div className="font-mono font-bold text-slate-800 mt-1">{Number(r.amountVnd).toLocaleString('vi-VN')}đ</div>
                        </td>
                        <td className="py-3 pr-3 font-mono text-[11px]">
                          <div className="text-slate-700">{r.transactionId}</div>
                          {r.backupKey && <div className="text-emerald-700 font-bold">{r.backupKey}</div>}
                        </td>
                        <td className="py-3 pr-3">
                          {r.status === 'approved' ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Đã duyệt</span>
                          ) : r.status === 'revoked' ? (
                            <span className="inline-flex items-center gap-1 text-rose-600 font-bold"><XCircle className="w-3.5 h-3.5" /> Đã thu hồi</span>
                          ) : (
                            <span className="text-amber-600 font-bold">Chờ duyệt</span>
                          )}
                        </td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleReceiptStatus(r, 'approved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Duyệt
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReceiptStatus(r, 'revoked')}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                          >
                            Thu hồi
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 1-Click VIP Key Generator */}
        {section === 'keys' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-extrabold text-slate-900">Công cụ tạo Key VIP 1 chạm</h2>
              <p className="text-xs text-slate-600">Tạo ngay mã kích hoạt chuẩn checksum để gửi tặng hoặc cấp bù cho học sinh nhập tại Hồ sơ / Thanh toán.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={keyNote}
                onChange={(e) => setKeyNote(e.target.value)}
                placeholder="Ghi chú (tùy chọn): tên học sinh hoặc lý do cấp..."
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
              />
              <button
                type="button"
                onClick={() => handleGenerateKey('pro')}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer shrink-0"
              >
                + Tạo Key PRO (100k)
              </button>
              <button
                type="button"
                onClick={() => handleGenerateKey('premium')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white text-xs font-extrabold cursor-pointer shrink-0"
              >
                + Tạo Key PREMIUM (500k)
              </button>
            </div>

            {issuedKeys.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">Chưa có mã kích hoạt nào được tạo.</div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {issuedKeys.map((k) => (
                  <div key={k.key} className="p-3.5 flex flex-wrap items-center justify-between gap-3 bg-white hover:bg-slate-50">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-black text-slate-900">{k.key}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${k.plan === 'premium' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-800'}`}>
                          {k.plan === 'premium' ? 'PREMIUM' : 'PRO'}
                        </span>
                        <span className={`text-[10px] font-bold ${k.used ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {k.used ? 'Đã kích hoạt' : 'Chưa dùng'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{k.note || '—'}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyKey(k.key)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                      >
                        {copiedKeyStr === k.key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKeyStr === k.key ? 'Đã chép' : 'Sao chép'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIssuedKeys(deleteIssuedKey(k.key));
                          onNotify('Đã xóa key khỏi danh sách.');
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label="Xóa key"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Custom Admin ZaloPay QR Uploader */}
        {section === 'qr' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-center">
            <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 flex items-center justify-center">
              <img src={activeQr} alt="Mã QR ZaloPay hiện tại" className="w-full max-w-[230px] h-auto rounded-xl object-contain" />
            </div>
            <div className="space-y-3">
              <h2 className="font-display text-lg font-extrabold text-slate-900">Tải lên ảnh mã QR ZaloPay cố định</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Ảnh QR bạn tải lên sẽ tự động hiển thị trên toàn bộ cửa sổ nâng cấp gói PRO (100.000đ) và PREMIUM (500.000đ) của học sinh.
              </p>
              <input ref={qrFileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleQrFileUpload} />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => qrFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Tải lên ảnh QR mới</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetQr}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Khôi phục QR mặc định</span>
                </button>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 font-semibold">
                Thông tin nhận cố định: <strong>MẠC KHÁNH DUY</strong> · ZaloPay/TK: <strong>0778901259</strong>
              </div>
            </div>
          </div>
        )}

        {/* Broadcast System Announcement */}
        {section === 'broadcast' && (
          <form onSubmit={handleBroadcast} className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="font-display text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-amber-500" />
              <span>Gửi Thông báo Hệ thống toàn ứng dụng</span>
            </h2>
            <textarea
              value={announceText}
              onChange={(e) => setAnnounceText(e.target.value)}
              rows={3}
              placeholder="Nhập nội dung thông báo gửi tới toàn bộ học sinh..."
              className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {(['urgent', 'celebration', 'info'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setAnnounceSeverity(sev)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      announceSeverity === sev ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {sev === 'urgent' ? 'Khẩn cấp' : sev === 'celebration' ? 'Sự kiện' : 'Thông tin'}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={broadcasting || !announceText.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {broadcasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Phát thông báo</span>
              </button>
            </div>
          </form>
        )}

        {/* Holiday Events & Instant Admin Preview */}
        {section === 'holidays' && (
          <HolidaySettingsCard
            effectsEnabled={holidaySettings.effectsEnabled}
            previewHolidayId={holidaySettings.previewHolidayId}
            isSupremeAdmin={true}
            onNotify={onNotify}
          />
        )}

        {/* Posts Moderation */}
        {section === 'posts' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 className="font-display text-base font-extrabold text-slate-900">Quản lý bài đăng cộng đồng</h2>
            {!data?.posts.length ? (
              <div className="py-8 text-center text-sm text-slate-500">Chưa có bài đăng hoặc cần mở khóa PIN máy chủ để tải.</div>
            ) : (
              data.posts.slice(0, 30).map((post) => (
                <div key={post.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">{post.authorName} · {formatRelativeTimeVi(post.createdAt)}</div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{post.content}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => handleTogglePin(post)} className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 cursor-pointer">
                      {post.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                    </button>
                    <button type="button" onClick={() => handleDeletePost(post.id)} className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Members Management */}
        {section === 'members' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold text-slate-900">Quản lý thành viên</h2>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Tìm tên thành viên..."
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900"
                />
                <input
                  type="number"
                  value={customXpAmount}
                  onChange={(e) => setCustomXpAmount(Math.max(10, Number(e.target.value) || 500))}
                  className="w-20 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono text-slate-900"
                />
              </div>
            </div>
            {filteredMembers.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">Không tìm thấy thành viên (hoặc cần xác thực PIN máy chủ).</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredMembers.slice(0, 40).map((m) => (
                  <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{m.name}</div>
                      <div className="text-[11px] text-slate-500">@{m.handle} · Gói: {m.plan}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => handleGrantMember(m, customXpAmount)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer">
                        <Plus className="w-3 h-3" /> {customXpAmount}
                      </button>
                      <button type="button" onClick={() => handleGrantMember(m, -customXpAmount)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer">
                        <Minus className="w-3 h-3" /> {customXpAmount}
                      </button>
                      <button type="button" onClick={() => handleGrantMember(m, 0, 'premium')} className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-bold cursor-pointer">
                        Cấp VIP
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Receipt Thumbnail Preview Modal */}
      {previewThumb && (
        <div
          className="fixed inset-0 z-[10100] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewThumb(null)}
        >
          <div className="relative bg-white p-3 rounded-2xl max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewThumb(null)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-slate-900/80 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={previewThumb} alt="Xem trước hóa đơn" className="w-full h-auto rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
