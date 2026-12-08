import { ThinkingLevel } from "@google/genai";

export type DiagramCategory = "geometry" | "mindmap" | "science" | "diagram";

export interface GeneratedSvgDiagram {
  svgMarkup: string;
  imageUrl: string;
  fallbackUrl: string;
  title: string;
  category: DiagramCategory;
  aspectRatio: "16:9" | "4:3";
  explanation: string;
}

const RASTER_ART_EXCLUSIONS = [
  "avatar",
  "ảnh đại diện",
  "chân dung",
  "phong cảnh",
  "hoàng hôn",
  "bình minh",
  "anime",
  "chibi",
  "3d cartoon",
  "hoạt hình 3d",
  "siêu thực",
  "photorealistic",
  "tấm thiệp",
  "thiệp chúc mừng",
  "banner quảng cáo",
  "ảnh bìa",
  "poster sự kiện",
  "poster cổ động",
  "áp phích",
  "con mèo",
  "con chó",
  "phi hành gia",
  "thành phố tương lai",
  "cyberpunk",
  "cầu thủ",
  "bóng đá",
  "đá bóng",
  "thủ môn",
  "messi",
  "ronaldo",
  "mbappe",
  "neymar",
  "quang hải",
  "đình bắc",
  "dinh bac",
  "football player",
  "soccer player",
  "vietnam national team",
  "football stadium",
  "ultra hd",
  "4k",
  "realistic",
  "người",
  "chân dung",
  "học sinh",
  "cô giáo",
  "thầy giáo",
  "nhân vật",
  "procreate",
];

const DIAGRAM_MINDMAP_KEYWORDS = [
  "sơ đồ tư duy",
  "so do tu duy",
  "sơ đồ mindmap",
  "mindmap",
  "mind map",
  "vẽ sơ đồ",
  "lập sơ đồ",
  "tạo sơ đồ",
  "sơ đồ cây",
  "sơ đồ nhánh",
  "sơ đồ tóm tắt",
  "sơ đồ quy trình",
  "sơ đồ khối",
  "sơ đồ hệ thống",
  "sơ đồ cấu tạo",
  "sơ đồ thuật toán",
  "lưu đồ",
  "flowchart",
  "sơ đồ bài",
  "sơ đồ kiến thức",
  "sơ đồ học tập",
];

const DIAGRAM_GEOMETRY_KEYWORDS = [
  "tam giác",
  "hình tròn",
  "đường tròn",
  "hình vuông",
  "hình chữ nhật",
  "hình thang",
  "hình bình hành",
  "hình thoi",
  "tứ giác",
  "đa giác",
  "ngũ giác",
  "lục giác",
  "hình chóp",
  "hình lăng trụ",
  "hình hộp",
  "hình lập phương",
  "hình trụ",
  "hình nón",
  "hình cầu",
  "hệ trục tọa độ",
  "trục tọa độ",
  "oxy",
  "đồ thị hàm số",
  "parabol",
  "đường thẳng",
  "tia phân giác",
  "đường cao",
  "trung tuyến",
  "đường trung trực",
  "tiếp tuyến",
  "góc vuông",
  "góc nhọn",
  "góc tù",
  "hình học",
  "elip",
  "vectơ",
  "vector",
];

const DIAGRAM_SCIENCE_KEYWORDS = [
  "mô hình",
  "quang hợp",
  "hô hấp tế bào",
  "tế bào",
  "nguyên tử",
  "phân tử",
  "hạt nhân",
  "electron",
  "bohr",
  "mạch điện",
  "bóng đèn",
  "điện trở",
  "thấu kính",
  "quang học",
  "phản xạ ánh sáng",
  "khúc xạ",
  "vòng tuần hoàn nước",
  "tuần hoàn máu",
  "trái tim",
  "hệ mặt trời",
  "hệ tiêu hóa",
  "hệ hô hấp",
  "hệ thần kinh",
  "chuỗi thức ăn",
  "lưới thức ăn",
  "adn",
  "dna",
  "arn",
  "rna",
  "núi lửa",
  "thí nghiệm",
  "ròng rọc",
  "đòn bẩy",
  "mặt phẳng nghiêng",
  "lực đẩy",
  "trọng lực",
  "từ trường",
  "nam châm",
  "sóng âm",
  "nhiệt kế",
  "chu kỳ",
  "bảng tuần hoàn",
  "cấu tạo lá",
  "cấu tạo hoa",
  "cấu tạo đất",
];

