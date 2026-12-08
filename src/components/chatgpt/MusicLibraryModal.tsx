import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Search,
  Music,
  Play,
  Volume2,
  Lock,
  QrCode,
  Upload,
  Crown,
  ShieldCheck,
  Check,
  Copy,
  ArrowLeft,
  UploadCloud,
  Sparkles,
} from 'lucide-react';
import { AVAILABLE_BANKS, SubscriptionPlan } from './PricingUpgradeModal';
import { isUserAdmin, STORAGE_KEY_AUTH_USER, UserAccount } from '../../types/auth';
import {
  SPIN_MUSIC_CATALOG,
  SpinMusicTrack,
  LyricsLanguage,
  getTrackLyrics,
  loadUnlockedVipTrackIds,
  saveUnlockedVipTrackId,
} from './XpSpinMusicCatalog';

export interface MusicLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  isAdmin?: boolean;
  isPremium?: boolean;
  subscriptionPlan?: SubscriptionPlan;
  activeTrackId: string; // 'custom-file' or SpinMusicTrack.id
  customMusicName?: string;
  isMusicPlaying: boolean;
  lyricsLanguage?: LyricsLanguage;
  onChangeLyricsLanguage?: (lang: LyricsLanguage) => void;
  initialGenreFilter?: string;
  onSelectTrack: (track: SpinMusicTrack) => void;
  onUploadCustomFile: (file: File) => void;
  onOpenPricing?: (plan?: 'plus' | 'premium') => void;
}

export interface VipMusicAccessStatus {
  isPremiumUnlocked: boolean;
  isAdminAccount: boolean;
  activePlan: SubscriptionPlan;
  unlockReason: string | null;
}

export function checkUserVipMusicAccess(params: {
  isPremium?: boolean;
  subscriptionPlan?: SubscriptionPlan;
  isAdmin?: boolean;
}): VipMusicAccessStatus {
  let storedAccount: UserAccount | null = null;
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY_AUTH_USER) : null;
    storedAccount = raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    storedAccount = null;
  }

  const isAdminAccount = Boolean(params.isAdmin ?? isUserAdmin(storedAccount));
  const activePlan: SubscriptionPlan =
    params.subscriptionPlan ?? (storedAccount?.plan as SubscriptionPlan) ?? 'free';
  const hasPaidTier =
    Boolean(params.isPremium) || activePlan === 'premium' || activePlan === 'plus';

  if (isAdminAccount) {
    return {
      isPremiumUnlocked: true,
      isAdminAccount: true,
      activePlan,
      unlockReason: 'Admin · Miễn phí toàn bộ',
    };
  }
  if (hasPaidTier) {
    const planLabel = activePlan === 'plus' ? 'Plus' : 'Premium';
    return {
      isPremiumUnlocked: true,
      isAdminAccount: false,
      activePlan,
      unlockReason: `Gói ${planLabel} · Đã mở khóa VIP`,
    };
  }
  return {
    isPremiumUnlocked: false,
    isAdminAccount: false,
    activePlan: 'free',
    unlockReason: null,
  };
}

interface BankQrConfig {
  bankId: string;
  accountNo: string;
  accountName: string;
  customQrUrl?: string;
}

const DEFAULT_QR_CONFIG: BankQrConfig = {
  bankId: 'MB',
  accountNo: '0778901259',
  accountName: 'MAC KHANH DUY',
  customQrUrl: '',
};

