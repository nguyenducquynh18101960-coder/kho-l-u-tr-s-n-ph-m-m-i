export type VietnamHolidayId =
  | 'new_year'
  | 'tet'
  | 'march_8'
  | 'apr_30'
  | 'mid_autumn'
  | 'sep_2'
  | 'oct_20'
  | 'nov_20'
  | 'noel';

export type HolidayParticleKind =
  | 'fireworks'
  | 'tet_blossoms'
  | 'petals'
  | 'stars_flags'
  | 'lanterns'
  | 'roses_books'
  | 'snow';

export interface VietnamHolidayConfig {
  id: VietnamHolidayId;
  name: string;
  shortName: string;
  dateRangeLabel: string;
  bannerText: string;
  actionLabel: string;
  actionType: 'claim_xp' | 'open_spin' | 'ai_card' | 'open_games' | 'open_noel_gift';
  xpReward?: number;
  aiPrompt?: string;
  particleKind: HolidayParticleKind;
  bannerGradient: string;
  accentText: string;
  badgeEmoji: string;
}

export const VIETNAM_HOLIDAYS: VietnamHolidayConfig[] = [
  {
    id: 'new_year',
    name: 'Tết Dương lịch',
    shortName: 'Năm mới',
    dateRangeLabel: '30/12 – 02/01',
    bannerText: 'Chúc mừng Năm mới! Học tốt – Điểm 10 rực rỡ cả năm!',
    actionLabel: 'Nhận lì xì +150 XP',
    actionType: 'claim_xp',
    xpReward: 150,
    particleKind: 'fireworks',
    bannerGradient: 'from-indigo-900 via-blue-800 to-sky-700',
    accentText: 'text-amber-300',
    badgeEmoji: '🎆',
  },
  {
    id: 'tet',
    name: 'Tết Nguyên Đán',
    shortName: 'Tết Âm lịch',
    dateRangeLabel: '27 Tết – Mùng 5 ÂL',
    bannerText: 'Chúc mừng Năm mới An khang! Khai xuân săn điểm 10 cùng Max10 AI!',
    actionLabel: 'Vòng quay Lì xì Tết',
    actionType: 'open_spin',
    particleKind: 'tet_blossoms',
    bannerGradient: 'from-red-800 via-rose-700 to-amber-600',
    accentText: 'text-yellow-200',
    badgeEmoji: '🧧',
  },
  {
    id: 'march_8',
    name: 'Quốc tế Phụ nữ 08/03',
    shortName: '08/03',
    dateRangeLabel: '06/03 – 09/03',
    bannerText: 'Chúc mừng Ngày 08/03 — Gửi lời chúc ý nghĩa đến Mẹ, Cô và các bạn nữ!',
    actionLabel: 'Tạo thiệp chúc 08/03',
    actionType: 'ai_card',
    aiPrompt: 'Hãy giúp mình viết lời chúc 08/03 thật hay và vẽ một tấm thiệp SVG rực rỡ hoa tươi tặng mẹ và cô giáo!',
    particleKind: 'petals',
    bannerGradient: 'from-pink-700 via-rose-600 to-fuchsia-600',
    accentText: 'text-pink-100',
    badgeEmoji: '🌸',
  },
  {
    id: 'apr_30',
    name: 'Giải phóng miền Nam & Quốc tế Lao động',
    shortName: '30/04 – 01/05',
    dateRangeLabel: '29/04 – 02/05',
    bannerText: 'Chào mừng 30/04 – 01/05! Đố vui lịch sử Việt Nam nhận x2 XP!',
    actionLabel: 'Đố vui lịch sử x2 XP',
    actionType: 'open_games',
    particleKind: 'stars_flags',
    bannerGradient: 'from-red-700 via-red-600 to-amber-600',
    accentText: 'text-yellow-200',
    badgeEmoji: '⭐',
  },
  {
    id: 'mid_autumn',
    name: 'Tết Trung thu',
    shortName: 'Trung thu',
    dateRangeLabel: '14 – 15/08 Âm lịch',
    bannerText: 'Vui Tết Trung thu trăng rằm! Phá cỗ cùng Max10 AI nhận ngay quà XP!',
    actionLabel: 'Phá cỗ nhận +120 XP',
    actionType: 'claim_xp',
    xpReward: 120,
    particleKind: 'lanterns',
    bannerGradient: 'from-amber-800 via-orange-700 to-indigo-900',
    accentText: 'text-amber-200',
    badgeEmoji: '🏮',
  },
  {
    id: 'sep_2',
    name: 'Quốc khánh 2/9 & Khai giảng 5/9',
    shortName: '2/9 & 5/9',
    dateRangeLabel: '01/09 – 05/09',
    bannerText: 'Tự hào Quốc khánh 2/9 & Chào năm học mới 5/9! Chơi đố vui nhận x2 XP!',
    actionLabel: 'Đố vui lịch sử x2 XP',
    actionType: 'open_games',
    particleKind: 'stars_flags',
    bannerGradient: 'from-red-800 via-red-600 to-amber-500',
    accentText: 'text-yellow-200',
    badgeEmoji: '🇻🇳',
  },
  {
    id: 'oct_20',
    name: 'Ngày Phụ nữ Việt Nam 20/10',
    shortName: '20/10',
    dateRangeLabel: '18/10 – 21/10',
    bannerText: 'Chúc mừng 20/10! Thiết kế thiệp AI tặng Mẹ, Bà và Cô giáo!',
    actionLabel: 'Tạo thiệp chúc 20/10',
    actionType: 'ai_card',
    aiPrompt: 'Hãy viết lời chúc 20/10 xúc động và thiết kế một tấm thiệp SVG hoa hồng dịu dàng gửi tặng mẹ và cô giáo!',
    particleKind: 'petals',
    bannerGradient: 'from-rose-700 via-pink-600 to-purple-600',
    accentText: 'text-pink-100',
    badgeEmoji: '💐',
  },
  {
    id: 'nov_20',
    name: 'Ngày Nhà giáo Việt Nam 20/11',
    shortName: '20/11',
    dateRangeLabel: '17/11 – 21/11',
    bannerText: 'Tri ân Thầy Cô 20/11! Tạo thiệp AI kính tặng Thầy Cô giáo!',
    actionLabel: 'Tạo thiệp tri ân 20/11',
    actionType: 'ai_card',
    aiPrompt: 'Hãy viết lời tri ân Ngày Nhà giáo Việt Nam 20/11 thật ý nghĩa và thiết kế thiệp SVG có hoa hồng và quyển sách mở!',
    particleKind: 'roses_books',
    bannerGradient: 'from-rose-800 via-red-700 to-amber-600',
    accentText: 'text-amber-200',
    badgeEmoji: '🌹',
  },
  {
    id: 'noel',
    name: 'Lễ Giáng sinh',
    shortName: 'Noel',
    dateRangeLabel: '22/12 – 25/12',
    bannerText: 'Giáng sinh an lành! Nhận quà Noel & giữ ấm chuỗi học tập điểm 10!',
    actionLabel: 'Mở quà Noel',
    actionType: 'open_noel_gift',
    particleKind: 'snow',
    bannerGradient: 'from-emerald-800 via-teal-700 to-sky-800',
    accentText: 'text-sky-100',
    badgeEmoji: '🎄',
  },
];

