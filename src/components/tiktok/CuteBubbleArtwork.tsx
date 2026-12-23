import React from 'react';
import { ChatBubbleStyleId } from '../../data/tiktokHubStore';

interface CuteBubbleArtworkProps {
  styleId: ChatBubbleStyleId;
  className?: string;
}

/**
 * Crisp inline vector illustrations for all 17 cute cartoon chat bubble shapes.
 * Completely clean — zero meme overlay text or captions.
 */
export const CuteBubbleArtwork: React.FC<CuteBubbleArtworkProps> = ({
  styleId,
  className = 'w-full h-14',
}) => {
  switch (styleId) {
    // 1. Mặc định (Blue rounded pill)
    case 'rounded':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <rect x="10" y="14" width="100" height="42" rx="21" fill="#2563eb" />
          <rect x="12" y="16" width="96" height="38" rx="19" fill="none" stroke="#60a5fa" strokeWidth="1.5" opacity="0.5" />
        </svg>
      );

    // 2. Vịt Vàng (Yellow bathtub with tiny duck & frog)
    case 'cotton_cloud':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Tiny frog */}
          <ellipse cx="76" cy="21" rx="8" ry="6" fill="#65a30d" stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="73" cy="16" r="2.2" fill="#84cc16" stroke="#1e293b" strokeWidth="1.2" />
          <circle cx="79" cy="16" r="2.2" fill="#84cc16" stroke="#1e293b" strokeWidth="1.2" />
          {/* Tiny yellow duck */}
          <ellipse cx="90" cy="21" rx="8" ry="6" fill="#fde047" stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="92" cy="15" r="4.5" fill="#fef08a" stroke="#1e293b" strokeWidth="1.4" />
          <path d="M96 15 L100 16 L96 17.5 Z" fill="#f97316" />
          <circle cx="93" cy="14" r="1" fill="#1e293b" />
          {/* Yellow tub body */}
          <path d="M12 24 H108 Q112 24 110 29 L103 52 Q100 58 92 58 H28 Q20 58 17 52 L10 29 Q8 24 12 24 Z" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
          <ellipse cx="26" cy="56" rx="10" ry="3.5" fill="#bae6fd" opacity="0.85" />
          <ellipse cx="94" cy="56" rx="10" ry="3.5" fill="#bae6fd" opacity="0.85" />
        </svg>
      );

    // 3. Mèo Trắng (Minimalist white bubble with peeking cat)
    case 'ocean_wave':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <path d="M18 22 H96 Q106 22 106 32 V48 Q106 56 96 56 H22 Q12 56 12 46 V28 Q12 22 18 22 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          {/* Left curled tail */}
          <path d="M14 28 Q10 18 18 16 Q23 15 22 22" fill="#ffffff" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          {/* Right peeking cat head */}
          <path d="M90 22 L92 15 L97 20 L102 15 L104 22" fill="#ffffff" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="94" cy="24" r="1.2" fill="#1e293b" />
          <circle cx="100" cy="24" r="1.2" fill="#1e293b" />
          <path d="M96 27 Q97 28.5 98 27" fill="none" stroke="#1e293b" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    // 4. Capybara (PRO — warm brown sleepy lying capybara)
    case 'glassmorphism':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <path d="M22 25 Q22 14 40 14 H82 Q104 14 106 32 V46 Q106 57 92 57 H26 Q14 57 14 45 Q14 33 22 25 Z" fill="#c29563" stroke="#784f26" strokeWidth="2" />
          {/* Ear */}
          <ellipse cx="32" cy="17" rx="5" ry="4" fill="#a17242" stroke="#784f26" strokeWidth="1.8" />
          {/* Sleepy line eye & nose */}
          <path d="M26 28 Q30 30 33 28" fill="none" stroke="#3b220d" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 39 Q18 37 20 39" fill="none" stroke="#3b220d" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="26" cy="54" rx="8" ry="3.5" fill="#9a6b3d" stroke="#784f26" strokeWidth="1.4" />
          <ellipse cx="89" cy="54" rx="9" ry="3.5" fill="#9a6b3d" stroke="#784f26" strokeWidth="1.4" />
        </svg>
      );

    // 5. Ếch Xanh (Emerald wide frog with big eyes & orange rim)
    case 'cyber_neon':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Big frog eye bumps */}
          <circle cx="30" cy="20" r="10" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <circle cx="90" cy="20" r="10" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <rect x="14" y="20" width="92" height="35" rx="16" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          {/* Eyes */}
          <circle cx="30" cy="19" r="5" fill="#fef9c3" stroke="#14532d" strokeWidth="1.5" />
          <circle cx="31" cy="19" r="2.2" fill="#0f172a" />
          <circle cx="90" cy="19" r="5" fill="#fef9c3" stroke="#14532d" strokeWidth="1.5" />
          <circle cx="89" cy="19" r="2.2" fill="#0f172a" />
          {/* Orange bottom rim */}
          <rect x="18" y="48" width="84" height="8" rx="4" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.4" />
        </svg>
      );

    // 6. Đôi Bạn Mèo Cún (Cream pillow with tiny orange cat & white puppy)
    case 'vintage_scroll':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Orange cat left */}
          <path d="M24 22 L26 14 L32 19 L38 14 L40 22" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" strokeLinejoin="round" />
          <ellipse cx="32" cy="22" rx="9" ry="7" fill="#fbbf24" stroke="#78350f" strokeWidth="1.6" />
          <circle cx="29" cy="21" r="1.2" fill="#1e293b" />
          <circle cx="35" cy="21" r="1.2" fill="#1e293b" />
          {/* White puppy right */}
          <ellipse cx="78" cy="22" rx="10" ry="7" fill="#e2e8f0" stroke="#475569" strokeWidth="1.6" />
          <ellipse cx="70" cy="22" rx="3" ry="5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
          <ellipse cx="86" cy="22" rx="3" ry="5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
          <circle cx="75" cy="21" r="1.2" fill="#1e293b" />
          <circle cx="81" cy="21" r="1.2" fill="#1e293b" />
          {/* Cream pillow bubble */}
          <rect x="14" y="24" width="92" height="32" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <circle cx="26" cy="54" r="3" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
          <circle cx="94" cy="54" r="3" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" />
        </svg>
      );

    // 7. Ôm Mặt (White bubble framed by cute cartoon hair & waving hands)
    case 'sweet_heart':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <rect x="20" y="18" width="80" height="36" rx="16" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
          {/* Cute dark hair cap on left */}
          <path d="M20 34 Q14 20 30 16 Q38 14 42 18 H26 Q20 18 20 26 Z" fill="#1e293b" />
          {/* Left ear */}
          <circle cx="17" cy="36" r="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          {/* Right waving hand */}
          <path d="M98 32 Q105 24 108 32 Q110 38 104 44 L98 44 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
          <line x1="102" y1="30" x2="103" y2="35" stroke="#1e293b" strokeWidth="1.3" />
          <line x1="105" y1="31" x2="105" y2="36" stroke="#1e293b" strokeWidth="1.3" />
        </svg>
      );

    // 8. Ếch Hồng Thả Tim (PREMIUM — blush pink bubble with tiny frog & floating hearts)
    case 'diamond_premium':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <rect x="16" y="19" width="88" height="36" rx="17" fill="#fce7f3" stroke="#ec4899" strokeWidth="2" />
          {/* Tiny floating hearts */}
          <path d="M92 15 C92 11 97 11 97 14 C97 11 102 11 102 15 C102 19 97 22 97 22 C97 22 92 19 92 15 Z" fill="#f43f5e" />
          <path d="M80 12 C80 9.5 83.5 9.5 83.5 11.5 C83.5 9.5 87 9.5 87 12 C87 14.5 83.5 16.5 83.5 16.5 C83.5 16.5 80 14.5 80 12 Z" fill="#fb7185" />
          {/* Cute tiny green frog at bottom left */}
          <ellipse cx="32" cy="50" rx="11" ry="8" fill="#84cc16" stroke="#3f6212" strokeWidth="1.6" />
          <circle cx="27" cy="43" r="3" fill="#a3e635" stroke="#3f6212" strokeWidth="1.3" />
          <circle cx="37" cy="43" r="3" fill="#a3e635" stroke="#3f6212" strokeWidth="1.3" />
          <circle cx="27" cy="43" r="1.2" fill="#0f172a" />
          <circle cx="37" cy="43" r="1.2" fill="#0f172a" />
        </svg>
      );

    // 9. Cá Mập Tím Nhạt (Soft lavender bubble with tiny pink fish & blue shark)
    case 'knowledge_flame':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <rect x="14" y="16" width="92" height="36" rx="16" fill="#ede9fe" stroke="#a78bfa" strokeWidth="2" />
          {/* Pink sleepy fish bottom left */}
          <path d="M22 52 Q30 43 40 52 Q30 58 22 52 Z" fill="#fb7185" stroke="#9f1239" strokeWidth="1.5" />
          <path d="M22 52 L16 48 V56 Z" fill="#fb7185" stroke="#9f1239" strokeWidth="1.3" />
          <circle cx="34" cy="51" r="1.1" fill="#1e293b" />
          {/* Blue mini shark bottom right */}
          <path d="M78 52 Q88 41 100 50 Q92 58 78 52 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.5" />
          <path d="M88 45 L91 39 L94 45 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="1.3" />
          <circle cx="94" cy="49" r="1.1" fill="#1e293b" />
        </svg>
      );

    // 10. Gấu Nâu (Soft pink-cream bubble with peeking brown bear & magenta rim)
    case 'starry_sky':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <path d="M22 18 H92 Q104 18 104 30 V42 Q104 54 90 54 H28 Q16 54 16 42 V28 Q16 18 22 18 Z" fill="#ffe4e6" stroke="#be123c" strokeWidth="2" />
          <path d="M20 44 Q24 55 44 55 H90 Q103 55 104 42" fill="none" stroke="#be123c" strokeWidth="4" strokeLinecap="round" />
          {/* Brown bear peeking from left */}
          <circle cx="24" cy="24" r="5" fill="#92400e" stroke="#451a03" strokeWidth="1.6" />
          <circle cx="38" cy="24" r="5" fill="#92400e" stroke="#451a03" strokeWidth="1.6" />
          <ellipse cx="31" cy="31" rx="11" ry="10" fill="#a16207" stroke="#451a03" strokeWidth="1.8" />
          <ellipse cx="31" cy="34" rx="5" ry="3.5" fill="#fde68a" />
          <circle cx="27" cy="29" r="1.3" fill="#1e293b" />
          <circle cx="35" cy="29" r="1.3" fill="#1e293b" />
          <circle cx="31" cy="33" r="1.4" fill="#451a03" />
        </svg>
      );

    // 11. Mèo Vàng Like (Warm apricot cat giving a thumbs-up)
    case 'lightning_bolt':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Body */}
          <rect x="26" y="22" width="74" height="32" rx="14" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
          {/* Cat ears right */}
          <path d="M80 22 L83 13 L89 20 L95 13 L98 22" fill="#fde68a" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="85" cy="30" r="1.4" fill="#1e293b" />
          <circle cx="93" cy="30" r="1.4" fill="#1e293b" />
          <path d="M88 33 Q89 35 90 33" fill="none" stroke="#1e293b" strokeWidth="1.3" />
          {/* Cute thumbs-up paw on left */}
          <path d="M26 30 H18 Q13 30 13 36 V44 Q13 48 18 48 H28" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
          <rect x="19" y="16" width="8" height="16" rx="4" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
        </svg>
      );

    // 12. Bồn Tắm Xanh (Sky-blue bubble bath with duck & frog)
    case 'christmas':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Frog */}
          <ellipse cx="32" cy="21" rx="8" ry="6" fill="#4ade80" stroke="#166534" strokeWidth="1.6" />
          <circle cx="29" cy="16" r="2.2" fill="#86efac" stroke="#166534" strokeWidth="1.3" />
          <circle cx="35" cy="16" r="2.2" fill="#86efac" stroke="#166534" strokeWidth="1.3" />
          {/* Duck */}
          <ellipse cx="88" cy="21" rx="8" ry="6" fill="#fde047" stroke="#a16207" strokeWidth="1.6" />
          <circle cx="90" cy="16" r="4" fill="#fef08a" stroke="#a16207" strokeWidth="1.4" />
          {/* Sky-blue tub */}
          <path d="M12 24 H108 Q112 24 110 29 L103 52 Q100 58 92 58 H28 Q20 58 17 52 L10 29 Q8 24 12 24 Z" fill="#cffafe" stroke="#06b6d4" strokeWidth="2" />
          {/* Soap bubbles */}
          <circle cx="20" cy="24" r="4" fill="#ffffff" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="26" cy="22" r="3" fill="#ffffff" stroke="#67e8f9" strokeWidth="1.2" />
          <circle cx="100" cy="23" r="4" fill="#ffffff" stroke="#67e8f9" strokeWidth="1.2" />
        </svg>
      );

    // 13. Cún Đỏ Năng Động (PRO — coral-red stretching long dog)
    case 'corgi_red':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Tail */}
          <path d="M98 24 Q108 16 105 28" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" strokeLinecap="round" />
          {/* Body */}
          <rect x="22" y="20" width="80" height="34" rx="15" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          {/* Long orange-tan head on left */}
          <ellipse cx="24" cy="28" rx="12" ry="11" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" />
          <ellipse cx="16" cy="26" rx="4" ry="7" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.5" />
          <circle cx="24" cy="25" r="1.4" fill="#1e293b" />
          <circle cx="20" cy="30" r="1.8" fill="#1e293b" />
          {/* Cute legs */}
          <rect x="28" y="48" width="8" height="8" rx="3" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.5" />
          <rect x="86" y="48" width="8" height="8" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
        </svg>
      );

    // 14. Khủng Long Xanh (PRO — pastel sky-blue roaring cute dino)
    case 'cosmic_nebula':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <rect x="22" y="18" width="82" height="36" rx="14" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
          {/* Tail tip right */}
          <path d="M100 44 L112 50 L98 54 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Cute open shouting mouth left */}
          <path d="M22 24 H13 V46 H22 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="1.8" />
          <path d="M14 26 L18 29 L21 26" fill="none" stroke="#0284c7" strokeWidth="1.3" />
          <path d="M14 44 L18 41 L21 44" fill="none" stroke="#0284c7" strokeWidth="1.3" />
          {/* Wide eyes */}
          <circle cx="26" cy="22" r="4" fill="#ffffff" stroke="#0369a1" strokeWidth="1.4" />
          <circle cx="26" cy="22" r="1.6" fill="#0f172a" />
          {/* Little spikes */}
          <circle cx="38" cy="17" r="3" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.2" />
          <circle cx="48" cy="17" r="3" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.2" />
        </svg>
      );

    // 15. Cún Lạp Xưởng (PRO — chocolate brown dachshund)
    case 'aurora_prism':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Tail */}
          <path d="M98 28 Q110 20 107 32" fill="none" stroke="#5c3317" strokeWidth="4" strokeLinecap="round" />
          {/* Long sausage body */}
          <rect x="26" y="24" width="76" height="26" rx="13" fill="#6b3e26" stroke="#3b1d0a" strokeWidth="2" />
          {/* Head & floppy ear */}
          <ellipse cx="26" cy="26" rx="13" ry="10" fill="#6b3e26" stroke="#3b1d0a" strokeWidth="2" />
          <ellipse cx="32" cy="30" rx="5" ry="9" fill="#4a2815" stroke="#3b1d0a" strokeWidth="1.5" />
          <circle cx="21" cy="24" r="1.4" fill="#1e293b" />
          <circle cx="13" cy="27" r="2.2" fill="#1e293b" />
          {/* Short paws */}
          <rect x="34" y="47" width="8" height="8" rx="3" fill="#6b3e26" stroke="#3b1d0a" strokeWidth="1.6" />
          <rect x="82" y="47" width="8" height="8" rx="3" fill="#6b3e26" stroke="#3b1d0a" strokeWidth="1.6" />
        </svg>
      );

    // 16. Ếch Bắt Ong (Soft sage-green frog catching a tiny bee)
    case 'birthday_firework':
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          <rect x="14" y="18" width="92" height="36" rx="18" fill="#ecfccb" stroke="#65a30d" strokeWidth="1.8" />
          {/* Cute green frog sitting left */}
          <ellipse cx="28" cy="44" rx="10" ry="9" fill="#84cc16" stroke="#3f6212" strokeWidth="1.6" />
          <circle cx="24" cy="35" r="3" fill="#a3e635" stroke="#3f6212" strokeWidth="1.3" />
          <circle cx="31" cy="35" r="3" fill="#a3e635" stroke="#3f6212" strokeWidth="1.3" />
          <circle cx="24" cy="35" r="1.1" fill="#0f172a" />
          <circle cx="31" cy="35" r="1.1" fill="#0f172a" />
          {/* Long tongue catching bee */}
          <path d="M36 45 Q58 53 84 36" fill="none" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
          {/* Tiny yellow bee */}
          <ellipse cx="86" cy="34" rx="5.5" ry="4" fill="#fde047" stroke="#713f12" strokeWidth="1.3" />
          <line x1="85" y1="30.5" x2="85" y2="37.5" stroke="#1e293b" strokeWidth="1.5" />
          <ellipse cx="84" cy="29" rx="3" ry="2" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="0.9" />
        </svg>
      );

    // 17. Cá Hồng La Hét (PREMIUM — coral-pink screaming open-mouth fish)
    case 'royal_crown':
    default:
      return (
        <svg viewBox="0 0 120 68" className={className} aria-hidden="true">
          {/* Tail fin */}
          <path d="M96 34 L112 20 Q114 34 112 48 Z" fill="#fda4af" stroke="#9f1239" strokeWidth="2" strokeLinejoin="round" />
          {/* Round coral-pink fish body */}
          <rect x="14" y="16" width="84" height="38" rx="19" fill="#fda4af" stroke="#9f1239" strokeWidth="2" />
          {/* Big screaming open mouth */}
          <rect x="20" y="24" width="14" height="22" rx="6" fill="#881337" stroke="#4c0519" strokeWidth="1.5" />
          <rect x="22" y="25" width="10" height="4" rx="1.5" fill="#ffffff" />
          <rect x="22" y="41" width="10" height="4" rx="1.5" fill="#ffffff" />
          {/* Cute shocked eye */}
          <circle cx="42" cy="27" r="3" fill="#ffffff" stroke="#881337" strokeWidth="1.4" />
          <circle cx="41.5" cy="27" r="1.4" fill="#0f172a" />
          {/* Tiny fin */}
          <path d="M62 42 Q68 36 74 44" fill="none" stroke="#9f1239" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
};
