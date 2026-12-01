import React from 'react';

export type Spin3DArtworkKind =
  | 'chest'
  | 'reindeer'
  | 'star'
  | 'tree'
  | 'trophy'
  | 'ball'
  | 'emerald'
  | 'crown'
  | 'bolt'
  | 'flame'
  | 'rocket'
  | 'diamond'
  | 'target'
  | 'book'
  | 'compass'
  | 'clover'
  | 'coin'
  | 'battery'
  | 'envelope'
  | 'flower'
  | 'heart'
  | 'lantern'
  | 'pumpkin'
  | 'mooncake';

export function resolveSpin3DArtworkKind(itemId?: string, fallbackIcon?: string): Spin3DArtworkKind {
  const id = (itemId || '').toLowerCase();
  const icon = fallbackIcon || '';

  if (id.includes('reindeer') || icon === '🦌' || id.includes('noel-mythic')) return 'reindeer';
  if (id.includes('tree') || icon === '🎄' || id.includes('noel')) return 'tree';
  if (id.includes('emerald-champion') || icon === '⚽') return 'ball';
  if (id.includes('golden-ball') || icon === '🏆') return 'trophy';
  if (id.includes('emerald') || icon === '💚') return 'emerald';
  if (id.includes('crown') || icon === '👑') return 'crown';
  if (id.includes('bolt') || icon === '⚡') return 'bolt';
  if (id.includes('flame') || icon === '🔥') return 'flame';
  if (id.includes('rocket') || icon === '🚀') return 'rocket';
  if (id.includes('diamond') || icon === '💎') return 'diamond';
  if (id.includes('target') || icon === '🎯') return 'target';
  if (id.includes('star') || icon === '🌟' || icon === '⭐') return 'star';
  if (id.includes('book') || icon === '📘' || icon === '🎓' || icon === '📚') return 'book';
  if (id.includes('compass') || icon === '🧭') return 'compass';
  if (id.includes('clover') || icon === '🍀') return 'clover';
  if (id.includes('coin') || icon === '🪙') return 'coin';
  if (id.includes('battery') || icon === '🔋') return 'battery';
  if (icon === '🧧' || icon === '💌' || id.includes('tet')) return 'envelope';
  if (icon === '🌸' || icon === '🌺' || icon === '🌷' || icon === '💐') return 'flower';
  if (icon === '💝' || icon === '❤️') return 'heart';
  if (icon === '🏮' || icon === '🎆') return 'lantern';
  if (icon === '🎃' || icon === '👻') return 'pumpkin';
  if (icon === '🥮') return 'mooncake';
  if (icon === '🎁' || icon === '🧸' || id.includes('chest')) return 'chest';
  return 'star';
}

interface Spin3DArtworkProps {
  kind: Spin3DArtworkKind;
  className?: string;
}

/**
 * Rich multi-colored 3D-shaded inline SVG illustrations for the XP Spin wheel, reel & cards.
 * Every icon uses layered gradients, specular gloss highlights, and dimensional shadows.
 */
