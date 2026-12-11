import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  RotateCw,
  Zap,
  Trophy,
  Sparkles,
  TrendingUp,
  History,
  Compass,
  Gift,
  Info,
  Shield,
  Volume2,
  VolumeX,
  Music,
  Mic,
  Globe,
  Search,
  ChevronDown,
  Stamp,
  Luggage,
  MapPin,
  Plane,
  Check,
  Calendar,
  BookOpen,
  ArrowRight,
  SkipForward,
  Crown,
  ExternalLink,
} from 'lucide-react';
import {
  RARITY_TIERS,
  RARITY_MAP,
  GiftRarity,
  HolidayId,
  HOLIDAY_CONFIGS,
  HOLIDAY_GIFT_POOLS,
  saveReceivedHolidayGiftRecords,
} from './HolidayGiftAnimationModal';
import { HolidayMax10Avatar, openHolidayShowcasePage } from './HolidayMax10Avatar';
import {
  getActiveMonthHoliday,
  getHolidayShowcaseProfile,
  getMonthVisibleHolidayProfiles,
} from './holidayShowcaseData';
import {
  loadStudentAchievements,
  saveStudentAchievements,
  StudentAchievementStats,
} from '../../data/initialAchievements';
import { calculateLevel, formatLevelLabel, MAX_LEVEL } from '../../types/achievements';
import {
  celebrateMilestone,
  launchCanvasFireworks,
  launchConfettiCannons,
  launchGoldenStarBurst,
} from '../../utils/confettiFireworks';
import { soundEffects } from '../../utils/soundEffects';
import ronaldoSiuStadiumImg from '../../assets/images/ronaldo_siu_stadium_1794918922903.jpg';
import type { MainTabId } from './Sidebar';
import { Spin3DArtwork, resolveSpin3DArtworkKind } from './Spin3DIcons';
import { isUserAdmin, STORAGE_KEY_AUTH_USER, UserAccount } from '../../types/auth';
import type { SubscriptionPlan } from './PricingUpgradeModal';
import {
  SPIN_MUSIC_CATALOG,
  SpinMusicTrack,
  LyricsLanguage,
  SingerVoiceId,
  SINGER_VOICE_OPTIONS,
  getActiveMonthMusicInfo,
  getTrackLyrics,
} from './XpSpinMusicCatalog';
import { globalMusicEngine, useGlobalMusic } from '../../utils/globalMusicEngine';
import { MusicLibraryModal } from './MusicLibraryModal';
import {
  WORLD_COUNTRIES,
  WorldContinent,
  getCountryByCode,
  getCountryGiftPool,
} from './worldCountries';

export interface XpSpinItem {
  id: string;
  name: string;
  icon: string;
  rarity: GiftRarity;
  xpBonus: number;
  description: string;
  isRonaldoSiu?: boolean;
  holidayId?: HolidayId;
  countryCode?: string;
  countryName?: string;
}

export interface XpSpinHistoryRecord {
  id: string;
  item: XpSpinItem;
  spunAt: string;
}

export const XP_SPIN_POOL: XpSpinItem[] = [
  // 0,5% Thần Thoại — Xanh Lá (Emerald/Green)
  {
    id: 'xp-mythic-emerald-champion',
    name: 'Hào Quang Nhà Vô Địch Max10',
    icon: '⚽',
    rarity: 'mythic',
    xpBonus: 5000,
    isRonaldoSiu: true,
    description:
      'Tuyệt phẩm Thần Thoại Xanh Lá (0,5%)! Cộng thẳng +5.000 XP thăng nhiều cấp liên tiếp cùng hiệu ứng sân cỏ đặc biệt!',
  },
  {
    id: 'xp-mythic-golden-ball',
    name: 'Quả Bóng Vàng Kinh Nghiệm',
    icon: '🏆',
    rarity: 'mythic',
    xpBonus: 3500,
    isRonaldoSiu: true,
    description:
      'Bảo vật Thần Thoại Xanh Lá (0,5%) giúp bứt phá tốc độ chinh phục Cấp 2412 (MAX)!',
  },
  {
    id: 'xp-mythic-emerald-core',
    name: 'Ngọc Lục Bảo Tri Thức Max10',
    icon: '💚',
    rarity: 'mythic',
    xpBonus: 2500,
    isRonaldoSiu: true,
    description:
      'Tinh hoa Thần Thoại Xanh Lá (0,5%) rực sáng hào quang — thăng cấp siêu tốc ngay lập tức!',
  },

  // 10% Huyền Thoại — Vàng Cam
  {
    id: 'xp-leg-crown',
    name: 'Vương Miện Thủ Khoa',
    icon: '👑',
    rarity: 'legendary',
    xpBonus: 900,
    description: 'Phần thưởng Huyền Thoại (10%) giúp tích lũy gần 1.000 XP thăng cấp tức thì.',
  },
  {
    id: 'xp-leg-bolt',
    name: 'Tia Sét Tăng Tốc Cấp',
    icon: '⚡',
    rarity: 'legendary',
    xpBonus: 850,
    description: 'Nguồn năng lượng bùng nổ giúp vượt cấp nhanh chóng trên bảng xếp hạng.',
  },
  {
    id: 'xp-leg-flame',
    name: 'Ngọn Lửa Bứt Phá XP',
    icon: '🔥',
    rarity: 'legendary',
    xpBonus: 800,
    description: 'Thắp sáng tinh thần ôn thi THCS với lượng XP Huyền Thoại cực lớn.',
  },

  // 15% Siêu Hiếm — Tím
  {
    id: 'xp-sr-rocket',
    name: 'Tên Lửa Vượt Cấp',
    icon: '🚀',
    rarity: 'super_rare',
    xpBonus: 500,
    description: 'Vật phẩm Siêu Hiếm (15%) đẩy thanh kinh nghiệm tiến vọt về mốc cấp tiếp theo.',
  },
  {
    id: 'xp-sr-diamond',
    name: 'Kim Cương Trí Tuệ',
    icon: '💎',
    rarity: 'super_rare',
    xpBonus: 460,
    description: 'Viên kim cương lấp lánh mang theo lượng XP quý giá cho hành trình Điểm 10.',
  },
  {
    id: 'xp-sr-target',
    name: 'Mũi Tên Điểm 10',
    icon: '🎯',
    rarity: 'super_rare',
    xpBonus: 450,
    description: 'Bắn trúng hồng tâm tri thức, nhận ngay +450 XP vinh dự.',
  },

  // 50% Hiếm — Xanh Dương
  {
    id: 'xp-rare-star',
    name: 'Ngôi Sao May Mắn',
    icon: '🌟',
    rarity: 'rare',
    xpBonus: 280,
    description: 'Ngôi sao sáng giúp cộng thêm +280 XP vào hồ sơ thành tích.',
  },
  {
    id: 'xp-rare-book',
    name: 'Bí Kíp Luyện Đề',
    icon: '📘',
    rarity: 'rare',
    xpBonus: 250,
    description: 'Cuốn bí kíp cô đọng kiến thức Toán, Văn, Anh THCS kèm +250 XP.',
  },
  {
    id: 'xp-rare-compass',
    name: 'La Bàn Thông Thái',
    icon: '🧭',
    rarity: 'rare',
    xpBonus: 260,
    description: 'Định hướng lộ trình học tập chuẩn xác và tích lũy +260 XP.',
  },

  // 70% Bình Thường — Xám Bạc
  {
    id: 'xp-com-clover',
    name: 'Cỏ Bốn Lá Kinh Nghiệm',
    icon: '🍀',
    rarity: 'common',
    xpBonus: 140,
    description: 'Món quà may mắn nhẹ nhàng cộng +140 XP mỗi lượt quay.',
  },
  {
    id: 'xp-com-coin',
    name: 'Đồng Xu XP Sáng Lấp',
    icon: '🪙',
    rarity: 'common',
    xpBonus: 120,
    description: 'Tích tiểu thành đại — từng đồng xu XP đưa bạn tới gần đỉnh cao 2412.',
  },
  {
    id: 'xp-com-battery',
    name: 'Pin Năng Lượng Học Tập',
    icon: '🔋',
    rarity: 'common',
    xpBonus: 130,
    description: 'Nạp đầy năng lượng học bài mỗi ngày với +130 XP.',
  },
];

const STORAGE_KEY_XP_SPIN_HISTORY = 'max10_xp_spin_history_v1';
const STORAGE_KEY_XP_SPIN_COUNT = 'max10_xp_spin_daily_count_v1';
const STORAGE_KEY_SELECTED_COUNTRY = 'max10_world_country_code_v1';

const RARITY_RANK: Record<GiftRarity, number> = {
  mythic: 5,
  legendary: 4,
  super_rare: 3,
  rare: 2,
  common: 1,
};