const DRAW_ACTION_VERBS = [
  "vẽ",
  "ve ",
  "minh họa",
  "phác họa",
  "dựng hình",
  "biểu diễn",
  "lập sơ đồ",
  "tạo sơ đồ",
  "thiết kế sơ đồ",
  "mô phỏng",
  "draw",
  "diagram",
  "sketch",
  "illustrate",
];

export function detectDiagramCategory(text: string): DiagramCategory {
  const lower = (text || "").toLowerCase();
  const explicitMindmap = [
    "sơ đồ tư duy",
    "so do tu duy",
    "sơ đồ mindmap",
    "mindmap",
    "mind map",
    "sơ đồ cây",
    "sơ đồ nhánh",
    "sơ đồ tóm tắt",
  ];
  if (explicitMindmap.some((k) => lower.includes(k))) {
    return "mindmap";
  }
  if (DIAGRAM_GEOMETRY_KEYWORDS.some((k) => lower.includes(k))) {
    return "geometry";
  }
  if (DIAGRAM_SCIENCE_KEYWORDS.some((k) => lower.includes(k))) {
    return "science";
  }
  if (DIAGRAM_MINDMAP_KEYWORDS.some((k) => lower.includes(k))) {
    return "mindmap";
  }
  return "diagram";
}

export function isEducationalSvgDiagramRequest(text: string): boolean {
  const lower = (text || "").toLowerCase().trim();
  if (!lower) return false;

  // Explicit slash command
  if (/^\/(vehinh|sodo|diagram|svg)(\s|$)/i.test(lower)) {
    return true;
  }

  // Explicit mindmap / flowchart / structural diagram phrasing always renders SVG
  if (DIAGRAM_MINDMAP_KEYWORDS.some((k) => lower.includes(k))) {
    return true;
  }

  // Check if user explicitly asked for raster art (poster/avatar/photo/anime) without geometry/science terms
  const hasDrawVerb = DRAW_ACTION_VERBS.some((v) => lower.includes(v));
  const hasGeometry = DIAGRAM_GEOMETRY_KEYWORDS.some((k) => lower.includes(k));
  const hasScience = DIAGRAM_SCIENCE_KEYWORDS.some((k) => lower.includes(k));
  const isSvgExplicit = lower.includes("svg") || lower.includes("vector");

  if (isSvgExplicit && (hasDrawVerb || hasGeometry || hasScience || lower.includes("hình") || lower.includes("sơ đồ"))) {
    return true;
  }

  if (hasDrawVerb && (hasGeometry || hasScience)) {
    return true;
  }

  // Never hijack people/player/artistic prompts into science/math diagram path
  if (RASTER_ART_EXCLUSIONS.some((ex) => lower.includes(ex))) {
    return false;
  }

  // "vẽ hình minh họa..." / "hình minh họa khoa học..." / "vẽ hình ..." unless artistic photo
  if (
    hasDrawVerb &&
    (lower.includes("hình minh họa") ||
      lower.includes("hình học") ||
      lower.includes("sơ đồ") ||
      lower.includes("mô hình") ||
      lower.includes("biểu đồ"))
  ) {
    return true;
  }

  // Bare "vẽ hình ..." when NOT matching raster photo/poster themes
  if (
    /^(hãy\s+)?(vẽ\s+hình|vẽ\s+đồ\s+thị|vẽ\s+mô\s+hình|vẽ\s+sơ\s+đồ)/i.test(lower) &&
    !RASTER_ART_EXCLUSIONS.some((ex) => lower.includes(ex))
  ) {
    return true;
  }

  return false;
}

