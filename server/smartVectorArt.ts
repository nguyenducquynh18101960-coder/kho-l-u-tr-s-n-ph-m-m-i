// Smart subject-aware Procreate SVG Illustration & Holiday/Poster Engine
// Ensures crisp, expressive, layered artwork matching the exact Vietnamese/English prompt
// even when external AI models return 503 or rate limits.

export interface SmartEditResult {
  svgMarkup: string;
  summary: string;
}

function escapeXmlText(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizePromptText(input: string): string {
  return String(input || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function createPrng(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) || 1337) % 2147483647;
  if (s <= 0) s = 1337;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashPrompt(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface PaletteConfig {
  name: string;
  bgTop: string;
  bgMid: string;
  bgBot: string;
  glow: string;
  accent: string;
  secondary: string;
  ink: string;
  isNight: boolean;
}

function detectColorPalette(lower: string, styleHint?: string): PaletteConfig {
  const combined = `${lower} ${(styleHint || '').toLowerCase()}`;

  if (/\b(đêm|ban đêm|night|vũ trụ|space|galaxy|ngân hà|trăng|trung thu|sao băng|cyberpunk|neon)\b/.test(combined)) {
    return {
      name: 'night',
      bgTop: '#0b1026',
      bgMid: '#1b1b4b',
      bgBot: '#312e81',
      glow: '#fde047',
      accent: '#38bdf8',
      secondary: '#c084fc',
      ink: '#0f172a',
      isNight: true,
    };
  }
  if (/\b(hoàng hôn|sunset|chiều tà|bình minh|sunrise|nắng vàng|mùa thu|autumn|20\/11|nhà giáo)\b/.test(combined)) {
    return {
      name: 'sunset',
      bgTop: '#4c1d95',
      bgMid: '#db2777',
      bgBot: '#fb923c',
      glow: '#fde68a',
      accent: '#f59e0b',
      secondary: '#fda4af',
      ink: '#31102f',
      isNight: false,
    };
  }
  if (/\b(hồng|pink|pastel|dễ thương|cute|kawaii|20\/10|8\/3|phụ nữ|tình yêu|love|hoa anh đào|sakura)\b/.test(combined)) {
    return {
      name: 'pink',
      bgTop: '#fdf2f8',
      bgMid: '#fbcfe8',
      bgBot: '#f9a8d4',
      glow: '#fef08a',
      accent: '#ec4899',
      secondary: '#a855f7',
      ink: '#500724',
      isNight: false,
    };
  }
  if (/\b(tết|tet|đỏ|red|giáng sinh|noel|christmas|2\/9|30\/4|quốc khánh|lì xì)\b/.test(combined)) {
    return {
      name: 'festive_red',
      bgTop: '#7f1d1d',
      bgMid: '#b91c1c',
      bgBot: '#ea580c',
      glow: '#fde047',
      accent: '#facc15',
      secondary: '#fb7185',
      ink: '#450a0a',
      isNight: false,
    };
  }
  if (/\b(xanh dương|blue|biển|ocean|sea|bầu trời|sky|nước|cá voi|mùa hè|summer|tuyết|snow|winter)\b/.test(combined)) {
    return {
      name: 'ocean_blue',
      bgTop: '#0c4a6e',
      bgMid: '#0284c7',
      bgBot: '#7dd3fc',
      glow: '#fef9c3',
      accent: '#38bdf8',
      secondary: '#2dd4bf',
      ink: '#082f49',
      isNight: false,
    };
  }
  if (/\b(xanh lá|green|rừng|forest|cây|thiên nhiên|nature|màu nước|watercolor|lá)\b/.test(combined)) {
    return {
      name: 'forest_green',
      bgTop: '#064e3b',
      bgMid: '#059669',
      bgBot: '#a7f3d0',
      glow: '#fef08a',
      accent: '#34d399',
      secondary: '#fbbf24',
      ink: '#022c22',
      isNight: false,
    };
  }
  if (/\b(tím|purple|violet|huyền bí|magic|ma thuật|kỳ lân|unicorn)\b/.test(combined)) {
    return {
      name: 'violet',
      bgTop: '#2e1065',
      bgMid: '#6d28d9',
      bgBot: '#ddd6fe',
      glow: '#fde047',
      accent: '#c084fc',
      secondary: '#f472b6',
      ink: '#2e1065',
      isNight: true,
    };
  }
  if (/\b(vàng|gold|golden|rực rỡ|mặt trời|sun|hoa hướng dương)\b/.test(combined)) {
    return {
      name: 'golden',
      bgTop: '#fef3c7',
      bgMid: '#fde68a',
      bgBot: '#fbbf24',
      glow: '#ffffff',
      accent: '#d97706',
      secondary: '#f43f5e',
      ink: '#451a03',
      isNight: false,
    };
  }

  return {
    name: 'procreate_warm',
    bgTop: '#1e1b4b',
    bgMid: '#4338ca',
    bgBot: '#fb7185',
    glow: '#fef08a',
    accent: '#38bdf8',
    secondary: '#f472b6',
    ink: '#1e1b4b',
    isNight: false,
  };
}

type SubjectKind =
  | 'cat'
  | 'dog'
  | 'rabbit'
  | 'bear'
  | 'bird'
  | 'fish'
  | 'butterfly'
  | 'dragon'
  | 'flower'
  | 'beach'
  | 'city'
  | 'space'
  | 'robot'
  | 'car'
  | 'airplane'
  | 'boat'
  | 'house'
  | 'study'
  | 'cake'
  | 'music'
  | 'trophy'
  | 'holiday_teacher'
  | 'holiday_women'
  | 'holiday_tet'
  | 'holiday_midautumn'
  | 'holiday_noel'
  | 'holiday_national'
  | 'sunset_landscape';

function detectSubject(lower: string): SubjectKind {
  if (/\b(20\/11|20-11|nhà giáo|thầy cô|tri ân thầy|teachers day)\b/.test(lower)) return 'holiday_teacher';
  if (/\b(20\/10|20-10|8\/3|8-3|phụ nữ|mẹ yêu|women's day)\b/.test(lower)) return 'holiday_women';
  if (/\b(tết|tet|giao thừa|lì xì|bánh chưng|hoa mai|hoa đào|năm mới|lunar new year)\b/.test(lower)) return 'holiday_tet';
  if (/\b(trung thu|rằm tháng tám|đèn lồng|chú cuội|chị hằng|mid-autumn)\b/.test(lower)) return 'holiday_midautumn';
  if (/\b(noel|giáng sinh|christmas|santa|ông già noel|cây thông)\b/.test(lower)) return 'holiday_noel';
  if (/\b(30\/4|2\/9|quốc khánh|thống nhất|cờ đỏ sao vàng)\b/.test(lower)) return 'holiday_national';

  if (/\b(mèo|cat|kitten|kitty|miêu)\b/.test(lower)) return 'cat';
  if (/\b(chó|cún|dog|puppy|corgi|shiba)\b/.test(lower)) return 'dog';
  if (/\b(thỏ|rabbit|bunny)\b/.test(lower)) return 'rabbit';
  if (/\b(gấu|bear|panda|gấu trúc|teddy)\b/.test(lower)) return 'bear';
  if (/\b(chim|cú|bird|owl|phượng hoàng|eagle|vẹt|bồ câu)\b/.test(lower)) return 'bird';
  if (/\b(cá|cá voi|cá heo|whale|dolphin|fish|đại dương|underwater|san hô|bạch tuộc)\b/.test(lower)) return 'fish';
  if (/\b(bướm|butterfly)\b/.test(lower)) return 'butterfly';
  if (/\b(rồng|khủng long|dragon|dinosaur|dino|kỳ lân|unicorn)\b/.test(lower)) return 'dragon';
  if (/\b(hoa|flower|hồng|rose|hướng dương|sunflower|sen|lotus|cúc|tulip|bó hoa|vườn hoa)\b/.test(lower)) return 'flower';
  if (/\b(tên lửa|vũ trụ|phi hành gia|hành tinh|space|rocket|astronaut|planet|galaxy|sao thổ|mặt trăng)\b/.test(lower)) return 'space';
  if (/\b(robot|max10|người máy|ai bot|cyber)\b/.test(lower)) return 'robot';
  if (/\b(ô tô|xe hơi|xe đua|car|racing|siêu xe|xe buýt)\b/.test(lower)) return 'car';
  if (/\b(máy bay|airplane|plane|phi cơ)\b/.test(lower)) return 'airplane';
  if (/\b(thuyền|tàu thủy|boat|ship|buồm)\b/.test(lower)) return 'boat';
  if (/\b(lâu đài|castle|nhà|house|ngôi nhà|trường học|school|lớp học)\b/.test(lower)) return 'house';
  if (/\b(sách|học bài|book|library|thư viện|bút|vở|tốt nghiệp|graduation)\b/.test(lower)) return 'study';
  if (/\b(bánh sinh nhật|bánh kem|cake|birthday|tiệc|cupcake|trà sữa)\b/.test(lower)) return 'cake';
  if (/\b(âm nhạc|guitar|piano|đàn|tai nghe|music|headphone|ca sĩ|micro)\b/.test(lower)) return 'music';
  if (/\b(cúp|huy chương|trophy|chiến thắng|vô địch|champion)\b/.test(lower)) return 'trophy';
  if (/\b(biển|bãi biển|beach|đảo|island|sóng|hoàng hôn biển)\b/.test(lower)) return 'beach';
  if (/\b(thành phố|city|phố đêm|tòa nhà|skyline|sài gòn|hà nội)\b/.test(lower)) return 'city';
  return 'sunset_landscape';
}

function renderStars(rand: () => number, count: number, w: number, h: number, color = '#ffffff'): string {
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.round(rand() * w);
    const y = Math.round(rand() * h * 0.68);
    const r = (1.2 + rand() * 3.2).toFixed(1);
    const op = (0.35 + rand() * 0.65).toFixed(2);
    if (i % 5 === 0) {
      const s = Number(r) * 2.4;
      parts.push(
        `<path d="M ${x} ${y - s} L ${x + s * 0.28} ${y - s * 0.28} L ${x + s} ${y} L ${x + s * 0.28} ${y + s * 0.28} L ${x} ${y + s} L ${x - s * 0.28} ${y + s * 0.28} L ${x - s} ${y} L ${x - s * 0.28} ${y - s * 0.28} Z" fill="${color}" opacity="${op}"/>`
      );
    } else {
      parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${op}"/>`);
    }
  }
  return parts.join('');
}

function renderModifierOverlays(lower: string, rand: () => number, w: number, h: number): string {
  const extras: string[] = [];
  if (/\b(cầu vồng|rainbow)\b/.test(lower)) {
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
    extras.push(`<g opacity="0.72">`);
    colors.forEach((c, idx) => {
      const rx = 430 - idx * 14;
      const ry = 280 - idx * 11;
      extras.push(`<path d="M ${w * 0.5 - rx} ${h * 0.55} A ${rx} ${ry} 0 0 1 ${w * 0.5 + rx} ${h * 0.55}" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`);
    });
    extras.push(`</g>`);
  }
  if (/\b(trái tim|tim|heart|love|yêu)\b/.test(lower)) {
    for (let i = 0; i < 8; i++) {
      const hx = 120 + rand() * (w - 240);
      const hy = 100 + rand() * (h * 0.6);
      const sc = 0.55 + rand() * 0.7;
      extras.push(
        `<g transform="translate(${hx.toFixed(0)},${hy.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="0.82"><path d="M0 10 C-18 -10 -34 12 -18 30 L0 46 L18 30 C34 12 18 -10 0 10 Z" fill="#fb7185" stroke="#ffffff" stroke-width="2"/></g>`
      );
    }
  }
  if (/\b(tuyết|snow|đông|winter)\b/.test(lower)) {
    for (let i = 0; i < 36; i++) {
      const sx = Math.round(rand() * w);
      const sy = Math.round(rand() * h);
      const sr = (2 + rand() * 5).toFixed(1);
      extras.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#ffffff" opacity="${(0.5 + rand() * 0.45).toFixed(2)}"/>`);
    }
  }
  if (/\b(vương miện|crown|hoàng tử|công chúa)\b/.test(lower)) {
    extras.push(
      `<g transform="translate(${w * 0.5},${h * 0.21})"><path d="M-56 20 L-68 -24 L-26 -2 L0 -36 L26 -2 L68 -24 L56 20 Z" fill="#facc15" stroke="#b45309" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="-36" r="7" fill="#ef4444"/><circle cx="-68" cy="-24" r="6" fill="#38bdf8"/><circle cx="68" cy="-24" r="6" fill="#ec4899"/></g>`
    );
  }
  if (/\b(kính râm|đeo kính|glasses|ngầu|cool)\b/.test(lower)) {
    extras.push(
      `<g transform="translate(${w * 0.5},${h * 0.455})" opacity="0.94"><rect x="-94" y="-22" width="78" height="44" rx="14" fill="#0f172a" stroke="#f8fafc" stroke-width="4"/><rect x="16" y="-22" width="78" height="44" rx="14" fill="#0f172a" stroke="#f8fafc" stroke-width="4"/><path d="M-16 -6 Q0 -14 16 -6" fill="none" stroke="#f8fafc" stroke-width="5"/></g>`
    );
  }
  if (/\b(lấp lánh|sparkle|pháo hoa|firework)\b/.test(lower)) {
    for (let i = 0; i < 6; i++) {
      const fx = 140 + rand() * (w - 280);
      const fy = 100 + rand() * (h * 0.4);
      const col = ['#fde047', '#38bdf8', '#f472b6', '#4ade80'][i % 4];
      const rays = Array.from({ length: 12 }, (_, k) => {
        const ang = (k / 12) * Math.PI * 2;
        return `<line x1="${fx}" y1="${fy}" x2="${(fx + Math.cos(ang) * 44).toFixed(1)}" y2="${(fy + Math.sin(ang) * 44).toFixed(1)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
      }).join('');
      extras.push(`<g opacity="0.88">${rays}</g>`);
    }
  }
  return extras.join('');
}

function drawSubjectLayer(subject: SubjectKind, lower: string, palette: PaletteConfig, rand: () => number, w: number, h: number): string {
  const cx = w * 0.5;
  const cy = h * 0.54;

  switch (subject) {
    case 'cat': {
      const fur = /\b(đen|mực)\b/.test(lower) ? '#334155' : /\b(trắng)\b/.test(lower) ? '#f8fafc' : /\b(xám)\b/.test(lower) ? '#94a3b8' : '#fb923c';
      const furShade = /\b(đen|mực)\b/.test(lower) ? '#1e293b' : /\b(trắng)\b/.test(lower) ? '#e2e8f0' : /\b(xám)\b/.test(lower) ? '#64748b' : '#ea580c';
      const belly = /\b(đen|mực)\b/.test(lower) ? '#cbd5e1' : '#fff7ed';
      return `
        <ellipse cx="${cx}" cy="${h * 0.82}" rx="230" ry="38" fill="#0f172a" opacity="0.22"/>
        <!-- Tail -->
        <path d="M ${cx + 125} ${h * 0.75} C ${cx + 250} ${h * 0.72}, ${cx + 270} ${h * 0.52}, ${cx + 205} ${h * 0.49}" fill="none" stroke="${fur}" stroke-width="44" stroke-linecap="round"/>
        <path d="M ${cx + 205} ${h * 0.49} C ${cx + 225} ${h * 0.49}, ${cx + 232} ${h * 0.51}, ${cx + 215} ${h * 0.52}" fill="none" stroke="${belly}" stroke-width="20" stroke-linecap="round"/>
        <!-- Body -->
        <ellipse cx="${cx}" cy="${h * 0.69}" rx="150" ry="138" fill="${fur}" stroke="${furShade}" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${h * 0.72}" rx="94" ry="96" fill="${belly}"/>
        <!-- Paws -->
        <ellipse cx="${cx - 66}" cy="${h * 0.80}" rx="40" ry="26" fill="${belly}" stroke="${furShade}" stroke-width="4"/>
        <ellipse cx="${cx + 66}" cy="${h * 0.80}" rx="40" ry="26" fill="${belly}" stroke="${furShade}" stroke-width="4"/>
        <!-- Collar & Bell -->
        <path d="M ${cx - 98} ${h * 0.57} Q ${cx} ${h * 0.615} ${cx + 98} ${h * 0.57}" fill="none" stroke="#ef4444" stroke-width="18" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${h * 0.61}" r="19" fill="#facc15" stroke="#b45309" stroke-width="4"/>
        <!-- Ears -->
        <polygon points="${cx - 148},${h * 0.38} ${cx - 170},${h * 0.20} ${cx - 58},${h * 0.30}" fill="${fur}" stroke="${furShade}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${cx - 134},${h * 0.35} ${cx - 148},${h * 0.24} ${cx - 76},${h * 0.31}" fill="#fda4af"/>
        <polygon points="${cx + 148},${h * 0.38} ${cx + 170},${h * 0.20} ${cx + 58},${h * 0.30}" fill="${fur}" stroke="${furShade}" stroke-width="6" stroke-linejoin="round"/>
        <polygon points="${cx + 134},${h * 0.35} ${cx + 148},${h * 0.24} ${cx + 76},${h * 0.31}" fill="#fda4af"/>
        <!-- Head -->
        <ellipse cx="${cx}" cy="${h * 0.44}" rx="170" ry="142" fill="${fur}" stroke="${furShade}" stroke-width="6"/>
        <!-- Forehead stripes -->
        <path d="M ${cx} ${h * 0.31} L ${cx} ${h * 0.355} M ${cx - 26} ${h * 0.315} L ${cx - 18} ${h * 0.355} M ${cx + 26} ${h * 0.315} L ${cx + 18} ${h * 0.355}" stroke="${furShade}" stroke-width="10" stroke-linecap="round"/>
        <!-- Eyes -->
        <ellipse cx="${cx - 64}" cy="${h * 0.44}" rx="28" ry="32" fill="#0f172a"/>
        <ellipse cx="${cx + 64}" cy="${h * 0.44}" rx="28" ry="32" fill="#0f172a"/>
        <circle cx="${cx - 54}" cy="${h * 0.428}" r="11" fill="#ffffff"/>
        <circle cx="${cx + 74}" cy="${h * 0.428}" r="11" fill="#ffffff"/>
        <circle cx="${cx - 72}" cy="${h * 0.456}" r="5" fill="#ffffff" opacity="0.8"/>
        <circle cx="${cx + 56}" cy="${h * 0.456}" r="5" fill="#ffffff" opacity="0.8"/>
        <!-- Cheeks -->
        <ellipse cx="${cx - 108}" cy="${h * 0.485}" rx="26" ry="15" fill="#fb7185" opacity="0.55"/>
        <ellipse cx="${cx + 108}" cy="${h * 0.485}" rx="26" ry="15" fill="#fb7185" opacity="0.55"/>
        <!-- Nose & Mouth -->
        <polygon points="${cx - 14},${h * 0.476} ${cx + 14},${h * 0.476} ${cx},${h * 0.494}" fill="#f43f5e"/>
        <path d="M ${cx - 28} ${h * 0.506} Q ${cx - 14} ${h * 0.525} ${cx} ${h * 0.502} Q ${cx + 14} ${h * 0.525} ${cx + 28} ${h * 0.506}" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
        <!-- Whiskers -->
        <path d="M ${cx - 115} ${h * 0.46} L ${cx - 210} ${h * 0.44} M ${cx - 115} ${h * 0.485} L ${cx - 215} ${h * 0.49} M ${cx - 115} ${h * 0.51} L ${cx - 205} ${h * 0.535}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
        <path d="M ${cx + 115} ${h * 0.46} L ${cx + 210} ${h * 0.44} M ${cx + 115} ${h * 0.485} L ${cx + 215} ${h * 0.49} M ${cx + 115} ${h * 0.51} L ${cx + 205} ${h * 0.535}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
      `;
    }

    case 'dog': {
      const fur = '#eab308';
      const ear = '#b45309';
      return `
        <ellipse cx="${cx}" cy="${h * 0.82}" rx="220" ry="34" fill="#0f172a" opacity="0.22"/>
        <ellipse cx="${cx}" cy="${h * 0.69}" rx="142" ry="132" fill="${fur}" stroke="${ear}" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${h * 0.72}" rx="88" ry="88" fill="#fef3c7"/>
        <!-- Floppy ears -->
        <ellipse cx="${cx - 160}" cy="${h * 0.47}" rx="46" ry="96" transform="rotate(14 ${cx - 160} ${h * 0.47})" fill="${ear}"/>
        <ellipse cx="${cx + 160}" cy="${h * 0.47}" rx="46" ry="96" transform="rotate(-14 ${cx + 160} ${h * 0.47})" fill="${ear}"/>
        <!-- Head -->
        <ellipse cx="${cx}" cy="${h * 0.43}" rx="156" ry="138" fill="${fur}" stroke="${ear}" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${h * 0.49}" rx="74" ry="54" fill="#fef3c7"/>
        <circle cx="${cx - 56}" cy="${h * 0.41}" r="22" fill="#0f172a"/>
        <circle cx="${cx + 56}" cy="${h * 0.41}" r="22" fill="#0f172a"/>
        <circle cx="${cx - 48}" cy="${h * 0.40}" r="8" fill="#ffffff"/>
        <circle cx="${cx + 64}" cy="${h * 0.40}" r="8" fill="#ffffff"/>
        <ellipse cx="${cx}" cy="${h * 0.47}" rx="22" ry="15" fill="#0f172a"/>
        <path d="M ${cx - 26} ${h * 0.50} Q ${cx} ${h * 0.53} ${cx + 26} ${h * 0.50}" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
        <path d="M ${cx - 16} ${h * 0.515} Q ${cx} ${h * 0.555} ${cx + 16} ${h * 0.515} Z" fill="#fb7185"/>
        <path d="M ${cx - 92} ${h * 0.575} Q ${cx} ${h * 0.615} ${cx + 92} ${h * 0.575}" fill="none" stroke="#2563eb" stroke-width="18" stroke-linecap="round"/>
      `;
    }

    case 'rabbit': {
      return `
        <ellipse cx="${cx}" cy="${h * 0.82}" rx="200" ry="32" fill="#0f172a" opacity="0.2"/>
        <!-- Long ears -->
        <ellipse cx="${cx - 68}" cy="${h * 0.24}" rx="36" ry="118" transform="rotate(-10 ${cx - 68} ${h * 0.24})" fill="#ffffff" stroke="#e2e8f0" stroke-width="5"/>
        <ellipse cx="${cx - 68}" cy="${h * 0.24}" rx="18" ry="86" transform="rotate(-10 ${cx - 68} ${h * 0.24})" fill="#fbcfe8"/>
        <ellipse cx="${cx + 68}" cy="${h * 0.24}" rx="36" ry="118" transform="rotate(10 ${cx + 68} ${h * 0.24})" fill="#ffffff" stroke="#e2e8f0" stroke-width="5"/>
        <ellipse cx="${cx + 68}" cy="${h * 0.24}" rx="18" ry="86" transform="rotate(10 ${cx + 68} ${h * 0.24})" fill="#fbcfe8"/>
        <!-- Body & Head -->
        <ellipse cx="${cx}" cy="${h * 0.70}" rx="124" ry="118" fill="#ffffff" stroke="#e2e8f0" stroke-width="5"/>
        <ellipse cx="${cx}" cy="${h * 0.45}" rx="146" ry="122" fill="#ffffff" stroke="#e2e8f0" stroke-width="5"/>
        <circle cx="${cx - 52}" cy="${h * 0.44}" r="20" fill="#0f172a"/>
        <circle cx="${cx + 52}" cy="${h * 0.44}" r="20" fill="#0f172a"/>
        <circle cx="${cx - 46}" cy="${h * 0.43}" r="7" fill="#ffffff"/>
        <circle cx="${cx + 58}" cy="${h * 0.43}" r="7" fill="#ffffff"/>
        <ellipse cx="${cx - 88}" cy="${h * 0.48}" rx="22" ry="13" fill="#f9a8d4" opacity="0.7"/>
        <ellipse cx="${cx + 88}" cy="${h * 0.48}" rx="22" ry="13" fill="#f9a8d4" opacity="0.7"/>
        <polygon points="${cx - 10},${h * 0.475} ${cx + 10},${h * 0.475} ${cx},${h * 0.492}" fill="#ec4899"/>
        <!-- Carrot -->
        <g transform="translate(${cx + 122},${h * 0.72}) rotate(-28)">
          <polygon points="0,0 -26,95 26,95" fill="#f97316"/>
          <path d="M-10,0 Q0,-34 10,0 M0,0 Q18,-28 20,-4" fill="none" stroke="#22c55e" stroke-width="8" stroke-linecap="round"/>
        </g>
      `;
    }

    case 'bear': {
      const isPanda = /\b(panda|trúc)\b/.test(lower);
      const bodyCol = isPanda ? '#ffffff' : '#b45309';
      const darkCol = isPanda ? '#0f172a' : '#78350f';
      return `
        <ellipse cx="${cx}" cy="${h * 0.82}" rx="220" ry="34" fill="#0f172a" opacity="0.22"/>
        <circle cx="${cx - 118}" cy="${h * 0.30}" r="48" fill="${darkCol}"/>
        <circle cx="${cx + 118}" cy="${h * 0.30}" r="48" fill="${darkCol}"/>
        <ellipse cx="${cx}" cy="${h * 0.68}" rx="152" ry="138" fill="${bodyCol}" stroke="${darkCol}" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${h * 0.44}" rx="164" ry="138" fill="${bodyCol}" stroke="${darkCol}" stroke-width="6"/>
        <ellipse cx="${cx - 58}" cy="${h * 0.43}" rx="34" ry="40" transform="rotate(-14 ${cx - 58} ${h * 0.43})" fill="${isPanda ? '#0f172a' : '#92400e'}" opacity="${isPanda ? 1 : 0.25}"/>
        <ellipse cx="${cx + 58}" cy="${h * 0.43}" rx="34" ry="40" transform="rotate(14 ${cx + 58} ${h * 0.43})" fill="${isPanda ? '#0f172a' : '#92400e'}" opacity="${isPanda ? 1 : 0.25}"/>
        <circle cx="${cx - 56}" cy="${h * 0.43}" r="16" fill="${isPanda ? '#ffffff' : '#0f172a'}"/>
        <circle cx="${cx + 56}" cy="${h * 0.43}" r="16" fill="${isPanda ? '#ffffff' : '#0f172a'}"/>
        <circle cx="${cx - 52}" cy="${h * 0.43}" r="8" fill="#0f172a"/>
        <circle cx="${cx + 60}" cy="${h * 0.43}" r="8" fill="#0f172a"/>
        <ellipse cx="${cx}" cy="${h * 0.49}" rx="48" ry="34" fill="#fef3c7"/>
        <ellipse cx="${cx}" cy="${h * 0.478}" rx="18" ry="12" fill="#0f172a"/>
        <path d="M ${cx - 20} ${h * 0.506} Q ${cx} ${h * 0.525} ${cx + 20} ${h * 0.506}" fill="none" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
      `;
    }

    case 'bird': {
      return `
        <path d="M ${cx - 260} ${h * 0.77} Q ${cx} ${h * 0.72} ${cx + 260} ${h * 0.76}" fill="none" stroke="#78350f" stroke-width="26" stroke-linecap="round"/>
        <ellipse cx="${cx}" cy="${h * 0.54}" rx="144" ry="166" fill="#0ea5e9" stroke="#0369a1" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${h * 0.60}" rx="98" ry="104" fill="#e0f2fe"/>
        <circle cx="${cx - 56}" cy="${h * 0.45}" r="44" fill="#ffffff" stroke="#0369a1" stroke-width="5"/>
        <circle cx="${cx + 56}" cy="${h * 0.45}" r="44" fill="#ffffff" stroke="#0369a1" stroke-width="5"/>
        <circle cx="${cx - 52}" cy="${h * 0.45}" r="22" fill="#0f172a"/>
        <circle cx="${cx + 52}" cy="${h * 0.45}" r="22" fill="#0f172a"/>
        <circle cx="${cx - 44}" cy="${h * 0.44}" r="8" fill="#ffffff"/>
        <circle cx="${cx + 60}" cy="${h * 0.44}" r="8" fill="#ffffff"/>
        <polygon points="${cx - 18},${h * 0.48} ${cx + 18},${h * 0.48} ${cx},${h * 0.53}" fill="#f59e0b"/>
        <ellipse cx="${cx - 134}" cy="${h * 0.57}" rx="34" ry="84" transform="rotate(14 ${cx - 134} ${h * 0.57})" fill="#0284c7"/>
        <ellipse cx="${cx + 134}" cy="${h * 0.57}" rx="34" ry="84" transform="rotate(-14 ${cx + 134} ${h * 0.57})" fill="#0284c7"/>
      `;
    }

    case 'fish': {
      return `
        <!-- Coral & Bubbles -->
        <circle cx="${cx - 190}" cy="${h * 0.34}" r="16" fill="#ffffff" opacity="0.35"/>
        <circle cx="${cx - 160}" cy="${h * 0.25}" r="24" fill="#ffffff" opacity="0.28"/>
        <circle cx="${cx + 185}" cy="${h * 0.30}" r="18" fill="#ffffff" opacity="0.35"/>
        <path d="M ${cx - 260} ${h * 0.88} Q ${cx - 240} ${h * 0.72} ${cx - 220} ${h * 0.88} M ${cx + 200} ${h * 0.88} Q ${cx + 230} ${h * 0.68} ${cx + 260} ${h * 0.88}" fill="none" stroke="#f43f5e" stroke-width="24" stroke-linecap="round"/>
        <!-- Whale / Dolphin / Cute Fish -->
        <path d="M ${cx + 180} ${h * 0.52} L ${cx + 290} ${h * 0.40} Q ${cx + 260} ${h * 0.52} ${cx + 290} ${h * 0.64} Z" fill="#0284c7"/>
        <ellipse cx="${cx - 20}" cy="${h * 0.52}" rx="220" ry="134" fill="#38bdf8" stroke="#0369a1" stroke-width="6"/>
        <path d="M ${cx - 210} ${h * 0.56} Q ${cx - 20} ${h * 0.68} ${cx + 165} ${h * 0.56} A 200 110 0 0 1 ${cx - 210} ${h * 0.56} Z" fill="#e0f2fe"/>
        <circle cx="${cx - 125}" cy="${h * 0.49}" r="22" fill="#0f172a"/>
        <circle cx="${cx - 118}" cy="${h * 0.48}" r="8" fill="#ffffff"/>
        <path d="M ${cx - 195} ${h * 0.54} Q ${cx - 150} ${h * 0.575} ${cx - 110} ${h * 0.55}" fill="none" stroke="#0369a1" stroke-width="6" stroke-linecap="round"/>
      `;
    }

    case 'butterfly': {
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M-12 -20 C-170 -200 -310 -80 -220 40 C-160 110 -40 40 -12 10 Z" fill="#f472b6" stroke="#be185d" stroke-width="6"/>
          <path d="M12 -20 C170 -200 310 -80 220 40 C160 110 40 40 12 10 Z" fill="#f472b6" stroke="#be185d" stroke-width="6"/>
          <path d="M-10 15 C-150 60 -230 200 -120 220 C-50 230 -15 110 -10 35 Z" fill="#c084fc" stroke="#7e22ce" stroke-width="6"/>
          <path d="M10 15 C150 60 230 200 120 220 C50 230 15 110 10 35 Z" fill="#c084fc" stroke="#7e22ce" stroke-width="6"/>
          <circle cx="-150" cy="-40" r="34" fill="#fde047" opacity="0.85"/>
          <circle cx="150" cy="-40" r="34" fill="#fde047" opacity="0.85"/>
          <ellipse cx="0" cy="20" rx="16" ry="118" fill="#1e1b4b"/>
          <path d="M-6 -95 Q-40 -150 -68 -140 M6 -95 Q40 -150 68 -140" fill="none" stroke="#1e1b4b" stroke-width="5" stroke-linecap="round"/>
        </g>
      `;
    }

    case 'dragon': {
      return `
        <ellipse cx="${cx}" cy="${h * 0.82}" rx="200" ry="30" fill="#0f172a" opacity="0.22"/>
        <!-- Wings -->
        <polygon points="${cx - 90},${h * 0.56} ${cx - 260},${h * 0.34} ${cx - 210},${h * 0.62}" fill="#fb7185" stroke="#be123c" stroke-width="5"/>
        <polygon points="${cx + 90},${h * 0.56} ${cx + 260},${h * 0.34} ${cx + 210},${h * 0.62}" fill="#fb7185" stroke="#be123c" stroke-width="5"/>
        <!-- Body -->
        <ellipse cx="${cx}" cy="${h * 0.66}" rx="128" ry="128" fill="#22c55e" stroke="#15803d" stroke-width="6"/>
        <ellipse cx="${cx}" cy="${h * 0.69}" rx="78" ry="86" fill="#fef08a"/>
        <!-- Head -->
        <ellipse cx="${cx}" cy="${h * 0.43}" rx="136" ry="112" fill="#22c55e" stroke="#15803d" stroke-width="6"/>
        <polygon points="${cx - 70},${h * 0.33} ${cx - 102},${h * 0.22} ${cx - 32},${h * 0.31}" fill="#facc15"/>
        <polygon points="${cx + 70},${h * 0.33} ${cx + 102},${h * 0.22} ${cx + 32},${h * 0.31}" fill="#facc15"/>
        <circle cx="${cx - 50}" cy="${h * 0.41}" r="22" fill="#0f172a"/>
        <circle cx="${cx + 50}" cy="${h * 0.41}" r="22" fill="#0f172a"/>
        <circle cx="${cx - 44}" cy="${h * 0.40}" r="8" fill="#ffffff"/>
        <circle cx="${cx + 56}" cy="${h * 0.40}" r="8" fill="#ffffff"/>
      `;
    }

    case 'flower': {
      const isSunflower = /\b(hướng dương|sunflower)\b/.test(lower);
      const isLotus = /\b(sen|lotus)\b/.test(lower);
      const petalCol = isSunflower ? '#facc15' : isLotus ? '#f472b6' : '#fb7185';
      const petalStroke = isSunflower ? '#ca8a04' : '#be185d';
      const petals = Array.from({ length: 12 }, (_, i) => {
        const ang = (i / 12) * 360;
        return `<ellipse cx="0" cy="-120" rx="44" ry="96" transform="rotate(${ang})" fill="${petalCol}" stroke="${petalStroke}" stroke-width="4" opacity="0.95"/>`;
      }).join('');
      return `
        <path d="M ${cx} ${h * 0.48} Q ${cx - 16} ${h * 0.68} ${cx} ${h * 0.88}" fill="none" stroke="#16a34a" stroke-width="24" stroke-linecap="round"/>
        <ellipse cx="${cx - 90}" cy="${h * 0.71}" rx="86" ry="38" transform="rotate(-24 ${cx - 90} ${h * 0.71})" fill="#22c55e" stroke="#15803d" stroke-width="5"/>
        <ellipse cx="${cx + 90}" cy="${h * 0.67}" rx="86" ry="38" transform="rotate(24 ${cx + 90} ${h * 0.67})" fill="#22c55e" stroke="#15803d" stroke-width="5"/>
        <g transform="translate(${cx},${h * 0.42})">
          ${petals}
          <circle cx="0" cy="0" r="68" fill="${isSunflower ? '#78350f' : '#fde047'}" stroke="#b45309" stroke-width="6"/>
        </g>
      `;
    }

    case 'space': {
      return `
        <!-- Ringed Planet -->
        <g transform="translate(${w * 0.22},${h * 0.28})">
          <circle cx="0" cy="0" r="64" fill="#c084fc"/>
          <ellipse cx="0" cy="0" rx="112" ry="26" transform="rotate(-18)" fill="none" stroke="#fde047" stroke-width="10"/>
        </g>
        <!-- Moon -->
        <circle cx="${w * 0.80}" cy="${h * 0.24}" r="52" fill="#fef08a" opacity="0.92"/>
        <!-- Rocket -->
        <g transform="translate(${cx},${cy}) rotate(-28)">
          <path d="M-38 120 L0 230 L38 120 Z" fill="#f97316"/>
          <path d="M-18 120 L0 190 L18 120 Z" fill="#fde047"/>
          <polygon points="-58,70 -116,134 -42,120" fill="#ef4444"/>
          <polygon points="58,70 116,134 42,120" fill="#ef4444"/>
          <path d="M0 -180 C68 -90 70 40 52 124 L-52 124 C-70 40 -68 -90 0 -180 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="6"/>
          <path d="M0 -180 C34 -135 50 -80 54 -36 L-54 -36 C-50 -80 -34 -135 0 -180 Z" fill="#ef4444"/>
          <circle cx="0" cy="18" r="36" fill="#38bdf8" stroke="#1e293b" stroke-width="8"/>
          <circle cx="-10" cy="8" r="10" fill="#ffffff" opacity="0.8"/>
        </g>
      `;
    }

    case 'robot': {
      return `
        <ellipse cx="${cx}" cy="${h * 0.83}" rx="200" ry="30" fill="#0f172a" opacity="0.24"/>
        <!-- Antenna -->
        <line x1="${cx}" y1="${h * 0.25}" x2="${cx}" y2="${h * 0.17}" stroke="#94a3b8" stroke-width="12" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${h * 0.16}" r="18" fill="#22d3ee"/>
        <!-- Body -->
        <rect x="${cx - 126}" y="${h * 0.56}" width="252" height="196" rx="48" fill="#f1f5f9" stroke="#334155" stroke-width="8"/>
        <rect x="${cx - 72}" y="${h * 0.61}" width="144" height="82" rx="22" fill="#0f172a"/>
        <circle cx="${cx - 32}" cy="${h * 0.65}" r="16" fill="#22c55e"/>
        <circle cx="${cx + 32}" cy="${h * 0.65}" r="16" fill="#38bdf8"/>
        <!-- Head -->
        <rect x="${cx - 154}" y="${h * 0.25}" width="308" height="226" rx="68" fill="#ffffff" stroke="#334155" stroke-width="8"/>
        <rect x="${cx - 118}" y="${h * 0.30}" width="236" height="132" rx="44" fill="#0f172a"/>
        <circle cx="${cx - 52}" cy="${h * 0.36}" r="22" fill="#38bdf8"/>
        <circle cx="${cx + 52}" cy="${h * 0.36}" r="22" fill="#38bdf8"/>
        <path d="M ${cx - 34} ${h * 0.405} Q ${cx} ${h * 0.432} ${cx + 34} ${h * 0.405}" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
      `;
    }

    case 'car': {
      return `
        <rect x="0" y="${h * 0.68}" width="${w}" height="${h * 0.32}" fill="#1e293b"/>
        <line x1="60" y1="${h * 0.84}" x2="${w - 60}" y2="${h * 0.84}" stroke="#facc15" stroke-width="12" stroke-dasharray="56 36" stroke-linecap="round"/>
        <g transform="translate(${cx},${h * 0.64})">
          <path d="M-210 -20 L-135 -112 L105 -112 L195 -20 L270 -8 C294 -4 300 44 270 58 L-260 58 C-290 48 -286 -8 -210 -20 Z" fill="#ef4444" stroke="#991b1b" stroke-width="8"/>
          <path d="M-118 -96 L92 -96 L158 -24 L-168 -24 Z" fill="#bae6fd" stroke="#1e293b" stroke-width="6"/>
          <circle cx="-154" cy="60" r="56" fill="#0f172a" stroke="#e2e8f0" stroke-width="8"/>
          <circle cx="-154" cy="60" r="24" fill="#94a3b8"/>
          <circle cx="154" cy="60" r="56" fill="#0f172a" stroke="#e2e8f0" stroke-width="8"/>
          <circle cx="154" cy="60" r="24" fill="#94a3b8"/>
          <ellipse cx="268" cy="18" rx="18" ry="12" fill="#fef08a"/>
        </g>
      `;
    }

    case 'airplane': {
      return `
        <ellipse cx="${w * 0.22}" cy="${h * 0.32}" rx="120" ry="44" fill="#ffffff" opacity="0.8"/>
        <ellipse cx="${w * 0.78}" cy="${h * 0.70}" rx="140" ry="48" fill="#ffffff" opacity="0.72"/>
        <g transform="translate(${cx},${cy}) rotate(-18)">
          <polygon points="-40,-10 10,-190 70,-190 40,-10" fill="#e2e8f0" stroke="#64748b" stroke-width="6"/>
          <polygon points="-240,-10 -285,-115 -225,-115 -165,-10" fill="#ef4444"/>
          <path d="M-255 0 L215 0 C285 0 300 56 215 56 L-255 56 Z" fill="#ffffff" stroke="#475569" stroke-width="7"/>
          <polygon points="-40,34 10,195 72,195 44,34" fill="#cbd5e1" stroke="#64748b" stroke-width="6"/>
          <circle cx="-120" cy="24" r="14" fill="#38bdf8"/>
          <circle cx="-60" cy="24" r="14" fill="#38bdf8"/>
          <circle cx="0" cy="24" r="14" fill="#38bdf8"/>
          <circle cx="60" cy="24" r="14" fill="#38bdf8"/>
          <circle cx="120" cy="24" r="14" fill="#38bdf8"/>
        </g>
      `;
    }

    case 'boat': {
      return `
        <path d="M 0 ${h * 0.68} Q ${w * 0.25} ${h * 0.63} ${w * 0.5} ${h * 0.68} T ${w} ${h * 0.68} L ${w} ${h} L 0 ${h} Z" fill="#0284c7"/>
        <g transform="translate(${cx},${h * 0.66})">
          <rect x="-10" y="-270" width="18" height="270" fill="#78350f"/>
          <polygon points="8,-260 190,-65 8,-65" fill="#fef3c7" stroke="#f59e0b" stroke-width="5"/>
          <polygon points="-12,-230 -150,-65 -12,-65" fill="#fb7185"/>
          <path d="M-220 0 L220 0 L170 74 L-170 74 Z" fill="#b45309" stroke="#78350f" stroke-width="6"/>
        </g>
      `;
    }

    case 'house': {
      return `
        <rect x="0" y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="#22c55e"/>
        <g transform="translate(${cx},${h * 0.58})">
          <rect x="-195" y="-60" width="390" height="230" rx="16" fill="#fef3c7" stroke="#d97706" stroke-width="7"/>
          <polygon points="-240,-56 0,-230 240,-56" fill="#ef4444" stroke="#991b1b" stroke-width="8" stroke-linejoin="round"/>
          <rect x="-42" y="42" width="84" height="128" rx="14" fill="#92400e"/>
          <rect x="-152" y="-12" width="76" height="76" rx="12" fill="#38bdf8" stroke="#78350f" stroke-width="6"/>
          <rect x="76" y="-12" width="76" height="76" rx="12" fill="#38bdf8" stroke="#78350f" stroke-width="6"/>
        </g>
      `;
    }

    case 'study': {
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M-230 -70 Q-115 -115 0 -70 L0 150 Q-115 105 -230 150 Z" fill="#ffffff" stroke="#334155" stroke-width="8"/>
          <path d="M230 -70 Q115 -115 0 -70 L0 150 Q115 105 230 150 Z" fill="#f8fafc" stroke="#334155" stroke-width="8"/>
          <line x1="-185" y1="-22" x2="-45" y2="-22" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="-185" y1="22" x2="-45" y2="22" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="45" y1="-22" x2="185" y2="-22" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <line x1="45" y1="22" x2="185" y2="22" stroke="#94a3b8" stroke-width="8" stroke-linecap="round"/>
          <!-- Graduation cap / Pencil -->
          <polygon points="0,-240 140,-180 0,-120 -140,-180" fill="#1e293b"/>
          <rect x="-74" y="-145" width="148" height="44" rx="10" fill="#334155"/>
        </g>
      `;
    }

    case 'cake': {
      return `
        <g transform="translate(${cx},${h * 0.60})">
          <ellipse cx="0" cy="145" rx="220" ry="34" fill="#f1f5f9"/>
          <rect x="-175" y="15" width="350" height="125" rx="26" fill="#fbcfe8" stroke="#ec4899" stroke-width="6"/>
          <rect x="-125" y="-95" width="250" height="115" rx="24" fill="#fef3c7" stroke="#f59e0b" stroke-width="6"/>
          <rect x="-14" y="-175" width="28" height="82" rx="8" fill="#38bdf8"/>
          <ellipse cx="0" cy="-200" rx="16" ry="26" fill="#fde047"/>
          <circle cx="-68" cy="-98" r="18" fill="#ef4444"/>
          <circle cx="68" cy="-98" r="18" fill="#ef4444"/>
        </g>
      `;
    }

    case 'music': {
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M-190 40 A190 190 0 0 1 190 40" fill="none" stroke="#f8fafc" stroke-width="32" stroke-linecap="round"/>
          <rect x="-226" y="10" width="66" height="148" rx="28" fill="#38bdf8" stroke="#0284c7" stroke-width="6"/>
          <rect x="160" y="10" width="66" height="148" rx="28" fill="#38bdf8" stroke="#0284c7" stroke-width="6"/>
          <circle cx="-48" cy="60" r="28" fill="#fde047"/>
          <circle cx="52" cy="36" r="28" fill="#fde047"/>
          <path d="M-24 60 L-24 -60 L76 -84 L76 36" fill="none" stroke="#fde047" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      `;
    }

    case 'trophy': {
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M-150 -130 L150 -130 C140 20 80 85 0 95 C-80 85 -140 20 -150 -130 Z" fill="#facc15" stroke="#b45309" stroke-width="8"/>
          <path d="M-144 -90 C-220 -90 -220 15 -125 22" fill="none" stroke="#facc15" stroke-width="22"/>
          <path d="M144 -90 C220 -90 220 15 125 22" fill="none" stroke="#facc15" stroke-width="22"/>
          <rect x="-32" y="92" width="64" height="86" fill="#eab308"/>
          <rect x="-112" y="170" width="224" height="48" rx="14" fill="#78350f"/>
        </g>
      `;
    }

    case 'holiday_teacher': {
      return `
        <rect x="${cx - 290}" y="${h * 0.24}" width="580" height="310" rx="28" fill="#14532d" stroke="#b45309" stroke-width="16"/>
        <text x="${cx}" y="${h * 0.37}" text-anchor="middle" font-family="Arial, sans-serif" font-size="76" font-weight="900" fill="#fde047">20 / 11</text>
        <text x="${cx}" y="${h * 0.455}" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffffff">TRI ÂN THẦY CÔ</text>
        <!-- Flower bouquet -->
        <g transform="translate(${cx},${h * 0.69})">
          <polygon points="-70,-10 70,-10 24,140 -24,140" fill="#f472b6" stroke="#be185d" stroke-width="5"/>
          <circle cx="-55" cy="-42" r="42" fill="#fb7185"/>
          <circle cx="55" cy="-42" r="42" fill="#facc15"/>
          <circle cx="0" cy="-70" r="46" fill="#f43f5e"/>
          <circle cx="0" cy="-70" r="16" fill="#fef08a"/>
        </g>
      `;
    }

    case 'holiday_women': {
      return `
        <g transform="translate(${cx},${h * 0.49})">
          <circle cx="-110" cy="-50" r="68" fill="#f43f5e"/>
          <circle cx="110" cy="-50" r="68" fill="#fb7185"/>
          <circle cx="0" cy="-115" r="78" fill="#ec4899"/>
          <circle cx="-55" cy="18" r="64" fill="#f9a8d4"/>
          <circle cx="55" cy="18" r="64" fill="#f472b6"/>
          <polygon points="-95,45 95,45 34,215 -34,215" fill="#fef3c7" stroke="#db2777" stroke-width="6"/>
        </g>
      `;
    }

    case 'holiday_tet': {
      return `
        <!-- Mai/Dao branch -->
        <path d="M ${w * 0.08} ${h * 0.25} Q ${cx} ${h * 0.34} ${w * 0.78} ${h * 0.18}" fill="none" stroke="#78350f" stroke-width="18" stroke-linecap="round"/>
        <circle cx="${w * 0.24}" cy="${h * 0.28}" r="34" fill="#fde047"/>
        <circle cx="${w * 0.46}" cy="${h * 0.27}" r="40" fill="#facc15"/>
        <circle cx="${w * 0.68}" cy="${h * 0.21}" r="34" fill="#fde047"/>
        <!-- Red Lanterns -->
        <g transform="translate(${cx - 170},${h * 0.56})">
          <ellipse cx="0" cy="0" rx="68" ry="86" fill="#dc2626" stroke="#facc15" stroke-width="6"/>
          <rect x="-32" y="-96" width="64" height="18" fill="#facc15"/>
          <rect x="-32" y="78" width="64" height="18" fill="#facc15"/>
        </g>
        <g transform="translate(${cx + 170},${h * 0.56})">
          <ellipse cx="0" cy="0" rx="68" ry="86" fill="#dc2626" stroke="#facc15" stroke-width="6"/>
          <rect x="-32" y="-96" width="64" height="18" fill="#facc15"/>
          <rect x="-32" y="78" width="64" height="18" fill="#facc15"/>
        </g>
        <!-- Banh Chung & Li Xi -->
        <rect x="${cx - 95}" y="${h * 0.52}" width="190" height="190" rx="16" fill="#16a34a" stroke="#14532d" stroke-width="6"/>
        <line x1="${cx - 95}" y1="${h * 0.61}" x2="${cx + 95}" y2="${h * 0.61}" stroke="#fef3c7" stroke-width="10"/>
        <line x1="${cx}" y1="${h * 0.52}" x2="${cx}" y2="${h * 0.71}" stroke="#fef3c7" stroke-width="10"/>
      `;
    }

    case 'holiday_midautumn': {
      return `
        <circle cx="${cx}" cy="${h * 0.34}" r="126" fill="#fef08a"/>
        <g transform="translate(${cx},${h * 0.65})">
          <polygon points="0,-130 34,-35 135,-35 54,25 84,120 0,62 -84,120 -54,25 -135,-35 -34,-35" fill="#ef4444" stroke="#facc15" stroke-width="8" stroke-linejoin="round"/>
          <circle cx="0" cy="4" r="34" fill="#fde047"/>
        </g>
      `;
    }

    case 'holiday_noel': {
      return `
        <rect x="${cx - 28}" y="${h * 0.72}" width="56" height="90" fill="#78350f"/>
        <polygon points="${cx},${h * 0.22} ${cx - 190},${h * 0.73} ${cx + 190},${h * 0.73}" fill="#15803d" stroke="#14532d" stroke-width="6"/>
        <polygon points="${cx},${h * 0.16} ${cx - 135},${h * 0.50} ${cx + 135},${h * 0.50}" fill="#16a34a"/>
        <circle cx="${cx - 56}" cy="${h * 0.44}" r="18" fill="#ef4444"/>
        <circle cx="${cx + 52}" cy="${h * 0.54}" r="18" fill="#facc15"/>
        <circle cx="${cx - 86}" cy="${h * 0.65}" r="20" fill="#38bdf8"/>
        <circle cx="${cx + 88}" cy="${h * 0.66}" r="20" fill="#f43f5e"/>
        <polygon points="${cx},${h * 0.09} ${cx + 14},${h * 0.14} ${cx + 46},${h * 0.14} ${cx + 20},${h * 0.17} ${cx + 30},${h * 0.21} ${cx},${h * 0.185} ${cx - 30},${h * 0.21} ${cx - 20},${h * 0.17} ${cx - 46},${h * 0.14} ${cx - 14},${h * 0.14}" fill="#fde047"/>
      `;
    }

    case 'holiday_national': {
      return `
        <rect x="${cx - 250}" y="${h * 0.28}" width="500" height="330" rx="18" fill="#da251d" stroke="#991b1b" stroke-width="8"/>
        <polygon points="${cx},${h * 0.34} ${cx + 28},${h * 0.43} ${cx + 118},${h * 0.43} ${cx + 45},${h * 0.485} ${cx + 73},${h * 0.575} ${cx},${h * 0.52} ${cx - 73},${h * 0.575} ${cx - 45},${h * 0.485} ${cx - 118},${h * 0.43} ${cx - 28},${h * 0.43}" fill="#ffff00"/>
      `;
    }

    case 'beach': {
      return `
        <circle cx="${w * 0.72}" cy="${h * 0.30}" r="88" fill="${palette.glow}" opacity="0.92"/>
        <path d="M 0 ${h * 0.58} L ${w} ${h * 0.58} L ${w} ${h * 0.78} L 0 ${h * 0.78} Z" fill="#0284c7"/>
        <path d="M 0 ${h * 0.72} Q ${w * 0.5} ${h * 0.66} ${w} ${h * 0.76} L ${w} ${h} L 0 ${h} Z" fill="#fde68a"/>
        <!-- Palm tree -->
        <path d="M ${w * 0.18} ${h * 0.85} Q ${w * 0.22} ${h * 0.56} ${w * 0.28} ${h * 0.38}" fill="none" stroke="#78350f" stroke-width="26" stroke-linecap="round"/>
        <ellipse cx="${w * 0.18}" cy="${h * 0.38}" rx="86" ry="24" transform="rotate(-18 ${w * 0.18} ${h * 0.38})" fill="#16a34a"/>
        <ellipse cx="${w * 0.38}" cy="${h * 0.38}" rx="86" ry="24" transform="rotate(18 ${w * 0.38} ${h * 0.38})" fill="#22c55e"/>
        <ellipse cx="${w * 0.28}" cy="${h * 0.31}" rx="74" ry="22" transform="rotate(-48 ${w * 0.28} ${h * 0.31})" fill="#22c55e"/>
      `;
    }

    case 'city': {
      const buildings = [
        { x: 70, bw: 110, bh: 270, col: '#1e293b' },
        { x: 195, bw: 130, bh: 380, col: '#0f172a' },
        { x: 345, bw: 115, bh: 320, col: '#312e81' },
        { x: 475, bw: 145, bh: 440, col: '#1e1b4b' },
        { x: 640, bw: 120, bh: 340, col: '#0f172a' },
        { x: 780, bw: 150, bh: 290, col: '#1e293b' },
      ];
      return buildings.map((b, idx) => {
        const bx = (b.x / 1024) * w;
        const bw = (b.bw / 1024) * w;
        const bh = (b.bh / 1024) * h;
        const by = h - bh;
        const wins = Array.from({ length: 8 }, (_, k) => {
          const wx = bx + 18 + (k % 2) * (bw * 0.44);
          const wy = by + 24 + Math.floor(k / 2) * 52;
          return `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="20" height="28" rx="3" fill="${(idx + k) % 3 === 0 ? '#38bdf8' : '#fde047'}" opacity="0.88"/>`;
        }).join('');
        return `<rect x="${bx.toFixed(0)}" y="${by.toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" rx="6" fill="${b.col}"/>${wins}`;
      }).join('');
    }

    case 'sunset_landscape':
    default: {
      const sunY = Math.round(h * 0.36);
      const sunR = Math.round(Math.min(w, h) * 0.11);
      const cloudShift = Math.round(rand() * 35);
      return `
        <circle cx="${cx}" cy="${sunY}" r="${sunR * 1.45}" fill="${palette.glow}" opacity="0.22"/>
        <circle cx="${cx}" cy="${sunY}" r="${sunR}" fill="${palette.glow}" opacity="0.95"/>
        <ellipse cx="${w * 0.25 + cloudShift}" cy="${h * 0.26}" rx="115" ry="34" fill="#ffffff" opacity="0.35"/>
        <ellipse cx="${w * 0.74 - cloudShift}" cy="${h * 0.22}" rx="132" ry="38" fill="#ffffff" opacity="0.30"/>
        <path d="M 0 ${h * 0.72} L ${w * 0.24} ${h * 0.50} L ${w * 0.48} ${h * 0.68} L ${w * 0.74} ${h * 0.46} L ${w} ${h * 0.70} L ${w} ${h} L 0 ${h} Z" fill="${palette.ink}" opacity="0.52"/>
        <path d="M 0 ${h * 0.80} Q ${w * 0.32} ${h * 0.68} ${w * 0.62} ${h * 0.78} T ${w} ${h * 0.74} L ${w} ${h} L 0 ${h} Z" fill="${palette.ink}" opacity="0.86"/>
      `;
    }
  }
}

export function buildSmartSubjectVectorArt(
  prompt: string,
  width = 1024,
  height = 1024,
  seed = 42,
  styleHint?: string
): string {
  const safeW = Math.max(256, Math.min(2048, Number(width) || 1024));
  const safeH = Math.max(256, Math.min(2048, Number(height) || 1024));
  const lower = normalizePromptText(prompt);
  const effectiveSeed = (seed || 42) + hashPrompt(lower);
  const rand = createPrng(effectiveSeed);
  const palette = detectColorPalette(lower, styleHint);
  const subject = detectSubject(lower);
  const uid = `sv_${effectiveSeed % 999999}`;

  const starsLayer = palette.isNight || subject === 'space' || subject === 'holiday_midautumn' || subject === 'holiday_noel'
    ? renderStars(rand, 42, safeW, safeH)
    : renderStars(rand, 12, safeW, safeH, '#fef9c3');

  const watercolorFilter = /\b(màu nước|watercolor|tranh sơn dầu|oil)\b/.test(`${lower} ${(styleHint || '').toLowerCase()}`)
    ? `<circle cx="${safeW * 0.2}" cy="${safeH * 0.25}" r="${safeW * 0.32}" fill="${palette.secondary}" opacity="0.16"/><circle cx="${safeW * 0.8}" cy="${safeH * 0.75}" r="${safeW * 0.34}" fill="${palette.accent}" opacity="0.14"/>`
    : '';

  const subjectLayer = drawSubjectLayer(subject, lower, palette, rand, safeW, safeH);
  const modifiersLayer = renderModifierOverlays(lower, rand, safeW, safeH);

  // Clean decorative glow frame without dumping ugly raw prompt text over illustrations
  const frameBadge = subject.startsWith('holiday_')
    ? `<rect x="${safeW * 0.14}" y="${safeH * 0.875}" width="${safeW * 0.72}" height="56" rx="28" fill="#0f172a" opacity="0.72"/><text x="${safeW * 0.5}" y="${safeH * 0.91}" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#fef08a">${escapeXmlText(prompt.slice(0, 44))}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${safeW} ${safeH}" width="${safeW}" height="${safeH}">
  <defs>
    <linearGradient id="${uid}_bg" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${palette.bgTop}"/>
      <stop offset="55%" stop-color="${palette.bgMid}"/>
      <stop offset="100%" stop-color="${palette.bgBot}"/>
    </linearGradient>
    <radialGradient id="${uid}_glow" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${safeW}" height="${safeH}" fill="url(#${uid}_bg)"/>
  <rect width="${safeW}" height="${safeH}" fill="url(#${uid}_glow)"/>
  ${watercolorFilter}
  ${starsLayer}
  ${subjectLayer}
  ${modifiersLayer}
  ${frameBadge}
</svg>`.trim();
}

export function applySmartEditToSvg(
  previousSvg: string,
  previousPrompt: string,
  editInstruction: string,
  width = 1024,
  height = 1024,
  seed = 42
): SmartEditResult {
  const cleanEdit = normalizePromptText(editInstruction);
  const combinedPrompt = `${previousPrompt || ''} ${editInstruction || ''}`.trim();
  const safeW = Math.max(256, Math.min(2048, Number(width) || 1024));
  const safeH = Math.max(256, Math.min(2048, Number(height) || 1024));
  const rand = createPrng((seed || 42) + hashPrompt(cleanEdit));

  // If user requests changing the subject or drawing something new, regenerate with merged modifiers
  const asksColorShift = /\b(xanh dương|màu xanh|blue|đỏ|red|hồng|pink|tím|purple|vàng|gold|xanh lá|green|hoàng hôn|sunset|ban đêm|night|tối|rực rỡ|màu nước|watercolor|pastel)\b/.test(cleanEdit);
  const asksOverlay = /\b(sao|star|tuyết|snow|trái tim|tim|heart|cầu vồng|rainbow|vương miện|crown|kính|glasses|pháo hoa|lấp lánh|chữ|text)\b/.test(cleanEdit);

  // If previousSvg exists and is well-formed SVG, we can BOTH mutate previousSvg directly (for pure overlays/color tints/text)
  // OR cleanly re-render with updated palette + original subject + new modifiers so every edit produces an unmistakable visual change.
  const hasValidPrev = typeof previousSvg === 'string' && previousSvg.includes('<svg') && previousSvg.includes('</svg>');

  if (hasValidPrev && (asksColorShift || asksOverlay) && !/\b(vẽ thêm|thay bằng|đổi thành)\b/.test(cleanEdit)) {
    let mutated = previousSvg;
    const overlays: string[] = [];

    if (/\b(xanh dương|màu xanh|blue)\b/.test(cleanEdit)) {
      overlays.push(`<rect width="${safeW}" height="${safeH}" fill="#0ea5e9" opacity="0.26" style="mix-blend-mode:color"/>`);
      overlays.push(`<radialGradient id="editBlue" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.3"/><stop offset="100%" stop-color="#1e3a8a" stop-opacity="0.35"/></radialGradient><rect width="${safeW}" height="${safeH}" fill="url(#editBlue)"/>`);
    } else if (/\b(hồng|pink|pastel)\b/.test(cleanEdit)) {
      overlays.push(`<rect width="${safeW}" height="${safeH}" fill="#f472b6" opacity="0.24"/>`);
    } else if (/\b(hoàng hôn|sunset|rực rỡ|vàng|gold)\b/.test(cleanEdit)) {
      overlays.push(`<linearGradient id="editSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb923c" stop-opacity="0.32"/><stop offset="100%" stop-color="#facc15" stop-opacity="0.2"/></linearGradient><rect width="${safeW}" height="${safeH}" fill="url(#editSun)"/>`);
    } else if (/\b(ban đêm|night|tối)\b/.test(cleanEdit)) {
      overlays.push(`<rect width="${safeW}" height="${safeH}" fill="#0f172a" opacity="0.45"/>`);
      overlays.push(renderStars(rand, 32, safeW, safeH, '#fef08a'));
    } else if (/\b(tím|purple)\b/.test(cleanEdit)) {
      overlays.push(`<rect width="${safeW}" height="${safeH}" fill="#9333ea" opacity="0.26"/>`);
    } else if (/\b(xanh lá|green)\b/.test(cleanEdit)) {
      overlays.push(`<rect width="${safeW}" height="${safeH}" fill="#10b981" opacity="0.24"/>`);
    }

    overlays.push(renderModifierOverlays(cleanEdit, rand, safeW, safeH));

    // Extract quoted text if user asked to add text/caption
    const quoteMatch = editInstruction.match(/["'“”]([^"'“”]{2,40})["'“”]|thêm chữ\s+([^\n,.]{2,40})/i);
    const caption = quoteMatch ? (quoteMatch[1] || quoteMatch[2] || '').trim() : '';
    if (caption) {
      overlays.push(
        `<rect x="${safeW * 0.16}" y="${safeH * 0.85}" width="${safeW * 0.68}" height="62" rx="31" fill="#0f172a" opacity="0.82" stroke="#fde047" stroke-width="3"/><text x="${safeW * 0.5}" y="${safeH * 0.893}" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="800" fill="#ffffff">${escapeXmlText(caption)}</text>`
      );
    }

    if (overlays.join('').trim().length > 0) {
      mutated = mutated.replace(/<\/svg>\s*$/i, `${overlays.join('\n')}\n</svg>`);
      return {
        svgMarkup: mutated,
        summary: `Đã cập nhật tranh theo yêu cầu: "${editInstruction.trim()}".`,
      };
    }
  }

  // Fallback / structural re-render combining original prompt + new edit instruction
  const regenerated = buildSmartSubjectVectorArt(combinedPrompt, safeW, safeH, seed + 17);
  return {
    svgMarkup: regenerated,
    summary: `Đã vẽ lại và chỉnh sửa tác phẩm theo yêu cầu: "${editInstruction.trim()}".`,
  };
}