export const MusicLibraryModal: React.FC<MusicLibraryModalProps> = ({
  isOpen,
  onClose,
  userName = 'Bạn học',
  isAdmin,
  isPremium,
  subscriptionPlan,
  activeTrackId,
  customMusicName = '',
  isMusicPlaying,
  lyricsLanguage: controlledLyricsLang,
  onChangeLyricsLanguage,
  initialGenreFilter,
  onSelectTrack,
  onUploadCustomFile,
  onOpenPricing,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'vip'>('all');
  const [genreFilter, setGenreFilter] = useState<string>(initialGenreFilter || 'all');
  const [internalLyricsLang, setInternalLyricsLang] = useState<LyricsLanguage>('vi');
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => loadUnlockedVipTrackIds());

  const activeLyricsLang: LyricsLanguage = controlledLyricsLang ?? internalLyricsLang;
  const handleSelectLyricsLang = (lang: LyricsLanguage) => {
    setInternalLyricsLang(lang);
    onChangeLyricsLanguage?.(lang);
  };

  // QR Checkout for purchasing individual VIP track
  const [checkoutTrack, setCheckoutTrack] = useState<SpinMusicTrack | null>(null);
  const [selectedBankId, setSelectedBankId] = useState<string>('MB');
  const [bankConfig, setBankConfig] = useState<BankQrConfig>(DEFAULT_QR_CONFIG);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptFileName, setReceiptFileName] = useState<string>('');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const localMp3InputRef = useRef<HTMLInputElement>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const vipAccess = useMemo(
    () =>
      checkUserVipMusicAccess({
        isPremium,
        subscriptionPlan,
        isAdmin,
      }),
    [isPremium, subscriptionPlan, isAdmin, isOpen]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (initialGenreFilter) {
      setGenreFilter(initialGenreFilter);
    }
    setUnlockedIds(loadUnlockedVipTrackIds());
    setCheckoutTrack(null);
    setReceiptPreview(null);
    setReceiptFileName('');
    setCheckoutError(null);

    fetch('/api/payment/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) {
          setBankConfig({
            bankId: data.settings.bankId || 'MB',
            accountNo: data.settings.accountNo || '0778901259',
            accountName: data.settings.accountName || 'MAC KHANH DUY',
            customQrUrl: data.settings.customQrUrl || '',
          });
        }
      })
      .catch(() => {});
  }, [isOpen, initialGenreFilter]);

  const WORLD_GENRE_CHIPS = [
    { id: 'all', label: 'Tất cả thế giới' },
    { id: 'thsh', label: 'Tinh Hà "Say Hi" (Miễn phí)' },
    { id: 'vn', label: 'Việt Nam' },
    { id: 'edm_phonk', label: 'EDM & Phonk' },
    { id: 'hiphop_rnb', label: 'Hip-Hop, Trap & R&B' },
    { id: 'rock_metal', label: 'Rock & Metal' },
    { id: 'classical_jazz', label: 'Cổ điển & Jazz' },
    { id: 'asia', label: 'K-Pop, J-Pop & C-Pop' },
    { id: 'latin', label: 'Latin & Caribe' },
    { id: 'world', label: 'Châu Phi, Ấn, Ả Rập & Celtic' },
  ];

  const normalizeSearch = (value: string) =>
    value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');

  const matchesWorldGenreChip = (t: SpinMusicTrack, chipId: string) => {
    if (chipId === 'all') return true;
    const text = `${t.genre} ${t.region} ${t.preset}`.toLowerCase();
    switch (chipId) {
      case 'thsh':
        return text.includes('tinh hà') || text.includes('say hi');
      case 'vn':
        return t.region.toLowerCase().includes('việt nam') || t.preset === 'bolero' || t.genre.toLowerCase().includes('v-pop');
      case 'edm_phonk':
        return ['edm', 'phonk', 'synthwave'].includes(t.preset) || /house|trance|dubstep|drum|hardstyle|vinahouse/i.test(text);
      case 'hiphop_rnb':
        return ['trap', 'lofi'].includes(t.preset) || /hip-hop|rap|drill|r&b|soul|funk|gospel/i.test(text);
      case 'rock_metal':
        return ['rock', 'metal'].includes(t.preset) || /rock|metal|punk|grunge|indie/i.test(text);
      case 'classical_jazz':
        return ['classical', 'jazz'].includes(t.preset) || /jazz|blues|swing|opera|giao hưởng|piano|cello|waltz/i.test(text);
      case 'asia':
        return ['cpop'].includes(t.preset) || /hàn quốc|nhật bản|trung hoa|đài loan|mông cổ|k-pop|j-pop|c-pop|anime|k-hiphop/i.test(text);
      case 'latin':
        return ['latin', 'reggae'].includes(t.preset) || /brazil|cuba|mexico|argentina|tây ban nha|colombia|peru|caribe|jamaica|latin/i.test(text);
      case 'world':
        return ['afrobeat', 'indian', 'arabic', 'celtic', 'rpg', 'epic'].includes(t.preset) || /châu phi|nigeria|nam phi|ấn độ|trung đông|ai cập|scotland|ireland|thế giới/i.test(text);
      default:
        return true;
    }
  };

  const filteredTracks = useMemo(() => {
    const q = normalizeSearch(searchQuery.trim());
    return SPIN_MUSIC_CATALOG.filter((t) => {
      if (tierFilter !== 'all' && t.tier !== tierFilter) return false;
      if (!matchesWorldGenreChip(t, genreFilter)) return false;
      if (!q) return true;
      const lyricsVi = getTrackLyrics(t, 'vi').join(' ');
      const lyricsEn = getTrackLyrics(t, 'en').join(' ');
      const haystack = normalizeSearch(
        `${t.title} ${t.artists || ''} ${t.genre} ${t.region} ${t.description} ${lyricsVi} ${lyricsEn} ${
          t.tier === 'free' ? 'free miễn phí' : 'vip trả phí'
        }`
      );
      return haystack.includes(q);
    });
  }, [searchQuery, tierFilter, genreFilter]);

  const thshFreeTracks = useMemo(
    () => filteredTracks.filter((t) => t.tier === 'free' && t.id.startsWith('free-thsh-')),
    [filteredTracks]
  );
  const otherFreeTracks = useMemo(
    () => filteredTracks.filter((t) => t.tier === 'free' && !t.id.startsWith('free-thsh-')),
    [filteredTracks]
  );
  const vipTracks = useMemo(
    () => filteredTracks.filter((t) => t.tier === 'vip'),
    [filteredTracks]
  );

  if (!isOpen) return null;

  const isTrackUnlocked = (track: SpinMusicTrack) =>
    track.tier === 'free' || vipAccess.isPremiumUnlocked || unlockedIds.includes(track.id);

  const handleTrackAction = (track: SpinMusicTrack) => {
    if (isTrackUnlocked(track)) {
      onSelectTrack(track);
      onClose();
      return;
    }
    setCheckoutTrack(track);
    setReceiptPreview(null);
    setReceiptFileName('');
    setCheckoutError(null);
  };

  const handleLocalMp3Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadCustomFile(file);
      onClose();
    }
    e.target.value = '';
  };

  const handleReceiptSelect = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setCheckoutError('Vui lòng chọn đúng tệp ảnh chụp biên lai (PNG, JPG, WebP).');
      return;
    }
    setCheckoutError(null);
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setReceiptPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const copyText = (value: string, label: string) => {
    try {
      navigator.clipboard?.writeText(value);
    } catch {}
    setCopyMessage(`Đã sao chép ${label}`);
    setTimeout(() => setCopyMessage(null), 2200);
  };

  const cleanUser = (userName || 'HOCSINH')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 12) || 'MAX10';

  const activeBank = AVAILABLE_BANKS.find((b) => b.id === selectedBankId) || AVAILABLE_BANKS[0];
  const bankBin = activeBank.id === 'ZaloPay' ? '970422' : activeBank.id;
  const transferSyntax = checkoutTrack
    ? `MAX10 NHACVIP ${checkoutTrack.preset.toUpperCase()} ${cleanUser}`
    : '';

  const qrUrl = checkoutTrack
    ? bankConfig.customQrUrl ||
      `https://img.vietqr.io/image/${bankBin}-${bankConfig.accountNo}-compact2.png?amount=${
        checkoutTrack.price
      }&addInfo=${encodeURIComponent(transferSyntax)}&accountName=${encodeURIComponent(
        bankConfig.accountName
      )}`
    : '';

  const handleConfirmQrPurchase = async () => {
    if (!checkoutTrack) return;
    if (!receiptPreview) {
      setCheckoutError('Vui lòng quét mã QR chuyển tiền và tải ảnh chụp màn hình biên lai để mở khóa bài hát.');
      receiptInputRef.current?.click();
      return;
    }
    setIsVerifying(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/payment/verify-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: 'music_vip',
          trackId: checkoutTrack.id,
          trackTitle: checkoutTrack.title,
          studentName: userName || 'Bạn học',
          amount: checkoutTrack.price,
          bankName: activeBank.name,
          bankId: activeBank.id,
          transferContent: transferSyntax,
          receiptImage: receiptPreview,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setCheckoutError(data?.error || 'Xác minh biên lai chưa thành công, vui lòng thử lại.');
        setIsVerifying(false);
        return;
      }

      const updated = saveUnlockedVipTrackId(checkoutTrack.id);
      setUnlockedIds(updated);
      onSelectTrack(checkoutTrack);
      setIsVerifying(false);
      setCheckoutTrack(null);
      onClose();
    } catch {
      setCheckoutError('Không kết nối được máy chủ xác minh thanh toán. Vui lòng thử lại.');
      setIsVerifying(false);
    }
  };

  const renderTrackRow = (track: SpinMusicTrack) => {
    const unlocked = isTrackUnlocked(track);
    const isActive = activeTrackId === track.id;

    return (
      <div
        key={track.id}
        className={`p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
          isActive
            ? 'bg-sky-500/15 border-sky-400'
            : track.tier === 'vip' && !unlocked
            ? 'bg-slate-900/70 border-slate-800 hover:border-amber-400/50'
            : 'bg-slate-900/90 border-slate-800 hover:border-slate-600'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white truncate">{track.title}</span>
          </div>
          {track.artists && (
            <p className="text-[11px] font-medium text-amber-300/90 truncate">
              {track.artists}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span>{track.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="text-sky-300/90">{track.region}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{track.bpm} BPM</span>
            <span aria-hidden="true">·</span>
            {track.tier === 'free' ? (
              <span className="font-semibold text-emerald-400">Miễn phí</span>
            ) : vipAccess.isAdminAccount ? (
              <span className="font-semibold text-emerald-400">VIP · Miễn phí Admin</span>
            ) : vipAccess.isPremiumUnlocked ? (
              <span className="font-semibold text-emerald-400">
                VIP · Đã mở ({vipAccess.activePlan === 'plus' ? 'Plus' : 'Premium'})
              </span>
            ) : unlocked ? (
              <span className="font-semibold text-sky-400">VIP · Đã mua</span>
            ) : (
              <span className="font-semibold text-amber-400 tabular-nums">
                VIP · {track.price.toLocaleString('vi-VN')}đ
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            ♪ “{getTrackLyrics(track, activeLyricsLang)[0]}”
          </p>
        </div>

        <div className="shrink-0">
          {unlocked ? (
            <button
              type="button"
              onClick={() => handleTrackAction(track)}
              className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-sky-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-white border border-slate-700'
              }`}
            >
              {isActive ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{isMusicPlaying ? 'Đang phát' : 'Đã chọn'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
                  <span>Chọn & Phát</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleTrackAction(track)}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Mua {track.price.toLocaleString('vi-VN')}đ</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Thư Viện Nhạc Đổi Nhạc Vòng Quay XP"
    >
      <div className="relative w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-slate-900/90 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {checkoutTrack ? (
                <button
                  type="button"
                  onClick={() => setCheckoutTrack(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  aria-label="Quay lại danh sách nhạc"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <Music className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                {checkoutTrack
                  ? `Mở khóa bài VIP: ${checkoutTrack.title}`
                  : 'Thư Viện Nhạc Vòng Quay XP'}
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {vipAccess.isAdminAccount
                ? 'Quyền Quản trị viên: Mở khóa miễn phí toàn bộ nhạc Miễn phí & VIP'
                : vipAccess.isPremiumUnlocked
                ? `Trạng thái ${vipAccess.activePlan === 'plus' ? 'Plus' : 'Premium'}: Toàn bộ bài nhạc VIP đã mở khóa`
                : 'Phân loại Miễn phí và VIP · Nâng cấp Premium hoặc quét mã QR để mở khóa nhạc VIP'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Đóng thư viện nhạc"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {checkoutTrack ? (
          /* ======================== QR CHECKOUT FOR VIP TRACK ======================== */
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{checkoutTrack.title}</div>
                <div className="text-xs text-slate-400">
                  {checkoutTrack.genre} · {checkoutTrack.bpm} BPM
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-base font-black text-amber-400 tabular-nums">
                  {checkoutTrack.price.toLocaleString('vi-VN')}đ
                </div>
                <div className="text-[11px] text-slate-400">Mua 1 lần · Dùng mãi mãi</div>
              </div>
            </div>

            {onOpenPricing && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                <div className="text-xs text-emerald-200 leading-relaxed">
                  <strong>Mẹo tiết kiệm:</strong> Quét mã QR nạp <strong>Gói Plus / Premium</strong> sẽ mở khóa{' '}
                  <strong>toàn bộ Nhạc VIP</strong> mà không cần mua từng bài!
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPricing('premium');
                  }}
                  className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Nạp Plus / Premium
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              <div className="sm:col-span-5 flex flex-col items-center p-3 rounded-xl bg-white text-slate-900">
                <img
                  src={qrUrl}
                  alt={`Mã QR thanh toán ${checkoutTrack.title}`}
                  referrerPolicy="no-referrer"
                  className="w-44 h-44 object-contain"
                />
                <div className="mt-1.5 text-[11px] font-bold text-slate-700 text-center">
                  Quét mã VietQR · {checkoutTrack.price.toLocaleString('vi-VN')}đ
                </div>
              </div>

              <div className="sm:col-span-7 space-y-2.5 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Chọn ngân hàng / ví</label>
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs font-medium"
                  >
                    {AVAILABLE_BANKS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Chủ tài khoản:</span>
                    <span className="font-bold text-white">{bankConfig.accountName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Số tài khoản:</span>
                    <button
                      type="button"
                      onClick={() => copyText(bankConfig.accountNo, 'số tài khoản')}
                      className="inline-flex items-center gap-1 font-bold text-sky-400 hover:text-sky-300 cursor-pointer tabular-nums"
                    >
                      <span>{bankConfig.accountNo}</span>
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400 shrink-0">Nội dung CK:</span>
                    <button
                      type="button"
                      onClick={() => copyText(transferSyntax, 'nội dung chuyển khoản')}
                      className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200 cursor-pointer truncate"
                    >
                      <span className="truncate">{transferSyntax}</span>
                      <Copy className="w-3 h-3 shrink-0" />
                    </button>
                  </div>
                </div>

                {copyMessage && (
                  <div className="text-[11px] font-semibold text-emerald-400">{copyMessage}</div>
                )}

                <div className="space-y-2 pt-1">
                  <input
                    ref={receiptInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleReceiptSelect(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => receiptInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-dashed border-sky-400/60 text-sky-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {receiptFileName
                        ? `Đã chọn biên lai: ${receiptFileName}`
                        : 'Tải ảnh chụp biên lai đã chuyển tiền'}
                    </span>
                  </button>

                  {receiptPreview && (
                    <div className="rounded-lg overflow-hidden border border-slate-800 max-h-28 bg-slate-900 flex items-center justify-center">
                      <img
                        src={receiptPreview}
                        alt="Ảnh chụp biên lai chuyển khoản"
                        className="max-h-28 object-contain"
                      />
                    </div>
                  )}

                  {checkoutError && (
                    <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
                      {checkoutError}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={handleConfirmQrPurchase}
                    className="w-full min-h-[42px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>
                      {isVerifying
                        ? 'Đang xác minh biên lai...'
                        : `Xác nhận đã chuyển ${checkoutTrack.price.toLocaleString('vi-VN')}đ & Phát nhạc`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ======================== 1-COLUMN MUSIC CATALOG (MIỄN PHÍ -> VIP) ======================== */
          <>
            {/* Search & Filters Bar */}
            <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/50 shrink-0">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên bài hát, Tinh Hà Say Hi, lời nhạc hoặc thể loại (Lofi, EDM, Bolero...)"
                    className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-sky-400 outline-none text-xs sm:text-sm text-white placeholder:text-slate-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      aria-label="Xóa từ khóa tìm kiếm"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Upload Local MP3 Button */}
                <input
                  ref={localMp3InputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleLocalMp3Change}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => localMp3InputRef.current?.click()}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Tải file nhạc MP3 có sẵn trên thiết bị"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Tải MP3 từ máy</span>
                  <span className="sm:hidden">MP3 máy</span>
                </button>
              </div>

              {/* Filter Tabs + Bilingual Lyrics Language Toggle + Premium Status */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${SPIN_MUSIC_CATALOG.length})` },
                      {
                        id: 'free',
                        label: `Miễn phí (${SPIN_MUSIC_CATALOG.filter((t) => t.tier === 'free').length})`,
                      },
                      {
                        id: 'vip',
                        label: `VIP (${SPIN_MUSIC_CATALOG.filter((t) => t.tier === 'vip').length})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTierFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        tierFilter === tab.id
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Thanh tùy chọn ngôn ngữ lời bài hát: Chỉ Tiếng Việt hoặc Tiếng Anh */}
                <div
                  className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800"
                  role="group"
                  aria-label="Chọn ngôn ngữ lời bài hát"
                >
                  <span className="px-2 text-[11px] font-semibold text-slate-400 whitespace-nowrap">
                    Lời:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectLyricsLang('vi')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeLyricsLang === 'vi'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectLyricsLang('en')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeLyricsLang === 'en'
                        ? 'bg-sky-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                </div>

                {!vipAccess.isPremiumUnlocked && onOpenPricing && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPricing('premium');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    <span>Quét QR nạp Plus/Premium (Free hết VIP)</span>
                  </button>
                )}

                {vipAccess.isPremiumUnlocked && vipAccess.unlockReason && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{vipAccess.unlockReason}</span>
                  </span>
                )}
              </div>

              {/* World Genre Quick Filter Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {WORLD_GENRE_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setGenreFilter(chip.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      genreFilter === chip.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Uploaded MP3 Indicator if selected */}
            {activeTrackId === 'custom-file' && customMusicName && (
              <div className="mx-4 mt-3 p-3 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-sky-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      File từ máy: {customMusicName}
                    </div>
                    <div className="text-[11px] text-sky-300">
                      {isMusicPlaying ? 'Đang phát từ thiết bị của bạn' : 'Đã chọn'}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-sky-300 shrink-0">Đang chọn</span>
              </div>
            )}

            {/* Single-Column Categorized Song List: Miễn phí & VIP */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {filteredTracks.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  Không tìm thấy bài nhạc phù hợp với "{searchQuery}". Bạn có thể thử từ khóa khác hoặc tải file MP3 từ máy!
                </div>
              ) : (
                <>
                  {thshFreeTracks.length > 0 && (
                    <section className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-amber-300 pb-1 border-b border-amber-500/30">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                          <span>Tinh Hà &quot;Say Hi&quot; — Miễn phí tất cả ({thshFreeTracks.length})</span>
                        </span>
                        <span className="text-[11px] text-emerald-400 font-semibold">
                          100% Free trọn bộ
                        </span>
                      </div>
                      <div className="space-y-2">{thshFreeTracks.map(renderTrackRow)}</div>
                    </section>
                  )}

                  {otherFreeTracks.length > 0 && (
                    <section className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-400 pb-1 border-b border-slate-800">
                        <span>Miễn phí Thế giới ({otherFreeTracks.length})</span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          Phát ngay không giới hạn
                        </span>
                      </div>
                      <div className="space-y-2">{otherFreeTracks.map(renderTrackRow)}</div>
                    </section>
                  )}

                  {vipTracks.length > 0 && (
                    <section className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-amber-300 pb-1 border-b border-slate-800">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>VIP ({vipTracks.length})</span>
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {vipAccess.isPremiumUnlocked
                            ? 'Đã mở khóa toàn bộ'
                            : 'Mở qua QR hoặc gói Plus / Premium'}
                        </span>
                      </div>
                      <div className="space-y-2">{vipTracks.map(renderTrackRow)}</div>
                    </section>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
