import React, { useEffect, useMemo, useState } from 'react';
import type { HolidayId } from './HolidayGiftAnimationModal';
import {
  HolidayShowcaseProfile,
  getActiveMonthHoliday,
  getHolidayShowcaseProfile,
} from './holidayShowcaseData';

export function openHolidayShowcasePage(holidayId?: HolidayId) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('max10_open_holiday_showcase', {
      detail: holidayId ? { holidayId } : undefined,
    })
  );
}

interface HolidayMax10AvatarProps {
  holidayId?: HolidayId;
  holiday?: HolidayShowcaseProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  blinking?: boolean;
  isThinking?: boolean;
  showBadge?: boolean;
  clickable?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  title?: string;
  className?: string;
}

export const HolidayMax10Avatar: React.FC<HolidayMax10AvatarProps> = ({
  holidayId,
  holiday: holidayProp,
  size = 'md',
  blinking = true,
  isThinking = false,
  showBadge = true,
  clickable = true,
  onClick,
  title,
  className = '',
}) => {
  const activeHoliday = useMemo(() => {
    if (holidayProp) return holidayProp;
    if (holidayId) return getHolidayShowcaseProfile(holidayId);
    return getActiveMonthHoliday();
  }, [holidayProp, holidayId]);

  const [imgSrc, setImgSrc] = useState<string>(activeHoliday.avatarImg);

  useEffect(() => {
    setImgSrc(activeHoliday.avatarImg);
  }, [activeHoliday.avatarImg]);

  const sizeMap = {
    xs: {
      box: 'w-7 h-7 rounded-lg p-[2px]',
      img: 'rounded-[6px]',
      badge: 'w-3.5 h-3.5 text-[9px] -bottom-0.5 -right-0.5',
    },
    sm: {
      box: 'w-9 h-9 rounded-xl p-[2px]',
      img: 'rounded-[10px]',
      badge: 'w-4 h-4 text-[10px] -bottom-1 -right-1',
    },
    md: {
      box: 'w-10 h-10 rounded-2xl p-[2px]',
      img: 'rounded-[14px]',
      badge: 'w-4 h-4 text-[10px] -bottom-1 -right-1',
    },
    lg: {
      box: 'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl p-[2.5px]',
      img: 'rounded-[13px]',
      badge: 'w-5 h-5 text-xs -bottom-1 -right-1',
    },
    xl: {
      box: 'w-20 h-20 rounded-3xl p-[3px]',
      img: 'rounded-[20px]',
      badge: 'w-6 h-6 text-sm -bottom-1 -right-1',
    },
    hero: {
      box: 'w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-[3px]',
      img: 'rounded-[20px]',
      badge: 'w-8 h-8 text-base -bottom-1.5 -right-1.5',
    },
  }[size];

  const handlePress = (e: React.MouseEvent) => {
    if (!clickable && !onClick) return;
    if (onClick) {
      onClick(e);
    } else if (clickable) {
      openHolidayShowcasePage(activeHoliday.holidayId);
    }
  };

  const tooltipText =
    title ||
    `Max10 · ${activeHoliday.shortName} (${activeHoliday.monthLabel}) — Bấm để xem giới thiệu ngày lễ`;

  const innerContent = (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeMap.box} bg-gradient-to-tr ${activeHoliday.ringGradient} ${
        blinking ? 'animate-holiday-avatar-blink' : ''
      } ${isThinking ? 'ring-2 ring-amber-300/80' : ''} ${className}`}
    >
      {/* Pulsing festive halo ring behind avatar */}
      {blinking && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1 rounded-[inherit] bg-gradient-to-tr ${activeHoliday.ringGradient} opacity-40 blur-[4px] animate-holiday-ring-pulse`}
        />
      )}

      {/* Portrait container */}
      <div className={`relative z-10 w-full h-full overflow-hidden bg-slate-900 ${sizeMap.img}`}>
        <img
          src={imgSrc}
          alt={`Max10 AI - ${activeHoliday.shortName}`}
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== activeHoliday.fallbackImg) {
              setImgSrc(activeHoliday.fallbackImg);
            }
          }}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Twinkling Corner Holiday Emblem */}
      {showBadge && (
        <span
          aria-hidden="true"
          className={`absolute z-20 flex items-center justify-center rounded-full bg-slate-950/95 border border-white/80 shadow-md leading-none ${sizeMap.badge} ${
            blinking ? 'animate-holiday-twinkle' : ''
          }`}
        >
          {activeHoliday.emoji}
        </span>
      )}
    </div>
  );

  if (!clickable && !onClick) {
    return (
      <span className="inline-flex shrink-0" title={tooltipText}>
        {innerContent}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handlePress}
      title={tooltipText}
      aria-label={tooltipText}
      className="inline-flex shrink-0 cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl"
    >
      {innerContent}
    </button>
  );
};