export const Spin3DArtwork: React.FC<Spin3DArtworkProps> = ({ kind, className = 'w-10 h-10' }) => {
  const uid = React.useId().replace(/:/g, '');

  switch (kind) {
    case 'chest':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]`}>
          <defs>
            <linearGradient id={`cBoxRed-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
            <linearGradient id={`cGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <rect x="10" y="24" width="44" height="30" rx="6" fill={`url(#cBoxRed-${uid})`} stroke="#fda4af" strokeWidth="1.5" />
          <rect x="7" y="17" width="50" height="11" rx="4" fill="#be123c" stroke="#fecdd3" strokeWidth="1.5" />
          <rect x="27" y="17" width="10" height="37" rx="2" fill={`url(#cGold-${uid})`} />
          <rect x="10" y="34" width="44" height="6" fill={`url(#cGold-${uid})`} opacity="0.92" />
          <path d="M32 17 C24 7 15 11 19 17 Z" fill={`url(#cGold-${uid})`} />
          <path d="M32 17 C40 7 49 11 45 17 Z" fill={`url(#cGold-${uid})`} />
          <circle cx="32" cy="37" r="4.5" fill="#fffbeb" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="15" cy="22" r="2" fill="#ffffff" opacity="0.65" />
        </svg>
      );

    case 'reindeer':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]`}>
          <defs>
            <radialGradient id={`deerGlow-${uid}`} cx="50%" cy="55%" r="50%">
              <stop offset="0%" stopColor="#fde047" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`deerFur-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="60%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="34" r="28" fill={`url(#deerGlow-${uid})`} />
          <path d="M22 22 C16 14 14 8 18 5 M19 13 L12 12 M22 16 L24 9" stroke="#fde68a" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M42 22 C48 14 50 8 46 5 M45 13 L52 12 M42 16 L40 9" stroke="#fde68a" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <ellipse cx="16" cy="26" rx="5.5" ry="3.2" transform="rotate(-25 16 26)" fill="#d97706" />
          <ellipse cx="48" cy="26" rx="5.5" ry="3.2" transform="rotate(25 48 26)" fill="#d97706" />
          <ellipse cx="32" cy="36" rx="16" ry="17" fill={`url(#deerFur-${uid})`} stroke="#fcd34d" strokeWidth="1.4" />
          <ellipse cx="32" cy="43" rx="11" ry="8" fill="#fef3c7" />
          <circle cx="25" cy="32" r="2.6" fill="#0f172a" />
          <circle cx="39" cy="32" r="2.6" fill="#0f172a" />
          <circle cx="26" cy="31" r="0.9" fill="#ffffff" />
          <circle cx="40" cy="31" r="0.9" fill="#ffffff" />
          <circle cx="32" cy="40" r="5" fill="#ef4444" stroke="#fecaca" strokeWidth="1.4" />
          <circle cx="30.5" cy="38.5" r="1.6" fill="#ffffff" opacity="0.85" />
          <path d="M20 50 Q32 56 44 50 L42 56 Q32 60 22 56 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="1" />
        </svg>
      );

    case 'star':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(245,158,11,0.5)]`}>
          <defs>
            <linearGradient id={`stGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <polygon
            points="32,5 40,22 59,24 45,37 49,56 32,47 15,56 19,37 5,24 24,22"
            fill={`url(#stGold-${uid})`}
            stroke="#fffbeb"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="32,12 37,24 49,25 40,34 42,46 32,40" fill="#fef08a" opacity="0.45" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(16,185,129,0.45)]`}>
          <defs>
            <linearGradient id={`trGreen-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="55%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>
          <rect x="27" y="48" width="10" height="10" rx="2" fill="#92400e" />
          <polygon points="32,16 12,48 52,48" fill={`url(#trGreen-${uid})`} stroke="#6ee7b7" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="32,10 16,35 48,35" fill={`url(#trGreen-${uid})`} stroke="#6ee7b7" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="32,6 21,23 43,23" fill="#34d399" stroke="#a7f3d0" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="32,1 34,5 38,5 35,8 36,12 32,9 28,12 29,8 26,5 30,5" fill="#fde047" />
          <circle cx="28" cy="28" r="2.8" fill="#f43f5e" />
          <circle cx="38" cy="31" r="2.8" fill="#fbbf24" />
          <circle cx="23" cy="41" r="3" fill="#38bdf8" />
          <circle cx="34" cy="42" r="3" fill="#f43f5e" />
          <circle cx="42" cy="44" r="2.6" fill="#c084fc" />
        </svg>
      );

    case 'trophy':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(251,191,36,0.5)]`}>
          <defs>
            <linearGradient id={`trpGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path d="M16 14 H10 C8 25 12 32 18 33" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          <path d="M48 14 H54 C56 25 52 32 46 33" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 10 H46 V26 C46 36 40 42 32 42 C24 42 18 36 18 26 Z" fill={`url(#trpGold-${uid})`} stroke="#fef9c3" strokeWidth="1.5" />
          <rect x="29" y="42" width="6" height="9" fill="#d97706" />
          <rect x="20" y="51" width="24" height="6" rx="2.5" fill={`url(#trpGold-${uid})`} stroke="#fef08a" strokeWidth="1" />
          <polygon points="32,17 34.5,22 40,22.5 36,26 37,31.5 32,28.5 27,31.5 28,26 24,22.5 29.5,22" fill="#fffbeb" />
        </svg>
      );

    case 'ball':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(52,211,153,0.45)]`}>
          <defs>
            <radialGradient id={`ballGrad-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#475569" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill={`url(#ballGrad-${uid})`} stroke="#34d399" strokeWidth="2.5" />
          <polygon points="32,21 41,28 38,39 26,39 23,28" fill="#065f46" />
          <polygon points="32,8 39,14 25,14" fill="#065f46" />
          <polygon points="53,27 49,38 55,36" fill="#065f46" />
          <polygon points="11,27 15,38 9,36" fill="#065f46" />
          <polygon points="22,53 29,48 35,48 42,53" fill="#065f46" />
        </svg>
      );

    case 'emerald':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(16,185,129,0.5)]`}>
          <defs>
            <linearGradient id={`emCore-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="45%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>
          <polygon points="22,8 42,8 54,22 44,54 20,54 10,22" fill={`url(#emCore-${uid})`} stroke="#d1fae5" strokeWidth="2" />
          <polygon points="25,15 39,15 46,24 39,45 25,45 18,24" fill="#34d399" opacity="0.55" />
          <polygon points="22,8 42,8 39,15 25,15" fill="#ecfdf5" opacity="0.65" />
        </svg>
      );

    case 'crown':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(245,158,11,0.5)]`}>
          <defs>
            <linearGradient id={`crnGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path d="M10 46 L6 20 L21 32 L32 14 L43 32 L58 20 L54 46 Z" fill={`url(#crnGold-${uid})`} stroke="#fffbeb" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="10" y="45" width="44" height="8" rx="3" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
          <circle cx="32" cy="36" r="4" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
          <circle cx="20" cy="39" r="3" fill="#38bdf8" />
          <circle cx="44" cy="39" r="3" fill="#10b981" />
          <circle cx="32" cy="12" r="3" fill="#fef08a" />
        </svg>
      );

    case 'bolt':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(250,204,21,0.55)]`}>
          <defs>
            <linearGradient id={`bltG-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          <polygon points="36,4 14,35 30,35 25,60 50,27 33,27" fill={`url(#bltG-${uid})`} stroke="#fffbeb" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'flame':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(249,115,22,0.55)]`}>
          <defs>
            <linearGradient id={`flmOut-${uid}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <path d="M34 6 C38 18 52 24 50 40 C49 51 41 58 31 58 C20 58 13 50 14 39 C15 29 22 24 24 18 C27 22 29 24 30 22 C30 14 31 10 34 6 Z" fill={`url(#flmOut-${uid})`} stroke="#fed7aa" strokeWidth="1.5" />
          <path d="M32 28 C37 34 41 40 39 48 C37 53 26 53 24 47 C22 40 28 35 32 28 Z" fill="#fef08a" />
        </svg>
      );

    case 'rocket':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(168,85,247,0.5)]`}>
          <defs>
            <linearGradient id={`rkBody-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="55%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#7e22ce" />
            </linearGradient>
          </defs>
          <path d="M22 44 L14 54 L26 50 Z" fill="#f97316" />
          <path d="M16 32 L8 38 L18 42 Z" fill="#ec4899" />
          <path d="M32 48 L26 56 L22 46 Z" fill="#ec4899" />
          <path d="M52 10 C38 10 24 20 18 36 L28 46 C44 40 54 26 52 10 Z" fill={`url(#rkBody-${uid})`} stroke="#f3e8ff" strokeWidth="1.6" />
          <circle cx="38" cy="26" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
        </svg>
      );

    case 'diamond':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(56,189,248,0.5)]`}>
          <defs>
            <linearGradient id={`dmBlue-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
          </defs>
          <polygon points="18,12 46,12 58,26 32,56 6,26" fill={`url(#dmBlue-${uid})`} stroke="#e0f2fe" strokeWidth="1.8" />
          <polygon points="18,12 46,12 39,26 25,26" fill="#bae6fd" opacity="0.6" />
          <polygon points="25,26 39,26 32,56" fill="#7dd3fc" opacity="0.45" />
        </svg>
      );

    case 'target':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_10px_rgba(244,63,94,0.45)]`}>
          <circle cx="32" cy="34" r="22" fill="#ef4444" stroke="#fecdd3" strokeWidth="2" />
          <circle cx="32" cy="34" r="15" fill="#ffffff" />
          <circle cx="32" cy="34" r="9" fill="#ef4444" />
          <circle cx="32" cy="34" r="4" fill="#fde047" />
          <path d="M52 12 L34 32" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="52,12 58,10 55,16" fill="#fbbf24" />
        </svg>
      );

    case 'book':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(59,130,246,0.4)]`}>
          <rect x="12" y="10" width="40" height="44" rx="5" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.8" />
          <rect x="12" y="10" width="9" height="44" rx="3" fill="#0369a1" />
          <rect x="25" y="18" width="20" height="8" rx="2" fill="#fde047" />
          <line x1="25" y1="33" x2="45" y2="33" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="25" y1="40" x2="40" y2="40" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'compass':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(14,165,233,0.45)]`}>
          <circle cx="32" cy="32" r="24" fill="#0f172a" stroke="#fbbf24" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="18" fill="#1e293b" />
          <polygon points="32,14 38,32 32,32" fill="#ef4444" />
          <polygon points="32,14 26,32 32,32" fill="#f87171" />
          <polygon points="32,50 38,32 32,32" fill="#e2e8f0" />
          <polygon points="32,50 26,32 32,32" fill="#94a3b8" />
          <circle cx="32" cy="32" r="4" fill="#fbbf24" />
        </svg>
      );

    case 'clover':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(34,197,94,0.45)]`}>
          <circle cx="24" cy="22" r="11" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.5" />
          <circle cx="40" cy="22" r="11" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.5" />
          <circle cx="24" cy="38" r="11" fill="#16a34a" stroke="#bbf7d0" strokeWidth="1.5" />
          <circle cx="40" cy="38" r="11" fill="#15803d" stroke="#bbf7d0" strokeWidth="1.5" />
          <path d="M32 38 Q34 52 38 58" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="30" r="4" fill="#fde047" />
        </svg>
      );

    case 'coin':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(245,158,11,0.45)]`}>
          <defs>
            <linearGradient id={`cnG-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="23" fill={`url(#cnG-${uid})`} stroke="#fef9c3" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="16" fill="none" stroke="#fffbeb" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="900" fill="#78350f">XP</text>
        </svg>
      );

    case 'battery':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(16,185,129,0.4)]`}>
          <rect x="24" y="6" width="16" height="6" rx="2" fill="#94a3b8" />
          <rect x="16" y="12" width="32" height="44" rx="6" fill="#0f172a" stroke="#64748b" strokeWidth="2.5" />
          <rect x="20" y="20" width="24" height="32" rx="3" fill="#10b981" />
          <polygon points="34,24 25,36 32,36 30,48 39,34 32,34" fill="#fef08a" />
        </svg>
      );

    case 'envelope':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(239,68,68,0.45)]`}>
          <rect x="14" y="8" width="36" height="48" rx="6" fill="#dc2626" stroke="#fde047" strokeWidth="2" />
          <path d="M14 22 Q32 34 50 22" fill="#b91c1c" stroke="#fde047" strokeWidth="1.8" />
          <circle cx="32" cy="28" r="7" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.5" />
        </svg>
      );

    case 'flower':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(244,114,182,0.45)]`}>
          <circle cx="32" cy="17" r="9" fill="#f472b6" />
          <circle cx="46" cy="27" r="9" fill="#ec4899" />
          <circle cx="41" cy="44" r="9" fill="#db2777" />
          <circle cx="23" cy="44" r="9" fill="#ec4899" />
          <circle cx="18" cy="27" r="9" fill="#f472b6" />
          <circle cx="32" cy="32" r="8" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5" />
        </svg>
      );

    case 'heart':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(244,63,94,0.5)]`}>
          <path d="M32 54 C14 42 8 30 8 20 C8 12 14 7 21 7 C26 7 30 10 32 14 C34 10 38 7 43 7 C50 7 56 12 56 20 C56 30 50 42 32 54 Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="2" />
          <ellipse cx="20" cy="18" rx="4" ry="2.2" transform="rotate(-30 20 18)" fill="#ffffff" opacity="0.65" />
        </svg>
      );

    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(245,158,11,0.5)]`}>
          <line x1="32" y1="4" x2="32" y2="12" stroke="#fde047" strokeWidth="2.5" />
          <rect x="23" y="11" width="18" height="5" rx="2" fill="#f59e0b" />
          <ellipse cx="32" cy="32" rx="18" ry="16" fill="#ef4444" stroke="#fde047" strokeWidth="2" />
          <ellipse cx="32" cy="32" rx="9" ry="16" fill="#f97316" opacity="0.55" />
          <rect x="23" y="48" width="18" height="5" rx="2" fill="#f59e0b" />
          <line x1="32" y1="53" x2="32" y2="61" stroke="#fde047" strokeWidth="3" />
        </svg>
      );

    case 'pumpkin':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(249,115,22,0.5)]`}>
          <path d="M32 10 C34 10 36 14 34 18" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="32" cy="36" rx="22" ry="18" fill="#f97316" stroke="#fed7aa" strokeWidth="1.6" />
          <polygon points="22,30 27,34 20,35" fill="#fef08a" />
          <polygon points="42,30 37,34 44,35" fill="#fef08a" />
          <path d="M21 43 Q32 50 43 43" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'mooncake':
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_5px_8px_rgba(217,119,6,0.5)]`}>
          <circle cx="32" cy="32" r="22" fill="#d97706" stroke="#fde68a" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="15" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="6" fill="#fef08a" />
        </svg>
      );
  }
};

/**
 * Pure <g> multi-colored vector glyph (64x64 coordinate space) for embedding directly inside the SVG spinning wheel wedges.
 */
export const Spin3DWedgeGlyph: React.FC<{ kind: Spin3DArtworkKind }> = ({ kind }) => {
  switch (kind) {
    case 'chest':
      return (
        <g>
          <rect x="10" y="24" width="44" height="30" rx="6" fill="#e11d48" stroke="#fecdd3" strokeWidth="2" />
          <rect x="7" y="17" width="50" height="11" rx="4" fill="#be123c" stroke="#ffe4e6" strokeWidth="2" />
          <rect x="27" y="17" width="10" height="37" rx="2" fill="#fbbf24" />
          <rect x="10" y="34" width="44" height="6" fill="#f59e0b" />
          <path d="M32 17 C24 7 15 11 19 17 Z" fill="#fde047" />
          <path d="M32 17 C40 7 49 11 45 17 Z" fill="#fde047" />
          <circle cx="32" cy="37" r="4.5" fill="#fffbeb" stroke="#92400e" strokeWidth="1.6" />
        </g>
      );
    case 'reindeer':
      return (
        <g>
          <path d="M22 22 C16 14 14 8 18 5 M19 13 L12 12 M22 16 L24 9" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M42 22 C48 14 50 8 46 5 M45 13 L52 12 M42 16 L40 9" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <ellipse cx="32" cy="36" rx="16" ry="17" fill="#d97706" stroke="#fde68a" strokeWidth="1.8" />
          <ellipse cx="32" cy="43" rx="11" ry="8" fill="#fef3c7" />
          <circle cx="25" cy="32" r="2.6" fill="#0f172a" />
          <circle cx="39" cy="32" r="2.6" fill="#0f172a" />
          <circle cx="32" cy="40" r="5" fill="#ef4444" stroke="#fecaca" strokeWidth="1.5" />
          <path d="M20 50 Q32 56 44 50 L42 56 Q32 60 22 56 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.2" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <rect x="27" y="48" width="10" height="10" rx="2" fill="#92400e" />
          <polygon points="32,16 12,48 52,48" fill="#059669" stroke="#a7f3d0" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="32,10 16,35 48,35" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="32,6 21,23 43,23" fill="#34d399" stroke="#d1fae5" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="32,1 34,5 38,5 35,8 36,12 32,9 28,12 29,8 26,5 30,5" fill="#fde047" />
          <circle cx="28" cy="28" r="3" fill="#f43f5e" />
          <circle cx="38" cy="31" r="3" fill="#fbbf24" />
          <circle cx="24" cy="41" r="3" fill="#38bdf8" />
        </g>
      );
    case 'trophy':
      return (
        <g>
          <path d="M16 14 H10 C8 25 12 32 18 33" fill="none" stroke="#fde047" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M48 14 H54 C56 25 52 32 46 33" fill="none" stroke="#fde047" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M18 10 H46 V26 C46 36 40 42 32 42 C24 42 18 36 18 26 Z" fill="#f59e0b" stroke="#fef9c3" strokeWidth="2" />
          <rect x="29" y="42" width="6" height="9" fill="#d97706" />
          <rect x="20" y="51" width="24" height="6" rx="2.5" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.4" />
          <polygon points="32,17 34.5,22 40,22.5 36,26 37,31.5 32,28.5 27,31.5 28,26 24,22.5 29.5,22" fill="#fffbeb" />
        </g>
      );
    case 'ball':
      return (
        <g>
          <circle cx="32" cy="32" r="23" fill="#f8fafc" stroke="#bbf7d0" strokeWidth="2.5" />
          <polygon points="32,21 41,28 38,39 26,39 23,28" fill="#065f46" />
          <polygon points="32,9 39,15 25,15" fill="#065f46" />
          <polygon points="52,27 48,38 54,36" fill="#065f46" />
          <polygon points="12,27 16,38 10,36" fill="#065f46" />
          <polygon points="22,52 29,47 35,47 42,52" fill="#065f46" />
        </g>
      );
    case 'emerald':
      return (
        <g>
          <polygon points="22,8 42,8 54,22 44,54 20,54 10,22" fill="#10b981" stroke="#ecfdf5" strokeWidth="2.2" />
          <polygon points="25,15 39,15 46,24 39,45 25,45 18,24" fill="#6ee7b7" opacity="0.7" />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M10 46 L6 20 L21 32 L32 14 L43 32 L58 20 L54 46 Z" fill="#facc15" stroke="#fffbeb" strokeWidth="2" strokeLinejoin="round" />
          <rect x="10" y="45" width="44" height="8" rx="3" fill="#d97706" stroke="#fde68a" strokeWidth="1.8" />
          <circle cx="32" cy="36" r="4" fill="#ef4444" />
          <circle cx="20" cy="39" r="3" fill="#38bdf8" />
          <circle cx="44" cy="39" r="3" fill="#10b981" />
        </g>
      );
    case 'bolt':
      return (
        <polygon points="36,4 14,35 30,35 25,60 50,27 33,27" fill="#fef08a" stroke="#ffffff" strokeWidth="2.2" strokeLinejoin="round" />
      );
    case 'flame':
      return (
        <g>
          <path d="M34 6 C38 18 52 24 50 40 C49 51 41 58 31 58 C20 58 13 50 14 39 C15 29 22 24 24 18 C27 22 29 24 30 22 C30 14 31 10 34 6 Z" fill="#f97316" stroke="#ffedd5" strokeWidth="2" />
          <path d="M32 28 C37 34 41 40 39 48 C37 53 26 53 24 47 C22 40 28 35 32 28 Z" fill="#fef08a" />
        </g>
      );
    case 'rocket':
      return (
        <g>
          <path d="M22 44 L14 54 L26 50 Z" fill="#f97316" />
          <path d="M52 10 C38 10 24 20 18 36 L28 46 C44 40 54 26 52 10 Z" fill="#f8fafc" stroke="#f3e8ff" strokeWidth="2" />
          <circle cx="38" cy="26" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
        </g>
      );
    case 'diamond':
      return (
        <g>
          <polygon points="18,12 46,12 58,26 32,56 6,26" fill="#38bdf8" stroke="#f0f9ff" strokeWidth="2.2" />
          <polygon points="18,12 46,12 39,26 25,26" fill="#bae6fd" />
        </g>
      );
    case 'target':
      return (
        <g>
          <circle cx="32" cy="34" r="22" fill="#ef4444" stroke="#ffffff" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="14" fill="#ffffff" />
          <circle cx="32" cy="34" r="8" fill="#ef4444" />
          <circle cx="32" cy="34" r="3.5" fill="#fde047" />
        </g>
      );
    case 'book':
      return (
        <g>
          <rect x="12" y="10" width="40" height="44" rx="5" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="12" y="10" width="9" height="44" rx="3" fill="#0369a1" />
          <rect x="25" y="18" width="20" height="8" rx="2" fill="#fde047" />
        </g>
      );
    case 'compass':
      return (
        <g>
          <circle cx="32" cy="32" r="23" fill="#0f172a" stroke="#fbbf24" strokeWidth="3.5" />
          <polygon points="32,14 38,32 26,32" fill="#ef4444" />
          <polygon points="32,50 38,32 26,32" fill="#e2e8f0" />
          <circle cx="32" cy="32" r="4" fill="#fbbf24" />
        </g>
      );
    case 'clover':
      return (
        <g>
          <circle cx="24" cy="22" r="11" fill="#4ade80" stroke="#dcfce7" strokeWidth="1.8" />
          <circle cx="40" cy="22" r="11" fill="#22c55e" stroke="#dcfce7" strokeWidth="1.8" />
          <circle cx="24" cy="38" r="11" fill="#22c55e" stroke="#dcfce7" strokeWidth="1.8" />
          <circle cx="40" cy="38" r="11" fill="#16a34a" stroke="#dcfce7" strokeWidth="1.8" />
          <circle cx="32" cy="30" r="4" fill="#fde047" />
        </g>
      );
    case 'coin':
      return (
        <g>
          <circle cx="32" cy="32" r="22" fill="#facc15" stroke="#fef9c3" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#92400e" strokeWidth="2" strokeDasharray="4 3" />
        </g>
      );
    case 'battery':
      return (
        <g>
          <rect x="24" y="6" width="16" height="6" rx="2" fill="#cbd5e1" />
          <rect x="16" y="12" width="32" height="44" rx="6" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2.5" />
          <rect x="20" y="20" width="24" height="32" rx="3" fill="#10b981" />
          <polygon points="34,24 25,36 32,36 30,48 39,34 32,34" fill="#fef08a" />
        </g>
      );
    case 'envelope':
      return (
        <g>
          <rect x="14" y="8" width="36" height="48" rx="6" fill="#dc2626" stroke="#fde047" strokeWidth="2.2" />
          <circle cx="32" cy="28" r="7" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.8" />
        </g>
      );
    case 'flower':
      return (
        <g>
          <circle cx="32" cy="17" r="9" fill="#f472b6" />
          <circle cx="46" cy="27" r="9" fill="#ec4899" />
          <circle cx="41" cy="44" r="9" fill="#db2777" />
          <circle cx="23" cy="44" r="9" fill="#ec4899" />
          <circle cx="18" cy="27" r="9" fill="#f472b6" />
          <circle cx="32" cy="32" r="8" fill="#fde047" />
        </g>
      );
    case 'heart':
      return (
        <path d="M32 54 C14 42 8 30 8 20 C8 12 14 7 21 7 C26 7 30 10 32 14 C34 10 38 7 43 7 C50 7 56 12 56 20 C56 30 50 42 32 54 Z" fill="#f43f5e" stroke="#ffe4e6" strokeWidth="2.2" />
      );
    case 'lantern':
      return (
        <g>
          <rect x="23" y="11" width="18" height="5" rx="2" fill="#fbbf24" />
          <ellipse cx="32" cy="32" rx="18" ry="16" fill="#ef4444" stroke="#fde047" strokeWidth="2.2" />
          <rect x="23" y="48" width="18" height="5" rx="2" fill="#fbbf24" />
        </g>
      );
    case 'pumpkin':
      return (
        <g>
          <ellipse cx="32" cy="36" rx="22" ry="18" fill="#f97316" stroke="#ffedd5" strokeWidth="2" />
          <polygon points="22,30 27,34 20,35" fill="#fef08a" />
          <polygon points="42,30 37,34 44,35" fill="#fef08a" />
          <path d="M21 43 Q32 50 43 43" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'mooncake':
      return (
        <g>
          <circle cx="32" cy="32" r="22" fill="#d97706" stroke="#fde68a" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="14" fill="#f59e0b" />
          <circle cx="32" cy="32" r="6" fill="#fef08a" />
        </g>
      );
    case 'star':
    default:
      return (
        <g>
          <polygon
            points="32,5 40,22 59,24 45,37 49,56 32,47 15,56 19,37 5,24 24,22"
            fill="#facc15"
            stroke="#fffbeb"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      );
  }
};

