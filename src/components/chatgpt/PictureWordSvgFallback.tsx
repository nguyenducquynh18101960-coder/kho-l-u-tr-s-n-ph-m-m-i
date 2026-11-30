import React from 'react';

export interface PictureWordPuzzleVisualData {
  id: string;
  clue: string;
  hint: string;
  answer: string;
  emojiVisual: string;
  imagePrompt?: string;
}

interface PictureWordSvgFallbackProps {
  puzzle: PictureWordPuzzleVisualData;
  subject?: string;
  isDark?: boolean;
}

function normalizeVi(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s()²+=\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitEmojis(raw: string): string[] {
  const trimmed = (raw || '').trim();
  if (!trimmed) return ['💡', '✨', '🎯'];
  try {
    const SegmenterCtor = (Intl as any)?.Segmenter;
    if (typeof SegmenterCtor === 'function') {
      const segmenter = new SegmenterCtor('vi', { granularity: 'grapheme' });
      const parts = Array.from(segmenter.segment(trimmed), (s: any) => s.segment).filter(
        (ch) => ch.trim().length > 0
      );
      if (parts.length > 0) return parts.slice(0, 4);
    }
  } catch {
    // Fallback below
  }
  const chars = Array.from(trimmed).filter((ch) => ch.trim().length > 0);
  return chars.length > 0 ? chars.slice(0, 4) : ['💡', '✨', '🎯'];
}

function hashText(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export const PictureWordSvgFallback: React.FC<PictureWordSvgFallbackProps> = ({
  puzzle,
  subject = '',
  isDark = true,
}) => {
  const normAll = normalizeVi(
    `${puzzle.answer} ${puzzle.clue} ${puzzle.imagePrompt || ''} ${subject}`
  );
  const normAnswer = normalizeVi(puzzle.answer);
  const emojis = splitEmojis(puzzle.emojiVisual);

  // Determine best matching semantic illustration scene
  const renderScene = () => {
    // 1. Photosynthesis (Quang hợp)
    if (
      normAnswer.includes('quang hop') ||
      normAll.includes('quang hop') ||
      normAll.includes('photosynthesis') ||
      (normAll.includes('co2') && normAll.includes('oxi') && normAll.includes('cay xanh'))
    ) {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 800 450"
          className="w-full h-full object-cover"
          role="img"
          aria-label="Minh họa vector gợi ý kiến thức"
        >
          <defs>
            <linearGradient id="pwPhotoSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="55%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
            <radialGradient id="pwPhotoSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="65%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
            <linearGradient id="pwPhotoLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
            <linearGradient id="pwPhotoHill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#166534" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#pwPhotoSky)" />
          {/* Rolling green ground */}
          <path d="M0,360 Q220,310 460,355 T800,340 L800,450 L0,450 Z" fill="url(#pwPhotoHill)" />
          {/* Soft clouds */}
          <g fill="#ffffff" opacity="0.35">
            <ellipse cx="590" cy="95" rx="68" ry="24" />
            <ellipse cx="630" cy="88" rx="45" ry="22" />
            <ellipse cx="380" cy="70" rx="52" ry="18" />
          </g>
          {/* Radiant Sun + Beams */}
          <circle cx="135" cy="95" r="88" fill="#fef08a" opacity="0.22" />
          <g stroke="#fde047" strokeWidth="5" strokeLinecap="round" opacity="0.85">
            <line x1="135" y1="22" x2="135" y2="4" />
            <line x1="65" y1="95" x2="45" y2="95" />
            <line x1="85" y1="45" x2="70" y2="30" />
            <line x1="185" y1="45" x2="202" y2="28" />
            <line x1="196" y1="138" x2="295" y2="210" strokeDasharray="10 8" />
            <line x1="176" y1="158" x2="258" y2="246" strokeDasharray="10 8" />
          </g>
          <circle cx="135" cy="95" r="52" fill="url(#pwPhotoSun)" />
          {/* Lush Green Leaf in center */}
          <g transform="translate(275, 130)">
            <path
              d="M115,240 C115,240 10,165 45,65 C80,-25 220,5 255,30 C235,140 190,210 115,240 Z"
              fill="url(#pwPhotoLeaf)"
              stroke="#bbf7d0"
              strokeWidth="4"
            />
            <path d="M115,240 Q150,130 238,38" fill="none" stroke="#dcfce7" strokeWidth="5" strokeLinecap="round" />
            <path d="M142,175 L88,125 M162,135 L112,82 M182,95 L145,50 M155,155 L208,128 M178,112 L222,88" stroke="#dcfce7" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            {/* Stem into soil */}
            <path d="M115,240 L110,275" stroke="#14532d" strokeWidth="9" strokeLinecap="round" />
          </g>
          {/* Water droplets */}
          <g transform="translate(230, 275)">
            <path d="M22,0 C22,0 40,24 40,36 A18,18 0 1,1 4,36 C4,24 22,0 22,0 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="3" />
            <path d="M62,25 C62,25 74,41 74,49 A12,12 0 1,1 50,49 C50,41 62,25 62,25 Z" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="2.5" />
          </g>
          {/* CO2 Input Arrow */}
          <g transform="translate(88, 228)">
            <rect x="0" y="0" width="92" height="44" rx="14" fill="#0f172a" opacity="0.72" stroke="#94a3b8" strokeWidth="2" />
            <text x="46" y="29" textAnchor="middle" fill="#e2e8f0" fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">CO₂</text>
            <path d="M100,22 L152,22 M140,12 L154,22 L140,32" fill="none" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* O2 Output Bubbles */}
          <g transform="translate(555, 130)">
            <path d="M0,120 Q35,85 55,48" fill="none" stroke="#a7f3d0" strokeWidth="4.5" strokeDasharray="8 6" strokeLinecap="round" />
            <circle cx="88" cy="48" r="38" fill="#ecfeff" opacity="0.92" stroke="#34d399" strokeWidth="4" />
            <text x="88" y="56" textAnchor="middle" fill="#065f46" fontSize="26" fontWeight="900" fontFamily="system-ui, sans-serif">O₂</text>
            <circle cx="152" cy="112" r="24" fill="#ecfeff" opacity="0.82" stroke="#34d399" strokeWidth="3" />
            <text x="152" y="119" textAnchor="middle" fill="#065f46" fontSize="16" fontWeight="900" fontFamily="system-ui, sans-serif">O₂</text>
            <circle cx="130" cy="18" r="14" fill="#fef08a" opacity="0.9" />
          </g>
        </svg>
      );
    }

    // 2. Algebraic Identities (Hằng đẳng thức)
    if (
      normAnswer.includes('hang dang thuc') ||
      normAll.includes('hang dang thuc') ||
      normAll.includes('(a+b)') ||
      normAll.includes('binh phuong')
    ) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" className="w-full h-full object-cover">
          <defs>
            <linearGradient id="pwAlgBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="60%" stopColor="#312e81" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#pwAlgBg)" />
          {/* Subtle grid */}
          <g stroke="#818cf8" strokeWidth="1" opacity="0.14">
            {[90, 180, 270, 360].map((y) => (
              <line key={y} x1="0" y1={y} x2="800" y2={y} />
            ))}
            {[160, 320, 480, 640].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="450" />
            ))}
          </g>
          {/* Geometric square proof (a+b)^2 = a^2 + 2ab + b^2 */}
          <g transform="translate(230, 58)">
            <rect x="0" y="0" width="210" height="210" rx="14" fill="#10b981" stroke="#a7f3d0" strokeWidth="4" />
            <text x="105" y="118" textAnchor="middle" fill="#ffffff" fontSize="42" fontWeight="900" fontFamily="system-ui, sans-serif">a²</text>

            <rect x="220" y="0" width="110" height="210" rx="14" fill="#38bdf8" stroke="#bae6fd" strokeWidth="4" />
            <text x="275" y="115" textAnchor="middle" fill="#082f49" fontSize="30" fontWeight="900" fontFamily="system-ui, sans-serif">ab</text>

            <rect x="0" y="220" width="210" height="110" rx="14" fill="#38bdf8" stroke="#bae6fd" strokeWidth="4" />
            <text x="105" y="285" textAnchor="middle" fill="#082f49" fontSize="30" fontWeight="900" fontFamily="system-ui, sans-serif">ab</text>

            <rect x="220" y="220" width="110" height="110" rx="14" fill="#f59e0b" stroke="#fde68a" strokeWidth="4" />
            <text x="275" y="286" textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900" fontFamily="system-ui, sans-serif">b²</text>
          </g>
          {/* Decorative math symbols */}
          <g fill="#fde68a" fontWeight="900" fontFamily="system-ui, sans-serif" opacity="0.9">
            <text x="115" y="160" fontSize="40">(a + b)²</text>
            <text x="645" y="165" fontSize="44" fill="#a7f3d0">=</text>
            <text x="650" y="255" fontSize="34" fill="#fbbf24">7 ✨</text>
          </g>
        </svg>
      );
    }

    // 3. Bach Dang River History (Bạch Đằng / Ngô Quyền / Trần Hưng Đạo)
    if (
      normAnswer.includes('bach dang') ||
      normAll.includes('bach dang') ||
      normAll.includes('coc go') ||
      normAll.includes('ngo quyen')
    ) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" className="w-full h-full object-cover">
          <defs>
            <linearGradient id="pwRiverSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7c2d12" />
              <stop offset="50%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
            <linearGradient id="pwRiverWater" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="800" height="270" fill="url(#pwRiverSky)" />
          <circle cx="400" cy="215" r="78" fill="#fef08a" opacity="0.9" />
          {/* Distant mountains */}
          <path d="M0,250 L130,175 L260,245 L390,190 L535,245 L675,180 L800,245 L800,275 L0,275 Z" fill="#451a03" opacity="0.7" />
          {/* River surface */}
          <rect x="0" y="255" width="800" height="195" fill="url(#pwRiverWater)" />
          {/* Wooden stakes rising from river */}
          {[
            { x: 150, y: 245, h: 115, r: -14 },
            { x: 255, y: 230, h: 135, r: 10 },
            { x: 365, y: 255, h: 110, r: -8 },
            { x: 475, y: 225, h: 145, r: 12 },
            { x: 585, y: 245, h: 120, r: -12 },
            { x: 685, y: 265, h: 100, r: 9 },
          ].map((st, idx) => (
            <g key={idx} transform={`translate(${st.x}, ${st.y}) rotate(${st.r})`}>
              <polygon points="-14,100 0,-28 14,100" fill="#78350f" stroke="#fbbf24" strokeWidth="2.5" />
              <ellipse cx="0" cy="84" rx="34" ry="8" fill="none" stroke="#bae6fd" strokeWidth="3" opacity="0.65" />
            </g>
          ))}
          {/* Shimmering water waves */}
          <path d="M20,380 Q140,360 260,380 T520,380 T780,380" fill="none" stroke="#7dd3fc" strokeWidth="4" opacity="0.65" />
          <path d="M60,415 Q200,395 340,415 T640,415" fill="none" stroke="#fde68a" strokeWidth="3" opacity="0.55" />
          {/* Victory badge top right */}
          <g transform="translate(650, 48)">
            <circle cx="40" cy="40" r="32" fill="#dc2626" stroke="#fde047" strokeWidth="4" />
            <text x="40" y="51" textAnchor="middle" fill="#fde047" fontSize="34">⚔️</text>
          </g>
        </svg>
      );
    }

    // 4. Gravity (Trọng lực / Lực hấp dẫn / Quả táo rơi)
    if (
      normAnswer.includes('trong luc') ||
      normAnswer.includes('hap dan') ||
      normAll.includes('trong luc') ||
      normAll.includes('qua tao') ||
      normAll.includes('luc hut')
    ) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" className="w-full h-full object-cover">
          <defs>
            <linearGradient id="pwGravBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="60%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#pwGravBg)" />
          {/* Stars */}
          <g fill="#fef08a" opacity="0.7">
            <circle cx="120" cy="70" r="3" />
            <circle cx="640" cy="85" r="4" />
            <circle cx="540" cy="50" r="2.5" />
            <circle cx="240" cy="140" r="2.5" />
          </g>
          {/* Tree branch */}
          <path d="M0,78 Q160,65 295,92" fill="none" stroke="#78350f" strokeWidth="20" strokeLinecap="round" />
          <ellipse cx="145" cy="55" rx="75" ry="38" fill="#16a34a" />
          <ellipse cx="240" cy="68" rx="62" ry="32" fill="#22c55e" />
          {/* Falling red apple */}
          <g transform="translate(362, 118)">
            <path d="M38,10 Q48,-8 58,-2" stroke="#4ade80" strokeWidth="5" fill="none" strokeLinecap="round" />
            <circle cx="38" cy="46" r="36" fill="#ef4444" stroke="#fca5a5" strokeWidth="3" />
            <ellipse cx="26" cy="34" rx="9" ry="14" fill="#fca5a5" opacity="0.45" transform="rotate(-20 26 34)" />
          </g>
          {/* Downward force vector arrows */}
          <g stroke="#facc15" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="400" y1="215" x2="400" y2="305" strokeDasharray="10 8" />
            <polyline points="382,288 400,310 418,288" />
          </g>
          <text x="445" y="275" fill="#fde047" fontSize="34" fontWeight="900" fontFamily="system-ui, sans-serif">F ↓</text>
          {/* Glowing Earth below */}
          <circle cx="400" cy="490" r="175" fill="#0284c7" stroke="#7dd3fc" strokeWidth="6" />
          <path d="M295,380 Q345,350 385,395 Q420,425 360,445 Z" fill="#22c55e" opacity="0.85" />
          <path d="M450,360 Q515,375 505,430 Q465,445 445,400 Z" fill="#16a34a" opacity="0.85" />
        </svg>
      );
    }

    // 5. Literature / Poetry (Chính Hữu / Đồng chí / Thơ)
    if (
      normAnswer.includes('chinh huu') ||
      normAnswer.includes('dong chi') ||
      normAll.includes('dong chi') ||
      normAll.includes('chinh huu') ||
      normAll.includes('bai tho')
    ) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" className="w-full h-full object-cover">
          <defs>
            <linearGradient id="pwLitNight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#090d1f" />
              <stop offset="60%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#pwLitNight)" />
          {/* Glowing crescent moon */}
          <circle cx="615" cy="95" r="46" fill="#fef08a" />
          <circle cx="635" cy="84" r="42" fill="#0f1535" />
          {/* Stars */}
          <g fill="#fde68a">
            <circle cx="145" cy="70" r="3" />
            <circle cx="290" cy="52" r="2.5" />
            <circle cx="475" cy="82" r="3.5" />
            <circle cx="720" cy="140" r="2.5" />
          </g>
          {/* Misty hills & bamboo silhouettes */}
          <path d="M0,335 Q210,275 430,330 T800,315 L800,450 L0,450 Z" fill="#0f172a" />
          <g stroke="#10b981" strokeWidth="7" opacity="0.55" strokeLinecap="round">
            <line x1="120" y1="380" x2="110" y2="120" />
            <line x1="155" y1="395" x2="170" y2="145" />
            <line x1="680" y1="385" x2="665" y2="155" />
          </g>
          {/* Open book & golden quill */}
          <g transform="translate(245, 195)">
            <path d="M15,40 Q90,15 155,40 L155,175 Q90,150 15,175 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="4" />
            <path d="M155,40 Q220,15 295,40 L295,175 Q220,150 155,175 Z" fill="#fde68a" stroke="#f59e0b" strokeWidth="4" />
            <g stroke="#92400e" strokeWidth="3.5" opacity="0.45" strokeLinecap="round">
              <line x1="42" y1="72" x2="128" y2="66" />
              <line x1="42" y1="98" x2="128" y2="92" />
              <line x1="42" y1="124" x2="115" y2="118" />
              <line x1="180" y1="68" x2="266" y2="74" />
              <line x1="180" y1="94" x2="266" y2="100" />
            </g>
            <text x="155" y="10" textAnchor="middle" fontSize="54">🪶</text>
          </g>
        </svg>
      );
    }

    // 6. Chemistry / Atom / Water / Acid
    if (
      normAll.includes('nguyen tu') ||
      normAll.includes('hoa hoc') ||
      normAll.includes('axit') ||
      normAll.includes('h2so4') ||
      normAll.includes('oxi') ||
      normAll.includes('nito') ||
      normAll.includes('nuoc')
    ) {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" className="w-full h-full object-cover">
          <defs>
            <linearGradient id="pwChemBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="50%" stopColor="#134e4a" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
          </defs>
          <rect width="800" height="450" fill="url(#pwChemBg)" />
          {/* Orbital Atom */}
          <g transform="translate(275, 220)">
            <ellipse cx="0" cy="0" rx="145" ry="52" fill="none" stroke="#38bdf8" strokeWidth="4" transform="rotate(-30)" />
            <ellipse cx="0" cy="0" rx="145" ry="52" fill="none" stroke="#34d399" strokeWidth="4" transform="rotate(30)" />
            <ellipse cx="0" cy="0" rx="145" ry="52" fill="none" stroke="#fbbf24" strokeWidth="4" transform="rotate(90)" />
            <circle cx="0" cy="0" r="28" fill="#f43f5e" stroke="#fecdd3" strokeWidth="4" />
            <circle cx="115" cy="-42" r="10" fill="#fde047" />
            <circle cx="-105" cy="50" r="10" fill="#38bdf8" />
            <circle cx="15" cy="135" r="10" fill="#34d399" />
          </g>
          {/* Glowing Lab Flask */}
          <g transform="translate(500, 120)">
            <path d="M55,0 L95,0 L95,65 L145,195 Q152,215 130,215 L20,215 Q-2,215 5,195 L55,65 Z" fill="#0f172a" opacity="0.65" stroke="#bae6fd" strokeWidth="5" />
            <path d="M22,155 L128,155 L140,192 Q144,207 126,207 L24,207 Q6,207 10,192 Z" fill="#10b981" opacity="0.88" />
            <circle cx="65" cy="128" r="9" fill="#a7f3d0" />
            <circle cx="88" cy="105" r="7" fill="#a7f3d0" />
            <circle cx="72" cy="78" r="5" fill="#fef08a" />
          </g>
        </svg>
      );
    }

    // 7. Universal Smart Artistic Scene (Dynamically styled by subject + large artistic Emoji medallions)
    const palettes = [
      { bg1: '#064e3b', bg2: '#0f766e', acc: '#34d399', ring: '#fde68a' },
      { bg1: '#1e1b4b', bg2: '#4338ca', acc: '#38bdf8', ring: '#fbbf24' },
      { bg1: '#0f172a', bg2: '#0369a1', acc: '#22d3ee', ring: '#a7f3d0' },
      { bg1: '#4c1d95', bg2: '#7e22ce', acc: '#f472b6', ring: '#fde047' },
    ];
    const pal = palettes[hashText(puzzle.id + puzzle.answer) % palettes.length];
    const positions =
      emojis.length === 1
        ? [{ x: 400, y: 215 }]
        : emojis.length === 2
        ? [{ x: 295, y: 215 }, { x: 505, y: 215 }]
        : emojis.length === 3
        ? [{ x: 225, y: 225 }, { x: 400, y: 185 }, { x: 575, y: 225 }]
        : [{ x: 175, y: 220 }, { x: 325, y: 180 }, { x: 475, y: 220 }, { x: 625, y: 180 }];

    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" className="w-full h-full object-cover">
        <defs>
          <linearGradient id={`pwUnivBg_${puzzle.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={pal.bg1} />
            <stop offset="100%" stopColor={pal.bg2} />
          </linearGradient>
          <radialGradient id={`pwUnivGlow_${puzzle.id}`} cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor={pal.ring} stopOpacity="0.32" />
            <stop offset="65%" stopColor={pal.acc} stopOpacity="0.12" />
            <stop offset="100%" stopColor={pal.bg2} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill={`url(#pwUnivBg_${puzzle.id})`} />
        <circle cx="400" cy="215" r="245" fill={`url(#pwUnivGlow_${puzzle.id})`} />
        {/* Decorative orbital curves */}
        <ellipse
          cx="400"
          cy="215"
          rx="295"
          ry="95"
          fill="none"
          stroke={pal.acc}
          strokeWidth="2.5"
          strokeDasharray="10 8"
          opacity="0.4"
          transform="rotate(-8 400 215)"
        />
        {/* Connecting curve between icon medallions */}
        {positions.length > 1 && (
          <path
            d={`M ${positions.map((p) => `${p.x},${p.y}`).join(' L ')}`}
            fill="none"
            stroke={pal.ring}
            strokeWidth="4"
            strokeDasharray="8 6"
            opacity="0.6"
          />
        )}
        {/* Sparkles */}
        <g fill={pal.ring} opacity="0.75">
          <circle cx="110" cy="82" r="5" />
          <circle cx="695" cy="95" r="6" />
          <circle cx="135" cy="365" r="4" />
          <circle cx="660" cy="355" r="5" />
        </g>
        {/* Artistic Medallions framing each visual emoji */}
        {positions.map((pos, idx) => (
          <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
            <circle cx="0" cy="0" r="66" fill="#0f172a" opacity="0.45" stroke={pal.ring} strokeWidth="3.5" />
            <circle cx="0" cy="0" r="54" fill="#ffffff" opacity="0.1" />
            <text x="0" y="20" textAnchor="middle" fontSize="60">
              {emojis[idx] || '✨'}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div
      className={`w-full h-full min-h-[210px] relative select-none overflow-hidden ${
        isDark ? 'bg-slate-950' : 'bg-slate-900'
      }`}
    >
      {renderScene()}
      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-[10px] font-extrabold text-emerald-300 border border-emerald-400/30">
        🎨 Tranh Vector Minh Họa
      </div>
    </div>
  );
};
