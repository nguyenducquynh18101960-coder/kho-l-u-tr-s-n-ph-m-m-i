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
  Calendar,
  Gift,
  Info,
  Shield,
} from 'lucide-react';
import {
  RARITY_TIERS,
  RARITY_MAP,
  GiftRarity,
  HolidayId,
  HOLIDAY_CONFIGS,
  HOLIDAY_GIFT_POOLS,
  saveReceivedHolidayGiftRecords,
  getVisibleHolidays,
  detectActiveHoliday,
} from './HolidayGiftAnimationModal';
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
import { Spin3DArtwork, Spin3DWedgeGlyph, resolveSpin3DArtworkKind } from './Spin3DIcons';

export interface XpSpinItem {
  id: string;
  name: string;
  icon: string;
  rarity: GiftRarity;
  xpBonus: number;
  description: string;
  isRonaldoSiu?: boolean;
  holidayId?: HolidayId;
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

interface WheelWedge {
  rarity: GiftRarity;
  itemId: string;
  label: string;
  xpText: string;
  icon: string;
  fill: string;
  stroke: string;
  textColor: string;
}

const WEDGE_PALETTE: Record<GiftRarity, Array<{ fill: string; stroke: string; textColor: string }>> = {
  mythic: [{ fill: '#10b981', stroke: '#bbf7d0', textColor: '#022c22' }],
  legendary: [
    { fill: '#f59e0b', stroke: '#fde68a', textColor: '#451a03' },
    { fill: '#d97706', stroke: '#fde68a', textColor: '#fffbeb' },
  ],
  super_rare: [
    { fill: '#9333ea', stroke: '#d8b4fe', textColor: '#faf5ff' },
    { fill: '#7e22ce', stroke: '#d8b4fe', textColor: '#faf5ff' },
  ],
  rare: [
    { fill: '#0284c7', stroke: '#7dd3fc', textColor: '#f0f9ff' },
    { fill: '#0369a1', stroke: '#7dd3fc', textColor: '#f0f9ff' },
  ],
  common: [
    { fill: '#475569', stroke: '#94a3b8', textColor: '#f8fafc' },
    { fill: '#334155', stroke: '#94a3b8', textColor: '#f8fafc' },
  ],
};

const WEDGE_RARITY_SLOTS: GiftRarity[] = [
  'mythic',
  'common',
  'rare',
  'super_rare',
  'common',
  'legendary',
  'rare',
  'super_rare',
  'common',
  'legendary',
];

function buildWedgesFromPool(pool: XpSpinItem[]): WheelWedge[] {
  const rarityCursor: Record<GiftRarity, number> = {
    mythic: 0,
    legendary: 0,
    super_rare: 0,
    rare: 0,
    common: 0,
  };

  return WEDGE_RARITY_SLOTS.map((rarity, idx) => {
    const candidates = pool.filter((item) => item.rarity === rarity);
    const chosen =
      candidates.length > 0
        ? candidates[rarityCursor[rarity] % candidates.length]
        : pool[idx % pool.length];
    const paletteList = WEDGE_PALETTE[rarity];
    const palette = paletteList[rarityCursor[rarity] % paletteList.length];
    rarityCursor[rarity] += 1;

    return {
      rarity,
      itemId: chosen.id,
      label: RARITY_MAP[rarity].label,
      xpText: `+${chosen.xpBonus.toLocaleString()} XP`,
      icon: chosen.icon,
      fill: palette.fill,
      stroke: palette.stroke,
      textColor: palette.textColor,
    };
  });
}

const STORAGE_KEY_XP_SPIN_HISTORY = 'max10_xp_spin_history_v1';
const STORAGE_KEY_XP_SPIN_COUNT = 'max10_xp_spin_daily_count_v1';

const SLOT_WIDTH = 104;
const WINNING_INDEX = 28;
const TOTAL_SLOTS = 34;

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

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeWedge(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', cx, cy, 'L', start.x, start.y, 'A', r, r, 0, largeArc, 0, end.x, end.y, 'Z'].join(' ');
}

const HOLIDAY_THEME_META: Record<
  HolidayId,
  {
    id: HolidayId;
    emoji: string;
    label: string;
    backEmoji: string;
    actionText: string;
  }
> = {
  tet: { id: 'tet', emoji: '🧧', label: 'Tết Nguyên Đán', backEmoji: '🧧', actionText: 'Hái Lộc Đầu Xuân' },
  '14_02': { id: '14_02', emoji: '💝', label: 'Lễ Yêu Thương 14/2', backEmoji: '💌', actionText: 'Mở Hộp Quà 14/2' },
  '08_03': { id: '08_03', emoji: '🌸', label: 'Quốc Tế Phụ Nữ 8/3', backEmoji: '🌺', actionText: 'Mở Hộp Hoa 8/3' },
  '30_04': { id: '30_04', emoji: '🇻🇳', label: 'Đại Lễ 30/4 - 1/5', backEmoji: '🎆', actionText: 'Mở Quà Đại Lễ 30/4' },
  '01_06': { id: '01_06', emoji: '🎈', label: 'Quốc Tế Thiếu Nhi 1/6', backEmoji: '🧸', actionText: 'Mở Hộp Tuổi Thơ 1/6' },
  '02_09': { id: '02_09', emoji: '⭐', label: 'Quốc Khánh 2/9', backEmoji: '🇻🇳', actionText: 'Nhận Quà Quốc Khánh' },
  trung_thu: { id: 'trung_thu', emoji: '🥮', label: 'Tết Trung Thu', backEmoji: '🏮', actionText: 'Phá Cỗ Trông Trăng' },
  '20_10': { id: '20_10', emoji: '🌷', label: 'Phụ Nữ VN 20/10', backEmoji: '💝', actionText: 'Tặng Quà 20/10' },
  halloween: { id: 'halloween', emoji: '🎃', label: 'Halloween 31/10', backEmoji: '👻', actionText: 'Mở Kho Báu Bí Ngô' },
  '20_11': { id: '20_11', emoji: '💐', label: 'Ngày Nhà Giáo 20/11', backEmoji: '🎓', actionText: 'Mở Hộp Tri Ân 20/11' },
  noel: { id: 'noel', emoji: '🎄', label: 'Giáng Sinh (Noel)', backEmoji: '🎁', actionText: 'Mở Quà Ông Già Noel' },
};

function detectCurrentHolidayMode(now: Date = new Date()): 'xp' | HolidayId {
  const active = detectActiveHoliday(now);
  if (active) return active.id;
  const visible = getVisibleHolidays(now);
  if (visible.length > 0) return visible[0].id;
  return 'xp';
}

function getPoolForMode(mode: 'xp' | HolidayId): XpSpinItem[] {
  if (mode === 'xp') return XP_SPIN_POOL;
  const hPool = HOLIDAY_GIFT_POOLS[mode] || [];
  return hPool.map((item) => ({
    id: item.id,
    name: item.name,
    icon: item.icon,
    rarity: item.rarity,
    xpBonus: item.xpBonus,
    description: item.description,
    isRonaldoSiu: item.rarity === 'mythic',
    holidayId: mode,
  }));
}

export interface XpSpinScreenProps {
  isDark: boolean;
  userName?: string;
  variant?: 'page' | 'modal';
  onClose?: () => void;
  onNavigateToTab?: (tab: MainTabId) => void;
}

export const XpSpinScreen: React.FC<XpSpinScreenProps> = ({
  isDark,
  userName = 'Bạn học',
  variant = 'page',
  onClose,
  onNavigateToTab,
}) => {
  const [spinMode, setSpinMode] = useState<'xp' | HolidayId>(() => detectCurrentHolidayMode());
  const [stats, setStats] = useState<StudentAchievementStats>(() => loadStudentAchievements());
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'spinning_multi' | 'result'>('ready');
  const [spinTrack, setSpinTrack] = useState<XpSpinItem[]>(() => {
    const initialPool = getPoolForMode(detectCurrentHolidayMode());
    return [...initialPool, ...initialPool, ...initialPool];
  });
  const [trackOffsetPx, setTrackOffsetPx] = useState<number>(0);
  const [wheelRotationDeg, setWheelRotationDeg] = useState<number>(0);
  const [pointerBounceDeg, setPointerBounceDeg] = useState<number>(0);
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
  const [ronaldoImgFailed, setRonaldoImgFailed] = useState<boolean>(false);
  const [history, setHistory] = useState<XpSpinHistoryRecord[]>(() => loadSpinHistory());
  const [bonusSpins, setBonusSpins] = useState<number>(() => loadBonusXpSpins());
  const [showRatesModal, setShowRatesModal] = useState<boolean>(false);

  const spinTimersRef = useRef<number[]>([]);
  const spinRafRef = useRef<number | null>(null);
  const wheelRotRef = useRef<number>(0);

  // Chỉ hiển thị ngày lễ nằm trong tháng hiện tại, các tháng khác tự động ẩn
  const visibleHolidayThemes = useMemo(() => {
    const visibleConfigs = getVisibleHolidays(new Date());
    return visibleConfigs
      .map((cfg) => HOLIDAY_THEME_META[cfg.id])
      .filter(Boolean);
  }, []);

  const activeHolidayConfig = spinMode !== 'xp' ? HOLIDAY_CONFIGS[spinMode] : null;
  const activeHolidayMeta =
    spinMode !== 'xp' ? HOLIDAY_THEME_META[spinMode] || null : null;

  const activePool: XpSpinItem[] = useMemo(() => getPoolForMode(spinMode), [spinMode]);

  const activeWedges = useMemo(() => buildWedgesFromPool(activePool), [activePool]);

  const clearSpinTimers = () => {
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];
    if (spinRafRef.current !== null) {
      window.cancelAnimationFrame(spinRafRef.current);
      spinRafRef.current = null;
    }
    setPointerBounceDeg(0);
  };

