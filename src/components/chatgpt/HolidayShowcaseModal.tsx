import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Calendar,
  BookOpen,
  Sparkles,
  Gift,
  Heart,
  Compass,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { HolidayId, RARITY_MAP } from './HolidayGiftAnimationModal';
import {
  HolidayShowcaseProfile,
  getActiveMonthHoliday,
  getAllHolidayShowcaseProfiles,
  getHolidayShowcaseProfile,
  getMonthVisibleHolidayProfiles,
} from './holidayShowcaseData';
import { HolidayMax10Avatar } from './HolidayMax10Avatar';

interface HolidayShowcaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialHolidayId?: HolidayId;
  userName?: string;
  isTeacher?: boolean;
  teacherTitle?: 'Cô' | 'Thầy';
  isDark: boolean;
  onGoToHolidaySpin?: (holidayId: HolidayId) => void;
}

export const HolidayShowcaseModal: React.FC<HolidayShowcaseModalProps> = ({
  isOpen,
  onClose,
  initialHolidayId,
  userName = 'Bạn học',
  isTeacher = false,
  teacherTitle,
  isDark,
  onGoToHolidaySpin,
}) => {
  const currentMonthProfile = useMemo(() => getActiveMonthHoliday(), []);
  const monthVisibleIds = useMemo(
    () => new Set(getMonthVisibleHolidayProfiles().map((p) => p.holidayId)),
    []
  );
  const allHolidays = useMemo(() => getAllHolidayShowcaseProfiles(), []);

  const [selectedHolidayId, setSelectedHolidayId] = useState<HolidayId>(
    initialHolidayId || currentMonthProfile.holidayId
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedHolidayId(initialHolidayId || currentMonthProfile.holidayId);
    }
  }, [isOpen, initialHolidayId, currentMonthProfile.holidayId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const profile: HolidayShowcaseProfile = useMemo(
    () => getHolidayShowcaseProfile(selectedHolidayId),
    [selectedHolidayId]
  );

  const floatingPetals = useMemo(
    () =>
      Array.from({ length: 14 }, (_, idx) => {
        const symbols = profile.config.petals;
        return {
          id: `${profile.holidayId}-${idx}`,
          symbol: symbols[idx % symbols.length],
          leftPercent: 4 + ((idx * 7.1) % 92),
          delaySec: (idx * 0.42) % 4.5,
          durationSec: 5.5 + (idx % 4) * 1.1,
          fontSize: 16 + (idx % 3) * 4,
        };
      }),
    [profile]
  );

  if (!isOpen) return null;

  const isThisMonthHoliday = monthVisibleIds.has(profile.holidayId);

  return (
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Giới thiệu ngày lễ ${profile.shortName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Gentle seasonal falling petals / snowflakes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        {floatingPetals.map((p) => (
          <span
            key={p.id}
            className="animate-holiday-petal fixed -top-10 select-none opacity-80"
            style={{
              left: `${p.leftPercent}%`,
              animationDelay: `${p.delaySec}s`,
              animationDuration: `${p.durationSec}s`,
              fontSize: `${p.fontSize}px`,
            }}
          >
            {p.symbol}
          </span>
        ))}
      </div>

      {/* Dedicated Holiday Showcase Container */}
      <div
        className={`relative z-10 w-full max-w-4xl rounded-3xl border shadow-[0_28px_80px_rgba(0,0,0,0.65)] overflow-hidden my-auto ${
          isDark
            ? 'bg-slate-950 border-white/15 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* 1. HERO CELEBRATION BANNER */}
        <div
          className={`relative p-5 sm:p-8 bg-gradient-to-br ${profile.heroGradient} text-white overflow-hidden`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-black/20 blur-3xl"
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-2xl bg-black/25 hover:bg-black/45 text-white transition-colors cursor-pointer"
            aria-label="Đóng trang giới thiệu ngày lễ"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-7">
            <HolidayMax10Avatar
              holiday={profile}
              size="hero"
              blinking={true}
              clickable={false}
              showBadge={true}
              className="shadow-2xl"
            />

            <div className="flex-1 min-w-0 text-center sm:text-left space-y-2.5 pr-0 sm:pr-8">
              {/* Clean Zero-Pill Metadata Line */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-xs font-extrabold text-white/90 uppercase tracking-wider">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{profile.monthLabel}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{profile.config.dateLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.categoryLabel}</span>
                {isThisMonthHoliday && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-200">Đang diễn ra tháng này</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight leading-tight drop-shadow-xs">
                {profile.emoji} {profile.config.title}
              </h1>

              <p className="text-sm text-white/95 leading-relaxed max-w-2xl">
                {profile.config.subtitle}
              </p>

              {/* Quick Actions */}
              <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                {onGoToHolidaySpin && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToHolidaySpin(profile.holidayId);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-slate-950 hover:bg-amber-50 font-black text-xs sm:text-sm shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <Gift className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Quay XP &amp; Săn Quà {profile.shortName}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. SCROLLABLE EDITORIAL BODY */}
        <div className="max-h-[64vh] overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Origin & Meaning + Personalized Greeting */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section
              className={`lg:col-span-7 p-5 rounded-2xl border ${
                isDark
                  ? 'bg-slate-900/75 border-white/10'
                  : 'bg-slate-50/90 border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{profile.originTitle}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {profile.originStory}
              </p>
            </section>

            <section
              className={`lg:col-span-5 p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                isDark
                  ? 'bg-gradient-to-br from-emerald-950/60 to-slate-900 border-emerald-500/25'
                  : 'bg-gradient-to-br from-emerald-50 to-amber-50/70 border-emerald-200/80'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <Heart className="w-4 h-4 shrink-0 fill-current" />
                  <span>Lời Chúc Đặc Biệt Từ Max10</span>
                </div>
                <p className="text-sm font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
                  Kính gửi{' '}
                  <strong className="text-emerald-700 dark:text-emerald-300">
                    {isTeacher ? `${teacherTitle || 'Thầy/Cô'} ${userName}` : userName}
                  </strong>
                  : {isTeacher ? profile.config.greetingTeacher : profile.config.greetingStudent}
                </p>
              </div>

              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
                  isDark
                    ? 'bg-slate-950/70 border-white/10 text-amber-200'
                    : 'bg-white/90 border-amber-200/70 text-amber-900'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{profile.studyInspiration}</span>
              </div>
            </section>
          </div>

          {/* Cultural Traditions & Activities */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base sm:text-lg font-black flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-500 shrink-0" />
                <span>Phong tục &amp; Hoạt động đặc trưng</span>
              </h2>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Văn hóa &amp; Học đường
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.traditions.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border flex items-start gap-3.5 transition-colors ${
                    isDark
                      ? 'bg-slate-900/60 border-white/10 hover:border-emerald-400/35'
                      : 'bg-white border-slate-200/80 hover:border-emerald-300 shadow-2xs'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      isDark ? 'bg-slate-800' : 'bg-slate-100'
                    }`}
                  >
                    {item.emoji}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Interesting Facts */}
          <section
            className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
              isDark
                ? 'bg-slate-900/70 border-white/10'
                : 'bg-sky-50/70 border-sky-200/80'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Có thể bạn chưa biết · Góc Tri Thức</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {profile.funFacts.map((fact, idx) => (
                <li
                  key={idx}
                  className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
                    isDark
                      ? 'bg-slate-950/60 border-white/10 text-slate-200'
                      : 'bg-white border-sky-100 text-slate-700'
                  }`}
                >
                  <span className="font-black text-sky-500 shrink-0 tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Holiday Gifts Available in XP Spin */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base sm:text-lg font-black flex items-center gap-2">
                <Gift className="w-5 h-5 text-rose-500 shrink-0" />
                <span>Bộ Quà Tặng {profile.shortName} trong Quay XP</span>
              </h2>
              {onGoToHolidaySpin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToHolidaySpin(profile.holidayId);
                  }}
                  className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Mở vòng quay nhận quà ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {profile.gifts.slice(0, 8).map((gift) => {
                const tier = RARITY_MAP[gift.rarity];
                return (
                  <div
                    key={gift.id}
                    className={`p-3 rounded-2xl border flex flex-col items-center text-center gap-1.5 ${
                      isDark
                        ? 'bg-slate-900/80 border-white/10'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <span className="text-3xl leading-none my-0.5 select-none">{gift.icon}</span>
                    <div className="text-xs font-extrabold line-clamp-1 w-full">{gift.name}</div>
                    <div className="flex items-center justify-center gap-1.5 text-[10px] font-black">
                      <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                        +{gift.xpBonus.toLocaleString()} XP
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={tier.textClass}>{tier.label}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Explorer Strip Across All 12 Months */}
          <section className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-slate-600 dark:text-slate-300">
                Lịch Lễ Hội 12 Tháng Cùng Max10 AI
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Tháng hiện tại: Tháng {new Date().getMonth() + 1} ({currentMonthProfile.shortName})
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {allHolidays.map((item) => {
                const isSelected = item.holidayId === profile.holidayId;
                const isCurrent = monthVisibleIds.has(item.holidayId);
                return (
                  <button
                    key={item.holidayId}
                    type="button"
                    onClick={() => setSelectedHolidayId(item.holidayId)}
                    className={`shrink-0 px-3 py-2 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-500 text-white shadow-md'
                        : isCurrent
                        ? isDark
                          ? 'bg-amber-500/15 border-amber-400/45 text-amber-200 hover:bg-amber-500/25'
                          : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100/80'
                        : isDark
                        ? 'bg-slate-900 border-white/10 text-slate-300 hover:bg-slate-800'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-lg leading-none">{item.emoji}</span>
                    <div>
                      <div className="text-[11px] font-black whitespace-nowrap leading-tight">
                        {item.shortName}
                      </div>
                      <div
                        className={`text-[10px] font-semibold whitespace-nowrap ${
                          isSelected ? 'text-white/85' : 'opacity-75'
                        }`}
                      >
                        {item.monthLabel}
                        {isCurrent ? ' · Tháng này' : ''}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