function escapeXmlSafe(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function sanitizeSvgMarkup(rawSvg: string, defaultWidth = 960, defaultHeight = 640): string {
  let cleaned = (rawSvg || "")
    .replace(/```(?:svg|xml|html)?/gi, "")
    .replace(/```/g, "")
    .trim();

  const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
  if (match) {
    cleaned = match[0];
  } else {
    const startIdx = cleaned.search(/<svg\b/i);
    if (startIdx === -1) return "";
    cleaned = cleaned.slice(startIdx).replace(/<[^>]*$/, "").trim() + "\n</svg>";
  }

  // Strip dangerous tags completely
  cleaned = cleaned
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<script[^>]*\/>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?<\/embed>/gi, "")
    .replace(/<applet[\s\S]*?<\/applet>/gi, "")
    .replace(/<link[^>]*>/gi, "")
    .replace(/<meta[^>]*>/gi, "");

  // Strip inline JS event handlers (onmouseover, onload, onclick, etc.)
  cleaned = cleaned.replace(/\s+on[a-zA-Z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Strip unsafe URIs (javascript:, vbscript:, data:text/html, external URLs in href/xlink:href/src)
  cleaned = cleaned.replace(
    /\s+(?:xlink:)?(?:href|src)\s*=\s*(?:"\s*(?:javascript:|vbscript:|data:text\/html|https?:\/\/|\/\/)[^"]*"|'\s*(?:javascript:|vbscript:|data:text\/html|https?:\/\/|\/\/)[^']*')/gi,
    ""
  );
  cleaned = cleaned.replace(/url\(\s*['"]?\s*(?:javascript:|https?:\/\/|\/\/)[^)]*\)/gi, "none");

  // Ensure opening <svg> has xmlns and viewBox
  const openTagMatch = cleaned.match(/^<svg([^>]*)>/i);
  if (!openTagMatch) return "";
  let attrs = openTagMatch[1] || "";

  if (!/\bxmlns\s*=/i.test(attrs)) {
    attrs += ' xmlns="http://www.w3.org/2000/svg"';
  }
  if (!/\bviewBox\s*=/i.test(attrs)) {
    attrs += ` viewBox="0 0 ${defaultWidth} ${defaultHeight}"`;
  }
  if (!/\bwidth\s*=/i.test(attrs)) {
    attrs += ` width="${defaultWidth}"`;
  }
  if (!/\bheight\s*=/i.test(attrs)) {
    attrs += ` height="${defaultHeight}"`;
  }

  cleaned = cleaned.replace(/^<svg[^>]*>/i, `<svg${attrs}>`);

  // Escape unescaped bare ampersands so SVG XML never fails to parse
  cleaned = cleaned.replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g, "&amp;");

  // Ensure crisp white background if root doesn't immediately define a full-canvas rect
  const hasFullBgRect = new RegExp(
    `<svg[^>]*>\\s*(?:<!--[\\s\\S]*?-->\\s*)*(?:<defs>[\\s\\S]*?<\\/defs>\\s*)?<rect[^>]*\\bwidth\\s*=\\s*["'](?:100%|${defaultWidth}|768|896|960|1000|1024|1152|1200|1344)["'][^>]*>`,
    "i"
  ).test(cleaned);
  if (!hasFullBgRect) {
    cleaned = cleaned.replace(
      /^(<svg[^>]*>)/i,
      `$1\n  <rect x="0" y="0" width="100%" height="100%" rx="20" fill="#ffffff"/>`
    );
  }

  return cleaned;
}

export function encodeSvgDataUrl(svgMarkup: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
}

export function buildFallbackDiagramSvg(
  topic: string,
  category: DiagramCategory,
  subject = "Tổng hợp",
  grade = "Lớp 9"
): string {
  const safeTopic = escapeXmlSafe((topic || "Hình minh họa học tập").slice(0, 68));
  const safeMeta = escapeXmlSafe(`${subject} · ${grade}`);

  const lower = (topic || "").toLowerCase();

  if (category === "geometry") {
    if (/\b(đường tròn|hình tròn|tiếp tuyến|nội tiếp|ngoại tiếp)\b/.test(lower)) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <pattern id="geoGridCircle" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="36" y="88" width="888" height="496" rx="16" fill="url(#geoGridCircle)" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="480" y="44" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${safeTopic}</text>
  <text x="480" y="68" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="600" fill="#64748b">${safeMeta} · Hình học đường tròn Max10</text>
  <circle cx="380" cy="340" r="155" fill="#e0f2fe" fill-opacity="0.35" stroke="#0284c7" stroke-width="3.5"/>
  <line x1="225" y1="340" x2="535" y2="340" stroke="#0f172a" stroke-width="2" stroke-dasharray="6,5"/>
  <line x1="380" y1="340" x2="490" y2="230" stroke="#e11d48" stroke-width="2.5"/>
  <line x1="370" y1="110" x2="610" y2="350" stroke="#059669" stroke-width="3"/>
  <circle cx="380" cy="340" r="5" fill="#0f172a"/>
  <circle cx="490" cy="230" r="5" fill="#e11d48"/>
  <text x="362" y="364" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="19" font-weight="800" fill="#0f172a">O</text>
  <text x="502" y="220" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="19" font-weight="800" fill="#e11d48">M</text>
  <text x="442" y="298" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="16" font-weight="700" fill="#e11d48">R</text>
  <rect x="615" y="130" width="275" height="126" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="635" y="162" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="800" fill="#0284c7">Ghi chú đường tròn (O; R):</text>
  <text x="635" y="190" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" fill="#334155">• Tiếp tuyến tại M vuông góc OM</text>
  <text x="635" y="214" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" fill="#334155">• Chu vi C = 2πR</text>
  <text x="635" y="238" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" fill="#334155">• Diện tích S = πR²</text>
</svg>`;
    }
    if (/\b(parabol|hệ trục|oxy|đồ thị hàm số|hàm số)\b/.test(lower)) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <pattern id="geoGridOxy" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="36" y="88" width="888" height="496" rx="16" fill="url(#geoGridOxy)" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="480" y="44" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${safeTopic}</text>
  <text x="480" y="68" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-weight="600" fill="#64748b">${safeMeta} · Đồ thị tọa độ Oxy</text>
  <line x1="160" y1="430" x2="760" y2="430" stroke="#0f172a" stroke-width="2.5"/>
  <line x1="460" y1="120" x2="460" y2="540" stroke="#0f172a" stroke-width="2.5"/>
  <path d="M 275 160 Q 460 700 645 160" fill="none" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
  <line x1="250" y1="365" x2="670" y2="205" stroke="#e11d48" stroke-width="3"/>
  <circle cx="460" cy="430" r="5" fill="#0f172a"/>
  <text x="472" y="452" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="17" font-weight="800" fill="#0f172a">O</text>
  <text x="745" y="454" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="17" font-weight="800" fill="#0f172a">x</text>
  <text x="474" y="138" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="17" font-weight="800" fill="#0f172a">y</text>
</svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <pattern id="geoGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="36" y="88" width="888" height="496" rx="16" fill="url(#geoGrid)" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="480" y="44" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${safeTopic}</text>
  <text x="480" y="68" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="600" fill="#64748b">${safeMeta} · Hình học trực quan Max10</text>
  <polygon points="220,490 220,170 700,490" fill="#e0f2fe" fill-opacity="0.45" stroke="#0284c7" stroke-width="3.5" stroke-linejoin="round"/>
  <line x1="220" y1="490" x2="368" y2="269" stroke="#e11d48" stroke-width="2.5" stroke-dasharray="7,5"/>
  <polyline points="220,464 246,464 246,490" fill="none" stroke="#0f172a" stroke-width="2"/>
  <polyline points="354,288 372,300 385,281" fill="none" stroke="#e11d48" stroke-width="2"/>
  <circle cx="220" cy="490" r="5" fill="#0f172a"/>
  <circle cx="220" cy="170" r="5" fill="#0f172a"/>
  <circle cx="700" cy="490" r="5" fill="#0f172a"/>
  <circle cx="368" cy="269" r="4.5" fill="#e11d48"/>
  <text x="195" y="512" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#0f172a">A</text>
  <text x="200" y="156" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#0f172a">B</text>
  <text x="716" y="505" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#0f172a">C</text>
  <text x="380" y="254" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="18" font-weight="800" fill="#e11d48">H</text>
  <rect x="610" y="120" width="275" height="120" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="630" y="152" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#0284c7">Ghi chú hình học:</text>
  <text x="630" y="180" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#334155">• Góc A = 90° (ký hiệu góc vuông)</text>
  <text x="630" y="205" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#334155">• AH là đường cao kẻ từ A xuống BC</text>
  <text x="630" y="228" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#334155">• Định lý Pytago: BC² = AB² + AC²</text>
</svg>`;
  }

  if (category === "science") {
    if (/\b(nguyên tử|electron|bohr|hạt nhân)\b/.test(lower)) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="32" y="84" width="896" height="520" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="480" y="42" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${safeTopic}</text>
  <text x="480" y="66" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-weight="600" fill="#64748b">${safeMeta} · Mô hình nguyên tử Bohr</text>
  <ellipse cx="480" cy="340" rx="230" ry="86" transform="rotate(30 480 340)" fill="none" stroke="#0284c7" stroke-width="3" stroke-dasharray="8,5"/>
  <ellipse cx="480" cy="340" rx="230" ry="86" transform="rotate(-30 480 340)" fill="none" stroke="#7c3aed" stroke-width="3" stroke-dasharray="8,5"/>
  <ellipse cx="480" cy="340" rx="230" ry="86" transform="rotate(90 480 340)" fill="none" stroke="#059669" stroke-width="3" stroke-dasharray="8,5"/>
  <circle cx="480" cy="340" r="34" fill="#ef4444" stroke="#991b1b" stroke-width="3"/>
  <text x="480" y="346" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="16" font-weight="800" fill="#ffffff">+p, n</text>
  <circle cx="678" cy="248" r="12" fill="#0284c7"/>
  <circle cx="282" cy="432" r="12" fill="#0284c7"/>
  <circle cx="480" cy="110" r="12" fill="#059669"/>
  <circle cx="660" cy="445" r="12" fill="#7c3aed"/>
  <text x="698" y="252" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#0369a1">Electron (-)</text>
  <text x="530" y="346" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#b91c1c">Hạt nhân (+)</text>
</svg>`;
    }
    if (/\b(quang hợp|lục lạp|cấu tạo lá)\b/.test(lower)) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <marker id="photoArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/>
    </marker>
  </defs>
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="32" y="84" width="896" height="520" rx="18" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="1.5"/>
  <text x="480" y="42" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${safeTopic}</text>
  <text x="480" y="66" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-weight="600" fill="#64748b">${safeMeta} · Sơ đồ quá trình quang hợp</text>
  <circle cx="155" cy="175" r="46" fill="#fde047" stroke="#f59e0b" stroke-width="3"/>
  <text x="155" y="248" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#b45309">Ánh sáng Mặt Trời</text>
  <ellipse cx="480" cy="340" rx="170" ry="96" fill="#22c55e" stroke="#15803d" stroke-width="4"/>
  <text x="480" y="335" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="20" font-weight="800" fill="#ffffff">LỤC LẠP (DIỆP LỤC)</text>
  <text x="480" y="364" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="13" font-weight="600" fill="#dcfce7">6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</text>
  <line x1="215" y1="205" x2="345" y2="278" stroke="#f59e0b" stroke-width="3.5" marker-end="url(#photoArr)"/>
  <rect x="80" y="320" width="160" height="72" rx="14" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
  <text x="160" y="362" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="15" font-weight="800" fill="#0369a1">CO₂ &amp; Nước (H₂O)</text>
  <line x1="245" y1="355" x2="302" y2="355" stroke="#0284c7" stroke-width="3" marker-end="url(#photoArr)"/>
  <rect x="720" y="310" width="170" height="84" rx="14" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="805" y="346" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="15" font-weight="800" fill="#92400e">Chất hữu cơ</text>
  <text x="805" y="372" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="14" font-weight="700" fill="#b45309">&amp; Khí O₂</text>
  <line x1="654" y1="352" x2="712" y2="352" stroke="#0284c7" stroke-width="3" marker-end="url(#photoArr)"/>
</svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <defs>
    <marker id="sciArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/>
    </marker>
  </defs>
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="32" y="84" width="896" height="520" rx="18" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="480" y="42" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#0f172a">${safeTopic}</text>
  <text x="480" y="66" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" font-weight="600" fill="#64748b">${safeMeta} · Mô hình khoa học trực quan</text>
  <rect x="85" y="170" width="210" height="120" rx="16" fill="#ecfdf5" stroke="#059669" stroke-width="2.5"/>
  <text x="190" y="222" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="17" font-weight="800" fill="#065f46">1. Đầu vào / Tác nhân</text>
  <text x="190" y="252" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#047857">Năng lượng &amp; Thành phần</text>
  <line x1="295" y1="230" x2="365" y2="230" stroke="#0284c7" stroke-width="3" marker-end="url(#sciArrow)"/>
  <circle cx="480" cy="230" r="102" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
  <text x="480" y="222" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="18" font-weight="800" fill="#0369a1">CƠ CHẾ CHÍNH</text>
  <text x="480" y="250" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#0c4a6e">Biến đổi &amp; Tương tác</text>
  <line x1="585" y1="230" x2="655" y2="230" stroke="#0284c7" stroke-width="3" marker-end="url(#sciArrow)"/>
  <rect x="665" y="170" width="210" height="120" rx="16" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
  <text x="770" y="222" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="17" font-weight="800" fill="#92400e">3. Kết quả / Sản phẩm</text>
  <text x="770" y="252" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#b45309">Ứng dụng thực tiễn</text>
  <rect x="85" y="385" width="790" height="165" rx="16" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="115" y="425" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="800" fill="#0f172a">Tóm tắt quy luật cốt lõi</text>
  <text x="115" y="460" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="14" fill="#334155">• Quan sát hướng mũi tên để hiểu trình tự biến đổi vật chất và năng lượng.</text>
  <text x="115" y="492" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="14" fill="#334155">• Đối chiếu các đại lượng đặc trưng và điều kiện xảy ra hiện tượng.</text>
  <text x="115" y="524" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="14" fill="#334155">• Ghi nhớ từ khóa trọng tâm để trả lời nhanh bài tập tự luận &amp; trắc nghiệm.</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
  <rect width="960" height="640" rx="20" fill="#ffffff"/>
  <rect x="24" y="24" width="912" height="592" rx="18" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <path d="M 480 320 C 370 320 320 175 235 175" fill="none" stroke="#0284c7" stroke-width="4"/>
  <path d="M 480 320 C 590 320 640 175 725 175" fill="none" stroke="#7c3aed" stroke-width="4"/>
  <path d="M 480 320 C 370 320 320 470 235 470" fill="none" stroke="#059669" stroke-width="4"/>
  <path d="M 480 320 C 590 320 640 470 725 470" fill="none" stroke="#e11d48" stroke-width="4"/>
  <rect x="355" y="268" width="250" height="104" rx="22" fill="#0f172a"/>
  <text x="480" y="314" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="17" font-weight="800" fill="#ffffff">${safeTopic.slice(0, 26)}</text>
  <text x="480" y="344" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="12" font-weight="600" fill="#38bdf8">${safeMeta}</text>
  <rect x="65" y="125" width="225" height="98" rx="16" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
  <text x="177" y="165" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="800" fill="#0369a1">1. Khái niệm trọng tâm</text>
  <text x="177" y="193" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#0c4a6e">Định nghĩa &amp; Bản chất</text>
  <rect x="670" y="125" width="225" height="98" rx="16" fill="#f3e8ff" stroke="#7c3aed" stroke-width="2.5"/>
  <text x="782" y="165" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="800" fill="#6d28d9">2. Quy tắc &amp; Công thức</text>
  <text x="782" y="193" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#4c1d95">Dạng chuẩn cần ghi nhớ</text>
  <rect x="65" y="420" width="225" height="98" rx="16" fill="#ecfdf5" stroke="#059669" stroke-width="2.5"/>
  <text x="177" y="460" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="800" fill="#047857">3. Ví dụ vận dụng</text>
  <text x="177" y="488" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#065f46">Các bước giải chi tiết</text>
  <rect x="670" y="420" width="225" height="98" rx="16" fill="#ffe4e6" stroke="#e11d48" stroke-width="2.5"/>
  <text x="782" y="460" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="16" font-weight="800" fill="#be123c">4. Lưu ý tránh bẫy</text>
  <text x="782" y="488" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="13" fill="#881337">Điều kiện &amp; Sai lầm thường gặp</text>
</svg>`;
}

export async function generateGeminiEducationalSvg(params: {
  prompt: string;
  subject?: string;
  grade?: string;
  category?: DiagramCategory;
  generateWithGemini: (req: { contents: any; config?: any }) => Promise<any>;
}): Promise<GeneratedSvgDiagram> {
  const prompt = (params.prompt || "Sơ đồ học tập").trim();
  const subject = (params.subject || "Tổng hợp").trim();
  const grade = (params.grade || "Lớp 9").trim();
  const category = params.category || detectDiagramCategory(prompt);

  const categoryDirectives: Record<DiagramCategory, string> = {
    geometry: `CHUYÊN ĐỀ HÌNH HỌC & ĐỒ THỊ TOÁN HỌC:
- Tính toán tọa độ hình học CHÍNH XÁC theo toán học (tỉ lệ cạnh, góc vuông, tiếp tuyến, giao điểm, đường cao, đường tròn nội/ngoại tiếp).
- Dùng nền lưới nhẹ (pattern grid màu #f1f5f9 hoặc nền trắng sạch #ffffff), đường nét sắc mảnh/đậm rõ ràng (#0f172a hoặc #0284c7 stroke-width="2.5" đến "3.5").
- Nét khuất (hình không gian như hình chóp, lăng trụ, hình hộp, hình trụ) BẮT BUỘC dùng stroke-dasharray="6,5".
- Ký hiệu góc vuông bằng ô vuông nhỏ chuẩn xác; ký hiệu cung góc bằng <path> cung tròn + nhãn độ (ví dụ 90°, 60°, α).
- Chấm tròn nhỏ tại các đỉnh (<circle r="4"/>) và đặt chữ tên đỉnh (A, B, C, O, H, M...) cách cạnh/đỉnh 14–18px để KHÔNG BAO GIỜ đè lên đoạn thẳng.
- Đặt một khung "Thông số & Công thức" gọn ở góc phải hoặc cạnh dưới.`,

    mindmap: `CHUYÊN ĐỀ SƠ ĐỒ TƯ DUY & SƠ ĐỒ HỌC TẬP (MINDMAP / FLOWCHART):
- Đặt nút Trung tâm nổi bật ở giữa (x=480, y=320) hoặc tiêu đề phía trên.
- Tỏa ra 4 đến 6 nhánh chính đối xứng trái/phải hoặc trên/dưới bằng đường cong Bezier mượt (<path d="M ... C ..." fill="none" stroke-width="4"/>).
- Mỗi nhánh có mã màu phân biệt rõ ràng (#0284c7, #059669, #7c3aed, #e11d48, #d97706) kèm 2-3 ý con súc tích (mỗi dòng tối đa 22-28 ký tự để không tràn khung!).
- Dùng hộp bo góc (<rect rx="14"/>) vừa vặn với độ dài chữ tiếng Việt.`,

    science: `CHUYÊN ĐỀ MÔ HÌNH KHOA HỌC & THÍ NGHIỆM (VẬT LÝ / HÓA HỌC / SINH HỌC / ĐỊA LÝ):
- Vẽ các hình khối biểu trưng khoa học trực quan, đúng bản chất (VD: quỹ đạo electron + hạt nhân proton/neutron cho nguyên tử; lục lạp, ánh sáng mặt trời, CO2/H2O -> Glucose + O2 cho quang hợp; ký hiệu nguồn điện, công tắc, bóng đèn, ampe kế chuẩn cho mạch điện; đám mây, mưa, bốc hơi cho vòng tuần hoàn nước).
- Dùng mũi tên có đầu nhọn (<marker id="arrow" ...>) chỉ hướng tác động / dòng chảy / tia sáng.
- Ghi nhãn chú thích tiếng Việt rõ ràng nối bằng đường chỉ dẫn mảnh tới từng bộ phận + hộp Chú giải (Legend) sạch sẽ.`,

    diagram: `CHUYÊN ĐỀ HÌNH MINH HỌA & SƠ ĐỒ TRỰC QUAN:
- Sắp xếp bố cục cân đối trong khung viewBox="0 0 960 640", chia vùng Tiêu đề, Vùng Minh họa trung tâm và Vùng Chú thích/Tóm tắt.
- Sử dụng màu sắc hài hòa, độ tương phản cao trên nền sáng (#ffffff / #f8fafc), mũi tên và đường nối rõ ràng.`,
  };

  const systemInstruction = `Bạn là chuyên gia thiết kế Đồ họa Vector Giáo dục (SVG Architect) của Max10 AI.
Nhiệm vụ: Tạo MỘT mã <svg> hoàn chỉnh, sắc nét, khoa học, trực quan và chuẩn xác 100% theo yêu cầu của học sinh.

QUY TẮC BẮT BUỘC VỀ MÃ SVG:
1. Thẻ gốc BẮT BUỘC là: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
2. Nền SVG sáng, sạch sẽ (có <rect x="0" y="0" width="960" height="640" rx="20" fill="#ffffff"/> ở ngay đầu), font chữ hiện đại: font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", chữ tiếng Việt có dấu chuẩn xác 100%, không lỗi font, không cắt chữ, không chồng chữ lên nhau.
3. TUYỆT ĐỐI KHÔNG dùng <script>, <foreignObject>, sự kiện onclick/onload, hay URL ảnh bên ngoài. Chỉ dùng hình học vector SVG thuần (<rect>, <circle>, <ellipse>, <line>, <polyline>, <polygon>, <path>, <text>, <tspan>, <g>, <defs>, <linearGradient>, <marker>, <pattern>).
4. Căn lề an toàn: mọi hình vẽ và chữ nằm trọn trong vùng x: [36..924], y: [30..610]. Luôn đặt tiêu đề chính rõ ràng ở phía trên (y ≈ 42) và chú thích gọn gàng.
5. ${categoryDirectives[category]}

ĐỊNH DẠNG TRẢ VỀ:
- Trước tiên xuất ra trọn vẹn khối <svg ...>...</svg>.
- Ngay sau thẻ đóng </svg>, viết thêm một đoạn giải thích ngắn gọn bằng tiếng Việt (3-4 gạch đầu dòng, KHÔNG dùng thẻ HTML/SVG trong phần chữ) để học sinh dễ hiểu hình vẽ.`;

  const userPrompt = `Yêu cầu vẽ của học sinh (${grade}, môn ${subject}): "${prompt}"
Hãy thiết kế hình vẽ SVG sắc nét, trực quan, đúng kiến thức nhất ngay bây giờ.`;

  let rawOutput = "";
  try {
    const res: any = await Promise.race([
      params.generateWithGemini({
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("SVG diagram timeout 9s")), 9000)),
    ]);
    rawOutput = String(res?.text || "");
  } catch (err) {
    console.warn("Gemini SVG generation error, activating structured SVG fallback:", err);
  }

  const sanitizedSvg = sanitizeSvgMarkup(rawOutput, 960, 640);
  const svgMarkup = sanitizedSvg || buildFallbackDiagramSvg(prompt, category, subject, grade);

  // Extract optional Vietnamese explanation written after </svg>
  let explanation = "";
  if (sanitizedSvg && rawOutput) {
    const endIdx = rawOutput.toLowerCase().lastIndexOf("</svg>");
    if (endIdx !== -1) {
      explanation = rawOutput
        .slice(endIdx + 6)
        .replace(/```/g, "")
        .trim();
    }
  }

  if (!explanation) {
    const labelMap: Record<DiagramCategory, string> = {
      geometry: "Hình minh họa hình học trực quan",
      mindmap: "Sơ đồ tư duy hệ thống kiến thức",
      science: "Mô hình khoa học trực quan",
      diagram: "Sơ đồ & hình minh họa học tập",
    };
    explanation = `**Max10 AI** đã dựng xong **${labelMap[category]}** cho yêu cầu *"${prompt}"*. Bạn có thể bấm **Phóng to** để quan sát chi tiết hoặc **Tải ảnh xuống** về máy để ôn tập nhé!`;
  }

  const imageUrl = encodeSvgDataUrl(svgMarkup);
  return {
    svgMarkup,
    imageUrl,
    fallbackUrl: imageUrl,
    title: prompt.slice(0, 80),
    category,
    aspectRatio: "16:9",
    explanation,
  };
}