  useEffect(() => {
    setStats(loadStudentAchievements());
    setSpinCount(loadSpinCount());
    setHistory(loadSpinHistory());
    setBonusSpins(loadBonusXpSpins());
    const sync = () => setStats(loadStudentAchievements());
    const syncBonus = () => setBonusSpins(loadBonusXpSpins());
    window.addEventListener('max10_achievements_updated', sync);
    window.addEventListener('max10_bonus_spins_updated', syncBonus);
    return () => {
      window.removeEventListener('max10_achievements_updated', sync);
      window.removeEventListener('max10_bonus_spins_updated', syncBonus);
      clearSpinTimers();
    };
  }, []);

  // Nếu đang ở chế độ lễ của tháng khác, tự động đồng bộ về ngày lễ tháng hiện tại hoặc 'xp'
  useEffect(() => {
    if (spinMode !== 'xp' && !visibleHolidayThemes.some((h) => h.id === spinMode)) {
      const nextMode = detectCurrentHolidayMode();
      setSpinMode(nextMode);
      const nextPool = getPoolForMode(nextMode);
      setSpinTrack([...nextPool, ...nextPool, ...nextPool]);
    }
  }, [spinMode, visibleHolidayThemes]);

  const handleSelectMode = (nextMode: 'xp' | HolidayId) => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);
    setWonItems([]);
    setFlippedCards([]);
    setPhase('ready');
    setTrackOffsetPx(0);
    setSpinMode(nextMode);

    const nextPool = getPoolForMode(nextMode);
    setSpinTrack([...nextPool, ...nextPool, ...nextPool]);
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

  const celebrateWinRarity = (bestRarity: GiftRarity) => {
    if (bestRarity === 'mythic') {
      triggerRonaldoSiuCelebration(6800);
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
    celebrateWinRarity(target.item.rarity);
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
    } else {
      setLevelUpNotice(null);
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

  const triggerRonaldoSiuCelebration = (durationMs = 6800) => {
    setShowRonaldoSiu(true);
    celebrateMilestone();
    launchCanvasFireworks(5500);
    launchGoldenStarBurst();
    soundEffects.playBadgeUnlocked();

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

  const computeTargetWheelAngle = (rarity: GiftRarity, prevRotation: number): number => {
    const wedgeAngle = 360 / activeWedges.length;
    const matchingIndices = activeWedges
      .map((w, idx) => (w.rarity === rarity ? idx : -1))
      .filter((idx) => idx >= 0);
    const chosenIdx =
      matchingIndices.length > 0
        ? matchingIndices[Math.floor(Math.random() * matchingIndices.length)]
        : 0;
    const wedgeCenter = chosenIdx * wedgeAngle + wedgeAngle / 2;
    const targetMod = (360 - (wedgeCenter % 360)) % 360;
    const jitter = Math.random() * 14 - 7;
    const currentMod = ((prevRotation % 360) + 360) % 360;
    const deltaMod = (targetMod - currentMod + 360) % 360;
    return prevRotation + 360 * 6 + deltaMod + jitter;
  };

  const runPhysicsSpin = (opts: {
    fromDeg: number;
    toDeg: number;
    fromOffset: number;
    toOffset: number;
    durationMs: number;
    onComplete: () => void;
  }) => {
    const { fromDeg, toDeg, fromOffset, toOffset, durationMs, onComplete } = opts;
    const startTs = performance.now();
    const segAngle = 360 / activeWedges.length;
    let lastBoundary = Math.floor(fromDeg / segAngle);
    let bounce = 0;

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const t = Math.min(1, elapsed / durationMs);
      // Natural friction deceleration curve (fast launch -> long dramatic slow-down)
      const ease = 1 - Math.pow(1 - t, 4.2);

      const curDeg = fromDeg + (toDeg - fromDeg) * ease;
      const curOffset = fromOffset + (toOffset - fromOffset) * ease;

      wheelRotRef.current = curDeg;
      setWheelRotationDeg(curDeg);
      if (toOffset !== fromOffset) {
        setTrackOffsetPx(curOffset);
      }

      const boundary = Math.floor(curDeg / segAngle);
      if (boundary !== lastBoundary) {
        lastBoundary = boundary;
        bounce = -18;
        try {
          soundEffects.playClick();
        } catch {}
      } else {
        bounce *= 0.82;
        if (Math.abs(bounce) < 0.35) bounce = 0;
      }
      setPointerBounceDeg(bounce);

      if (t < 1) {
        spinRafRef.current = window.requestAnimationFrame(tick);
      } else {
        spinRafRef.current = null;
        setPointerBounceDeg(0);
        onComplete();
      }
    };

    spinRafRef.current = window.requestAnimationFrame(tick);
  };

  const handleSpinSingle = () => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    if (bonusSpins > 0) {
      setBonusSpins(consumeBonusXpSpin());
    }
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);

    const winningItem = rollWeightedFromPool(activePool);
    const generatedTrack: XpSpinItem[] = Array.from({ length: TOTAL_SLOTS }, (_, idx) =>
      idx === WINNING_INDEX ? winningItem : rollWeightedFromPool(activePool)
    );

    setSpinTrack(generatedTrack);
    setWonItems([winningItem]);
    setTrackOffsetPx(0);
    setPhase('spinning');
    setSpinCount((c) => {
      const next = c + 1;
      saveSpinCount(next);
      return next;
    });
    soundEffects.playCorrect();

    const fromDeg = wheelRotRef.current;
    const toDeg = computeTargetWheelAngle(winningItem.rarity, fromDeg);
    const jitter = Math.floor(Math.random() * 24) - 12;
    const toOffset = WINNING_INDEX * SLOT_WIDTH + jitter;

    runPhysicsSpin({
      fromDeg,
      toDeg,
      fromOffset: 0,
      toOffset,
      durationMs: 4300,
      onComplete: () => {
        setPhase('result');
        awardItemsXp([winningItem]);
        celebrateWinRarity(winningItem.rarity);
      },
    });
  };

  const handleSpinMulti5 = () => {
    if (phase === 'spinning' || phase === 'spinning_multi') return;
    clearSpinTimers();
    setShowRonaldoSiu(false);
    setLevelUpNotice(null);

    const batch = Array.from({ length: 5 }, () => rollWeightedFromPool(activePool));
    const topBatchItem = [...batch].sort(
      (a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity] || b.xpBonus - a.xpBonus
    )[0];

    setWonItems(batch);
    setPhase('spinning_multi');
    setSpinCount((c) => {
      const next = c + 5;
      saveSpinCount(next);
      return next;
    });
    soundEffects.playCorrect();

    const fromDeg = wheelRotRef.current;
    const toDeg = topBatchItem
      ? computeTargetWheelAngle(topBatchItem.rarity, fromDeg)
      : fromDeg + 360 * 5;

    runPhysicsSpin({
      fromDeg,
      toDeg,
      fromOffset: trackOffsetPx,
      toOffset: trackOffsetPx,
      durationMs: 1750,
      onComplete: () => {
        setPhase('result');
        awardItemsXp(batch);
        const bestRarity = topBatchItem?.rarity || 'common';
        celebrateWinRarity(bestRarity);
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

  const totalBatchXp = useMemo(
    () => wonItems.reduce((sum, item) => sum + item.xpBonus, 0),
    [wonItems]
  );

  const mythicCount = history.filter((h) => h.item.rarity === 'mythic').length;
  const isSpinning = phase === 'spinning' || phase === 'spinning_multi';
  const wedgeAngle = 360 / activeWedges.length;

  const headerGradient = activeHolidayConfig
    ? activeHolidayConfig.accentGradient
    : 'from-emerald-600 via-teal-600 to-sky-600';

  // Helper for Dark Arena Neon Rarity Card Styles (Treasure Chest feel)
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

  // 16 outer LED bulbs around the metallic golden wheel rim
  const wheelLedAngles = useMemo(() => Array.from({ length: 16 }, (_, i) => i * 22.5), []);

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
          {/* Left: 3D Shield/Medal Badge + Title */}
          <div className="flex items-center gap-4 min-w-0">
            {/* 3D Metallic Shield Emblem */}
            <div className="relative w-16 h-16 sm:w-[70px] sm:h-[70px] shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 80 86" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]">
                <defs>
                  <linearGradient id="lvShieldGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="45%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                  <linearGradient id="lvShieldCore" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#0f172a" />
                    <stop offset="55%" stopColor="#064e3b" />
                    <stop offset="100%" stopColor="#0369a1" />
                  </linearGradient>
                </defs>
                <path
                  d="M40 3 L74 15 V41 C74 61 58 76 40 83 C22 76 6 61 6 41 V15 Z"
                  fill="url(#lvShieldGold)"
                />
                <path
                  d="M40 8 L69 18.5 V41 C69 57.5 55.5 70.5 40 77 C24.5 70.5 11 57.5 11 41 V18.5 Z"
                  fill="url(#lvShieldCore)"
                  stroke="#fde68a"
                  strokeWidth="1.5"
                />
                <path
                  d="M15 21 L40 12 L65 21 V32 C52 27 28 27 15 32 Z"
                  fill="#ffffff"
                  opacity="0.12"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-0.5 text-center">
                <span className="text-[9px] font-black uppercase tracking-widest text-amber-300 leading-none">
                  LEVEL
                </span>
                <span className="text-sm sm:text-base font-black text-white tabular-nums leading-tight drop-shadow">
                  {levelInfo.level}
                </span>
              </div>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-white/90">
                <span className="inline-flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-amber-300 fill-amber-300/30" />
                  <span>
                    {activeHolidayConfig
                      ? `Sự kiện ${activeHolidayConfig.dateLabel}`
                      : 'Quay XP Lên Cấp Max10'}
                  </span>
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
          {/* Top Arena Bar: Mode Switcher + Compact Drop Rate Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={isSpinning}
                onClick={() => handleSelectMode('xp')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  spinMode === 'xp'
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                    : 'bg-slate-800/90 hover:bg-slate-800 text-slate-200 border border-white/10'
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>⚡ Năng Lượng Max10</span>
              </button>

              {visibleHolidayThemes.map((holiday) => {
                const isSelected = spinMode === holiday.id;
                return (
                  <button
                    key={holiday.id}
                    type="button"
                    disabled={isSpinning}
                    onClick={() => handleSelectMode(holiday.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                        : 'bg-slate-800/90 hover:bg-slate-800 text-slate-200 border border-white/10'
                    }`}
                  >
                    <span>
                      {holiday.emoji} {holiday.label}
                    </span>
                  </button>
                );
              })}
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
                  <span>
                    Bảng Tỷ Lệ Rơi Quà ({activeHolidayConfig ? activeHolidayConfig.itemCategoryLabel : 'Quay XP Lên Cấp'})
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

          {/* BALANCED 2-COLUMN ARENA: WHEEL (LEFT) + TREASURE CHEST REEL (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* LEFT COLUMN: GOLDEN METALLIC WHEEL WITH BLINKING LEDS & 3D CENTER BUTTON */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center py-2">
              <div className="relative w-72 h-72 sm:w-[318px] sm:h-[318px] flex items-center justify-center">
                {/* Ambient Golden-Emerald Spotlight behind Wheel */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-emerald-500/20 via-amber-400/15 to-cyan-500/20 blur-2xl"
                />

                {/* Sharp Golden Pointer Arrow at Top with Physics Peg Bounce */}
                <div
                  className="absolute -top-3.5 left-1/2 z-30 drop-shadow-[0_6px_12px_rgba(251,191,36,0.85)]"
                  style={{
                    transform: `translateX(-50%) rotate(${pointerBounceDeg}deg)`,
                    transformOrigin: '50% 8px',
                  }}
                  aria-hidden="true"
                >
                  <svg width="34" height="36" viewBox="0 0 34 36">
                    <defs>
                      <linearGradient id="pointerGold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fef08a" />
                        <stop offset="55%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#b45309" />
                      </linearGradient>
                    </defs>
                    <polygon
                      points="17,34 3,5 31,5"
                      fill="url(#pointerGold)"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <circle cx="17" cy="9" r="3.5" fill="#fffbeb" />
                  </svg>
                </div>

                {/* Metallic Golden Bezel Ring + 16 Blinking LED Lights */}
                <div className="absolute inset-0 rounded-full p-[10px] bg-gradient-to-br from-amber-200 via-amber-500 to-yellow-700 shadow-[0_0_38px_rgba(245,158,11,0.38),inset_0_2px_4px_rgba(255,255,255,0.75)]">
                  {/* Inner dark ring housing */}
                  <div className="w-full h-full rounded-full bg-slate-950 p-[3px] shadow-inner relative">
                    {/* Rotating 10-Wedge Wheel SVG (Driven by rAF physics) */}
                    <div
                      className="w-full h-full rounded-full overflow-hidden will-change-transform shadow-inner"
                      style={{
                        transform: `rotate(${wheelRotationDeg}deg)`,
                      }}
                    >
                      <svg viewBox="0 0 320 320" className="w-full h-full">
                        <defs>
                          <radialGradient id="wheelDepthOverlay" cx="50%" cy="50%" r="52%">
                            <stop offset="30%" stopColor="#ffffff" stopOpacity="0.12" />
                            <stop offset="75%" stopColor="#000000" stopOpacity="0.06" />
                            <stop offset="100%" stopColor="#000000" stopOpacity="0.38" />
                          </radialGradient>
                        </defs>
                        {activeWedges.map((wedge, idx) => {
                          const startAngle = idx * wedgeAngle;
                          const endAngle = startAngle + wedgeAngle;
                          const midAngle = startAngle + wedgeAngle / 2;
                          const iconPos = polarToCartesian(160, 160, 118, midAngle);
                          const xpPos = polarToCartesian(160, 160, 81, midAngle);
                          const pegPos = polarToCartesian(160, 160, 152, startAngle);
                          const glyphKind = resolveSpin3DArtworkKind(wedge.itemId, wedge.icon);
                          return (
                            <g key={idx}>
                              <path
                                d={describeWedge(160, 160, 158, startAngle, endAngle)}
                                fill={wedge.fill}
                                stroke="#fde68a"
                                strokeWidth="1.6"
                              />
                              <g
                                transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${midAngle}) scale(0.46) translate(-32, -32)`}
                              >
                                <Spin3DWedgeGlyph kind={glyphKind} />
                              </g>
                              <text
                                x={xpPos.x}
                                y={xpPos.y}
                                fill={wedge.textColor}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize="9.5"
                                fontWeight="900"
                                transform={`rotate(${midAngle}, ${xpPos.x}, ${xpPos.y})`}
                              >
                                {wedge.xpText}
                              </text>
                              {/* Metallic Peg on Wedge Boundary */}
                              <circle
                                cx={pegPos.x}
                                cy={pegPos.y}
                                r="3.2"
                                fill="#fef08a"
                                stroke="#92400e"
                                strokeWidth="1"
                              />
                            </g>
                          );
                        })}
                        {/* Subtle radial depth shading on wedges */}
                        <circle cx="160" cy="160" r="158" fill="url(#wheelDepthOverlay)" pointerEvents="none" />
                        <circle
                          cx="160"
                          cy="160"
                          r="46"
                          fill="#090d16"
                          stroke="#fbbf24"
                          strokeWidth="3.5"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* 16 LED Bulbs around the Metallic Golden Rim */}
                  {wheelLedAngles.map((deg, idx) => {
                    const pos = polarToCartesian(50, 50, 48.2, deg);
                    const isGoldLed = idx % 2 === 0;
                    return (
                      <span
                        key={deg}
                        aria-hidden="true"
                        className={`pointer-events-none absolute w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2 animate-arena-led ${
                          isGoldLed
                            ? 'bg-amber-200 shadow-[0_0_8px_#fde047]'
                            : 'bg-emerald-300 shadow-[0_0_8px_#34d399]'
                        }`}
                        style={{
                          left: `${pos.x}%`,
                          top: `${pos.y}%`,
                          animationDuration: isSpinning ? '0.35s' : '1.4s',
                          animationDelay: `${idx * 0.09}s`,
                        }}
                      />
                    );
                  })}
                </div>

                {/* 3D Tactile Glowing Center QUAY XP Button */}
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpinSingle}
                  className="absolute z-20 w-[86px] h-[86px] rounded-full bg-gradient-to-b from-emerald-300 via-emerald-500 to-teal-700 hover:brightness-110 disabled:opacity-80 text-slate-950 font-black text-xs border-2 border-amber-200 shadow-[0_5px_0_#064e3b,0_0_24px_rgba(52,211,153,0.75),inset_0_2px_4px_rgba(255,255,255,0.8)] active:translate-y-1 active:shadow-[0_2px_0_#064e3b] flex flex-col items-center justify-center transition-all cursor-pointer"
                >
                  <RotateCw className={`w-5 h-5 mb-0.5 ${isSpinning ? 'animate-spin' : ''}`} />
                  <span className="tracking-tight leading-none">{isSpinning ? 'QUAY...' : 'QUAY XP'}</span>
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: TREASURE CHEST EVENT REEL & PROMINENT 3D BUTTONS */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-amber-200">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>
                    {phase === 'spinning'
                      ? 'Đang mở rương báu — Chờ kết quả nhận XP!'
                      : phase === 'spinning_multi'
                      ? 'Đang quay nhanh 5 lượt liên tiếp...'
                      : activeHolidayConfig
                      ? `Rương Quà Lễ ${activeHolidayConfig.badgeText}`
                      : 'Dải Quà Mở Hộp Sự Kiện'}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                  {activePool.length} vật phẩm quý
                </span>
              </div>

              {/* Luxury Dark Treasure Chest Showcase Reel */}
              <div className="relative p-1.5 rounded-2xl bg-gradient-to-r from-amber-500/40 via-emerald-400/35 to-amber-500/40 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
                <div className="relative w-full h-36 rounded-[14px] bg-slate-950 border border-white/10 overflow-hidden flex items-center shadow-inner">
                  {/* Side Vignette Fade */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-slate-950 to-transparent z-10"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-slate-950 to-transparent z-10"
                  />

                  {/* Center Emerald-Gold Laser Needle */}
                  <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-[3px] bg-gradient-to-b from-amber-300 via-emerald-400 to-amber-300 z-20 shadow-[0_0_16px_rgba(52,211,153,0.95)]" />
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[11px] border-t-amber-300 z-20" />
                  <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-b-[11px] border-b-amber-300 z-20" />

                  <div
                    className="flex items-center h-full will-change-transform"
                    style={{
                      paddingLeft: 'calc(50% - 48px)',
                      transform: `translateX(-${trackOffsetPx}px)`,
                    }}
                  >
                    {spinTrack.map((item, idx) => {
                      const tier = RARITY_MAP[item.rarity];
                      const artKind = resolveSpin3DArtworkKind(item.id, item.icon);
                      return (
                        <div
                          key={`${item.id}-${idx}`}
                          style={{ width: '96px', marginRight: '8px' }}
                          className={`shrink-0 h-28 rounded-xl border-2 ${getArenaRarityCardStyle(
                            item.rarity
                          )} flex flex-col items-center justify-center p-1.5 text-center transition-transform`}
                        >
                          <Spin3DArtwork kind={artKind} className="w-11 h-11 mb-0.5" />
                          <span className="text-[11px] font-black text-white line-clamp-1 tabular-nums">
                            +{item.xpBonus.toLocaleString()} XP
                          </span>
                          <span className={`text-[9px] font-black uppercase tracking-wide ${tier.textClass}`}>
                            {tier.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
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
                    {phase === 'spinning'
                      ? 'Đang mở hộp...'
                      : activeHolidayMeta
                      ? activeHolidayMeta.actionText
                      : 'Mở Hộp'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleSpinMulti5}
                  className="sm:col-span-4 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 disabled:opacity-60 text-white font-black text-sm btn-3d-amber flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>{phase === 'spinning_multi' ? 'Đang mở x5...' : 'Quay Nhanh x5 Lượt'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleDrawHolidayCards}
                  className="sm:col-span-3 px-3 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-black text-xs sm:text-sm btn-3d-indigo flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Gift className="w-4 h-4" />
                  <span>Lật 3 Thẻ</span>
                </button>
              </div>

              {/* Event Month Footnote inside Arena */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {visibleHolidayThemes.length > 0
                      ? `Sự kiện tháng ${new Date().getMonth() + 1}: ${visibleHolidayThemes
                          .map((h) => `${h.emoji} ${h.label}`)
                          .join(' · ')}`
                      : `Tháng ${new Date().getMonth() + 1}: ⚡ Đấu trường Quay XP Max10`}
                  </span>
                </span>
                <span className="sm:hidden tabular-nums">
                  Hôm nay: <strong className="text-white">{spinCount} lượt</strong> ·{' '}
                  <strong className="text-emerald-400">+{sessionXpEarned.toLocaleString()} XP</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Interactive 3-Card Holiday Flip Area */}
          {flippedCards.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-400">
                  {activeHolidayMeta
                    ? `${activeHolidayMeta.emoji} Chọn 1 rương thẻ ${activeHolidayMeta.label} để mở nhận XP:`
                    : '⚡ Chọn 1 thẻ báu bí ẩn để mở nhận XP:'}
                </span>
                <button
                  type="button"
                  onClick={handleDrawHolidayCards}
                  className="text-[11px] font-bold text-amber-300 hover:underline cursor-pointer"
                >
                  Trộn lại 3 thẻ
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto">
                {flippedCards.map((card, idx) => {
                  const tier = RARITY_MAP[card.item.rarity];
                  const cardArtKind = resolveSpin3DArtworkKind(card.item.id, card.item.icon);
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
                          : `bg-gradient-to-br ${
                              activeHolidayConfig
                                ? activeHolidayConfig.accentGradient
                                : 'from-emerald-600 to-teal-700'
                            } border-amber-300/60 text-white hover:-translate-y-1 shadow-lg`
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
                          <Spin3DArtwork kind={cardArtKind} className="w-11 h-11" />
                          <span className="text-[11px] font-extrabold text-white line-clamp-1">
                            {card.item.name}
                          </span>
                          <span className="text-xs font-black text-emerald-300 tabular-nums">
                            +{card.item.xpBonus.toLocaleString()} XP
                          </span>
                        </div>
                      ) : (
                        <>
                          <Spin3DArtwork kind="chest" className="w-11 h-11" />
                          <span className="text-xs font-black">Thẻ Quà #{idx + 1}</span>
                          <span className="text-[10px] opacity-85">Bấm để mở</span>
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

          {/* RESULT SECTION AFTER SPIN */}
          {phase === 'result' && bestWonItem && (
            <div className="space-y-3 pt-1">
              {wonItems.length === 1 ? (
                (() => {
                  const tier = RARITY_MAP[bestWonItem.rarity];
                  const isGrandWin =
                    bestWonItem.rarity === 'mythic' || bestWonItem.rarity === 'legendary';
                  const winArtKind = resolveSpin3DArtworkKind(bestWonItem.id, bestWonItem.icon);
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
                        <Spin3DArtwork kind={winArtKind} className="w-16 h-16 relative z-10" />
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
                      Kết quả Quay Nhanh x5 Lượt:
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
                      const itemArtKind = resolveSpin3DArtworkKind(item.id, item.icon);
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
                          <Spin3DArtwork kind={itemArtKind} className="w-10 h-10 my-0.5 relative z-10" />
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

          {/* RECENT SPIN HISTORY STRIP */}
          {history.length > 0 && (
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-2">
                <span className="flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Lịch sử quay gần đây ({history.length})</span>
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
                    <Spin3DArtwork
                      kind={resolveSpin3DArtworkKind(rec.item.id, rec.item.icon)}
                      className="w-5 h-5 shrink-0"
                    />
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
    </div>
  );
};
