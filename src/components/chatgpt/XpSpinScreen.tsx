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
  Globe,
  Search,
  ChevronDown,
  Stamp,
  Luggage,
  MapPin,
  Plane,
  Check,
  Calendar,
  ArrowRight,
  ExternalLink,
  BookOpen,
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
import type { SubscriptionPlan } from './PricingUpgradeModal';
import { globalMusicEngine, useGlobalMusic } from '../../utils/globalMusicEngine';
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
  const [xpCodeInput, setXpCodeInput] = useState<string>('');
  const [xpCodeFeedback, setXpCodeFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const music = useGlobalMusic();
  const {
    youtubeInput,
    youtubeEmbedUrl,
    youtubeLabel,
    youtubeError,
    youtubeMinimized,
  } = music;
  const [wheelStatusText, setWheelStatusText] = useState<string>(
    'Bấm Đóng Dấu XP để khám phá thế giới & thăng cấp!'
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

  const handleRedeemXpCode = () => {
    const normalized = xpCodeInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized) {
      setXpCodeFeedback({
        ok: false,
        text: 'Vui lòng nhập mã code bí mật để nhận XP!',
      });
      return;
    }

    const XP_SECRET_CODES: Record<string, number> = {
      '2412': 1000,
      'mạc khánh duy': 2412,
      'duykobell': 3000,
    };

    const rewardXp = XP_SECRET_CODES[normalized];
    if (!rewardXp) {
      setXpCodeFeedback({
        ok: false,
        text: '❌ Mã code chưa chính xác, hãy tự tìm mã bí mật nhé!',
      });
      return;
    }

    const current = loadStudentAchievements();
    const prevLv = calculateLevel(current.totalXp).level;
    const nextTotalXp = current.totalXp + rewardXp;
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
    setSessionXpEarned((prev) => prev + rewardXp);
    setXpCodeInput('');

    if (nextLvInfo.level > prevLv) {
      setLevelUpNotice({
        prevLevel: prevLv,
        newLevel: nextLvInfo.level,
        newTitle: nextLvInfo.title,
        xpGained: rewardXp,
      });
      setWheelStatusText(`LÊN CẤP ${nextLvInfo.level}! (+${rewardXp.toLocaleString()} XP)`);
      celebrateMilestone();
    } else {
      setLevelUpNotice(null);
      setWheelStatusText(`Nhận thành công +${rewardXp.toLocaleString()} XP từ mã code!`);
    }

    launchGoldenStarBurst();
    soundEffects.playCheckInReward();
    setXpCodeFeedback({
      ok: true,
      text: `🎉 Nhập code thành công! Bạn nhận được +${rewardXp.toLocaleString()} XP!`,
    });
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

  // Helper for AAA 3D Glassmorphism Rarity Card Styles (defined in src/index.css)
  const getArenaRarityCardStyle = (rarity: GiftRarity) => {
    switch (rarity) {
      case 'mythic':
        return 'aaa-item-card aaa-rarity-mythic';
      case 'legendary':
        return 'aaa-item-card aaa-rarity-legendary';
      case 'super_rare':
        return 'aaa-item-card aaa-rarity-super_rare';
      case 'rare':
        return 'aaa-item-card aaa-rarity-rare';
      default:
        return 'aaa-item-card aaa-rarity-common';
    }
  };

  const getArenaRarityTextClass = (rarity: GiftRarity) => {
    switch (rarity) {
      case 'mythic':
        return 'text-orange-300 drop-shadow-[0_0_8px_rgba(251,146,60,0.75)]';
      case 'legendary':
        return 'text-amber-300 drop-shadow-[0_0_8px_rgba(250,204,21,0.7)]';
      case 'super_rare':
        return 'text-fuchsia-300 drop-shadow-[0_0_8px_rgba(217,70,239,0.7)]';
      case 'rare':
        return 'text-sky-300';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div
      className={
        variant === 'modal'
          ? `relative z-10 w-full max-w-5xl rounded-[26px] border border-white/15 bg-[#090d16] text-slate-100 shadow-[0_30px_90px_rgba(0,0,0,0.9)] overflow-hidden transition-all my-auto select-none font-['Plus_Jakarta_Sans','Be_Vietnam_Pro',sans-serif] ${
              showRonaldoSiu ? 'animate-cr7-shake ring-4 ring-orange-400/80' : ''
            }`
          : `relative overflow-hidden w-full max-w-6xl mx-auto rounded-[28px] bg-[#090d16] text-slate-100 border border-white/10 p-4 sm:p-6 lg:p-7 space-y-6 select-none shadow-[0_28px_80px_rgba(0,0,0,0.85)] font-['Plus_Jakarta_Sans','Be_Vietnam_Pro',sans-serif] ${
              showRonaldoSiu ? 'animate-cr7-shake' : ''
            }`
      }
    >
      {/* AURORA AMBIENT GLOW BACKDROP */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-cyan-500/18 blur-[125px]" />
        <div className="absolute top-[18%] -right-28 w-[500px] h-[500px] rounded-full bg-violet-600/20 blur-[135px]" />
        <div className="absolute -bottom-32 left-[28%] w-[460px] h-[420px] rounded-full bg-orange-500/12 blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
      </div>

      {/* 1. AAA GLASSMORPHISM LEVEL CARD */}
      <div
        className={`relative z-10 overflow-hidden aaa-glass-panel text-white ${
          variant === 'page'
            ? 'rounded-[24px] p-5 sm:p-7'
            : 'px-6 py-5 border-b border-white/12'
        }`}
      >
        {/* Subtle Mode Accent Wash */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 opacity-20 bg-gradient-to-r ${headerGradient}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-12 w-72 h-72 rounded-full bg-cyan-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-12 w-72 h-72 rounded-full bg-violet-500/20 blur-3xl"
        />

        {variant === 'modal' && onClose && (
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors cursor-pointer"
            aria-label="Đóng màn hình quay XP lên cấp"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Cosmic XP Progress Ring Badge + Title */}
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            {/* Cosmic Circular Progress Level Ring */}
            <div className="relative w-[80px] h-[80px] sm:w-[86px] sm:h-[86px] shrink-0 flex items-center justify-center rounded-full bg-[#070b14] shadow-[0_0_28px_rgba(56,189,248,0.35),0_0_48px_rgba(168,85,247,0.28)] border border-white/10">
              <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
                <defs>
                  <linearGradient id="cosmicXpRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="52%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#facc15" />
                  </linearGradient>
                </defs>
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="#090d16"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="6.5"
                />
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  fill="none"
                  stroke="url(#cosmicXpRingGrad)"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 36}
                  strokeDashoffset={2 * Math.PI * 36 * (1 - Math.max(4, xpProgressPct) / 100)}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[8px] font-bold uppercase tracking-widest text-cyan-300/90 leading-none">
                  CẤP ĐỘ
                </span>
                <span className="text-lg sm:text-xl font-extrabold text-white tabular-nums leading-tight drop-shadow">
                  {levelInfo.isMaxLevel ? 'MAX' : levelInfo.level}
                </span>
                <span className="text-[9px] font-bold text-amber-300 tabular-nums leading-none">
                  {xpProgressPct}%
                </span>
              </div>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-300 fill-amber-300/20 shrink-0" />
                  {spinMode === 'holiday' ? (
                    <button
                      type="button"
                      onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                      className="inline-flex items-center gap-1.5 hover:underline cursor-pointer text-amber-200 font-bold"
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
                      <span className="text-white font-bold">
                        {activeCountry.name} ({activeCountry.code})
                      </span>
                    </span>
                  ) : (
                    <span className="text-cyan-200 font-bold">Năng Lượng Max10 · Thăng Cấp</span>
                  )}
                </span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-white/90 font-bold">{userName || 'Bạn học'}</span>
                {bonusSpins > 0 && (
                  <>
                    <span aria-hidden="true" className="text-white/30">·</span>
                    <span className="font-extrabold text-amber-300 tabular-nums">
                      🎟️ {bonusSpins} lượt thưởng Mini game
                    </span>
                  </>
                )}
              </div>

              <h2 className="text-xl sm:text-[26px] font-extrabold tracking-tight truncate text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                Lv.{formatLevelLabel(levelInfo.level)} — {levelInfo.title}
              </h2>

              <div className="text-xs sm:text-[13px] text-slate-300 tabular-nums flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Tổng XP:{' '}
                  <strong className="text-cyan-300 font-extrabold">
                    {stats.totalXp.toLocaleString()} XP
                  </strong>
                </span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>
                  {levelInfo.isMaxLevel
                    ? `Đã đạt mốc tối đa Cấp ${MAX_LEVEL}!`
                    : `Còn ${xpNeeded.toLocaleString()} XP lên Cấp ${formatLevelLabel(levelInfo.level + 1)}`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Quick Action + Today Telemetry */}
          <div className="flex flex-wrap items-center gap-3.5 shrink-0 pr-6 sm:pr-0">
            <div className="text-right hidden sm:block tabular-nums px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/10">
              <div className="text-[11px] text-slate-300 font-medium">
                Hôm nay: <strong className="text-white font-bold">{spinCount} lượt</strong>
              </div>
              <div className="text-xs font-extrabold text-amber-300 mt-0.5">
                Phiên này: +{sessionXpEarned.toLocaleString()} XP
              </div>
            </div>

            {onNavigateToTab && variant === 'page' && (
              <button
                type="button"
                onClick={() => onNavigateToTab('group')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 hover:border-cyan-400/50 text-xs font-bold text-white transition-all cursor-pointer whitespace-nowrap shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
              >
                <Compass className="w-4 h-4 text-cyan-300" />
                <span>Thi đấu Cộng đồng</span>
              </button>
            )}
          </div>
        </div>

        {/* Smooth Multi-Stop Gradient XP Progress Bar with Glowing Leading Edge */}
        <div className="relative z-10 mt-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-200 mb-2 tabular-nums">
            <span className="tracking-wide text-slate-300">Tiến trình thăng cấp</span>
            <span className="text-cyan-300 font-extrabold">{xpProgressPct}%</span>
          </div>
          <div className="relative w-full h-3.5 rounded-full bg-[#05080f]/90 p-0.5 border border-white/12 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)]">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-300 transition-all duration-700 shadow-[0_0_18px_rgba(56,189,248,0.65)]"
              style={{ width: `${Math.max(4, xpProgressPct)}%` }}
            >
              <div className="absolute inset-0 rounded-full overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent animate-xp-shimmer"
                />
              </div>
              <span
                aria-hidden="true"
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_10px_#ffffff,0_0_22px_#38bdf8,0_0_34px_#facc15]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Inline Level-Up Alert */}
      {levelUpNotice && (
        <div className="relative z-10 px-5 py-3 rounded-2xl aaa-glass-subpanel border-emerald-400/45 text-emerald-300 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>
              Thăng cấp thành công: Cấp {levelUpNotice.prevLevel} → Cấp{' '}
              {formatLevelLabel(levelUpNotice.newLevel)} ({levelUpNotice.newTitle})
            </span>
          </span>
          <span className="tabular-nums font-black text-amber-300">
            +{levelUpNotice.xpGained.toLocaleString()} XP
          </span>
        </div>
      )}

      {/* 2. AAA DARK GAMING STAGE */}
      <div
        className={`relative z-10 overflow-hidden aaa-glass-panel text-slate-100 ${
          variant === 'page' ? 'rounded-[24px] p-4 sm:p-6' : 'p-4 sm:p-5 max-h-[68vh] overflow-y-auto'
        }`}
      >
        <div className="relative z-10 space-y-6">
          {/* Top Arena Bar: Monthly Holiday Gifts + Searchable Country Picker (196 Countries) + Energy Mode */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2.5 relative" ref={countryDropdownRef}>
              {/* Month-Based Holiday Gift Mode Trigger */}
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => handleSelectHolidaySpin(selectedHolidayId)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                  spinMode === 'holiday'
                    ? `bg-gradient-to-r ${activeHolidayProfile.heroGradient} text-white border-amber-200/75 shadow-[0_0_24px_rgba(251,191,36,0.4)]`
                    : 'bg-white/[0.04] hover:bg-white/[0.09] text-amber-200 border-white/12'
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
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
                  {monthHolidayProfiles.map((hp) => {
                    const isActiveH = spinMode === 'holiday' && selectedHolidayId === hp.holidayId;
                    return (
                      <button
                        key={hp.holidayId}
                        type="button"
                        disabled={isSpinning}
                        onClick={() => handleSelectHolidaySpin(hp.holidayId)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                          isActiveH
                            ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-sm'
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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap border ${
                  spinMode === 'country'
                    ? 'bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 text-slate-950 border-amber-200 shadow-[0_0_22px_rgba(251,191,36,0.42)]'
                    : 'bg-white/[0.04] hover:bg-white/[0.09] text-slate-100 border-white/12'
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
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-black/25">
                  <CountryFlag
                    code={activeCountry.code}
                    flag={activeCountry.flag}
                    name={activeCountry.name}
                    size="xs"
                  />
                  <span>{activeCountry.code}</span>
                </span>
                <span className="hidden sm:inline text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-black/20">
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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap border ${
                  spinMode === 'xp'
                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-300 text-slate-950 border-cyan-200 shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                    : 'bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border-white/12'
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>⚡ Năng Lượng Max10</span>
              </button>

              <button
                type="button"
                onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/12 hover:bg-rose-500/22 border border-rose-400/35 text-rose-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                title={`Xem trang giới thiệu riêng về ${activeHolidayProfile.shortName}`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Giới thiệu {activeHolidayProfile.shortName}</span>
              </button>

              {/* Searchable 196-Country Picker Dropdown */}
              {showCountryDropdown && (
                <div className="absolute left-0 top-full mt-2 z-50 w-[min(92vw,420px)] rounded-2xl bg-[#0b101d]/95 backdrop-blur-2xl border border-white/15 shadow-[0_28px_70px_rgba(0,0,0,0.9)] overflow-hidden">
                  <div className="p-3.5 bg-gradient-to-r from-cyan-950/70 via-[#0d1424] to-violet-950/70 border-b border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-cyan-400" />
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
                        className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#060a13] border border-white/15 focus:border-cyan-400 outline-none text-xs text-white placeholder:text-slate-400"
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
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-white/[0.06] text-slate-300 hover:bg-white/12'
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
                                ? 'bg-cyan-500/20 border border-cyan-400/60 text-white'
                                : 'hover:bg-white/[0.06] border border-transparent text-slate-200'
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
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.08] border border-white/15 text-[10px] font-black text-amber-200 shrink-0">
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
                            {isSelected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Compact Drop Rate Summary Line + Info Trigger */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="hidden xl:inline text-slate-400 tabular-nums">
                Thần Thoại <strong className="text-orange-400">0,5%</strong> · Huyền Thoại{' '}
                <strong className="text-amber-300">10%</strong> · Siêu Hiếm{' '}
                <strong className="text-fuchsia-300">15%</strong> · Đã mở Thần Thoại:{' '}
                <strong className="text-orange-300">{mythicCount}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowRatesModal((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-amber-200 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Info className="w-3.5 h-3.5 text-amber-300" />
                <span>Xem tỷ lệ rơi quà (i)</span>
              </button>
            </div>
          </div>

          {/* Collapsible Compact Drop Rates Drawer */}
          {showRatesModal && (
            <div className="p-4 rounded-2xl aaa-glass-subpanel border-white/15 space-y-3 animate-in fade-in duration-150">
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
                  <span className="text-[11px] text-slate-300 tabular-nums">
                    Thần Thoại đã mở: <strong className="text-orange-300">{mythicCount}</strong>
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
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                {RARITY_TIERS.map((tier) => (
                  <div
                    key={tier.id}
                    className={`px-2.5 py-2.5 ${getArenaRarityCardStyle(tier.id)}`}
                  >
                    <div className={`text-sm font-black tabular-nums ${getArenaRarityTextClass(tier.id)}`}>
                      {tier.rateLabel}
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">{tier.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BALANCED 2-COLUMN ARENA: PASSPORT GLASS PANEL (LEFT) + TREASURE SUITCASE 3D CARDS (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: HỘ CHIẾU QUYỀN LỰC + YOUTUBE + XP CODE */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-4">
              <div
                className={`relative w-full max-w-[400px] rounded-[24px] p-5 sm:p-6 aaa-glass-panel overflow-hidden ${
                  stampImpact ? 'animate-passport-shake' : ''
                }`}
              >
                {/* Luminous frosted inner hairline border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-white/[0.07]"
                />

                {/* Top Passport Gold Header */}
                <div className="relative z-10 flex items-center justify-between gap-2 pb-3.5 border-b border-white/10">
                  <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                    <Plane className="w-4 h-4 text-cyan-300" />
                    <span>HỘ CHIẾU QUYỀN LỰC · MAX10</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/15 text-[10px] font-extrabold text-amber-200 tabular-nums">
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
                    className="pointer-events-none absolute top-14 right-4 z-20 animate-stamp-slam"
                  >
                    <div className="px-3 py-1.5 rounded-xl border border-emerald-400/75 bg-emerald-950/85 backdrop-blur-md text-center shadow-[0_0_22px_rgba(16,185,129,0.55)]">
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
                <div className="relative z-10 flex items-center gap-4 py-4">
                  {spinMode === 'holiday' ? (
                    <HolidayMax10Avatar
                      holiday={activeHolidayProfile}
                      size="lg"
                      blinking={true}
                      clickable={true}
                      onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                    />
                  ) : (
                    <div className="relative w-16 h-16 sm:w-[74px] sm:h-[74px] shrink-0 rounded-2xl bg-white/[0.05] border border-white/15 shadow-[0_10px_24px_rgba(0,0,0,0.55)] flex items-center justify-center">
                      {spinMode === 'country' ? (
                        <CountryFlag
                          code={activeCountry.code}
                          flag={activeCountry.flag}
                          name={activeCountry.name}
                          size="xl"
                        />
                      ) : (
                        <Zap className="w-9 h-9 text-cyan-400 fill-cyan-400/25" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      {spinMode === 'holiday' ? (
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate">
                        {spinMode === 'holiday'
                          ? `${activeHolidayProfile.monthLabel} · ${activeHolidayProfile.config.dateLabel}`
                          : spinMode === 'country'
                          ? `${activeCountry.continent} · ${activeCountry.capital}`
                          : 'Đấu Trường Tri Thức Max10'}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white leading-tight flex items-center gap-2 flex-wrap">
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
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/[0.08] border border-white/15 text-[11px] font-black text-amber-200 shrink-0">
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
                    <p className="text-xs font-medium text-slate-300 truncate">
                      {spinMode === 'holiday' ? (
                        <button
                          type="button"
                          onClick={() => openHolidayShowcasePage(selectedHolidayId)}
                          className="inline-flex items-center gap-1 hover:text-amber-200 hover:underline cursor-pointer"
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
                <div className="relative z-10 space-y-2 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                    <span>Tem Hộ Chiếu Mức Điểm XP</span>
                    <span className="text-cyan-300 font-bold">Kết Nối Năm Châu</span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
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
                          className={`p-2 text-center flex flex-col items-center justify-center gap-0.5 ${getArenaRarityCardStyle(
                            stamp.rarity
                          )} ${
                            isWinTier
                              ? 'ring-2 ring-amber-300 scale-105 z-10'
                              : isScanTier
                              ? 'ring-2 ring-cyan-300 scale-105 z-10'
                              : ''
                          }`}
                        >
                          <span className="text-sm leading-none">{stamp.icon}</span>
                          <span className="text-[10px] font-extrabold text-white tabular-nums leading-tight">
                            +{stamp.xpBonus >= 1000 ? `${(stamp.xpBonus / 1000).toFixed(stamp.xpBonus % 1000 === 0 ? 0 : 1)}k` : stamp.xpBonus}
                          </span>
                          <span className={`text-[8px] font-black uppercase ${getArenaRarityTextClass(stamp.rarity)}`}>
                            {stamp.tier.rateLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Passport Stamp Button ("ĐÓNG DẤU XP") */}
                <div className="relative z-10 mt-5">
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpinSingle}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 hover:brightness-105 disabled:opacity-65 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_10px_28px_rgba(34,211,238,0.35)] transition-all active:scale-[0.99]"
                  >
                    <Stamp className={`w-4 h-4 shrink-0 ${isSpinning ? 'animate-bounce' : ''}`} />
                    <span>{isSpinning ? 'ĐANG ĐÓNG DẤU...' : 'ĐÓNG DẤU XP'}</span>
                  </button>
                </div>
              </div>

              {/* YouTube Search & Paste Link + Secret XP Code Redemption */}
              <div className="w-full max-w-[400px] space-y-3">
                {/* Trình Phát Nhạc YouTube (Tìm & Dán Liên Kết) */}
                <div className="p-3.5 rounded-2xl aaa-glass-subpanel space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-extrabold text-slate-100">
                      📺 Tìm trên YouTube &amp; Dán liên kết phát nhạc
                    </span>
                    <a
                      href={globalMusicEngine.getYouTubeSearchUrl(youtubeInput)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-100 text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span>Tìm trên YouTube</span>
                    </a>
                  </div>

                  {/* YouTube URL/ID Input */}
                  <div className="flex items-center gap-2">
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
                      placeholder="Dán link YouTube (hoặc gõ tên bài hát rồi bấm Tìm)..."
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#050811]/85 border border-white/12 focus:border-rose-400 focus:outline-none text-xs text-white placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = globalMusicEngine.playYouTubeFromInput();
                        if (res.ok && res.statusText) setWheelStatusText(res.statusText);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:brightness-110 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(244,63,94,0.35)] transition-all"
                    >
                      Phát
                    </button>
                  </div>

                  {youtubeEmbedUrl && (
                    <p id="statusText" className="text-[11px] font-bold text-emerald-300 px-1 truncate">
                      🔊 Đang phát: {youtubeLabel || 'YouTube'}
                    </p>
                  )}

                  {youtubeError && (
                    <div className="space-y-1 px-1">
                      <p className="text-[11px] font-semibold text-rose-300">{youtubeError}</p>
                      {youtubeInput.trim() && !/^https?:\/\//i.test(youtubeInput.trim()) && (
                        <a
                          href={globalMusicEngine.getYouTubeSearchUrl(youtubeInput)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-200 hover:text-white underline"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span>Tìm &ldquo;{youtubeInput.trim()}&rdquo; trên YouTube (Tab mới)</span>
                        </a>
                      )}
                    </div>
                  )}

                  {youtubeEmbedUrl && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-rose-950/40 border border-rose-400/35">
                      <span className="text-[11px] font-bold text-rose-200 truncate">
                        ▶ {youtubeLabel || 'YouTube'} (chạy xuyên suốt)
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            globalMusicEngine.setYoutubeMinimized(!youtubeMinimized)
                          }
                          className="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-bold cursor-pointer"
                        >
                          {youtubeMinimized ? 'Hiện' : 'Thu gọn'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setWheelStatusText(globalMusicEngine.closeYouTube())}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-bold cursor-pointer"
                        >
                          Đóng
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Nhập Code Bí Mật Để Nhận XP (dùng nhiều lần, không gợi ý ví dụ) */}
                <div className="p-3.5 rounded-2xl aaa-glass-subpanel space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                      <span>Nhập Code Nhận XP</span>
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      Tự khám phá mã bí mật
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={xpCodeInput}
                      onChange={(e) => setXpCodeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRedeemXpCode();
                      }}
                      placeholder="Nhập code bí mật để nhận XP..."
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#050811]/85 border border-white/12 focus:border-amber-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
                    />
                    <button
                      type="button"
                      onClick={handleRedeemXpCode}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(249,115,22,0.35)] transition-all"
                    >
                      ⚡ Nhận XP
                    </button>
                  </div>
                  {xpCodeFeedback && (
                    <p
                      className={`text-[11px] font-bold px-1 ${
                        xpCodeFeedback.ok ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {xpCodeFeedback.text}
                    </p>
                  )}
                </div>

                <p className="text-center text-xs font-semibold text-amber-200/90 truncate px-2">
                  {wheelStatusText}
                </p>
              </div>
            </div>

            {/* RIGHT COLUMN: VALI QUÀ (11 THẺ BÀI 3D AAA) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold text-white flex-wrap">
                  {spinMode === 'holiday' ? (
                    <Gift className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <Luggage className="w-4 h-4 text-cyan-400 shrink-0" />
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
                      className="hover:underline text-left cursor-pointer text-amber-200"
                      title={`Bấm xem trang giới thiệu riêng về ${activeHolidayProfile.shortName}`}
                    >
                      {phase === 'spinning'
                        ? `Đang mở Hộp Quà ${activeHolidayProfile.shortName}...`
                        : phase === 'spinning_multi'
                        ? `Đang mở nhanh 5 Quà Lễ ${activeHolidayProfile.shortName}...`
                        : `Vali Quà Lễ ${activeHolidayProfile.monthLabel}: ${activeHolidayProfile.emoji} ${activeHolidayProfile.shortName}`}
                    </button>
                  ) : (
                    <span className="text-amber-100">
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
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 tabular-nums px-3 py-1 rounded-xl bg-white/[0.05] border border-white/12">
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

              {/* Glassmorphism Vali Quà Container */}
              <div className="relative p-4 sm:p-5 rounded-[22px] aaa-glass-subpanel">
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {activePool.map((item, idx) => {
                    const tier = RARITY_MAP[item.rarity];
                    const isScanned = isSpinning && stampScanIndex === idx;
                    const isWonCard = phase === 'result' && wonIdSet.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`relative p-3.5 flex flex-col items-center justify-between text-center min-h-[126px] ${getArenaRarityCardStyle(
                          item.rarity
                        )} ${
                          isScanned
                            ? 'ring-2 ring-cyan-300 scale-[1.04] z-10'
                            : isWonCard
                            ? 'ring-2 ring-emerald-300 scale-[1.03] z-10'
                            : ''
                        }`}
                      >
                        {isWonCard && (
                          <span className="absolute top-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[8px] font-black uppercase shadow">
                            NHẬN QUÀ
                          </span>
                        )}
                        <div className="my-1 relative z-10 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]">
                          {renderItemVisual(item, 'md')}
                        </div>
                        <div className="relative z-10 text-xs font-bold text-white line-clamp-1 leading-snug w-full">
                          {item.name}
                        </div>
                        <div className="relative z-10 flex items-center justify-between w-full gap-1.5 pt-1.5 border-t border-white/[0.08]">
                          <span className="text-[11px] font-extrabold text-cyan-300 tabular-nums">
                            +{item.xpBonus.toLocaleString()} XP
                          </span>
                          <span className={`text-[9px] font-black uppercase tracking-wide ${getArenaRarityTextClass(item.rarity)}`}>
                            {tier.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Prominent AAA Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpinSingle}
                  className="sm:col-span-5 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-400 hover:brightness-105 disabled:opacity-60 text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_10px_28px_rgba(20,184,166,0.35)] transition-all active:scale-[0.99]"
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
                  className="sm:col-span-4 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-105 disabled:opacity-60 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-[0_10px_28px_rgba(249,115,22,0.35)] transition-all active:scale-[0.99]"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>{phase === 'spinning_multi' ? 'Đang mở x5...' : 'Khám Phá x5 Lượt'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleDrawHolidayCards}
                  className="sm:col-span-3 px-3.5 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 disabled:opacity-60 border border-violet-400/35 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-[0_10px_26px_rgba(124,58,237,0.32)] transition-all active:scale-[0.99]"
                >
                  <Gift className="w-4 h-4" />
                  <span>Lật 3 Bưu Thiếp</span>
                </button>
              </div>

              {/* World Tour Status Footnote inside Arena */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1.5 flex-wrap">
                  <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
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
                  <strong className="text-cyan-300">+{sessionXpEarned.toLocaleString()} XP</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Interactive 3-Card Country Postcard Flip Area */}
          {flippedCards.length > 0 && (
            <div className="pt-5 border-t border-white/10 space-y-3.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-cyan-300 inline-flex items-center gap-1.5 flex-wrap">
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
                  className="text-xs font-bold text-amber-300 hover:underline cursor-pointer"
                >
                  Trộn lại 3 bưu thiếp
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3.5 max-w-xl mx-auto">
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
                      className={`relative overflow-hidden p-4 text-center cursor-pointer min-h-[138px] flex flex-col items-center justify-center gap-1.5 ${
                        card.revealed
                          ? getArenaRarityCardStyle(card.item.rarity)
                          : 'aaa-item-card bg-gradient-to-br from-cyan-950/70 via-slate-900/90 to-violet-950/70 border border-cyan-400/35 text-white shadow-[0_12px_28px_rgba(0,0,0,0.55)]'
                      }`}
                    >
                      {isHighTierCard && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-6 opacity-35 animate-mythic-aura-spin"
                          style={{
                            background:
                              card.item.rarity === 'mythic'
                                ? 'conic-gradient(from 0deg, transparent 0deg, rgba(249,115,22,0.8) 35deg, transparent 70deg, rgba(250,204,21,0.75) 180deg, transparent 215deg)'
                                : 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.85) 35deg, transparent 70deg, rgba(249,115,22,0.75) 180deg, transparent 215deg)',
                          }}
                        />
                      )}
                      {card.revealed ? (
                        <div className="relative z-10 flex flex-col items-center justify-center gap-1">
                          <span className={`text-[10px] font-black uppercase ${getArenaRarityTextClass(card.item.rarity)}`}>
                            {tier.label}
                          </span>
                          <div className="my-0.5">{renderItemVisual(card.item, 'md')}</div>
                          <span className="text-xs font-extrabold text-white line-clamp-1">
                            {card.item.name}
                          </span>
                          <span className="text-xs font-black text-cyan-300 tabular-nums">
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
                          <span className="text-xs font-extrabold">Bưu Thiếp #{idx + 1}</span>
                          <span className="text-[11px] text-cyan-200/80">Bấm để lật</span>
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
            <div className="grid grid-cols-5 gap-3 max-w-xl mx-auto pt-1">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-20 rounded-2xl aaa-glass-subpanel border-amber-400/40 flex flex-col items-center justify-center animate-pulse"
                >
                  <span className="text-2xl">✨</span>
                  <span className="text-[10px] font-bold text-amber-300 mt-1">Lượt {idx + 1}</span>
                </div>
              ))}
            </div>
          )}

          {/* RONALDO "SIUUUUU" STADIUM CELEBRATION STAGE */}
          {showRonaldoSiu && (
            <div className="relative overflow-hidden rounded-2xl border-2 border-orange-400 bg-slate-950 text-white shadow-[0_0_45px_rgba(249,115,22,0.55)] animate-cr7-stadium">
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
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-lg">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>⚽ CHÚC MỪNG TRÚNG THẦN THOẠI 0,5%!</span>
                  </div>
                </div>

                <div className="absolute bottom-2 inset-x-0 z-20 px-4 text-center">
                  <div className="animate-cr7-siu-text font-black text-2xl sm:text-4xl italic tracking-widest bg-gradient-to-r from-amber-200 via-white to-orange-300 bg-clip-text text-transparent drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] select-none whitespace-nowrap">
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
                  🏟️ Hiệu ứng bùng nổ sân cỏ xanh chúc mừng giải THẦN THOẠI!
                </p>
              </div>
            </div>
          )}

          {/* RESULT SECTION AFTER STAMP */}
          {phase === 'result' && bestWonItem && (
            <div className="space-y-3.5 pt-2">
              {wonItems.length === 1 ? (
                (() => {
                  const tier = RARITY_MAP[bestWonItem.rarity];
                  const isGrandWin =
                    bestWonItem.rarity === 'mythic' || bestWonItem.rarity === 'legendary';
                  return (
                    <div
                      className={`relative overflow-hidden p-6 text-center space-y-3 ${getArenaRarityCardStyle(
                        bestWonItem.rarity
                      )}`}
                    >
                      {/* Radiant Rotating Golden / Fiery Aura Halo for Mythic & Legendary Wins */}
                      {isGrandWin && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-45 animate-mythic-aura-spin"
                          style={{
                            background:
                              bestWonItem.rarity === 'mythic'
                                ? 'conic-gradient(from 0deg, transparent 0deg, rgba(249,115,22,0.8) 25deg, transparent 55deg, rgba(250,204,21,0.75) 120deg, transparent 150deg, rgba(239,68,68,0.75) 240deg, transparent 275deg)'
                                : 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.8) 25deg, transparent 55deg, rgba(249,115,22,0.75) 120deg, transparent 150deg, rgba(253,224,71,0.7) 240deg, transparent 275deg)',
                          }}
                        />
                      )}

                      <div className="relative z-10 flex items-center justify-center">
                        <span
                          className={`text-xs font-black uppercase tracking-wider ${getArenaRarityTextClass(
                            bestWonItem.rarity
                          )}`}
                        >
                          {tier.label} · Tỷ lệ {tier.rateLabel}
                        </span>
                      </div>

                      <div className="relative z-10 flex items-center justify-center py-1">
                        {isGrandWin && (
                          <div
                            aria-hidden="true"
                            className={`absolute w-24 h-24 rounded-full blur-xl opacity-70 animate-pulse ${
                              bestWonItem.rarity === 'mythic' ? 'bg-orange-500' : 'bg-amber-400'
                            }`}
                          />
                        )}
                        <div className="relative z-10">{renderItemVisual(bestWonItem, 'lg')}</div>
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <div className="text-xs font-black text-cyan-300 tabular-nums">
                          Đã cộng +{bestWonItem.xpBonus.toLocaleString()} XP vào cấp độ của bạn!
                        </div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-white">{bestWonItem.name}</h3>
                        <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                          {bestWonItem.description}
                        </p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <span className="text-xs font-extrabold text-slate-200">
                      Kết quả Khám Phá Nhanh x5 Lượt:
                    </span>
                    <span className="text-xs font-black text-cyan-300 tabular-nums">
                      Tổng cộng +{totalBatchXp.toLocaleString()} XP đã nhận!
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {wonItems.map((item, idx) => {
                      const tier = RARITY_MAP[item.rarity];
                      const isGrandItem =
                        item.rarity === 'mythic' || item.rarity === 'legendary';
                      return (
                        <div
                          key={idx}
                          className={`relative overflow-hidden p-3.5 text-center flex flex-col items-center justify-between gap-1.5 ${getArenaRarityCardStyle(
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
                                    ? 'conic-gradient(from 0deg, transparent 0deg, rgba(249,115,22,0.8) 35deg, transparent 70deg, rgba(250,204,21,0.75) 180deg, transparent 215deg)'
                                    : 'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.8) 35deg, transparent 70deg, rgba(249,115,22,0.75) 180deg, transparent 215deg)',
                              }}
                            />
                          )}
                          <span className={`relative z-10 text-[10px] font-black uppercase ${getArenaRarityTextClass(item.rarity)}`}>
                            {tier.label}
                          </span>
                          <div className="my-0.5 relative z-10">{renderItemVisual(item, 'md')}</div>
                          <span className="relative z-10 text-[11px] font-extrabold text-white line-clamp-2 leading-tight">
                            {item.name}
                          </span>
                          <span className="relative z-10 text-xs font-black text-cyan-300 tabular-nums">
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
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-2.5">
                <span className="flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Lịch sử nhận thưởng gần đây ({history.length})</span>
                </span>
                <span className="text-[11px]">Tự động lưu XP vào cấp độ</span>
              </div>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5">
                {history.slice(0, 10).map((rec) => (
                  <div
                    key={rec.id}
                    className={`shrink-0 px-3 py-2 text-xs flex items-center gap-2 ${getArenaRarityCardStyle(
                      rec.item.rarity
                    )}`}
                  >
                    {renderItemVisual(rec.item, 'sm')}
                    <span className="font-bold text-slate-100 max-w-[120px] truncate">
                      {rec.item.name}
                    </span>
                    <span className="font-black text-cyan-300 tabular-nums">
                      +{rec.item.xpBonus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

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
              className="w-full max-w-md rounded-3xl border-2 border-orange-400/80 bg-[#0c0f1a]/95 backdrop-blur-2xl p-6 text-center space-y-4 text-white animate-mythic-pop shadow-[0_0_60px_rgba(249,115,22,0.45)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 text-slate-950 text-xs font-black uppercase tracking-wider shadow-lg">
                <Trophy className="w-4 h-4" />
                <span>NỔ HŨ CỰC PHẨM MAX10</span>
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-orange-300 via-amber-200 to-yellow-300 bg-clip-text text-transparent">
                  CHÚC MỪNG THẦN THOẠI!
                </h2>
                <p className="text-sm font-bold text-amber-100">
                  {mythicOverlayItem?.name || 'Hào Quang Nhà Vô Địch Max10'}
                </p>
              </div>

              <div className="mx-auto inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-orange-500/20 border border-orange-400/60 text-amber-200 text-base font-black tabular-nums">
                <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                <span>+{(mythicOverlayItem?.xpBonus ?? 2000).toLocaleString()} XP THẦN THOẠI</span>
              </div>

              <div className="py-2">
                <div className="animate-cr7-siu-text font-black text-4xl sm:text-5xl italic tracking-widest bg-gradient-to-r from-amber-200 via-white to-orange-300 bg-clip-text text-transparent drop-shadow-[0_6px_22px_rgba(249,115,22,0.9)] select-none">
                  SIUUUUUU!!!
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRonaldoSiu(false)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:brightness-105 text-slate-950 font-black text-sm cursor-pointer shadow-lg transition-all"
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
