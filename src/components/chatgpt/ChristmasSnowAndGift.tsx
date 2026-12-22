import React, { useEffect, useMemo } from 'react';
import { Gift, Sparkles, X, Heart, PartyPopper } from 'lucide-react';
import {
  celebrationEngine,
  launchCanvasFireworks,
  launchGoldenStarBurst,
} from '../../utils/confettiFireworks';
import { soundEffects } from '../../utils/soundEffects';

interface SnowflakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  driftPx: number;
}

export const ChristmasSnowfall: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => {
  const flakes = useMemo<SnowflakeSpec[]>(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        leftPct: (i * 4.7 + (i % 3) * 1.9) % 100,
        sizePx: 4 + (i % 4) * 2,
        durationSec: 11 + (i % 6) * 2.4,
        delaySec: -(i * 1.7),
        opacity: isDark ? 0.25 + (i % 4) * 0.12 : 0.35 + (i % 4) * 0.1,
        driftPx: i % 2 === 0 ? 18 : -18,
      })),
    [isDark]
  );

  return (
    <div
      aria-hidden="true"
      className="christmas-snow-layer pointer-events-none absolute inset-0 overflow-hidden z-[5]"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="christmas-snowflake"
          style={
            {
              left: `${flake.leftPct}%`,
              width: `${flake.sizePx}px`,
              height: `${flake.sizePx}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.durationSec}s`,
              animationDelay: `${flake.delaySec}s`,
              '--snow-drift': `${flake.driftPx}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

interface BirthdayGiftButtonProps {
  onClick: () => void;
  isDark?: boolean;
}

export const BirthdayGiftButton: React.FC<BirthdayGiftButtonProps> = ({
  onClick,
  isDark = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] sm:min-h-[34px] px-2.5 py-1.5 rounded-xl border text-xs font-extrabold transition-all cursor-pointer shrink-0 active:scale-95 ${
        isDark
          ? 'bg-gradient-to-br from-rose-500/20 via-amber-500/15 to-emerald-500/15 border-rose-400/40 text-rose-200 hover:border-amber-300/70'
          : 'bg-gradient-to-br from-rose-50 via-amber-50 to-emerald-50 border-rose-200/90 text-rose-700 hover:border-rose-300 shadow-2xs'
      }`}
      title="Hộp quà Giáng sinh & Sinh nhật tác giả Mạc Khánh Duy (24/12)"
      aria-label="Mở hộp quà sinh nhật tác giả Mạc Khánh Duy 24/12"
    >
      <Gift className="w-4 h-4 text-rose-500 dark:text-rose-400 transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110 shrink-0" />
      <span className="hidden 2xl:inline whitespace-nowrap">24/12</span>
      <span
        aria-hidden="true"
        className="w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-950 absolute -top-0.5 -right-0.5"
      />
    </button>
  );
};

interface AuthorBirthdayModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
}

export const AuthorBirthdayModal: React.FC<AuthorBirthdayModalProps> = ({
  isOpen,
  onClose,
  isDark = false,
}) => {
  const triggerCelebration = () => {
    try {
      soundEffects.playMissionComplete();
    } catch {}
    launchCanvasFireworks(4200);
    celebrationEngine.launchConfetti(90);
    launchGoldenStarBurst();
  };

  useEffect(() => {
    if (isOpen) {
      triggerCelebration();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10200] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-3xl p-6 sm:p-7 border text-center overflow-hidden shadow-2xl ${
          isDark
            ? 'bg-gradient-to-b from-slate-900 via-[#101829] to-slate-950 border-amber-400/35 text-slate-100'
            : 'bg-gradient-to-b from-white via-rose-50/50 to-emerald-50/40 border-rose-200 text-slate-900'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-rose-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-20 w-52 h-52 rounded-full bg-emerald-500/20 blur-3xl"
        />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 via-amber-400 to-emerald-500 p-0.5 shadow-lg shadow-rose-500/25">
            <div
              className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDark ? 'bg-slate-950' : 'bg-white'
              }`}
            >
              <Gift className="w-8 h-8 text-rose-500" />
            </div>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Đêm Giáng Sinh · 24/12</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight">
              Chúc Mừng Sinh Nhật{' '}
              <span className="bg-gradient-to-r from-emerald-500 via-sky-500 to-rose-500 bg-clip-text text-transparent">
                Mạc Khánh Duy
              </span>
            </h2>
          </div>

          <div
            className={`p-4 rounded-2xl border text-xs sm:text-sm leading-relaxed text-left ${
              isDark
                ? 'bg-white/[0.04] border-white/10 text-slate-200'
                : 'bg-white/90 border-slate-200/80 text-slate-700 shadow-2xs'
            }`}
          >
            <p className="flex items-center gap-1.5 font-extrabold text-emerald-600 dark:text-emerald-400 mb-1.5 text-xs">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>Lời chúc Giáng sinh &amp; Tuổi mới rực rỡ</span>
            </p>
            <p>
              Chúc tác giả <strong>Mạc Khánh Duy</strong> một mùa Giáng sinh an lành và sinh nhật{' '}
              <strong>24/12</strong> thật ấm áp, luôn giữ trọn ngọn lửa sáng tạo, bứt phá mọi giới hạn
              và đưa <strong>Max10 AI</strong> ngày càng thông minh hơn để đồng hành cùng hàng triệu bạn
              học sinh THCS chinh phục điểm 10!
            </p>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={triggerCelebration}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-orange-500 text-white font-extrabold text-xs shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer"
            >
              <PartyPopper className="w-4 h-4" />
              <span>Bắn pháo hoa nữa!</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 text-white font-extrabold text-xs shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer"
            >
              Tiếp tục học tập
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
