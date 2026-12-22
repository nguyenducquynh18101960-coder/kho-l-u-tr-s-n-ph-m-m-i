import React from 'react';
import { BadgeCheck, Crown } from 'lucide-react';

interface FounderAdminBadgeProps {
  compact?: boolean;
  className?: string;
}

/**
 * Exclusive verified blue check + glowing [👑 FOUNDER / ADMIN] badge
 * reserved for Mạc Khánh Duy / unlocked Admin mode.
 */
export const FounderAdminBadge: React.FC<FounderAdminBadgeProps> = ({
  compact = false,
  className = '',
}) => (
  <span className={`inline-flex items-center gap-1 align-middle shrink-0 ${className}`}>
    <BadgeCheck
      className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-sky-400 fill-sky-500/20 drop-shadow-[0_0_6px_rgba(56,189,248,0.85)] shrink-0`}
      aria-label="Đã xác minh"
    />
    <span
      className={`inline-flex items-center gap-1 rounded-full font-black uppercase tracking-wider whitespace-nowrap border border-amber-300/80 text-[#050814] bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.65)] ${
        compact ? 'px-1.5 py-[1px] text-[9px]' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      <Crown className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} shrink-0`} />
      <span>{compact ? 'ADMIN' : 'FOUNDER / ADMIN'}</span>
    </span>
  </span>
);

interface FounderCrownAvatarFrameProps {
  avatarUrl?: string;
  name: string;
  sizeClass?: string;
  textSizeClass?: string;
  isFounder?: boolean;
  fallbackGradient?: string;
}

export const FounderCrownAvatar: React.FC<FounderCrownAvatarFrameProps> = ({
  avatarUrl,
  name,
  sizeClass = 'w-12 h-12',
  textSizeClass = 'text-base',
  isFounder = true,
  fallbackGradient = 'from-amber-500 to-orange-600',
}) => {
  const initial = (name || 'M').trim().slice(0, 1).toUpperCase();
  return (
    <div className="relative inline-flex shrink-0">
      {isFounder && (
        <span
          className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center justify-center drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]"
          aria-hidden="true"
        >
          <Crown className="w-4 h-4 text-amber-300 fill-amber-400" />
        </span>
      )}
      <div
        className={`${sizeClass} rounded-full p-[2.5px] ${
          isFounder
            ? 'admin-crown-ring shadow-[0_0_20px_rgba(251,191,36,0.65)]'
            : 'bg-white/15'
        }`}
      >
        <div className="w-full h-full rounded-full bg-[#05070e] p-[1.5px]">
          <div
            className={`w-full h-full rounded-full bg-gradient-to-br ${fallbackGradient} flex items-center justify-center text-white font-black ${textSizeClass} overflow-hidden`}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              initial
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