function rollWeightedFromPool(pool: XpSpinItem[]): XpSpinItem {
  const totalWeight = RARITY_TIERS.reduce((sum, t) => sum + t.weight, 0);
  let r = Math.random() * totalWeight;
  let chosenRarity: GiftRarity = 'common';

  for (const tier of RARITY_TIERS) {
    if (r < tier.weight) {
      chosenRarity = tier.id;
      break;
    }
    r -= tier.weight;
  }

  const candidates = pool.filter((item) => item.rarity === chosenRarity);
  if (candidates.length === 0) return pool[pool.length - 1];
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadSpinCount(): number {
  try {
    const today = getTodayKey();
    if (localStorage.getItem(`${STORAGE_KEY_XP_SPIN_COUNT}_date`) !== today) {
      localStorage.setItem(STORAGE_KEY_XP_SPIN_COUNT, '0');
      localStorage.setItem(`${STORAGE_KEY_XP_SPIN_COUNT}_date`, today);
      return 0;
    }
    const n = Number(localStorage.getItem(STORAGE_KEY_XP_SPIN_COUNT) || 0);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

function saveSpinCount(count: number) {
  try {
    localStorage.setItem(STORAGE_KEY_XP_SPIN_COUNT, String(count));
    localStorage.setItem(`${STORAGE_KEY_XP_SPIN_COUNT}_date`, getTodayKey());
  } catch {}
}

function loadSpinHistory(): XpSpinHistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_XP_SPIN_HISTORY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSpinHistory(records: XpSpinHistoryRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY_XP_SPIN_HISTORY, JSON.stringify(records.slice(0, 20)));
  } catch {}
}

const STORAGE_KEY_BONUS_XP_SPINS = 'max10_bonus_xp_spins_v1';

export function loadBonusXpSpins(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BONUS_XP_SPINS);
    const n = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function addBonusXpSpins(delta = 1): number {
  const next = loadBonusXpSpins() + Math.max(0, Math.round(delta));
  try {
    localStorage.setItem(STORAGE_KEY_BONUS_XP_SPINS, String(next));
    window.dispatchEvent(new CustomEvent('max10_bonus_spins_updated'));
  } catch {}
  return next;
}

export function consumeBonusXpSpin(): number {
  const cur = loadBonusXpSpins();
  if (cur <= 0) return 0;
  const next = cur - 1;
  try {
    localStorage.setItem(STORAGE_KEY_BONUS_XP_SPINS, String(next));
    window.dispatchEvent(new CustomEvent('max10_bonus_spins_updated'));
  } catch {}
  return next;
}

const WORLD_CONTINENTS: Array<'all' | WorldContinent> = [
  'all',
  'Châu Á',
  'Châu Âu',
  'Châu Mỹ',
  'Châu Phi',
  'Châu Đại Dương',
];

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function getPoolForMode(
  mode: 'holiday' | 'country' | 'xp',
  countryCode: string,
  holidayId: HolidayId
): XpSpinItem[] {
  if (mode === 'xp') return XP_SPIN_POOL;
  if (mode === 'holiday') {
    const pool = HOLIDAY_GIFT_POOLS[holidayId] || HOLIDAY_GIFT_POOLS.noel;
    return pool.map((gift) => ({
      id: gift.id,
      name: gift.name,
      icon: gift.icon,
      rarity: gift.rarity,
      xpBonus: gift.xpBonus,
      description: gift.description,
      holidayId,
    }));
  }
  return getCountryGiftPool(countryCode).map((gift) => ({
    id: gift.id,
    name: gift.name,
    icon: gift.icon,
    rarity: gift.rarity,
    xpBonus: gift.xpBonus,
    description: gift.description,
    isRonaldoSiu: gift.isRonaldoSiu,
    countryCode: gift.countryCode,
    countryName: gift.countryName,
  }));
}

const CountryFlag: React.FC<{
  code: string;
  flag: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}> = ({ code, flag, name = code, size = 'sm', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [code]);

  const dimCls =
    size === 'xl'
      ? 'w-14 h-10 rounded-lg'
      : size === 'lg'
      ? 'w-11 h-8 rounded-md'
      : size === 'md'
      ? 'w-7 h-5 rounded-[4px]'
      : size === 'sm'
      ? 'w-5 h-3.5 rounded-[3px]'
      : 'w-4 h-3 rounded-[2px]';

  if (imgFailed || !/^[A-Za-z]{2}$/.test(code)) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 font-bold leading-none ${className}`}
        title={name}
      >
        {flag}
      </span>
    );
  }

  const widthPx = size === 'xl' || size === 'lg' ? 160 : 80;

  return (
    <img
      src={`https://flagcdn.com/w${widthPx}/${code.toLowerCase()}.png`}
      alt={`Quốc kỳ ${name}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`inline-block shrink-0 object-cover border border-white/25 shadow-xs select-none ${dimCls} ${className}`}
    />
  );
};

function isFlagEmoji(icon: string): boolean {
  return /^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(icon);
}

function renderItemVisual(item: XpSpinItem, size: 'sm' | 'md' | 'lg' = 'md') {
  if (item.holidayId) {
    const sizeCls =
      size === 'lg'
        ? 'text-5xl leading-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]'
        : size === 'sm'
        ? 'text-lg leading-none'
        : 'text-3xl leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]';
    return (
      <span className={`inline-flex items-center justify-center select-none ${sizeCls}`} aria-hidden="true">
        {item.icon}
      </span>
    );
  }
  if (item.countryCode) {
    if (isFlagEmoji(item.icon)) {
      return (
        <CountryFlag
          code={item.countryCode}
          flag={item.icon}
          name={item.countryName || item.name}
          size={size === 'lg' ? 'xl' : size === 'sm' ? 'sm' : 'lg'}
        />
      );
    }
    const sizeCls =
      size === 'lg'
        ? 'text-5xl leading-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]'
        : size === 'sm'
        ? 'text-lg leading-none'
        : 'text-3xl leading-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]';
    return (
      <span className={`inline-flex items-center justify-center select-none ${sizeCls}`} aria-hidden="true">
        {item.icon}
      </span>
    );
  }
  const artKind = resolveSpin3DArtworkKind(item.id, item.icon);
  const svgCls = size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-5 h-5 shrink-0' : 'w-10 h-10';
  return <Spin3DArtwork kind={artKind} className={svgCls} />;
}

export interface XpSpinScreenProps {
  isDark: boolean;
  userName?: string;
  variant?: 'page' | 'modal';
  onClose?: () => void;
  onNavigateToTab?: (tab: MainTabId) => void;
  isAdmin?: boolean;
  subscriptionPlan?: SubscriptionPlan;
  onOpenPricing?: (plan?: 'plus' | 'premium') => void;
}

export const XpSpinScreen: React.FC<XpSpinScreenProps> = ({
  isDark,
  userName = 'Bạn học',
  variant = 'page',
  onClose,
  onNavigateToTab,
  isAdmin: isAdminProp,
  subscriptionPlan: subscriptionPlanProp,
  onOpenPricing,
}) => {
  const monthHolidayProfiles = useMemo(() => getMonthVisibleHolidayProfiles(), []);
  const defaultMonthHoliday = useMemo(() => getActiveMonthHoliday(), []);
  const [selectedHolidayId, setSelectedHolidayId] = useState<HolidayId>(
    defaultMonthHoliday.holidayId
  );
  const [spinMode, setSpinMode] = useState<'holiday' | 'country' | 'xp'>(() =>
    monthHolidayProfiles.length > 0 ? 'holiday' : 'country'
  );
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SELECTED_COUNTRY);
      if (saved && WORLD_COUNTRIES.some((c) => c.code === saved)) {
        return saved;
      }
    } catch {}
    return 'VN';
  });
  const [showCountryDropdown, setShowCountryDropdown] = useState<boolean>(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState<string>('');
  const [countryContinentFilter, setCountryContinentFilter] = useState<'all' | WorldContinent>('all');

  const [stats, setStats] = useState<StudentAchievementStats>(() => loadStudentAchievements());
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'spinning_multi' | 'result'>('ready');
  const [stampScanIndex, setStampScanIndex] = useState<number | null>(null);
  const [stampImpact, setStampImpact] = useState<boolean>(false);
  const [wonItems, setWonItems] = useState<XpSpinItem[]>([]);
  const [flippedCards, setFlippedCards] = useState<Array<{ item: XpSpinItem; revealed: boolean }>>([]);
  const [spinCount, setSpinCount] = useState<number>(() => loadSpinCount());
  const [sessionXpEarned, setSessionXpEarned] = useState<number>(0);
  const [levelUpNotice, setLevelUpNotice] = useState<{
    prevLevel: number;
    newLevel: number;
    newTitle: string;
    xpGained: number;
  } | null>(null);
  const [showRonaldoSiu, setShowRonaldoSiu] = useState<boolean>(false);
  const [mythicOverlayItem, setMythicOverlayItem] = useState<{
    name: string;
    xpBonus: number;
  } | null>(null);
  const [ronaldoImgFailed, setRonaldoImgFailed] = useState<boolean>(false);
  const [history, setHistory] = useState<XpSpinHistoryRecord[]>(() => loadSpinHistory());
  const [bonusSpins, setBonusSpins] = useState<number>(() => loadBonusXpSpins());
  const [showRatesModal, setShowRatesModal] = useState<boolean>(false);
  const activeMonthMusicInfo = useMemo(() => getActiveMonthMusicInfo(), []);
  const [showMusicDrawer, setShowMusicDrawer] = useState<boolean>(false);
  const [musicDrawerGenre, setMusicDrawerGenre] = useState<string>('month');
  const [showFullLyricsModal, setShowFullLyricsModal] = useState<boolean>(false);
  const [phonkCodeInput, setPhonkCodeInput] = useState<string>('');
  const [phonkCodeFeedback, setPhonkCodeFeedback] = useState<string | null>(null);
  const music = useGlobalMusic();
  const {
    zingUrlInput,
    zingEmbedUrl,
    zingError,
    showZingPortalModal,
    zingPortalLoaded,
    youtubeInput,
    youtubeEmbedUrl,
    youtubeLabel,
    youtubeError,
    youtubeMinimized,
    musicEnabled,
    musicMutedByUser,
    vocalLyricsEnabled,
    lyricsLanguage,
    lyricLineIdx,
    customMusicName,
    activeTrackId,
  } = music;
  const [wheelStatusText, setWheelStatusText] = useState<string>(
    'Bấm Đóng Dấu XP để khám phá thế giới & thăng cấp!'
  );

  const storedAuthAccount = useMemo<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUTH_USER);
      return raw ? (JSON.parse(raw) as UserAccount) : null;
    } catch {
      return null;
    }
  }, [showMusicDrawer]);

  const effectiveIsAdmin = isAdminProp ?? isUserAdmin(storedAuthAccount);
  const effectivePlan: SubscriptionPlan =
    subscriptionPlanProp ?? (storedAuthAccount?.plan as SubscriptionPlan) ?? 'free';

  const activeCatalogTrack = useMemo(
    () =>
      SPIN_MUSIC_CATALOG.find((t) => t.id === activeTrackId) ||
      activeMonthMusicInfo.tracks[0] ||
      SPIN_MUSIC_CATALOG[0],
    [activeTrackId, activeMonthMusicInfo]
  );

  const activeCatalogSingers = useMemo(
    () =>
      activeCatalogTrack.supportedSingers?.length
        ? SINGER_VOICE_OPTIONS.filter((v) =>
            activeCatalogTrack.supportedSingers!.includes(v.id)
          )
        : SINGER_VOICE_OPTIONS,
    [activeCatalogTrack]
  );

  const spinTimersRef = useRef<number[]>([]);
  const stampIntervalRef = useRef<number | null>(null);
  const countryDropdownRef = useRef<HTMLDivElement | null>(null);

  const activeHolidayProfile = useMemo(
    () => getHolidayShowcaseProfile(selectedHolidayId),
    [selectedHolidayId]
  );

  const activeCountry = useMemo(
    () => getCountryByCode(selectedCountryCode),
    [selectedCountryCode]
  );

  const filteredCountries = useMemo(() => {
    const q = normalizeSearchText(countrySearchQuery);
    return WORLD_COUNTRIES.filter((c) => {
      if (countryContinentFilter !== 'all' && c.continent !== countryContinentFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizeSearchText(`${c.name} ${c.capital} ${c.continent} ${c.code}`);
      return haystack.includes(q);
    });
  }, [countrySearchQuery, countryContinentFilter]);

  const activePool: XpSpinItem[] = useMemo(
    () => getPoolForMode(spinMode, selectedCountryCode, selectedHolidayId),
    [spinMode, selectedCountryCode, selectedHolidayId]
  );

  const passportStampTiers = useMemo(() => {
    const ordered: GiftRarity[] = ['common', 'rare', 'super_rare', 'legendary', 'mythic'];
    return ordered.map((rarity) => {
      const candidates = activePool.filter((it) => it.rarity === rarity);
      const rep = candidates[candidates.length - 1] || activePool[0];
      return {
        rarity,
        tier: RARITY_MAP[rarity],
        xpBonus: rep.xpBonus,
        icon: rep.icon,
      };
    });
  }, [activePool]);

  const clearSpinTimers = () => {
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    if (stampIntervalRef.current !== null) {
      window.clearInterval(stampIntervalRef.current);
      stampIntervalRef.current = null;
    }
    setStampScanIndex(null);
  };

  useEffect(() => {
    if (!showCountryDropdown) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(e.target as Node)
      ) {
        setShowCountryDropdown(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCountryDropdown(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [showCountryDropdown]);

  useEffect(() => {
    setStats(loadStudentAchievements());
    setSpinCount(loadSpinCount());
    setHistory(loadSpinHistory());
    setBonusSpins(loadBonusXpSpins());
    const sync = () => setStats(loadStudentAchievements());
    const syncBonus = () => setBonusSpins(loadBonusXpSpins());
    const onActivateHolidaySpin = (e: Event) => {
      const detail = (e as CustomEvent<{ holidayId?: HolidayId }>).detail;
      if (detail?.holidayId) {
        setSelectedHolidayId(detail.holidayId);
      }
      setSpinMode('holiday');
      setShowCountryDropdown(false);
    };
    window.addEventListener('max10_achievements_updated', sync);
    window.addEventListener('max10_bonus_spins_updated', syncBonus);
    window.addEventListener('max10_set_spin_holiday', onActivateHolidaySpin);
    return () => {
      window.removeEventListener('max10_achievements_updated', sync);
      window.removeEventListener('max10_bonus_spins_updated', syncBonus);
      window.removeEventListener('max10_set_spin_holiday', onActivateHolidaySpin);
      clearSpinTimers();
    };
  }, []);

  const handleChangeLyricsLanguage = (lang: LyricsLanguage) => {
    globalMusicEngine.setLyricsLanguage(lang);
  };

  const startBackgroundMusic = () => {
    globalMusicEngine.startBackgroundMusic();
  };

  const handleToggleMusic = () => {
    const res = globalMusicEngine.toggleMusic();
    setWheelStatusText(res.statusText);
  };

  const handleChangeSingerVoice = (singerKey: SingerVoiceId) => {
    const status = globalMusicEngine.changeSinger(singerKey);
    setWheelStatusText(status);
  };

  const handleSelectCatalogTrack = (track: SpinMusicTrack) => {
    const status = globalMusicEngine.selectCatalogTrack(track);
    setWheelStatusText(status);
  };

  const handleToggleSpaceMusic = () => {
    const status = globalMusicEngine.toggleSpaceMusic();
    if (status) {
      setWheelStatusText(status);
    }
  };

  const getZingMp3Url = (keyword = ''): string => globalMusicEngine.getZingMp3Url(keyword);

  const handleOpenZingPortal = () => {
    const status = globalMusicEngine.openZingPortal();
    setWheelStatusText(status);
  };

  const handleCloseStopZingPortal = () => {
    const status = globalMusicEngine.closeStopZingPortal();
    setWheelStatusText(status);
  };

  const handlePlayZingMp3 = () => {
    const res = globalMusicEngine.playZingMp3();
    if (res.ok && res.statusText) {
      setWheelStatusText(res.statusText);
    }
  };

  const handleSwitchNextTrack = () => {
    const status = globalMusicEngine.switchNextTrack();
    if (status) {
      setWheelStatusText(status);
    }
  };

  const handleRedeemMusicCode = () => {
    const code = phonkCodeInput.trim().toUpperCase();
    if (!code) {
      setPhonkCodeFeedback('Nhập mã: PHONKMAX10, BRASIL, HERMOSA, VUTRU, LOFI hoặc SIUUU');
      return;
    }

    if (code === 'SIUUU' || code === 'SIU' || code === 'CR7' || code === 'RONALDO') {
      setPhonkCodeFeedback('👑 Kích hoạt thử nghiệm Thần Thoại CR7 SIUUUU!');
      setPhonkCodeInput('');
      triggerRonaldoSiuCelebration(6800, {
        name: 'Cristiano Ronaldo #7 (SIUUU Edition)',
        xpBonus: 2000,
      });
      return;
    }

    const codeTrackMap: Record<string, string> = {
      PHONKMAX10: 'phonk-drift-max10',
      PHONK: 'phonk-drift-max10',
      DRIFT: 'phonk-drift-max10',
      BRASIL: 'phonk-brazilian-bass',
      PHONKBRASIL: 'phonk-brazilian-bass',
      HERMOSA: 'hermosa',
      SAYHI: 'hermosa',
      LOFI: 'lofi-chill-thu-gian',
      CHILL: 'lofi-chill-thu-gian',
      VUTRU: 'space-cosmic-ambient',
      SPACE: 'space-cosmic-ambient',
      COSMIC: 'space-cosmic-ambient',
    };

    const matchedTrackId = codeTrackMap[code];
    const matchedTrack = matchedTrackId
      ? SPIN_MUSIC_CATALOG.find((t) => t.id === matchedTrackId)
      : undefined;

    if (matchedTrack) {
      handleSelectCatalogTrack(matchedTrack);
      setPhonkCodeFeedback(`⚡ Đã mở & phát: ${matchedTrack.title} (${matchedTrack.bpm} BPM)`);
      setPhonkCodeInput('');
    } else {
      setPhonkCodeFeedback('Mã gợi ý: PHONKMAX10, BRASIL, HERMOSA, VUTRU, LOFI, SIUUU');
    }
  };

  const handleUploadCustomMusicFile = (file: File) => {
    const status = globalMusicEngine.uploadCustomMusicFile(file);
    setWheelStatusText(status);
  };

  const handleSelectCountry = (countryCode: string) => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setWonItems([]);
    setFlippedCards([]);
    setPhase('ready');
    setStampImpact(false);
    setSpinMode('country');
    setSelectedCountryCode(countryCode);
    setShowCountryDropdown(false);
    const chosen = getCountryByCode(countryCode);
    setWheelStatusText(`Đã chọn điểm đến: ${chosen.flag} ${chosen.name}!`);
    try {
      localStorage.setItem(STORAGE_KEY_SELECTED_COUNTRY, countryCode);
    } catch {}
    soundEffects.playClick();
  };

  const handleSelectHolidaySpin = (holidayId?: HolidayId) => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setWonItems([]);
    setFlippedCards([]);
    setPhase('ready');
    setStampImpact(false);
    setShowCountryDropdown(false);
    const targetId = holidayId || selectedHolidayId;
    setSelectedHolidayId(targetId);
    setSpinMode('holiday');
    const chosen = getHolidayShowcaseProfile(targetId);
    setWheelStatusText(`Quà Lễ ${chosen.monthLabel}: ${chosen.emoji} ${chosen.shortName}!`);
    soundEffects.playClick();
  };

  const handleSelectMode = (nextMode: 'holiday' | 'country' | 'xp') => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setWonItems([]);
    setFlippedCards([]);
    setPhase('ready');
    setStampImpact(false);
    setSpinMode(nextMode);
    if (nextMode === 'xp') {
      setShowCountryDropdown(false);
      setWheelStatusText('Chế độ Năng Lượng Max10 — Bấm Đóng Dấu XP!');
    } else if (nextMode === 'holiday') {
      setShowCountryDropdown(false);
      setWheelStatusText(
        `Quà Lễ ${activeHolidayProfile.monthLabel}: ${activeHolidayProfile.emoji} ${activeHolidayProfile.shortName}`
      );
    } else {
      setWheelStatusText(`Điểm đến: ${activeCountry.flag} ${activeCountry.name}`);
    }
  };

  const handleDrawHolidayCards = () => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setWonItems([]);
    setPhase('ready');
    const drawn = Array.from({ length: 3 }, () => ({
      item: rollWeightedFromPool(activePool),
      revealed: false,
    }));
    setFlippedCards(drawn);
    soundEffects.playClick();
  };

  const celebrateWinRarity = (bestRarity: GiftRarity, bestItem?: XpSpinItem) => {
    if (bestRarity === 'mythic') {
      triggerRonaldoSiuCelebration(6800, bestItem);
    } else if (bestRarity === 'legendary') {
      celebrateMilestone();
      launchCanvasFireworks(3800);
      launchConfettiCannons();
      launchGoldenStarBurst();
      soundEffects.playBadgeUnlocked();
    } else if (bestRarity === 'super_rare') {
      celebrateMilestone();
      launchGoldenStarBurst();
      soundEffects.playBadgeUnlocked();
    } else {
      soundEffects.playCheckInReward();
    }
  };

  const handleRevealHolidayCard = (index: number) => {
    const target = flippedCards[index];
    if (!target || target.revealed) return;
    const nextCards = flippedCards.map((c, idx) =>
      idx === index ? { ...c, revealed: true } : c
    );
    setFlippedCards(nextCards);
    setSpinCount((c) => {
      const next = c + 1;
      saveSpinCount(next);
      return next;
    });
    awardItemsXp([target.item]);
    setWonItems([target.item]);
    setPhase('result');
    celebrateWinRarity(target.item.rarity, target.item);
  };

  const levelInfo = calculateLevel(stats.totalXp);
  const levelSpan = Math.max(1, levelInfo.nextLevelXp - levelInfo.currentLevelXp);
  const xpIntoLevel = Math.max(0, stats.totalXp - levelInfo.currentLevelXp);
  const xpProgressPct = levelInfo.isMaxLevel
    ? 100
    : Math.min(100, Math.round((xpIntoLevel / levelSpan) * 100));
  const xpNeeded = levelInfo.isMaxLevel ? 0 : Math.max(0, levelInfo.nextLevelXp - stats.totalXp);

  const awardItemsXp = (items: XpSpinItem[]) => {
    const totalBonus = items.reduce((sum, it) => sum + it.xpBonus, 0);
    const current = loadStudentAchievements();
    const prevLv = calculateLevel(current.totalXp).level;
    const nextTotalXp = current.totalXp + totalBonus;
    const nextLvInfo = calculateLevel(nextTotalXp);

    const updated: StudentAchievementStats = {
      ...current,
      totalXp: nextTotalXp,
      level: nextLvInfo.level,
      levelTitle: nextLvInfo.title,
      nextLevelXp: nextLvInfo.nextLevelXp,
    };
    saveStudentAchievements(updated);
    setStats(updated);
    setSessionXpEarned((prev) => prev + totalBonus);

    if (nextLvInfo.level > prevLv) {
      setLevelUpNotice({
        prevLevel: prevLv,
        newLevel: nextLvInfo.level,
        newTitle: nextLvInfo.title,
        xpGained: totalBonus,
      });
      setWheelStatusText(`LÊN CẤP ${nextLvInfo.level}! (+${totalBonus.toLocaleString()} XP)`);
    } else {
      setLevelUpNotice(null);
      setWheelStatusText(`Chúc mừng! Bạn nhận được +${totalBonus.toLocaleString()} XP!`);
    }

    // If any items came from an active seasonal holiday pool, persist to Holiday Gift Collection too
    const holidayItems = items.filter((it) => Boolean(it.holidayId));
    if (holidayItems.length > 0) {
      const dateStr = new Date().toLocaleDateString('vi-VN');
      saveReceivedHolidayGiftRecords(
        holidayItems.map((it, idx) => {
          const hCfg = HOLIDAY_CONFIGS[it.holidayId!];
          return {
            id: `hgift-spin-${Date.now()}-${idx}`,
            holidayId: hCfg.id,
            holidayTitle: hCfg.badgeText,
            gift: {
              id: it.id,
              name: it.name,
              icon: it.icon,
              type: 'festive',
              rarity: it.rarity,
              xpBonus: it.xpBonus,
              description: it.description,
            },
            receivedAt: dateStr,
          };
        })
      );
    }

    const nowLabel = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newRecords: XpSpinHistoryRecord[] = items.map((item, idx) => ({
      id: `xpspin-${Date.now()}-${idx}`,
      item,
      spunAt: nowLabel,
    }));
    const mergedHistory = [...newRecords, ...history].slice(0, 20);
    setHistory(mergedHistory);
    saveSpinHistory(mergedHistory);
  };

  const triggerRonaldoSiuCelebration = (
    durationMs = 6800,
    item?: { name: string; xpBonus: number }
  ) => {
    setMythicOverlayItem(
      item || {
        name: 'Hào Quang Nhà Vô Địch Max10',
        xpBonus: 2000,
      }
    );
    setShowRonaldoSiu(true);
    celebrateMilestone();
    launchCanvasFireworks(5500);
    launchConfettiCannons();
    launchGoldenStarBurst();
    soundEffects.playRonaldoSiuCelebration();

    [900, 1800, 2800, 3800].forEach((ms) => {
      const bt = window.setTimeout(() => {
        launchGoldenStarBurst();
      }, ms);
      spinTimersRef.current.push(bt);
    });

    const endTimer = window.setTimeout(() => {
      setShowRonaldoSiu(false);
    }, durationMs);
    spinTimersRef.current.push(endTimer);
  };

  const testMythic = () => {
    triggerRonaldoSiuCelebration(6800, {
      name: 'Cristiano Ronaldo #7 (Xem thử Thần Thoại)',
      xpBonus: 2000,
    });
  };

  const triggerPassportStampImpact = () => {
    setStampImpact(true);
    const t = window.setTimeout(() => setStampImpact(false), 520);
    spinTimersRef.current.push(t);
  };

  const runPassportStampSweep = (opts: {
    durationMs: number;
    stepMs: number;
    onComplete: () => void;
  }) => {
    const { durationMs, stepMs, onComplete } = opts;
    let cursor = Math.floor(Math.random() * Math.max(1, activePool.length));
    setStampScanIndex(cursor);

    stampIntervalRef.current = window.setInterval(() => {
      cursor = (cursor + 1) % Math.max(1, activePool.length);
      setStampScanIndex(cursor);
      try {
        soundEffects.playClick();
      } catch {}
    }, stepMs);

    const finishTimer = window.setTimeout(() => {
      if (stampIntervalRef.current !== null) {
        window.clearInterval(stampIntervalRef.current);
        stampIntervalRef.current = null;
      }
      setStampScanIndex(null);
      triggerPassportStampImpact();
      onComplete();
    }, durationMs);
    spinTimersRef.current.push(finishTimer);
  };

  const handleSpinSingle = () => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    if (bonusSpins > 0) {
      setBonusSpins(consumeBonusXpSpin());
    }
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setStampImpact(false);

    const winningItem = rollWeightedFromPool(activePool);

    setWonItems([winningItem]);
    setPhase('spinning');
    setWheelStatusText(
      spinMode === 'holiday'
        ? `Đang đóng dấu mở quà ${activeHolidayProfile.emoji} ${activeHolidayProfile.shortName}...`
        : spinMode === 'country'
        ? `Đang đóng dấu hộ chiếu ${activeCountry.flag} ${activeCountry.name}...`
        : 'Đang đóng dấu Năng Lượng Max10...'
    );
    if (!musicEnabled && !musicMutedByUser) {
      startBackgroundMusic();
    }
    setSpinCount((c) => {
      const next = c + 1;
      saveSpinCount(next);
      return next;
    });
    soundEffects.playCorrect();

    runPassportStampSweep({
      durationMs: 1350,
      stepMs: 95,
      onComplete: () => {
        setPhase('result');
        awardItemsXp([winningItem]);
        celebrateWinRarity(winningItem.rarity, winningItem);
      },
    });
  };

  const handleSpinMulti5 = () => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setStampImpact(false);

    const batch = Array.from({ length: 5 }, () => rollWeightedFromPool(activePool));
    const topBatchItem = [...batch].sort(
      (a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity] || b.xpBonus - a.xpBonus
    )[0];

    setWonItems(batch);
    setPhase('spinning_multi');
    setWheelStatusText(
      spinMode === 'holiday'
        ? `Đang mở nhanh 5 quà lễ ${activeHolidayProfile.emoji} ${activeHolidayProfile.shortName}...`
        : spinMode === 'country'
        ? `Đang khám phá nhanh 5 lượt tại ${activeCountry.flag} ${activeCountry.name}...`
        : 'Đang đóng dấu nhanh 5 lượt...'
    );
    if (!musicEnabled && !musicMutedByUser) {
      startBackgroundMusic();
    }
    setSpinCount((c) => {
      const next = c + 5;
      saveSpinCount(next);
      return next;
    });
    soundEffects.playCorrect();

    runPassportStampSweep({
      durationMs: 1100,
      stepMs: 85,
      onComplete: () => {
        setPhase('result');
        awardItemsXp(batch);
        const bestRarity = topBatchItem?.rarity || 'common';
        celebrateWinRarity(bestRarity, topBatchItem);
      },
    });
  };

  const handleClose = () => {
    clearSpinTimers();
    setShowRonaldoSiu(false);
    onClose?.();
  };

  const bestWonItem = useMemo(() => {
    if (wonItems.length === 0) return null;
    return [...wonItems].sort(
      (a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity] || b.xpBonus - a.xpBonus
    )[0];
  }, [wonItems]);

  const wonIdSet = useMemo(() => new Set(wonItems.map((it) => it.id)), [wonItems]);

  const totalBatchXp = useMemo(
    () => wonItems.reduce((sum, item) => sum + item.xpBonus, 0),
    [wonItems]
  );

  const mythicCount = history.filter((h) => h.item.rarity === 'mythic').length;
  const isSpinning = phase === 'spinning' || phase === 'spinning_multi';

  const headerGradient =
    spinMode === 'holiday'
      ? activeHolidayProfile.heroGradient
      : spinMode === 'country'
      ? 'from-emerald-600 via-teal-600 to-sky-600'
      : 'from-indigo-600 via-teal-600 to-emerald-600';

  // Helper for Dark Arena Neon Rarity Card Styles (Treasure Suitcase feel)
  const getArenaRarityCardStyle = (rarity: GiftRarity) => {
    switch (rarity) {
      case 'mythic':
        return 'border-emerald-400 bg-gradient-to-b from-emerald-500/25 via-teal-900/60 to-amber-500/20 shadow-[0_0_18px_rgba(52,211,153,0.6),inset_0_0_12px_rgba(251,191,36,0.28)]';
      case 'legendary':
        return 'border-orange-400 bg-gradient-to-b from-orange-500/25 via-amber-900/50 to-slate-950 shadow-[0_0_16px_rgba(251,146,60,0.52)]';
      case 'super_rare':
        return 'border-purple-400 bg-gradient-to-b from-purple-500/25 via-fuchsia-950/55 to-slate-950 shadow-[0_0_14px_rgba(192,132,252,0.5)]';
      case 'rare':
        return 'border-sky-400/85 bg-gradient-to-b from-sky-500/20 via-sky-950/55 to-slate-950 shadow-[0_0_10px_rgba(56,189,248,0.35)]';
      default:
        return 'border-slate-500/70 bg-gradient-to-b from-slate-700/35 to-slate-950';
    }
  };

  return (
    <div
      className={
        variant === 'modal'
          ? `relative z-10 w-full max-w-5xl rounded-3xl border shadow-2xl overflow-hidden transition-all my-auto select-none backdrop-blur-2xl ${
              showRonaldoSiu ? 'animate-cr7-shake ring-4 ring-emerald-400/80' : ''
            } bg-slate-950 border-emerald-400/25 text-slate-100`
          : `w-full max-w-6xl mx-auto p-3 sm:p-5 space-y-4 select-none ${
              showRonaldoSiu ? 'animate-cr7-shake' : ''
            }`
      }
    >
      {/* 1. LEVEL CARD (THẺ CẤP ĐỘ) WITH GRADIENT, 3D SHIELD MEDAL & SHIMMER XP BAR */}
      <div
        className={`relative overflow-hidden bg-gradient-to-r ${headerGradient} text-white ${
          variant === 'page'
            ? 'rounded-3xl p-5 sm:p-6 shadow-[0_18px_40px_-12px_rgba(14,165,233,0.4)] border border-white/25'
            : 'px-5 py-5 border-b border-white/15'
        }`}
      >
        {/* Ambient light reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full bg-white/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-emerald-300/15 blur-3xl"
        />

        {variant === 'modal' && onClose && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-black/30 hover:bg-black/50 text-white transition-colors cursor-pointer"
            aria-label="Đóng màn hình quay XP lên cấp"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Cosmic XP Progress Ring Badge + Title */}
          <div className="flex items-center gap-4 min-w-0">
            {/* Cosmic Circular Progress Level Ring */}
            <div className="relative w-[76px] h-[76px] sm:w-[82px] sm:h-[82px] shrink-0 flex items-center justify-center rounded-full bg-[#130724] shadow-[0_0_24px_rgba(168,85,247,0.55)]">
              <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
                <defs>
                  <linearGradient id="cosmicXpRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="55%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#fde047" />
                  </linearGradient>
                </defs>
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="#130724"
                  stroke="rgba(168, 85, 247, 0.25)"
                  strokeWidth="7"
                />
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="none"
                  stroke="url(#cosmicXpRingGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 36}
                  strokeDashoffset={2 * Math.PI * 36 * (1 - Math.max(4, xpProgressPct) / 100)}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-black uppercase tracking-widest text-purple-300 leading-none">
                  CẤP ĐỘ
                </span>
                <span className="text-base sm:text-lg font-black text-white tabular-nums leading-tight drop-shadow">
                  {levelInfo.isMaxLevel ? 'MAX' : levelInfo.level}
                </span>
                <span className="text-[9px] font-extrabold text-pink-300 tabular-nums leading-none">
                  {xpProgressPct}%
                </span>
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-300 fill-amber-300/30 shrink-0" />
                  {spinMode === 'holiday' ? (
                    <button
                      type="button"
                      onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                      className="inline-flex items-center gap-1.5 hover:underline cursor-pointer text-amber-200"
                      title={`Xem trang giới thiệu riêng về ${activeHolidayProfile.shortName}`}
                    >
                      <span>{activeHolidayProfile.emoji}</span>
                      <span>
                        Lễ {activeHolidayProfile.monthLabel}: {activeHolidayProfile.shortName}
                      </span>
                    </button>
                  ) : spinMode === 'country' ? (
                    <span className="inline-flex items-center gap-1.5 flex-wrap">
                      <span>Vòng Quanh Thế Giới ·</span>
                      <CountryFlag
                        code={activeCountry.code}
                        flag={activeCountry.flag}
                        name={activeCountry.name}
                        size="xs"
                      />
                      <span>
                        {activeCountry.name} ({activeCountry.code})
                      </span>
                    </span>
                  ) : (
                    <span>Năng Lượng Max10 · Thăng Cấp</span>
                  )}
                </span>
                <span aria-hidden="true">·</span>
                <span>{userName || 'Bạn học'}</span>
                {bonusSpins > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-black text-amber-200 tabular-nums">
                      🎟️ {bonusSpins} lượt thưởng Mini game
                    </span>
                  </>
                )}
              </div>

              <h2 className="text-lg sm:text-2xl font-black tracking-tight truncate drop-shadow-xs">
                Lv.{formatLevelLabel(levelInfo.level)} - {levelInfo.title}
              </h2>

              <div className="text-xs text-white/90 tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <span>
                  Tổng XP: <strong className="text-amber-200">{stats.totalXp.toLocaleString()} XP</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {levelInfo.isMaxLevel
                    ? `Đã đạt mốc tối đa Cấp ${MAX_LEVEL}!`
                    : `Còn ${xpNeeded.toLocaleString()} XP lên Cấp ${formatLevelLabel(levelInfo.level + 1)}`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Quick Action + Today Telemetry */}
          <div className="flex flex-wrap items-center gap-3 shrink-0 pr-6 sm:pr-0">
            <div className="text-right hidden sm:block tabular-nums">
              <div className="text-[11px] text-white/80 font-semibold">
                Hôm nay: <strong className="text-white">{spinCount} lượt</strong>
              </div>
              <div className="text-xs font-black text-amber-200">
                Phiên này: +{sessionXpEarned.toLocaleString()} XP
              </div>
            </div>

            {onNavigateToTab && variant === 'page' && (
              <button
                type="button"
                onClick={() => onNavigateToTab('group')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Thi đấu Cộng đồng</span>
              </button>
            )}
          </div>
        </div>

        {/* Thicker Smooth XP Progress Bar with Shimmer Beam */}
        <div className="relative z-10 mt-4">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-white/90 mb-1.5 tabular-nums">
            <span>Tiến trình thăng cấp</span>
            <span>{xpProgressPct}%</span>
          </div>
          <div className="w-full h-4 rounded-full bg-slate-950/40 p-0.5 border border-white/20 overflow-hidden shadow-inner">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-200 transition-all duration-700 overflow-hidden shadow-[0_0_12px_rgba(167,243,208,0.85)]"
              style={{ width: `${Math.max(4, xpProgressPct)}%` }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent animate-xp-shimmer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Inline Level-Up Alert */}
      {levelUpNotice && (
        <div className="mx-1 px-4 py-2.5 rounded-2xl border border-emerald-400/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>
              Thăng cấp thành công: Cấp {levelUpNotice.prevLevel} → Cấp{' '}
              {formatLevelLabel(levelUpNotice.newLevel)} ({levelUpNotice.newTitle})
            </span>
          </span>
          <span className="tabular-nums font-black">
            +{levelUpNotice.xpGained.toLocaleString()} XP
          </span>
        </div>
      )}

      {/* 2. DARK ARENA STAGE ("SÂN KHẤU SĂN QUÀ ĐÊM") */}
      <div
        className={`relative overflow-hidden bg-slate-900 text-slate-100 border border-amber-400/25 shadow-[0_24px_60px_-14px_rgba(2,6,23,0.9)] ${
          variant === 'page' ? 'rounded-3xl p-4 sm:p-6' : 'p-4 sm:p-5 max-h-[68vh] overflow-y-auto'
        }`}
      >
        {/* Radial Center Spotlight Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 38% 52%, rgba(16,185,129,0.2) 0%, rgba(14,165,233,0.1) 36%, rgba(15,23,42,0.98) 74%)',
          }}
        />

        <div className="relative z-10 space-y-5">
          {/* Top Arena Bar: Monthly Holiday Gifts + Searchable Country Picker (196 Countries) + Energy Mode */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2 relative" ref={countryDropdownRef}>
              {/* Month-Based Holiday Gift Mode Trigger */}
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => handleSelectHolidaySpin(selectedHolidayId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                  spinMode === 'holiday'
                    ? `bg-gradient-to-r ${activeHolidayProfile.heroGradient} text-white border-amber-200/80 shadow-[0_0_20px_rgba(251,191,36,0.45)]`
                    : 'bg-slate-800/90 hover:bg-slate-800 text-amber-200 border-amber-400/35'
                }`}
              >
                <HolidayMax10Avatar
                  holiday={activeHolidayProfile}
                  size="xs"
                  blinking={true}
                  clickable={false}
                  showBadge={false}
                />
                <span>
                  Quà Lễ {activeHolidayProfile.monthLabel}: {activeHolidayProfile.shortName}
                </span>
              </button>

              {monthHolidayProfiles.length > 1 && (
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-800/90 border border-white/10">
                  {monthHolidayProfiles.map((hp) => {
                    const isActiveH = spinMode === 'holiday' && selectedHolidayId === hp.holidayId;
                    return (
                      <button
                        key={hp.holidayId}
                        type="button"
                        disabled={isSpinning}
                        onClick={() => handleSelectHolidaySpin(hp.holidayId)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                          isActiveH
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {hp.emoji} {hp.shortName}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Country Selector Trigger */}
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => setShowCountryDropdown((v) => !v)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                  spinMode === 'country'
                    ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 text-slate-950 border-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                    : 'bg-slate-800/90 hover:bg-slate-800 text-slate-100 border-white/15'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0" />
                <CountryFlag
                  code={activeCountry.code}
                  flag={activeCountry.flag}
                  name={activeCountry.name}
                  size="sm"
                />
                <span>{activeCountry.name}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-black px-1.5 py-0.5 rounded-md bg-slate-950/20">
                  <CountryFlag
                    code={activeCountry.code}
                    flag={activeCountry.flag}
                    name={activeCountry.name}
                    size="xs"
                  />
                  <span>{activeCountry.code}</span>
                </span>
                <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-950/15">
                  {activeCountry.continent}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${showCountryDropdown ? 'rotate-180' : ''}`}
                />
              </button>

              <button
                type="button"
                disabled={isSpinning}
                onClick={() => handleSelectMode('xp')}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  spinMode === 'xp'
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                    : 'bg-slate-800/90 hover:bg-slate-800 text-slate-200 border border-white/10'
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>⚡ Năng Lượng Max10</span>
              </button>

              <button
                type="button"
                onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                className="px-3 py-2 rounded-xl text-xs font-extrabold bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/45 text-rose-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title={`Xem trang giới thiệu riêng về ${activeHolidayProfile.shortName}`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Giới thiệu {activeHolidayProfile.shortName}</span>
              </button>

              {/* Searchable 196-Country Picker Dropdown */}
              {showCountryDropdown && (
                <div className="absolute left-0 top-full mt-2 z-50 w-[min(92vw,420px)] rounded-2xl bg-slate-950 border border-amber-400/40 shadow-[0_24px_56px_rgba(0,0,0,0.85)] overflow-hidden">
                  <div className="p-3 bg-gradient-to-r from-emerald-950 via-slate-900 to-sky-950 border-b border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-emerald-400" />
                        <span>Vòng Quanh Thế Giới ({WORLD_COUNTRIES.length} Quốc Gia)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowCountryDropdown(false)}
                        className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Đóng danh sách quốc gia"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick Search Box */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={countrySearchQuery}
                        onChange={(e) => setCountrySearchQuery(e.target.value)}
                        placeholder="Tìm Việt Nam, Nhật Bản, Pháp, Mỹ, Brazil..."
                        autoFocus
                        className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-900 border border-white/15 focus:border-emerald-400 outline-none text-xs text-white placeholder:text-slate-400"
                      />
                      {countrySearchQuery && (
                        <button
                          type="button"
                          onClick={() => setCountrySearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                          aria-label="Xóa từ khóa tìm kiếm"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Continent Filter Tabs */}
                    <div className="flex flex-wrap gap-1">
                      {WORLD_CONTINENTS.map((cont) => {
                        const active = countryContinentFilter === cont;
                        return (
                          <button
                            key={cont}
                            type="button"
                            onClick={() => setCountryContinentFilter(cont)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                              active
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {cont === 'all' ? 'Tất cả (196)' : cont}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Country List */}
                  <div className="max-h-72 overflow-y-auto p-1.5 space-y-1">
                    {filteredCountries.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-400">
                        Không tìm thấy quốc gia phù hợp. Thử từ khóa khác nhé!
                      </div>
                    ) : (
                      filteredCountries.map((country) => {
                        const isSelected = spinMode === 'country' && selectedCountryCode === country.code;
                        return (
                          <button
                            key={country.code}
                            type="button"
                            onClick={() => handleSelectCountry(country.code)}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-500/20 border border-emerald-400/60 text-white'
                                : 'hover:bg-slate-800/80 border border-transparent text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <CountryFlag
                                code={country.code}
                                flag={country.flag}
                                name={country.name}
                                size="md"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold flex items-center gap-1.5 flex-wrap">
                                  <span className="truncate">{country.name}</span>
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/95 border border-white/15 text-[10px] font-black text-amber-200 shrink-0">
                                    <CountryFlag
                                      code={country.code}
                                      flag={country.flag}
                                      name={country.name}
                                      size="xs"
                                    />
                                    <span>{country.code}</span>
                                  </span>
                                  {country.code === 'VN' && (
                                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/35 shrink-0">
                                      MẶC ĐỊNH
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">
                                  {country.capital} · {country.continent}
                                </div>
                              </div>
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Compact Drop Rate Summary Line + Info Trigger */}
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-300">
              <span className="hidden xl:inline text-slate-400 tabular-nums">
                Thần Thoại <strong className="text-emerald-400">0,5%</strong> · Huyền Thoại{' '}
                <strong className="text-amber-400">10%</strong> · Siêu Hiếm{' '}
                <strong className="text-purple-400">15%</strong> · Đã mở Thần Thoại:{' '}
                <strong className="text-emerald-300">{mythicCount}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowRatesModal((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/95 hover:bg-slate-700 border border-amber-400/30 text-amber-200 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Info className="w-3.5 h-3.5 text-amber-300" />
                <span>Xem tỷ lệ rơi quà (i)</span>
              </button>
            </div>
          </div>

          {/* Collapsible Compact Drop Rates Drawer */}
          {showRatesModal && (
            <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-amber-400/35 shadow-xl space-y-2.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-xs font-extrabold text-amber-200">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span className="inline-flex items-center gap-1.5 flex-wrap">
                    <span>Bảng Tỷ Lệ Rơi Quà (</span>
                    {spinMode === 'holiday' ? (
                      <span>
                        {activeHolidayProfile.emoji} {activeHolidayProfile.shortName} ·{' '}
                        {activeHolidayProfile.monthLabel}
                      </span>
                    ) : spinMode === 'country' ? (
                      <>
                        <CountryFlag
                          code={activeCountry.code}
                          flag={activeCountry.flag}
                          name={activeCountry.name}
                          size="xs"
                        />
                        <span>
                          {activeCountry.name} · {activeCountry.code}
                        </span>
                      </>
                    ) : (
                      <span>Năng Lượng Max10</span>
                    )}
                    <span>)</span>
                  </span>
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    Thần Thoại đã mở: <strong className="text-emerald-400">{mythicCount}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRatesModal(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Đóng bảng tỷ lệ"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                {RARITY_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className={`px-2 py-2 rounded-xl border ${getArenaRarityCardStyle(tier.id)}`}
                  >
                    <div className={`text-sm font-black tabular-nums ${tier.textClass}`}>
                      {tier.rateLabel}
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">{tier.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BALANCED 2-COLUMN ARENA: WORLD PASSPORT (LEFT) + COUNTRY TREASURE SUITCASE (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: HỘ CHIẾU QUYỀN LỰC / BÀN CỜ DU HÀNH THẾ GIỚI */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div
                className={`relative w-full max-w-[380px] rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#0c1b36] via-[#0f172a] to-[#082425] border-2 border-amber-400/45 shadow-[0_20px_46px_rgba(0,0,0,0.7),inset_0_0_24px_rgba(251,191,36,0.08)] overflow-hidden ${
                  stampImpact ? 'animate-passport-shake' : ''
                }`}
              >
                {/* Stitched inner passport frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-2xl border border-dashed border-amber-300/25"
                />

                {/* Top Passport Gold Header */}
                <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-amber-300/20">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-300">
                    <Plane className="w-3.5 h-3.5 text-emerald-300" />
                    <span>HỘ CHIẾU QUYỀN LỰC · MAX10</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/35 text-[10px] font-black text-amber-200 tabular-nums">
                    {spinMode === 'holiday' ? (
                      <span>
                        {activeHolidayProfile.emoji} LỄ {activeHolidayProfile.monthLabel.toUpperCase()}
                      </span>
                    ) : spinMode === 'country' ? (
                      <>
                        <CountryFlag
                          code={activeCountry.code}
                          flag={activeCountry.flag}
                          name={activeCountry.name}
                          size="xs"
                        />
                        <span>VISA · {activeCountry.code}</span>
                      </>
                    ) : (
                      <span>MAX10 · XP</span>
                    )}
                  </span>
                </div>

                {/* Customs Ink Stamp Seal Overlay on Win */}
                {phase === 'result' && bestWonItem && (
                  <div
                    key={bestWonItem.id + spinCount}
                    className="pointer-events-none absolute top-12 right-4 z-20 animate-stamp-slam"
                  >
                    <div className="px-2.5 py-1.5 rounded-xl border-2 border-dashed border-emerald-400/90 bg-emerald-950/85 text-center shadow-[0_0_16px_rgba(16,185,129,0.55)]">
                      <div className="text-[9px] font-black uppercase tracking-wider text-emerald-300 inline-flex items-center justify-center gap-1">
                        {spinMode === 'holiday' ? (
                          <span>ĐÃ NHẬN QUÀ LỄ · {activeHolidayProfile.emoji}</span>
                        ) : spinMode === 'country' ? (
                          <>
                            <CountryFlag
                              code={activeCountry.code}
                              flag={activeCountry.flag}
                              name={activeCountry.name}
                              size="xs"
                            />
                            <span>ĐÃ ĐÓNG DẤU · {activeCountry.code}</span>
                          </>
                        ) : (
                          <span>ĐÃ ĐÓNG DẤU</span>
                        )}
                      </div>
                      <div className="text-xs font-black text-amber-300 tabular-nums">
                        +{bestWonItem.xpBonus.toLocaleString()} XP
                      </div>
                    </div>
                  </div>
                )}

                {/* Country / Holiday / Mode Emblem Centerpiece */}
                <div className="relative z-10 flex items-center gap-3.5 py-3.5">
                  {spinMode === 'holiday' ? (
                    <HolidayMax10Avatar
                      holiday={activeHolidayProfile}
                      size="lg"
                      blinking={true}
                      clickable={true}
                      onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                    />
                  ) : (
                    <div className="relative w-16 h-16 sm:w-[70px] sm:h-[70px] shrink-0 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 border-2 border-amber-300/50 shadow-[0_8px_20px_rgba(0,0,0,0.6)] flex items-center justify-center">
                      {spinMode === 'country' ? (
                        <CountryFlag
                          code={activeCountry.code}
                          flag={activeCountry.flag}
                          name={activeCountry.name}
                          size="xl"
                        />
                      ) : (
                        <Zap className="w-9 h-9 text-emerald-400 fill-emerald-400/30" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                      {spinMode === 'holiday' ? (
                        <Calendar className="w-3 h-3 shrink-0" />
                      ) : (
                        <MapPin className="w-3 h-3 shrink-0" />
                      )}
                      <span className="truncate">
                        {spinMode === 'holiday'
                          ? `${activeHolidayProfile.monthLabel} · ${activeHolidayProfile.config.dateLabel}`
                          : spinMode === 'country'
                          ? `${activeCountry.continent} · ${activeCountry.capital}`
                          : 'Đấu Trường Tri Thức Max10'}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-white leading-tight flex items-center gap-2 flex-wrap">
                      {spinMode === 'holiday' ? (
                        <button
                          type="button"
                          onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                          className="text-left hover:text-amber-300 transition-colors cursor-pointer truncate"
                          title={`Bấm xem giới thiệu ngày lễ ${activeHolidayProfile.shortName}`}
                        >
                          {activeHolidayProfile.emoji} {activeHolidayProfile.shortName}
                        </button>
                      ) : (
                        <span className="truncate">
                          {spinMode === 'country' ? activeCountry.name : 'Năng Lượng Max10'}
                        </span>
                      )}
                      {spinMode === 'country' && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/35 text-[11px] font-black text-amber-200 shrink-0">
                          <CountryFlag
                            code={activeCountry.code}
                            flag={activeCountry.flag}
                            name={activeCountry.name}
                            size="xs"
                          />
                          <span>{activeCountry.code}</span>
                        </span>
                      )}
                    </h3>
                    <p className="text-[11px] font-semibold text-amber-200/90 truncate">
                      {spinMode === 'holiday' ? (
                        <button
                          type="button"
                          onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                          className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <span>{activeHolidayProfile.config.itemCategoryLabel} · Xem giới thiệu</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : spinMode === 'country' ? (
                        activeCountry.emblem
                      ) : (
                        '⚡ Bứt phá XP thăng cấp siêu tốc'
                      )}
                    </p>
                  </div>
                </div>

                {/* Passport XP Stamps Grid (5 Stamp Tiers) */}
                <div className="relative z-10 space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-300">
                    <span>Tem Hộ Chiếu Mức Điểm XP:</span>
                    <span className="text-emerald-300">Kết Nối Năm Châu</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {passportStampTiers.map((stamp, idx) => {
                      const isWinTier =
                        phase === 'result' && bestWonItem?.rarity === stamp.rarity;
                      const isScanTier =
                        isSpinning &&
                        stampScanIndex !== null &&
                        stampScanIndex % passportStampTiers.length === idx;
                      return (
                        <div
                          key={stamp.rarity}
                          className={`rounded-xl border-2 border-dashed p-1.5 text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                            isWinTier
                              ? `${getArenaRarityCardStyle(stamp.rarity)} ring-2 ring-amber-300 scale-105`
                              : isScanTier
                              ? 'border-amber-300 bg-amber-400/20 scale-105'
                              : `${getArenaRarityCardStyle(stamp.rarity)} opacity-90`
                          }`}
                        >
                          <span className="text-sm leading-none">{stamp.icon}</span>
                          <span className="text-[10px] font-black text-white tabular-nums leading-tight">
                            +{stamp.xpBonus >= 1000 ? `${(stamp.xpBonus / 1000).toFixed(stamp.xpBonus % 1000 === 0 ? 0 : 1)}k` : stamp.xpBonus}
                          </span>
                          <span className={`text-[8px] font-black uppercase ${stamp.tier.textClass}`}>
                            {stamp.tier.rateLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Passport Stamp Button ("ĐÓNG DẤU XP") */}
                <div className="relative z-10 mt-4">
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpinSingle}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 hover:brightness-105 disabled:opacity-65 text-slate-950 font-black text-sm btn-3d-emerald flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_6px_22px_rgba(16,185,129,0.45)]"
                  >
                    <Stamp className={`w-4 h-4 shrink-0 ${isSpinning ? 'animate-bounce' : ''}`} />
                    <span>{isSpinning ? 'ĐANG ĐÓNG DẤU...' : 'ĐÓNG DẤU XP'}</span>
                  </button>
                </div>
              </div>

              {/* Offline Web Audio Music & Phonk Code Controls (managed by persistent globalMusicEngine) */}
              <div className="mt-3 w-full max-w-[380px] space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    className={`flex-1 min-h-[40px] px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      musicEnabled
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 hover:bg-sky-500/30'
                        : 'bg-slate-800/90 border-sky-400/40 text-sky-300 hover:bg-slate-800'
                    }`}
                  >
                    {musicEnabled ? (
                      <Volume2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 shrink-0" />
                    )}
                    <span>{musicEnabled ? 'Tắt nhạc' : 'Bật nhạc'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSwitchNextTrack}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Chuyển nhanh sang bài tiếp theo (Hermosa / Phonk / Lễ hội / Lofi)"
                  >
                    <SkipForward className="w-4 h-4 shrink-0" />
                    <span>Đổi bài</span>
                  </button>

                  <button
                    id="btn-chon-nhac"
                    type="button"
                    onClick={() => {
                      setMusicDrawerGenre('month');
                      setShowMusicDrawer(true);
                    }}
                    className="flex-1 min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-amber-400/50 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Music className="w-4 h-4 shrink-0" />
                    <span>Chọn nhạc</span>
                  </button>
                </div>

                {/* Trạm Phát Nhạc Vũ Trụ + Zing MP3 + Code Nhanh */}
                <div className="p-2.5 rounded-2xl bg-purple-950/35 border border-purple-500/35 space-y-2">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[11px] font-black text-purple-200">
                      🎵 Nhạc Vũ Trụ &amp; Zing MP3
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={handleToggleSpaceMusic}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black transition-colors cursor-pointer whitespace-nowrap ${
                          musicEnabled && activeTrackId === 'space-cosmic-ambient'
                            ? 'bg-pink-500 text-white shadow'
                            : 'bg-purple-600 hover:bg-purple-500 text-white'
                        }`}
                      >
                        {musicEnabled && activeTrackId === 'space-cosmic-ambient'
                          ? 'Tắt Vũ Trụ'
                          : 'Nhạc Vũ Trụ'}
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenZingPortal}
                        className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:brightness-110 text-white text-[10px] font-black transition-all cursor-pointer whitespace-nowrap shadow"
                      >
                        🎧 Mở Zing MP3
                      </button>
                      <a
                        href={getZingMp3Url(zingUrlInput)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-purple-700 border border-purple-400/40 text-purple-200 hover:text-white text-[10px] font-black inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        title="Mở Zing MP3 sang tab mới (có hỗ trợ từ khóa tìm kiếm)"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>Tab mới</span>
                      </a>
                    </div>
                  </div>

                  {zingPortalLoaded && !showZingPortalModal && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-fuchsia-950/50 border border-fuchsia-400/40">
                      <span className="text-[10px] font-bold text-fuchsia-200 truncate">
                        🎧 Zing MP3 đang chạy ngầm
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => globalMusicEngine.setShowZingPortalModal(true)}
                          className="px-2 py-0.5 rounded-md bg-fuchsia-500 hover:bg-fuchsia-400 text-white text-[10px] font-black cursor-pointer"
                        >
                          Mở lại
                        </button>
                        <button
                          type="button"
                          onClick={handleCloseStopZingPortal}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer"
                        >
                          Tắt hẳn
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Zing MP3 Link or Keyword Search Input */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={zingUrlInput}
                      onChange={(e) => globalMusicEngine.setZingUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handlePlayZingMp3();
                      }}
                      placeholder="Dán link hoặc gõ tên bài hát Zing MP3..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-purple-700/60 focus:border-pink-400 focus:outline-none text-[11px] text-white placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={handlePlayZingMp3}
                      className="px-2.5 py-1.5 rounded-lg bg-pink-500 hover:bg-pink-400 text-white text-[11px] font-black cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Phát
                    </button>
                    <a
                      href={getZingMp3Url(zingUrlInput)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-black inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                      title={
                        zingUrlInput.trim() && !/^https?:\/\//i.test(zingUrlInput.trim())
                          ? `Tìm "${zingUrlInput.trim()}" trên Zing MP3 (Tab mới)`
                          : 'Mở Zing MP3 (Tab mới)'
                      }
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span>Tìm Zing</span>
                    </a>
                  </div>

                  {zingError && (
                    <div className="space-y-1 px-1">
                      <p className="text-[10px] font-semibold text-rose-300">{zingError}</p>
                      {zingUrlInput.trim() && !/^https?:\/\//i.test(zingUrlInput.trim()) && (
                        <a
                          href={getZingMp3Url(zingUrlInput)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-fuchsia-300 hover:text-fuchsia-200 underline"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span>Bấm vào đây để tìm &ldquo;{zingUrlInput.trim()}&rdquo; trên Zing MP3 (Tab mới)</span>
                        </a>
                      )}
                    </div>
                  )}

                  {zingEmbedUrl && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-pink-950/45 border border-pink-400/40">
                      <span className="text-[10px] font-bold text-pink-200 truncate">
                        🎵 Trình phát Zing MP3 đang chạy xuyên suốt (kể cả khi chat)
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            globalMusicEngine.setZingEmbedMinimized(!music.zingEmbedMinimized)
                          }
                          className="px-2 py-0.5 rounded-md bg-pink-500 hover:bg-pink-400 text-white text-[10px] font-black cursor-pointer"
                        >
                          {music.zingEmbedMinimized ? 'Hiện' : 'Thu gọn'}
                        </button>
                        <button
                          type="button"
                          onClick={() => globalMusicEngine.closeZingEmbed()}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Trình Phát Nhạc Đa Giọng YouTube & File MP3 Tải Sẵn */}
                <div className="p-2.5 rounded-2xl bg-slate-900/75 border border-purple-500/35 space-y-2">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[11px] font-black text-purple-200">
                      📺 Phát YouTube Đa Giọng &amp; File MP3 Máy
                    </span>
                    <a
                      href={globalMusicEngine.getYouTubeSearchUrl(youtubeInput)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded-md bg-rose-600/30 hover:bg-rose-600/50 border border-rose-400/40 text-rose-200 text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span>Tìm YouTube</span>
                    </a>
                  </div>

                  {/* Quick YouTube Voice Buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      {
                        key: 'hermosa_congb',
                        label: '🎤 Hermosa - CONGB',
                        videoId: 'jfKfPfyJRdk',
                      },
                      {
                        key: 'hermosa_btl',
                        label: '🎤 Hermosa - Bùi Trường Linh',
                        videoId: '5qap5aO4i9A',
                      },
                      {
                        key: 'thuytrieu_qh',
                        label: '🌊 Thủy Triều - Quang Hùng',
                        videoId: '7HDeGnfxSLs',
                      },
                      {
                        key: 'beat',
                        label: '🎹 Nhạc Beat',
                        videoId: 'rUxyKA_-grg',
                      },
                    ].map((presetBtn) => {
                      const isYtActive =
                        youtubeEmbedUrl?.includes(presetBtn.videoId) &&
                        youtubeLabel === presetBtn.label;
                      return (
                        <button
                          key={presetBtn.key}
                          type="button"
                          onClick={() => {
                            const status = globalMusicEngine.playYouTubeVoice(
                              presetBtn.videoId,
                              presetBtn.label,
                              0
                            );
                            setWheelStatusText(status);
                          }}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer border ${
                            isYtActive
                              ? 'bg-gradient-to-r from-violet-600 to-purple-500 border-purple-300 text-white shadow'
                              : 'bg-purple-500/15 hover:bg-purple-500/30 border-purple-400/40 text-purple-100'
                          }`}
                        >
                          {presetBtn.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom YouTube URL/ID Input */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={youtubeInput}
                      onChange={(e) => globalMusicEngine.setYoutubeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const res = globalMusicEngine.playYouTubeFromInput();
                          if (res.ok && res.statusText) setWheelStatusText(res.statusText);
                        }
                      }}
                      placeholder="Dán link YouTube (Thủy Triều, Say Hi...) hoặc từ khóa..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-purple-700/60 focus:border-rose-400 focus:outline-none text-[11px] text-white placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = globalMusicEngine.playYouTubeFromInput();
                        if (res.ok && res.statusText) setWheelStatusText(res.statusText);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Phát YT
                    </button>
                  </div>

                  {youtubeError && (
                    <p className="text-[10px] font-semibold text-rose-300 px-1">{youtubeError}</p>
                  )}

                  {youtubeEmbedUrl && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-rose-950/45 border border-rose-400/40">
                      <span className="text-[10px] font-bold text-rose-200 truncate">
                        ▶ {youtubeLabel || 'YouTube'} (chạy xuyên suốt)
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            globalMusicEngine.setYoutubeMinimized(!youtubeMinimized)
                          }
                          className="px-2 py-0.5 rounded-md bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-black cursor-pointer"
                        >
                          {youtubeMinimized ? 'Hiện' : 'Thu gọn'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setWheelStatusText(globalMusicEngine.closeYouTube())}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick Local MP3 Picker */}
                  <div className="pt-1.5 border-t border-dashed border-white/15 flex items-center justify-between gap-2">
                    <label className="flex-1 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-900 border border-slate-700 text-[11px] text-slate-200 font-bold cursor-pointer">
                      <span className="truncate">
                        {activeTrackId === 'custom-file' && customMusicName
                          ? `📁 Đang phát: ${customMusicName}`
                          : '📁 Hoặc chọn file MP3 trong máy / điện thoại...'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-sky-500/25 text-sky-200 text-[10px] shrink-0">
                        Chọn file
                      </span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadCustomMusicFile(file);
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Quick Secret Code Input */}
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={phonkCodeInput}
                    onChange={(e) => setPhonkCodeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRedeemMusicCode();
                    }}
                    placeholder="Nhập code nhạc (PHONKMAX10, VUTRU, SIUUU...)"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-amber-400 focus:outline-none text-[11px] text-white placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={handleRedeemMusicCode}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:brightness-110 text-white text-[11px] font-black cursor-pointer whitespace-nowrap shrink-0 shadow"
                  >
                    ⚡ Nhập Code
                  </button>
                </div>
                {phonkCodeFeedback && (
                  <p className="text-[11px] font-bold text-amber-300 text-center px-2">
                    {phonkCodeFeedback}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMusicDrawerGenre(activeMonthMusicInfo.mode === 'phonk' ? 'phonk' : 'month');
                    setShowMusicDrawer(true);
                  }}
                  className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-amber-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">
                    {activeMonthMusicInfo.mode === 'holiday'
                      ? `Nhạc Lễ Tháng ${activeMonthMusicInfo.month} + Hermosa + Vũ Trụ (${activeMonthMusicInfo.tracks.length} bài)`
                      : `Tháng ${activeMonthMusicInfo.month} · Phonk + Hermosa + Vũ Trụ (${activeMonthMusicInfo.tracks.length} bài)`}
                  </span>
                </button>

                <p className="text-center text-xs font-semibold text-amber-300 truncate px-2">
                  {wheelStatusText}
                </p>

                {activeTrackId !== 'custom-file' && (
                  <div className="px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span id="song-title" className="font-bold text-amber-300 truncate">
                        {activeCatalogTrack.title}
                      </span>
                      <span
                        id="song-category"
                        className="text-slate-400 truncate shrink-0 max-w-[165px]"
                      >
                        {activeCatalogTrack.genre} · {activeCatalogTrack.bpm} BPM
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p
                        id="lyric-display-id"
                        className="text-[11px] italic text-sky-200 truncate flex-1"
                      >
                        ♪{' '}
                        {
                          getTrackLyrics(activeCatalogTrack, lyricsLanguage)[
                            lyricLineIdx %
                              getTrackLyrics(activeCatalogTrack, lyricsLanguage).length
                          ]
                        }
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowFullLyricsModal(true)}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        title="Xem toàn bộ lời bài hát đang chọn"
                      >
                        <BookOpen className="w-3 h-3 shrink-0 text-amber-300" />
                        <span>Đọc lời</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => globalMusicEngine.toggleVocalLyrics()}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer border ${
                          vocalLyricsEnabled
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                        }`}
                        title="Bật/tắt giọng đọc lời bài hát theo nhạc"
                      >
                        <Mic className="w-3 h-3 shrink-0" />
                        <span>{vocalLyricsEnabled ? 'Đang đọc' : 'Hát AI'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5 flex-wrap">
                      <div
                        className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800"
                        role="group"
                        aria-label="Chọn ngôn ngữ lời bài hát"
                      >
                        <button
                          type="button"
                          onClick={() => handleChangeLyricsLanguage('vi')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                            lyricsLanguage === 'vi'
                              ? 'bg-emerald-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Tiếng Việt
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChangeLyricsLanguage('en')}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                            lyricsLanguage === 'en'
                              ? 'bg-sky-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          English
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={testMythic}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-300 text-[10px] font-extrabold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                        title="Xem thử hiệu ứng quay trúng Thần Thoại CR7 + tiếng chuông chiến thắng"
                      >
                        <Crown className="w-3 h-3 shrink-0" />
                        <span>Test Thần Thoại</span>
                      </button>
                    </div>

                    {/* Chọn bài đa giọng & giọng ca sĩ (CONGB / Bùi Trường Linh / Quang Hùng MasterD / RHYDER / Dương Domic / Nhạc Beat) */}
                    <div
                      id="singer-bar"
                      className="space-y-2 p-2.5 rounded-xl bg-purple-500/15 border border-purple-400/35"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-[11px] font-bold text-purple-200">
                          🎤 Chọn giọng ca sĩ:
                        </span>
                        <div className="flex items-center gap-1">
                          {(['hermosa', 'thuytrieu'] as const).map((songId) => {
                            const songObj = SPIN_MUSIC_CATALOG.find((t) => t.id === songId);
                            if (!songObj) return null;
                            const isSongActive = activeTrackId === songId;
                            return (
                              <button
                                key={songId}
                                type="button"
                                onClick={() => handleSelectCatalogTrack(songObj)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer transition-colors border ${
                                  isSongActive
                                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                                    : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:text-white'
                                }`}
                              >
                                {songId === 'hermosa' ? 'Hermosa' : 'Thủy Triều'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeCatalogSingers.map((voice) => {
                          const isActive = music.singerVoice === voice.id;
                          return (
                            <button
                              key={voice.id}
                              type="button"
                              onClick={() => handleChangeSingerVoice(voice.id)}
                              title={voice.subtitle}
                              className={`px-2.5 py-1 rounded-full text-[11px] transition-all cursor-pointer border ${
                                isActive
                                  ? 'bg-gradient-to-r from-violet-600 to-purple-500 border-purple-300 text-white font-black shadow-[0_0_12px_rgba(192,132,252,0.5)]'
                                  : 'bg-white/10 hover:bg-white/15 border-purple-400/50 text-purple-100 font-semibold'
                              }`}
                            >
                              {voice.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: VALI KHO BÁU QUỐC GIA (LƯỚI BƯU THIẾP / KIỆN HÀNH LÝ VIP) */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-amber-200 flex-wrap">
                  {spinMode === 'holiday' ? (
                    <Gift className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <Luggage className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {spinMode === 'country' && (
                    <CountryFlag
                      code={activeCountry.code}
                      flag={activeCountry.flag}
                      name={activeCountry.name}
                      size="sm"
                    />
                  )}
                  {spinMode === 'holiday' ? (
                    <button
                      type="button"
                      onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                      className="hover:underline text-left cursor-pointer"
                      title={`Bấm xem trang giới thiệu riêng về ${activeHolidayProfile.shortName}`}
                    >
                      {phase === 'spinning'
                        ? `Đang mở Hộp Quà ${activeHolidayProfile.shortName}...`
                        : phase === 'spinning_multi'
                        ? `Đang mở nhanh 5 Quà Lễ ${activeHolidayProfile.shortName}...`
                        : `Vali Quà Lễ ${activeHolidayProfile.monthLabel}: ${activeHolidayProfile.emoji} ${activeHolidayProfile.shortName}`}
                    </button>
                  ) : (
                    <span>
                      {phase === 'spinning'
                        ? `Đang đóng dấu mở Vali ${activeCountry.name} (${activeCountry.code})...`
                        : phase === 'spinning_multi'
                        ? 'Đang khám phá nhanh 5 lượt liên tiếp...'
                        : spinMode === 'country'
                        ? `Vali Kho Báu Quốc Gia: ${activeCountry.name} (${activeCountry.code})`
                        : 'Vali Kho Báu: Năng Lượng Max10'}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-300 tabular-nums px-2.5 py-0.5 rounded-lg bg-slate-800/90 border border-white/10">
                  {spinMode === 'holiday' ? (
                    <span>{activeHolidayProfile.emoji}</span>
                  ) : spinMode === 'country' ? (
                    <CountryFlag
                      code={activeCountry.code}
                      flag={activeCountry.flag}
                      name={activeCountry.name}
                      size="xs"
                    />
                  ) : (
                    <span>⚡</span>
                  )}
                  <span>{activePool.length} món quà</span>
                </span>
              </div>

              {/* Luxury Stitched Travel Suitcase Showcase Grid */}
              <div className="relative p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-emerald-500/20 border-2 border-amber-400/40 shadow-[0_14px_36px_rgba(0,0,0,0.65)]">
                {/* Brass suitcase corner accents */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-amber-300/70 rounded-tl-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-amber-300/70 rounded-tr-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-amber-300/70 rounded-bl-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-amber-300/70 rounded-br-md"
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
                  {activePool.map((item, idx) => {
                    const tier = RARITY_MAP[item.rarity];
                    const isScanned = isSpinning && stampScanIndex === idx;
                    const isWonCard = phase === 'result' && wonIdSet.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`relative rounded-xl border-2 p-2.5 flex flex-col items-center justify-between text-center min-h-[108px] transition-all duration-150 ${getArenaRarityCardStyle(
                          item.rarity
                        )} ${
                          isScanned
                            ? 'ring-2 ring-amber-300 scale-[1.04] shadow-[0_0_22px_rgba(251,191,36,0.75)] z-10'
                            : isWonCard
                            ? 'ring-2 ring-emerald-300 scale-[1.03] shadow-[0_0_24px_rgba(52,211,153,0.7)] z-10'
                            : 'hover:-translate-y-0.5'
                        }`}
                      >
                        {isWonCard && (
                          <span className="absolute -top-2 right-1.5 px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 text-[8px] font-black uppercase shadow">
                            NHẬN QUÀ
                          </span>
                        )}
                        <div className="my-0.5">{renderItemVisual(item, 'md')}</div>
                        <div className="text-[11px] font-extrabold text-white line-clamp-1 leading-tight w-full">
                          {item.name}
                        </div>
                        <div className="flex items-center justify-between w-full gap-1 pt-0.5">
                          <span className="text-[10px] font-black text-emerald-300 tabular-nums">
                            +{item.xpBonus.toLocaleString()} XP
                          </span>
                          <span className={`text-[9px] font-black uppercase ${tier.textClass}`}>
                            {tier.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Prominent 3D Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpinSingle}
                  className="sm:col-span-5 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500 disabled:opacity-60 text-slate-950 font-black text-sm btn-3d-emerald flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <RotateCw className={`w-4 h-4 ${phase === 'spinning' ? 'animate-spin' : ''}`} />
                  <span>
                    {phase === 'spinning' ? 'Đang khám phá...' : 'KHÁM PHÁ XP'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpinMulti5}
                  className="sm:col-span-4 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 disabled:opacity-60 text-white font-black text-sm btn-3d-amber flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>{phase === 'spinning_multi' ? 'Đang mở x5...' : 'Khám Phá x5 Lượt'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleDrawHolidayCards}
                  className="sm:col-span-3 px-3 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-black text-xs sm:text-sm btn-3d-indigo flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-4 h-4" />
                  <span>Lật 3 Bưu Thiếp</span>
                </button>
              </div>

              {/* World Tour Status Footnote inside Arena */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1.5 flex-wrap">
                  <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {spinMode === 'country' ? (
                    <span className="inline-flex items-center gap-1.5 flex-wrap">
                      <span>Hành trình</span>
                      <CountryFlag
                        code={activeCountry.code}
                        flag={activeCountry.flag}
                        name={activeCountry.name}
                        size="xs"
                      />
                      <span>
                        {activeCountry.name} ({activeCountry.code} · {activeCountry.capital}) ·{' '}
                        {WORLD_COUNTRIES.length} quốc gia năm châu
                      </span>
                    </span>
                  ) : (
                    <span>Chế độ Năng Lượng Max10 · Tích lũy XP thăng cấp</span>
                  )}
                </span>
                <span className="sm:hidden tabular-nums">
                  Hôm nay: <strong className="text-white">{spinCount} lượt</strong> ·{' '}
                  <strong className="text-emerald-400">+{sessionXpEarned.toLocaleString()} XP</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Interactive 3-Card Country Postcard Flip Area */}
          {flippedCards.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-400 inline-flex items-center gap-1.5 flex-wrap">
                  {spinMode === 'holiday' ? (
                    <span>
                      {activeHolidayProfile.emoji} Chọn 1 bưu thiếp quà {activeHolidayProfile.shortName} để lật nhận XP:
                    </span>
                  ) : spinMode === 'country' ? (
                    <>
                      <CountryFlag
                        code={activeCountry.code}
                        flag={activeCountry.flag}
                        name={activeCountry.name}
                        size="xs"
                      />
                      <span>
                        Chọn 1 bưu thiếp kho báu {activeCountry.name} ({activeCountry.code}) để lật nhận XP:
                      </span>
                    </>
                  ) : (
                    <span>⚡ Chọn 1 thẻ báu bí ẩn để mở nhận XP:</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleDrawHolidayCards}
                  className="text-[11px] font-bold text-amber-300 hover:underline cursor-pointer"
                >
                  Trộn lại 3 bưu thiếp
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto">
                {flippedCards.map((card, idx) => {
                  const tier = RARITY_MAP[card.item.rarity];
                  const isHighTierCard =
                    card.revealed &&
                    (card.item.rarity === 'mythic' || card.item.rarity === 'legendary');
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleRevealHolidayCard(idx)}
                      disabled={card.revealed}
                      className={`relative overflow-hidden p-3 rounded-2xl border-2 text-center transition-all cursor-pointer min-h-[126px] flex flex-col items-center justify-center gap-1 ${
                        card.revealed
                          ? getArenaRarityCardStyle(card.item.rarity)
                          : 'bg-gradient-to-br from-emerald-700 via-teal-800 to-sky-800 border-amber-300/60 text-white hover:-translate-y-1 shadow-lg'
                      }`}
                    >
                      {isHighTierCard && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-6 opacity-35 animate-mythic-aura-spin"
                          style={{
                            background:
                              card.item.rarity === 'mythic'
                                ? 'conic-gradient(from 0deg, transparent 0deg, rgba(52,211,153,0.75) 35deg, transparent 70deg, rgba(251,191,36,0.7) 180deg, transparent 215deg)'
                                : 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.85) 35deg, transparent 70deg, rgba(249,115,22,0.75) 180deg, transparent 215deg)',
                          }}
                        />
                      )}
                      {card.revealed ? (
                        <div className="relative z-10 flex flex-col items-center justify-center gap-1">
                          <span className={`text-[10px] font-black uppercase ${tier.textClass}`}>
                            {tier.label}
                          </span>
                          <div className="my-0.5">{renderItemVisual(card.item, 'md')}</div>
                          <span className="text-[11px] font-extrabold text-white line-clamp-1">
                            {card.item.name}
                          </span>
                          <span className="text-xs font-black text-emerald-300 tabular-nums">
                            +{card.item.xpBonus.toLocaleString()} XP
                          </span>
                        </div>
                      ) : (
                        <>
                          {spinMode === 'country' ? (
                            <CountryFlag
                              code={activeCountry.code}
                              flag={activeCountry.flag}
                              name={activeCountry.name}
                              size="lg"
                              className="mb-0.5"
                            />
                          ) : (
                            <span className="text-3xl leading-none">🎁</span>
                          )}
                          <span className="text-xs font-black">Bưu Thiếp #{idx + 1}</span>
                          <span className="text-[10px] opacity-85">Bấm để lật</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Multi-5 Spin Progress Strip */}
          {phase === 'spinning_multi' && (
            <div className="grid grid-cols-5 gap-2.5 max-w-xl mx-auto pt-1">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-2xl border-2 border-amber-400/45 bg-amber-500/10 flex flex-col items-center justify-center animate-pulse"
                >
                  <span className="text-2xl">✨</span>
                  <span className="text-[10px] font-bold text-amber-300 mt-1">Lượt {idx + 1}</span>
                </div>
              ))}
            </div>
          )}

          {/* RONALDO "SIUUUUU" STADIUM CELEBRATION STAGE */}
          {showRonaldoSiu && (
            <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-400 bg-slate-950 text-white shadow-[0_0_45px_rgba(34,197,94,0.65)] animate-cr7-stadium">
              <div className="relative h-52 sm:h-60 w-full overflow-hidden">
                {!ronaldoImgFailed ? (
                  <img
                    src={ronaldoSiuStadiumImg}
                    alt="Hiệu ứng ăn mừng Thần Thoại trên sân cỏ"
                    referrerPolicy="no-referrer"
                    onError={() => setRonaldoImgFailed(true)}
                    className="w-full h-full object-cover object-center scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-emerald-900 via-slate-950 to-green-950 flex items-center justify-center">
                    <span className="text-7xl">⚽</span>
                  </div>
                )}

                <div
                  className="pointer-events-none absolute -top-12 left-6 w-28 h-56 bg-gradient-to-b from-white/45 via-emerald-200/20 to-transparent blur-xl origin-top animate-floodlight"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -top-12 right-6 w-28 h-56 bg-gradient-to-b from-white/45 via-lime-200/20 to-transparent blur-xl origin-top animate-floodlight"
                  style={{ animationDelay: '1.1s' }}
                  aria-hidden="true"
                />

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-40 rounded-full border-2 border-emerald-400/80 animate-cr7-shockwave" />
                  <div
                    className="w-40 h-40 rounded-full border-2 border-lime-300/70 animate-cr7-shockwave"
                    style={{ animationDelay: '0.55s' }}
                  />
                </div>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950 via-black/30 to-black/55" />

                <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-400 via-green-400 to-lime-300 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-lg">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>⚽ CHÚC MỪNG TRÚNG THẦN THOẠI 0,5%!</span>
                  </div>
                </div>

                <div className="absolute bottom-2 inset-x-0 z-20 px-4 text-center">
                  <div className="animate-cr7-siu-text font-black text-2xl sm:text-4xl italic tracking-widest bg-gradient-to-r from-emerald-300 via-white to-lime-300 bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] select-none whitespace-nowrap">
                    SIUUUUUUUUUUUU!!!
                  </div>
                </div>
              </div>

              <div
                className="relative px-4 py-2.5 border-t-2 border-white/80 text-center overflow-hidden"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #15803d 0px, #15803d 28px, #16a34a 28px, #16a34a 56px)',
                }}
              >
                <p className="relative z-10 text-xs font-black text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                  🏟️ Hiệu ứng bùng nổ sân cỏ xanh chúc mừng giải THẦN THOẠI XANH LÁ!
                </p>
              </div>
            </div>
          )}

          {/* RESULT SECTION AFTER STAMP */}
          {phase === 'result' && bestWonItem && (
            <div className="space-y-3 pt-1">
              {wonItems.length === 1 ? (
                (() => {
                  const tier = RARITY_MAP[bestWonItem.rarity];
                  const isGrandWin =
                    bestWonItem.rarity === 'mythic' || bestWonItem.rarity === 'legendary';
                  return (
                    <div
                      className={`relative overflow-hidden p-5 rounded-2xl border-2 text-center space-y-2.5 ${getArenaRarityCardStyle(
                        bestWonItem.rarity
                      )}`}
                    >
                      {/* Radiant Rotating Golden / Emerald Aura Halo for Mythic & Legendary Wins */}
                      {isGrandWin && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-45 animate-mythic-aura-spin"
                          style={{
                            background:
                              bestWonItem.rarity === 'mythic'
                                ? 'conic-gradient(from 0deg, transparent 0deg, rgba(52,211,153,0.7) 25deg, transparent 55deg, rgba(250,204,21,0.75) 120deg, transparent 150deg, rgba(52,211,153,0.7) 240deg, transparent 275deg)'
                                : 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.8) 25deg, transparent 55deg, rgba(249,115,22,0.75) 120deg, transparent 150deg, rgba(253,224,71,0.7) 240deg, transparent 275deg)',
                          }}
                        />
                      )}

                      <div className="relative z-10 flex items-center justify-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black uppercase ${tier.badgeClass}`}
                        >
                          {tier.label} · Tỷ lệ {tier.rateLabel}
                        </span>
                      </div>

                      <div className="relative z-10 flex items-center justify-center py-1">
                        {isGrandWin && (
                          <div
                            aria-hidden="true"
                            className={`absolute w-24 h-24 rounded-full blur-xl opacity-70 animate-pulse ${
                              bestWonItem.rarity === 'mythic' ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                          />
                        )}
                        <div className="relative z-10">{renderItemVisual(bestWonItem, 'lg')}</div>
                      </div>

                      <div className="relative z-10 space-y-1">
                        <div className="text-xs font-black text-emerald-300 tabular-nums">
                          Đã cộng +{bestWonItem.xpBonus.toLocaleString()} XP vào cấp độ của bạn!
                        </div>
                        <h3 className="text-lg font-black text-white">{bestWonItem.name}</h3>
                        <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                          {bestWonItem.description}
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <span className="text-xs font-black text-slate-200">
                      Kết quả Khám Phá Nhanh x5 Lượt:
                    </span>
                    <span className="text-xs font-black text-emerald-300 tabular-nums">
                      Tổng cộng +{totalBatchXp.toLocaleString()} XP đã nhận!
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {wonItems.map((item, idx) => {
                      const tier = RARITY_MAP[item.rarity];
                      const isGrandItem =
                        item.rarity === 'mythic' || item.rarity === 'legendary';
                      return (
                        <div
                          key={idx}
                          className={`relative overflow-hidden p-3 rounded-xl border-2 text-center flex flex-col items-center justify-between gap-1 ${getArenaRarityCardStyle(
                            item.rarity
                          )}`}
                        >
                          {isGrandItem && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-6 opacity-35 animate-mythic-aura-spin"
                              style={{
                                background:
                                  item.rarity === 'mythic'
                                    ? 'conic-gradient(from 0deg, transparent 0deg, rgba(52,211,153,0.75) 35deg, transparent 70deg, rgba(250,204,21,0.7) 180deg, transparent 215deg)'
                                    : 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.8) 35deg, transparent 70deg, rgba(249,115,22,0.7) 180deg, transparent 215deg)',
                              }}
                            />
                          )}
                          <span className={`relative z-10 text-[10px] font-black uppercase ${tier.textClass}`}>
                            {tier.label}
                          </span>
                          <div className="my-0.5 relative z-10">{renderItemVisual(item, 'md')}</div>
                          <span className="relative z-10 text-[11px] font-extrabold text-white line-clamp-2 leading-tight">
                            {item.name}
                          </span>
                          <span className="relative z-10 text-xs font-black text-emerald-300 tabular-nums">
                            +{item.xpBonus.toLocaleString()} XP
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* RECENT STAMP HISTORY STRIP */}
          {history.length > 0 && (
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Lịch sử nhận thưởng gần đây ({history.length})</span>
                </span>
                <span className="text-[10px]">Tự động lưu XP vào cấp độ</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {history.slice(0, 10).map((rec) => (
                  <div
                    key={rec.id}
                    className={`shrink-0 px-2.5 py-1.5 rounded-xl border text-[11px] flex items-center gap-1.5 ${getArenaRarityCardStyle(
                      rec.item.rarity
                    )}`}
                  >
                    {renderItemVisual(rec.item, 'sm')}
                    <span className="font-bold text-slate-100 max-w-[110px] truncate">
                      {rec.item.name}
                    </span>
                    <span className="font-black text-emerald-300 tabular-nums">
                      +{rec.item.xpBonus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Music Library Modal & QR VIP Unlock */}
      <MusicLibraryModal
        isOpen={showMusicDrawer}
        onClose={() => setShowMusicDrawer(false)}
        userName={userName}
        isAdmin={effectiveIsAdmin}
        isPremium={effectivePlan === 'premium' || effectivePlan === 'plus'}
        subscriptionPlan={effectivePlan}
        activeTrackId={activeTrackId}
        customMusicName={customMusicName}
        isMusicPlaying={musicEnabled}
        lyricsLanguage={lyricsLanguage}
        onChangeLyricsLanguage={handleChangeLyricsLanguage}
        initialGenreFilter={musicDrawerGenre}
        onSelectTrack={handleSelectCatalogTrack}
        onUploadCustomFile={handleUploadCustomMusicFile}
        onOpenPricing={onOpenPricing}
        onOpenZingPortal={handleOpenZingPortal}
      />

      {/* Full Offline Lyrics Popup Modal */}
      {showFullLyricsModal && (
        <div
          className="fixed inset-0 z-[10010] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowFullLyricsModal(false)}
        >
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-5 space-y-4 shadow-2xl text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="min-w-0">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                  Lời bài hát · Offline 100%
                </span>
                <h3 className="text-base font-black text-white mt-0.5 truncate">
                  {activeCatalogTrack.title}
                </h3>
                <p className="text-xs text-slate-400 truncate">
                  {activeCatalogTrack.artists || activeCatalogTrack.genre} · {activeCatalogTrack.bpm} BPM
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFullLyricsModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Đóng lời bài hát"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950 border border-slate-800">
                <button
                  type="button"
                  onClick={() => handleChangeLyricsLanguage('vi')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    lyricsLanguage === 'vi' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  Tiếng Việt
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeLyricsLanguage('en')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    lyricsLanguage === 'en' ? 'bg-sky-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  English
                </button>
              </div>
              <span className="text-[11px] text-slate-400 font-semibold">
                {activeCatalogTrack.genre}
              </span>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {getTrackLyrics(activeCatalogTrack, lyricsLanguage).map((line, idx) => (
                <p
                  key={idx}
                  className={`px-3 py-2 rounded-xl text-xs leading-relaxed border ${
                    idx === lyricLineIdx % getTrackLyrics(activeCatalogTrack, lyricsLanguage).length
                      ? 'bg-sky-500/15 border-sky-400/50 text-sky-200 font-bold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300'
                  }`}
                >
                  ♪ {line}
                </p>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowFullLyricsModal(false)}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer transition-colors"
            >
              Đóng cửa sổ lời nhạc
            </button>
          </div>
        </div>
      )}

      {/* MYTHIC CR7 SIUUUU GOLDEN OVERLAY + ANIMATED #7 RONALDO RUN/SPIN/LAND */}
      {showRonaldoSiu && (
        <>
          {/* Animated #7 Ronaldo Footballer running, spinning 360 in mid-air & landing in SIUUU stance */}
          <div
            aria-hidden="true"
            className="fixed z-[10002] pointer-events-none w-36 h-44 animate-ronaldo-run-jump"
          >
            <svg viewBox="0 0 140 175" className="w-full h-full drop-shadow-[0_12px_24px_rgba(250,204,21,0.75)]">
              <defs>
                <linearGradient id="cr7GoldJersey" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#dc2626" />
                </linearGradient>
                <linearGradient id="cr7Skin" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f5c79e" />
                  <stop offset="100%" stopColor="#dfa377" />
                </linearGradient>
              </defs>
              {/* Stadium Golden Halo behind CR7 */}
              <circle cx="70" cy="85" r="56" fill="rgba(250,204,21,0.18)" stroke="#facc15" strokeWidth="2" strokeDasharray="6 4" />
              {/* Wide-arm SIUUU Celebration Arms */}
              <path d="M44 58 L12 42 L20 56 L45 72 Z" fill="url(#cr7Skin)" />
              <path d="M96 58 L128 42 L120 56 L95 72 Z" fill="url(#cr7Skin)" />
              {/* Jersey #7 Torso */}
              <path d="M46 52 L94 52 L90 105 L50 105 Z" rx="6" fill="url(#cr7GoldJersey)" stroke="#ffffff" strokeWidth="2" />
              {/* Iconic #7 Number */}
              <text x="70" y="90" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="sans-serif">
                7
              </text>
              {/* Shorts & Wide Celebration Stance Legs */}
              <path d="M50 105 L90 105 L96 130 L74 130 L70 116 L66 130 L44 130 Z" fill="#0f172a" stroke="#facc15" strokeWidth="1.5" />
              <path d="M47 130 L34 162 L46 164 L59 130 Z" fill="url(#cr7Skin)" />
              <path d="M93 130 L106 162 L94 164 L81 130 Z" fill="url(#cr7Skin)" />
              {/* Golden Football Boots */}
              <rect x="27" y="159" width="20" height="9" rx="4" fill="#facc15" />
              <rect x="93" y="159" width="20" height="9" rx="4" fill="#facc15" />
              {/* Head & Hair */}
              <circle cx="70" cy="34" r="15" fill="url(#cr7Skin)" stroke="#fef08a" strokeWidth="1.5" />
              <path d="M56 29 C58 17 82 17 84 29 C79 23 61 23 56 29 Z" fill="#1e293b" />
              {/* Shouting Mouth ("SIUUU!") */}
              <ellipse cx="70" cy="40" rx="5" ry="3.5" fill="#7f1d1d" />
            </svg>
          </div>

          {/* Golden Mythic Overlay Stage */}
          <div
            id="mythic-overlay"
            className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowRonaldoSiu(false)}
          >
            <div
              className="w-full max-w-md rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-amber-950/95 via-slate-950 to-emerald-950/95 p-6 text-center space-y-4 text-white animate-mythic-pop"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-lg">
                <Trophy className="w-4 h-4" />
                <span>NỔ HŨ CỰC PHẨM MAX10</span>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-amber-200 via-yellow-300 to-emerald-300 bg-clip-text text-transparent">
                  CHÚC MỪNG THẦN THOẠI!
                </h2>
                <p className="text-sm font-bold text-amber-100">
                  {mythicOverlayItem?.name || 'Hào Quang Nhà Vô Địch Max10'}
                </p>
              </div>

              <div className="mx-auto inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400 text-emerald-200 text-base font-black tabular-nums">
                <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>+{(mythicOverlayItem?.xpBonus ?? 2000).toLocaleString()} XP THẦN THOẠI</span>
              </div>

              <div className="py-2">
                <div className="animate-cr7-siu-text font-black text-4xl sm:text-5xl italic tracking-widest bg-gradient-to-r from-amber-200 via-white to-yellow-300 bg-clip-text text-transparent drop-shadow-[0_6px_22px_rgba(250,204,21,0.9)] select-none">
                  SIUUUUUU!!!
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRonaldoSiu(false)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-400 to-emerald-400 hover:brightness-105 text-slate-950 font-black text-sm cursor-pointer shadow-lg transition-all"
              >
                Nhận Quà &amp; Tiếp Tục
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