export const HOLIDAY_MAP: Record<VietnamHolidayId, VietnamHolidayConfig> = VIETNAM_HOLIDAYS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<VietnamHolidayId, VietnamHolidayConfig>
);

// ============================================================================
// Accurate Vietnamese Lunar Calendar Converter (Ho Ngoc Duc algorithm, UTC+7)
// ============================================================================

function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
  }
  return jd;
}

function getNewMoonDay(k: number, timeZone: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = Math.PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) - 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) - 0.0004 * Math.sin(dr * (2 * F + M));
  C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) + 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 += 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(Jd1 + C1 - deltat + 0.5 + timeZone / 24);
}

function getSunLongitude(jdn: number, timeZone: number): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const dr = Math.PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L = L - Math.PI * 2 * Math.floor(L / (Math.PI * 2));
  return Math.floor((L / Math.PI) * 6);
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  if (getSunLongitude(nm, timeZone) >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function solarToLunarVietnam(date: Date = new Date()): {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
} {
  const dd = date.getDate();
  const mm = date.getMonth() + 1;
  const yy = date.getFullYear();
  const timeZone = 7;

  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear = yy;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

  return { day: lunarDay, month: lunarMonth, year: lunarYear, isLeap: lunarLeap };
}

export function detectTodayVietnamHoliday(date: Date = new Date()): VietnamHolidayId | null {
  const dd = date.getDate();
  const mm = date.getMonth() + 1;
  const lunar = solarToLunarVietnam(date);

  // 1. Tết Nguyên Đán (Lunar 27/12 – 05/01)
  if ((lunar.month === 12 && lunar.day >= 27) || (lunar.month === 1 && lunar.day <= 5)) {
    return 'tet';
  }
  // 2. Tết Trung thu (Lunar 14/08 – 15/08)
  if (lunar.month === 8 && (lunar.day === 14 || lunar.day === 15)) {
    return 'mid_autumn';
  }
  // 3. Tết Dương lịch (30/12 – 02/01)
  if ((mm === 12 && dd >= 30) || (mm === 1 && dd <= 2)) {
    return 'new_year';
  }
  // 4. Lễ Giáng sinh (22/12 – 25/12)
  if (mm === 12 && dd >= 22 && dd <= 25) {
    return 'noel';
  }
  // 5. Quốc tế Phụ nữ (08/03, 07–08/03)
  if (mm === 3 && (dd === 7 || dd === 8)) {
    return 'march_8';
  }
  // 6. 30/04 – 01/05
  if ((mm === 4 && dd === 30) || (mm === 5 && dd === 1)) {
    return 'apr_30';
  }
  // 7. Quốc khánh 2/9 & Khai giảng 5/9 (01/09 – 05/09)
  if (mm === 9 && dd >= 1 && dd <= 5) {
    return 'sep_2';
  }
  // 8. Phụ nữ Việt Nam 20/10 (19–20/10)
  if (mm === 10 && (dd === 19 || dd === 20)) {
    return 'oct_20';
  }
  // 9. Nhà giáo Việt Nam 20/11 (19–20/11)
  if (mm === 11 && (dd === 19 || dd === 20)) {
    return 'nov_20';
  }
  return null;
}

// ============================================================================
// Persistent Holiday Preferences & Admin Preview State
// ============================================================================

const HOLIDAY_SETTINGS_KEY = 'max10_holiday_settings_v1';
export const HOLIDAY_SETTINGS_EVENT = 'max10:holiday-settings-updated';

export interface HolidaySettingsState {
  effectsEnabled: boolean;
  previewHolidayId: VietnamHolidayId | null;
  claimedGiftKeys: Record<string, boolean>;
}

const DEFAULT_SETTINGS: HolidaySettingsState = {
  effectsEnabled: true,
  previewHolidayId: null,
  claimedGiftKeys: {},
};

export function loadHolidaySettings(): HolidaySettingsState {
  try {
    const raw = localStorage.getItem(HOLIDAY_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      effectsEnabled: typeof parsed?.effectsEnabled === 'boolean' ? parsed.effectsEnabled : true,
      previewHolidayId:
        parsed?.previewHolidayId && HOLIDAY_MAP[parsed.previewHolidayId as VietnamHolidayId]
          ? (parsed.previewHolidayId as VietnamHolidayId)
          : null,
      claimedGiftKeys:
        parsed?.claimedGiftKeys && typeof parsed.claimedGiftKeys === 'object'
          ? parsed.claimedGiftKeys
          : {},
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveHolidaySettings(next: HolidaySettingsState): void {
  try {
    localStorage.setItem(HOLIDAY_SETTINGS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(HOLIDAY_SETTINGS_EVENT));
  } catch {}
}

export function toggleHolidayEffects(): boolean {
  const cur = loadHolidaySettings();
  const next = { ...cur, effectsEnabled: !cur.effectsEnabled };
  saveHolidaySettings(next);
  return next.effectsEnabled;
}

export function setPreviewHoliday(holidayId: VietnamHolidayId | null): void {
  const cur = loadHolidaySettings();
  saveHolidaySettings({ ...cur, previewHolidayId: holidayId });
}

export function getHolidayClaimKey(holidayId: VietnamHolidayId): string {
  return `${holidayId}-${new Date().getFullYear()}`;
}

export function isHolidayGiftClaimed(holidayId: VietnamHolidayId): boolean {
  const cur = loadHolidaySettings();
  return Boolean(cur.claimedGiftKeys[getHolidayClaimKey(holidayId)]);
}

export function markHolidayGiftClaimed(holidayId: VietnamHolidayId): void {
  const cur = loadHolidaySettings();
  const key = getHolidayClaimKey(holidayId);
  saveHolidaySettings({
    ...cur,
    claimedGiftKeys: { ...cur.claimedGiftKeys, [key]: true },
  });
}

export function resolveActiveHoliday(isAdmin = false): {
  holiday: VietnamHolidayConfig | null;
  isPreview: boolean;
  effectsEnabled: boolean;
} {
  const settings = loadHolidaySettings();
  const previewId = isAdmin ? settings.previewHolidayId : null;
  if (previewId && HOLIDAY_MAP[previewId]) {
    return {
      holiday: HOLIDAY_MAP[previewId],
      isPreview: true,
      effectsEnabled: settings.effectsEnabled,
    };
  }
  const autoId = detectTodayVietnamHoliday(new Date());
  return {
    holiday: autoId ? HOLIDAY_MAP[autoId] : null,
    isPreview: false,
    effectsEnabled: settings.effectsEnabled,
  };
}
