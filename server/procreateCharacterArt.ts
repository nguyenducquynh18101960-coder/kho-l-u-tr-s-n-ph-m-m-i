export interface PlayerThemeProfile {
  displayName: string;
  jerseyPrimary: string;
  jerseySecondary: string;
  jerseyAccent: string;
  shortsColor: string;
  socksColor: string;
  skinBase: string;
  skinHighlight: string;
  skinShadow: string;
  hairColor: string;
  hairStyle: "spiky" | "swept" | "long" | "short_fade";
  jerseyNumber: string;
  hasStarCrest: boolean;
  pose: "kick" | "celebrate" | "goalkeeper";
}

function escapeXml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function isPersonOrPlayerPrompt(text: string): boolean {
  const lower = (text || "").toLowerCase();
  return [
    "cầu thủ",
    "cau thu",
    "đá bóng",
    "da bong",
    "bóng đá",
    "bong da",
    "thủ môn",
    "thu mon",
    "tiền đạo",
    "football player",
    "soccer player",
    "goalkeeper",
    "striker",
    "athlete",
    "celebrating a goal",
    "packed football stadium",
    "vietnam national team",
    "đội tuyển việt nam",
    "tuyển việt nam",
    "messi",
    "ronaldo",
    "cr7",
    "mbappe",
    "neymar",
    "haaland",
    "yamal",
    "đình bắc",
    "dinh bac",
    "quang hải",
    "quang hai",
    "công phượng",
    "cong phuong",
    "xuân son",
    "xuan son",
    "tiến linh",
    "tien linh",
    "văn lâm",
    "van lam",
    "người",
    "con người",
    "chân dung",
    "portrait",
    "realistic face",
    "cô gái",
    "chàng trai",
    "cô giáo",
    "thầy giáo",
    "học sinh",
    "nữ sinh",
    "nam sinh",
    "bạn nam",
    "bạn nữ",
    "em bé",
    "bác sĩ",
    "ca sĩ",
    "anh hùng",
    "nhân vật",
  ].some((k) => lower.includes(k));
}

export function isFootballPlayerPrompt(text: string): boolean {
  const lower = (text || "").toLowerCase();
  return [
    "cầu thủ",
    "cau thu",
    "đá bóng",
    "da bong",
    "bóng đá",
    "bong da",
    "thủ môn",
    "thu mon",
    "tiền đạo",
    "football player",
    "soccer player",
    "goalkeeper",
    "striker",
    "celebrating a goal",
    "packed football stadium",
    "football stadium",
    "vietnam national team",
    "messi",
    "ronaldo",
    "cr7",
    "mbappe",
    "neymar",
    "haaland",
    "yamal",
    "đình bắc",
    "dinh bac",
    "quang hải",
    "quang hai",
    "công phượng",
    "cong phuong",
    "xuân son",
    "xuan son",
    "tiến linh",
    "tien linh",
    "văn lâm",
    "van lam",
    "sút bóng",
    "ghi bàn",
  ].some((k) => lower.includes(k));
}

export function hasComplexCustomScene(text: string): boolean {
  const lower = (text || "").toLowerCase();
  return [
    "vũ trụ",
    "sao hỏa",
    "mặt trăng",
    "rồng",
    "phù thủy",
    "dưới biển",
    "đại dương",
    "anime",
    "cyberpunk",
    "robot",
    "tuyết",
    "rừng",
    "cưỡi",
    "bay",
    "chiến đấu",
  ].some((k) => lower.includes(k));
}

function resolvePlayerProfile(prompt: string): PlayerThemeProfile {
  const lower = (prompt || "").toLowerCase();

  const isVietnamTeam =
    lower.includes("việt nam") ||
    lower.includes("viet nam") ||
    lower.includes("vietnam") ||
    lower.includes("vietnamese") ||
    lower.includes("đình bắc") ||
    lower.includes("dinh bac") ||
    lower.includes("quang hải") ||
    lower.includes("quang hai") ||
    lower.includes("xuân son") ||
    lower.includes("xuan son") ||
    lower.includes("công phượng") ||
    lower.includes("cong phuong") ||
    lower.includes("tiến linh") ||
    lower.includes("tien linh") ||
    /\bvn\b/.test(lower);

  const isCelebrating =
    lower.includes("ăn mừng") ||
    lower.includes("celebrat") ||
    lower.includes("goal") ||
    lower.includes("ghi bàn") ||
    lower.includes("siu") ||
    lower.includes("cúp") ||
    lower.includes("vô địch");

  let profile: PlayerThemeProfile = {
    displayName: isVietnamTeam ? "Tuyển Thủ Việt Nam" : "Cầu Thủ Max10",
    jerseyPrimary: "#dc2626",
    jerseySecondary: "#991b1b",
    jerseyAccent: "#facc15",
    shortsColor: "#b91c1c",
    socksColor: "#dc2626",
    skinBase: "#ebb791",
    skinHighlight: "#fad2b4",
    skinShadow: "#c98b63",
    hairColor: "#17171b",
    hairStyle: "short_fade",
    jerseyNumber: "10",
    hasStarCrest: isVietnamTeam,
    pose:
      lower.includes("thủ môn") || lower.includes("bắt bóng") || lower.includes("goalkeeper")
        ? "goalkeeper"
        : isCelebrating
        ? "celebrate"
        : "kick",
  };

  if (lower.includes("đình bắc") || lower.includes("dinh bac")) {
    profile = {
      ...profile,
      displayName: "Nguyễn Đình Bắc",
      jerseyPrimary: "#dc2626",
      jerseySecondary: "#881337",
      jerseyAccent: "#fde047",
      shortsColor: "#991b1b",
      socksColor: "#dc2626",
      skinBase: "#eab48d",
      skinHighlight: "#fcd3b6",
      skinShadow: "#c4845a",
      hairColor: "#141418",
      hairStyle: "short_fade",
      jerseyNumber: "7",
      hasStarCrest: true,
      pose: lower.includes("sút") || lower.includes("kick") ? "kick" : "celebrate",
    };
  } else if (lower.includes("messi")) {
    profile = {
      ...profile,
      displayName: "Lionel Messi",
      jerseyPrimary: "#38bdf8",
      jerseySecondary: "#ffffff",
      jerseyAccent: "#0284c7",
      shortsColor: "#0f172a",
      socksColor: "#38bdf8",
      skinBase: "#f5cba7",
      skinHighlight: "#ffe1c7",
      skinShadow: "#d49a73",
      hairColor: "#3b271c",
      hairStyle: "swept",
      jerseyNumber: "10",
      hasStarCrest: false,
    };
  } else if (lower.includes("ronaldo") || lower.includes("cr7")) {
    profile = {
      ...profile,
      displayName: "Cristiano Ronaldo",
      jerseyPrimary: "#b91c1c",
      jerseySecondary: "#15803d",
      jerseyAccent: "#fde047",
      shortsColor: "#14532d",
      socksColor: "#b91c1c",
      skinBase: "#ebb58c",
      skinHighlight: "#ffd5b5",
      skinShadow: "#c98b60",
      hairColor: "#18181b",
      hairStyle: "short_fade",
      jerseyNumber: "7",
      hasStarCrest: false,
      pose: lower.includes("đá") || lower.includes("sút") || lower.includes("kick") ? "kick" : "celebrate",
    };
  } else if (lower.includes("mbappe")) {
    profile = {
      ...profile,
      displayName: "Kylian Mbappé",
      jerseyPrimary: "#1d4ed8",
      jerseySecondary: "#1e3a8a",
      jerseyAccent: "#f8fafc",
      shortsColor: "#1e3a8a",
      socksColor: "#dc2626",
      skinBase: "#a96e4b",
      skinHighlight: "#c98e6b",
      skinShadow: "#7a492c",
      hairColor: "#111827",
      hairStyle: "short_fade",
      jerseyNumber: "9",
      hasStarCrest: false,
    };
  } else if (lower.includes("neymar")) {
    profile = {
      ...profile,
      displayName: "Neymar Jr",
      jerseyPrimary: "#facc15",
      jerseySecondary: "#16a34a",
      jerseyAccent: "#15803d",
      shortsColor: "#1d4ed8",
      socksColor: "#f8fafc",
      skinBase: "#dfaa82",
      skinHighlight: "#f5c9a6",
      skinShadow: "#ba815a",
      hairColor: "#27272a",
      hairStyle: "spiky",
      jerseyNumber: "10",
      hasStarCrest: false,
    };
  } else if (lower.includes("haaland")) {
    profile = {
      ...profile,
      displayName: "Erling Haaland",
      jerseyPrimary: "#7dd3fc",
      jerseySecondary: "#0284c7",
      jerseyAccent: "#ffffff",
      shortsColor: "#ffffff",
      socksColor: "#7dd3fc",
      skinBase: "#fae0ca",
      skinHighlight: "#fff1e4",
      skinShadow: "#e0b394",
      hairColor: "#eab308",
      hairStyle: "swept",
      jerseyNumber: "9",
      hasStarCrest: false,
    };
  } else if (lower.includes("quang hải") || lower.includes("quang hai")) {
    profile = { ...profile, displayName: "Nguyễn Quang Hải", jerseyNumber: "19", hasStarCrest: true };
  } else if (lower.includes("xuân son") || lower.includes("xuan son")) {
    profile = { ...profile, displayName: "Nguyễn Xuân Son", jerseyNumber: "12", hasStarCrest: true };
  } else if (lower.includes("công phượng") || lower.includes("cong phuong")) {
    profile = { ...profile, displayName: "Nguyễn Công Phượng", jerseyNumber: "10", hasStarCrest: true };
  } else if (lower.includes("tiến linh") || lower.includes("tien linh")) {
    profile = { ...profile, displayName: "Nguyễn Tiến Linh", jerseyNumber: "22", hasStarCrest: true };
  }

  // Override jersey color if user explicitly specifies (Vietnamese & English)
  if (lower.includes("áo đỏ") || lower.includes("red jersey") || lower.includes("red kit")) {
    profile.jerseyPrimary = "#dc2626";
    profile.jerseySecondary = "#881337";
    profile.jerseyAccent = "#fde047";
    profile.shortsColor = "#991b1b";
    profile.socksColor = "#dc2626";
  } else if (
    lower.includes("áo xanh dương") ||
    lower.includes("áo xanh biển") ||
    lower.includes("áo xanh") ||
    lower.includes("blue jersey")
  ) {
    profile.jerseyPrimary = "#2563eb";
    profile.jerseySecondary = "#1e40af";
    profile.shortsColor = "#1e3a8a";
    profile.socksColor = "#2563eb";
  } else if (lower.includes("áo trắng") || lower.includes("white jersey")) {
    profile.jerseyPrimary = "#f8fafc";
    profile.jerseySecondary = "#cbd5e1";
    profile.jerseyAccent = isVietnamTeam ? "#dc2626" : "#eab308";
    profile.shortsColor = "#f1f5f9";
    profile.socksColor = "#e2e8f0";
  } else if (lower.includes("áo vàng") || lower.includes("yellow jersey")) {
    profile.jerseyPrimary = "#eab308";
    profile.jerseySecondary = "#ca8a04";
    profile.jerseyAccent = "#0f172a";
    profile.shortsColor = "#1e3a8a";
  } else if (lower.includes("áo tím") || lower.includes("purple jersey")) {
    profile.jerseyPrimary = "#7c3aed";
    profile.jerseySecondary = "#5b21b6";
  } else if (lower.includes("áo đen") || lower.includes("black jersey")) {
    profile.jerseyPrimary = "#1e293b";
    profile.jerseySecondary = "#0f172a";
    profile.jerseyAccent = "#38bdf8";
    profile.shortsColor = "#0f172a";
  }

  if (profile.pose === "goalkeeper") {
    profile.jerseyPrimary = "#10b981";
    profile.jerseySecondary = "#047857";
    profile.jerseyAccent = "#fef08a";
    profile.shortsColor = "#064e3b";
    profile.jerseyNumber = "1";
  }

  const numMatch = prompt.match(/(?:số|ao so|number|no\.?|#)\s*(\d{1,2})/i);
  if (numMatch?.[1]) {
    profile.jerseyNumber = numMatch[1];
  }

  return profile;
}

function buildFootballPlayerProcreateSvg(
  prompt: string,
  width: number,
  height: number,
  seed: number
): { svgMarkup: string; explanation: string } {
  const p = resolvePlayerProfile(prompt);
  const uid = `p${seed}`;
  const sx = width / 1000;
  const sy = height / 1000;
  const scale = Math.min(sx, sy);
  const offsetX = (width - 1000 * scale) / 2;
  const offsetY = (height - 1000 * scale) / 2;
  const safeNum = escapeXml(p.jerseyNumber);

  // Crowd dots across packed stadium tiers (red/gold & camera flashes)
  const crowdParticles: string[] = [];
  for (let i = 0; i < 44; i++) {
    const cx = 40 + ((i * 89 + seed) % 920);
    const cy = 285 + ((i * 47 + seed) % 210);
    const r = i % 5 === 0 ? 4.8 : i % 2 === 0 ? 3.2 : 2.3;
    const fill =
      i % 7 === 0
        ? "#ffffff"
        : p.hasStarCrest && i % 3 === 0
        ? "#ef4444"
        : p.hasStarCrest && i % 4 === 0
        ? "#fde047"
        : i % 2 === 0
        ? "#bae6fd"
        : "#fb7185";
    const op = i % 7 === 0 ? 0.92 : 0.62;
    crowdParticles.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="${op}"/>`);
  }

  const hairPath =
    p.hairStyle === "swept"
      ? `<path d="M446,216 C444,170 478,144 520,150 C556,155 567,184 558,220 C547,194 525,183 495,187 C472,190 456,204 446,216 Z" fill="${p.hairColor}"/>`
      : p.hairStyle === "short_fade"
      ? `<path d="M448,224 C443,195 450,156 485,146 C522,136 558,154 562,190 C564,205 560,218 554,226 C546,198 528,184 501,184 C475,184 456,198 448,224 Z" fill="${p.hairColor}"/>
         <path d="M462,182 Q502,158 544,178" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.28"/>`
      : `<path d="M446,220 C442,175 470,148 512,150 C548,152 564,178 556,220 L542,196 L526,182 L505,194 L488,180 L466,198 Z" fill="${p.hairColor}"/>`;

  const starCrestSvg = p.hasStarCrest
    ? `<g transform="translate(534, 372)">
         <circle r="16" fill="#991b1b" stroke="#facc15" stroke-width="2"/>
         <polygon points="0,-10 2.9,-3.2 10,-3.2 4.3,1.2 6.4,8.2 0,4 -6.4,8.2 -4.3,1.2 -10,-3.2 -2.9,-3.2" fill="#fde047"/>
       </g>`
    : "";

  const actionBody =
    p.pose === "celebrate"
      ? `
      <!-- Triumphant Goal Celebration Pose -->
      <ellipse cx="500" cy="872" rx="165" ry="28" fill="#020617" opacity="0.58"/>
      <!-- Confetti & Golden Stadium Sparks -->
      <g filter="url(#${uid}_bloom)" opacity="0.85">
        <rect x="245" y="210" width="12" height="6" rx="2" transform="rotate(28 245 210)" fill="#fde047"/>
        <rect x="745" y="195" width="13" height="6" rx="2" transform="rotate(-35 745 195)" fill="#ef4444"/>
        <rect x="285" y="340" width="10" height="5" rx="2" transform="rotate(-22 285 340)" fill="#ffffff"/>
        <rect x="720" y="365" width="11" height="5" rx="2" transform="rotate(42 720 365)" fill="#fde047"/>
        <circle cx="215" cy="290" r="4" fill="#fde047"/><circle cx="790" cy="285" r="4.5" fill="#ffffff"/>
      </g>

      <!-- Left & Right Muscular Raised Arms (Contoured Anatomical Polygons) -->
      <path d="M436,368 C392,318 352,254 322,182 C314,168 334,158 346,174 C374,238 412,296 452,340 Z" fill="url(#${uid}_skin)"/>
      <path d="M442,374 C408,334 378,288 356,244 L388,228 C408,268 434,308 464,344 Z" fill="url(#${uid}_jersey)"/>
      <path d="M356,244 L388,228" stroke="${p.jerseyAccent}" stroke-width="5" stroke-linecap="round"/>
      <!-- Left Clenched Celebration Fist -->
      <circle cx="326" cy="172" r="20" fill="url(#${uid}_skin)"/>
      <path d="M313,168 Q326,158 340,168" fill="none" stroke="${p.skinShadow}" stroke-width="3"/>

      <path d="M564,368 C608,318 648,254 678,182 C686,168 666,158 654,174 C626,238 588,296 548,340 Z" fill="url(#${uid}_skin)"/>
      <path d="M558,374 C592,334 622,288 644,244 L612,228 C592,268 566,308 536,344 Z" fill="url(#${uid}_jersey)"/>
      <path d="M644,244 L612,228" stroke="${p.jerseyAccent}" stroke-width="5" stroke-linecap="round"/>
      <!-- Right Clenched Celebration Fist -->
      <circle cx="674" cy="172" r="20" fill="url(#${uid}_skin)"/>
      <path d="M660,168 Q674,158 687,168" fill="none" stroke="${p.skinShadow}" stroke-width="3"/>

      <!-- Contoured Athletic Thighs, Knees & Calves -->
      <path d="M438,572 L478,572 L456,708 L434,846 L396,846 L408,704 Z" fill="url(#${uid}_skin)"/>
      <path d="M402,732 L448,732 L434,848 L396,848 Z" fill="${p.socksColor}"/>
      <path d="M402,738 L448,738" stroke="${p.jerseyAccent}" stroke-width="5"/>

      <path d="M522,572 L562,572 L592,704 L604,846 L566,846 L544,708 Z" fill="url(#${uid}_skinDark)"/>
      <path d="M552,732 L598,732 L604,848 L566,848 Z" fill="${p.socksColor}"/>
      <path d="M552,738 L598,738" stroke="${p.jerseyAccent}" stroke-width="5"/>

      <!-- Detailed Cleats with Studs -->
      <path d="M366,846 L434,846 C444,846 448,866 434,868 L358,868 C348,868 352,846 366,846 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
      <path d="M366,858 L428,858" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
      <path d="M566,846 L634,846 C648,846 652,868 642,868 L566,868 C552,868 556,846 566,846 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
      <path d="M572,858 L634,858" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>

      <!-- Athletic Shorts with Fold Shading -->
      <path d="M424,518 L576,518 L596,634 L512,638 L500,582 L488,638 L404,634 Z" fill="${p.shortsColor}"/>
      <path d="M426,518 L434,634 M574,518 L566,634" stroke="${p.jerseyAccent}" stroke-width="3.5" opacity="0.7"/>

      <!-- Sculpted Torso Jersey with Fabric Folds & Rim Light -->
      <path d="M422,340 C458,322 542,322 578,340 L568,530 L432,530 Z" fill="url(#${uid}_jersey)"/>
      <!-- Fabric Crease Shadows -->
      <path d="M446,385 Q470,445 452,516" fill="none" stroke="#000000" stroke-width="4" opacity="0.16"/>
      <path d="M554,385 Q532,445 548,516" fill="none" stroke="#000000" stroke-width="4" opacity="0.16"/>
      <!-- Collar V-Neck + Golden Trim -->
      <path d="M462,330 L500,362 L538,330" fill="none" stroke="${p.jerseyAccent}" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Shoulder & Side Rim Lighting -->
      <path d="M426,348 C418,404 422,468 434,522" fill="none" stroke="#fef08a" stroke-width="4" opacity="0.55" filter="url(#${uid}_bloom)"/>
      <path d="M574,348 C582,404 578,468 566,522" fill="none" stroke="#fef08a" stroke-width="4" opacity="0.55" filter="url(#${uid}_bloom)"/>

      <!-- Bold Jersey Number with Crisp Drop Shadow -->
      <text x="502" y="478" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="94" font-weight="900" fill="#090d1a" opacity="0.32">${safeNum}</text>
      <text x="500" y="474" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="94" font-weight="900" fill="${p.jerseyAccent}" stroke="#7f1d1d" stroke-width="1.5">${safeNum}</text>
      ${starCrestSvg}

      <!-- Match Football on Turf -->
      <g transform="translate(705,834)">
        <ellipse cx="0" cy="40" rx="42" ry="10" fill="#020617" opacity="0.45"/>
        <circle r="44" fill="#ffffff" filter="url(#${uid}_bloom)"/>
        <circle r="44" fill="url(#${uid}_ball)"/>
        <polygon points="0,-16 15,-5 9,13 -9,13 -15,-5" fill="#0f172a"/>
        <path d="M0,-16 L0,-43 M15,-5 L40,-14 M9,13 L26,35 M-9,13 L-26,35 M-15,-5 L-40,-14" stroke="#334155" stroke-width="3"/>
      </g>
    `
      : p.pose === "goalkeeper"
      ? `
      <!-- Goalkeeper Diving Save -->
      <ellipse cx="480" cy="862" rx="185" ry="24" fill="#020617" opacity="0.5"/>
      <path d="M120,250 L880,250 L880,790" fill="none" stroke="#f8fafc" stroke-width="10" stroke-linecap="round" opacity="0.78"/>
      <g stroke="#e2e8f0" stroke-width="2" opacity="0.22">
        <line x1="220" y1="250" x2="220" y2="790"/><line x1="340" y1="250" x2="340" y2="790"/>
        <line x1="460" y1="250" x2="460" y2="790"/><line x1="580" y1="250" x2="580" y2="790"/>
        <line x1="700" y1="250" x2="700" y2="790"/><line x1="120" y1="380" x2="880" y2="380"/>
        <line x1="120" y1="510" x2="880" y2="510"/><line x1="120" y1="640" x2="880" y2="640"/>
      </g>
      <path d="M445,555 L340,685 L270,795" stroke="url(#${uid}_skinDark)" stroke-width="40" stroke-linecap="round" fill="none"/>
      <path d="M510,565 L495,720 L465,838" stroke="url(#${uid}_skin)" stroke-width="42" stroke-linecap="round" fill="none"/>
      <path d="M482,730 L465,838" stroke="${p.socksColor}" stroke-width="40" stroke-linecap="round" fill="none"/>
      <path d="M425,522 L548,522 L560,628 L496,628 L475,584 L430,628 L385,612 Z" fill="${p.shortsColor}"/>
      <path d="M432,342 C466,328 544,332 572,350 L552,528 L428,528 Z" fill="url(#${uid}_jersey)"/>
      <text x="492" y="466" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="82" font-weight="900" fill="${p.jerseyAccent}">${safeNum}</text>
      ${starCrestSvg}
      <path d="M558,365 L695,315" stroke="url(#${uid}_jersey)" stroke-width="38" stroke-linecap="round" fill="none"/>
      <circle cx="716" cy="306" r="26" fill="#fef08a" stroke="#047857" stroke-width="4"/>
      <path d="M440,368 L355,442" stroke="url(#${uid}_jersey)" stroke-width="36" stroke-linecap="round" fill="none"/>
      <circle cx="342" cy="452" r="24" fill="#fef08a" stroke="#047857" stroke-width="4"/>
      <g transform="translate(765,282)">
        <circle r="46" fill="#ffffff" filter="url(#${uid}_bloom)"/>
        <circle r="46" fill="url(#${uid}_ball)"/>
        <polygon points="0,-17 16,-5 10,14 -10,14 -16,-5" fill="#1e293b"/>
      </g>
    `
      : `
      <!-- Dynamic Power Kick Pose -->
      <ellipse cx="485" cy="865" rx="165" ry="26" fill="#020617" opacity="0.54"/>
      <path d="M595,770 Q680,745 735,705" stroke="#bae6fd" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.65" filter="url(#${uid}_bloom)"/>
      <path d="M615,805 Q690,792 752,762" stroke="#fde047" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.7"/>
      <path d="M458,560 L418,708 L402,844" stroke="url(#${uid}_skinDark)" stroke-width="42" stroke-linecap="round" fill="none"/>
      <path d="M416,735 L402,844" stroke="${p.socksColor}" stroke-width="40" stroke-linecap="round" fill="none"/>
      <path d="M366,846 L422,846 C434,846 436,866 422,866 L360,866 C352,866 356,846 366,846 Z" fill="#f8fafc"/>
      <path d="M532,555 L615,672 L668,754" stroke="url(#${uid}_skin)" stroke-width="42" stroke-linecap="round" fill="none"/>
      <path d="M622,684 L668,754" stroke="${p.socksColor}" stroke-width="40" stroke-linecap="round" fill="none"/>
      <path d="M645,760 L702,736 C714,731 724,748 712,756 L654,780 C645,783 636,764 645,760 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2"/>
      <path d="M432,366 L345,446 L310,495" stroke="url(#${uid}_skinDark)" stroke-width="30" stroke-linecap="round" fill="none"/>
      <path d="M435,364 L384,412" stroke="url(#${uid}_jersey)" stroke-width="42" stroke-linecap="round" fill="none"/>
      <circle cx="305" cy="502" r="17" fill="${p.skinShadow}"/>
      <path d="M424,518 L556,518 L602,620 L526,640 L496,578 L472,636 L402,628 Z" fill="${p.shortsColor}"/>
      <path d="M428,342 C464,324 540,324 570,342 L558,526 L424,526 Z" fill="url(#${uid}_jersey)"/>
      <path d="M465,332 Q502,362 536,332" fill="none" stroke="${p.jerseyAccent}" stroke-width="7" stroke-linecap="round"/>
      <path d="M558,354 C568,408 564,468 552,518" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round" opacity="0.68"/>
      <text x="494" y="465" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-size="86" font-weight="900" fill="${p.jerseyAccent}" opacity="0.96">${safeNum}</text>
      ${starCrestSvg}
      <path d="M560,368 L636,435 L682,420" stroke="url(#${uid}_skin)" stroke-width="30" stroke-linecap="round" fill="none"/>
      <path d="M558,366 L608,412" stroke="url(#${uid}_jersey)" stroke-width="42" stroke-linecap="round" fill="none"/>
      <circle cx="688" cy="418" r="17" fill="${p.skinBase}"/>
      <g transform="translate(765,738)">
        <circle r="48" fill="#ffffff" filter="url(#${uid}_bloom)"/>
        <circle r="48" fill="url(#${uid}_ball)"/>
        <polygon points="0,-18 17,-6 10,15 -10,15 -17,-6" fill="#0f172a"/>
        <path d="M0,-18 L0,-47 M17,-6 L45,-16 M10,15 L29,38 M-10,15 L-29,38 M-17,-6 L-45,-16" stroke="#334155" stroke-width="3.2"/>
      </g>
    `;

  const mouthSvg =
    p.pose === "celebrate"
      ? `<!-- Passionate Goal Celebration Shout/Smile -->
         <path d="M482,271 Q502,268 522,271 Q518,287 502,287 Q486,287 482,271 Z" fill="#7f1d1d"/>
         <path d="M486,272 L518,272" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>`
      : `<path d="M488,272 Q502,282 518,271" fill="none" stroke="#9a3412" stroke-width="4" stroke-linecap="round"/>`;

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="${uid}_sky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#040712"/>
      <stop offset="48%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
    <radialGradient id="${uid}_halo" cx="50%" cy="38%" r="54%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.58"/>
      <stop offset="42%" stop-color="#ef4444" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#040712" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}_turf" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#16a34a"/>
      <stop offset="45%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#052e16"/>
    </linearGradient>
    <linearGradient id="${uid}_jersey" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.jerseyPrimary}"/>
      <stop offset="100%" stop-color="${p.jerseySecondary}"/>
    </linearGradient>
    <linearGradient id="${uid}_skin" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.skinHighlight}"/>
      <stop offset="55%" stop-color="${p.skinBase}"/>
      <stop offset="100%" stop-color="${p.skinShadow}"/>
    </linearGradient>
    <linearGradient id="${uid}_skinDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.skinBase}"/>
      <stop offset="100%" stop-color="${p.skinShadow}"/>
    </linearGradient>
    <radialGradient id="${uid}_ball" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="72%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </radialGradient>
    <filter id="${uid}_blur" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
    <filter id="${uid}_bloom" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#${uid}_sky)"/>
  <g transform="translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)}) scale(${scale.toFixed(4)})">
    <!-- Packed Stadium Roof Tier & Floodlight Towers -->
    <path d="M-80,140 Q500,60 1080,140 L1080,260 Q500,190 -80,260 Z" fill="#0b1120" opacity="0.9"/>
    <rect x="115" y="75" width="76" height="24" rx="6" fill="#e0f2fe" filter="url(#${uid}_bloom)"/>
    <rect x="809" y="75" width="76" height="24" rx="6" fill="#fef9c3" filter="url(#${uid}_bloom)"/>
    <polygon points="150,96 520,760 185,760" fill="#bae6fd" opacity="0.14" filter="url(#${uid}_blur)"/>
    <polygon points="850,96 815,760 480,760" fill="#fef08a" opacity="0.14" filter="url(#${uid}_blur)"/>
    <circle cx="500" cy="400" r="370" fill="url(#${uid}_halo)" filter="url(#${uid}_blur)"/>

    <!-- Multi-Tier Packed Stadium Stands + Roaring Crowd Bokeh -->
    <path d="M-90,340 Q500,255 1090,340 L1090,745 L-90,745 Z" fill="#0f172a" opacity="0.88"/>
    <path d="M-90,465 Q500,395 1090,465" fill="none" stroke="#334155" stroke-width="4" opacity="0.6"/>
    <path d="M-90,590 Q500,530 1090,590" fill="none" stroke="#1e293b" stroke-width="5" opacity="0.8"/>
    <g filter="url(#${uid}_bloom)">
      ${crowdParticles.join("")}
    </g>
    <!-- Glowing Perimeter LED Ad Boards -->
    <path d="M-90,695 Q500,655 1090,695 L1090,722 Q500,682 -90,722 Z" fill="${p.hasStarCrest ? "#991b1b" : "#1e3a8a"}" opacity="0.9"/>
    <path d="M-90,696 Q500,656 1090,696" fill="none" stroke="${p.hasStarCrest ? "#fde047" : "#38bdf8"}" stroke-width="2.5" opacity="0.85"/>

    <!-- Luscious Mowed Stadium Turf Pitch -->
    <path d="M-120,720 Q500,682 1120,720 L1120,1080 L-120,1080 Z" fill="url(#${uid}_turf)"/>
    <polygon points="150,705 340,700 280,1080 20,1080" fill="#22c55e" opacity="0.12"/>
    <polygon points="500,695 690,700 760,1080 480,1080" fill="#22c55e" opacity="0.12"/>
    <path d="M40,832 L960,832" stroke="#ffffff" stroke-width="5" opacity="0.34"/>
    <ellipse cx="500" cy="872" rx="235" ry="40" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.26"/>

    ${actionBody}

    <!-- Anatomical Neck & Collarbone Shading -->
    <path d="M474,288 L528,288 L536,342 Q500,358 466,342 Z" fill="url(#${uid}_skinDark)"/>
    <path d="M482,302 Q502,318 522,302" fill="none" stroke="${p.skinShadow}" stroke-width="3" opacity="0.6"/>

    <!-- Detailed Sculpted Ears -->
    <ellipse cx="443" cy="244" rx="8" ry="15" fill="${p.skinShadow}"/>
    <ellipse cx="561" cy="244" rx="8" ry="15" fill="${p.skinShadow}"/>

    <!-- Anatomical Jawline & Cheekbone Face Shape -->
    <path d="M446,226 C446,184 558,184 558,226 C558,256 544,286 522,298 C510,305 494,305 482,298 C460,286 446,256 446,226 Z" fill="url(#${uid}_skin)"/>
    <!-- Subtle Cheekbone & Chin Shading -->
    <path d="M452,258 Q502,306 552,258 Q540,296 502,302 Q464,296 452,258 Z" fill="${p.skinShadow}" opacity="0.42"/>
    <circle cx="472" cy="254" r="10" fill="#fb7185" opacity="0.22" filter="url(#${uid}_blur)"/>
    <circle cx="532" cy="254" r="10" fill="#fb7185" opacity="0.22" filter="url(#${uid}_blur)"/>

    <!-- Realistic Eyes with Iris + Catchlight -->
    <ellipse cx="481" cy="238" rx="8.5" ry="6.2" fill="#ffffff"/>
    <circle cx="481" cy="238" r="5" fill="#1e1b18"/>
    <circle cx="483" cy="236" r="1.8" fill="#ffffff"/>
    <ellipse cx="523" cy="238" rx="8.5" ry="6.2" fill="#ffffff"/>
    <circle cx="523" cy="238" r="5" fill="#1e1b18"/>
    <circle cx="525" cy="236" r="1.8" fill="#ffffff"/>

    <!-- Expressive Eyebrows, Nose Bridge & Mouth -->
    <path d="M466,226 Q481,218 494,225" fill="none" stroke="${p.hairColor}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M510,225 Q523,218 538,226" fill="none" stroke="${p.hairColor}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M501,236 L498,256 Q502,260 508,256" fill="none" stroke="${p.skinShadow}" stroke-width="3" stroke-linecap="round"/>
    ${mouthSvg}

    ${hairPath}
  </g>
</svg>`;

  return {
    svgMarkup,
    explanation: `⚡ **Max10 AI** đã tạo siêu tốc ảnh **${p.displayName}** (áo số ${p.jerseyNumber}${p.hasStarCrest ? " Đội tuyển Việt Nam" : ""}) đang ${p.pose === "celebrate" ? "ăn mừng bàn thắng" : p.pose === "goalkeeper" ? "bay người cứu thua" : "sút bóng"} giữa sân vận động rực sáng! Bạn có thể bấm **Phóng to**, **Tải PNG**, **Vẽ trên Procreate**, hoặc nhắn thêm để chỉnh sửa chi tiết nhé.`,
  };
}

function buildHumanProcreateSvg(
  prompt: string,
  width: number,
  height: number,
  seed: number
): { svgMarkup: string; explanation: string } {
  const lower = (prompt || "").toLowerCase();
  const uid = `h${seed}`;
  const sx = width / 1000;
  const sy = height / 1000;
  const scale = Math.min(sx, sy);
  const offsetX = (width - 1000 * scale) / 2;
  const offsetY = (height - 1000 * scale) / 2;

  const isFemale = ["cô gái", "nữ", "cô giáo", "bạn nữ", "công chúa", "em gái", "mẹ", "woman", "girl"].some((k) =>
    lower.includes(k)
  );
  const isTeacher = lower.includes("cô giáo") || lower.includes("thầy giáo") || lower.includes("teacher");
  const isStudent = lower.includes("học sinh") || lower.includes("nữ sinh") || lower.includes("nam sinh") || lower.includes("student");
  const isPastelGouache = [
    "pastel",
    "gouache",
    "watercolor",
    "màu nước",
    "warm lighting",
    "ấm áp",
    "aesthetic",
    "hand-drawn",
    "brush strokes",
    "procreate",
  ].some((k) => lower.includes(k));

  const shirtColor = lower.includes("áo dài")
    ? "#f43f5e"
    : lower.includes("áo trắng") || isStudent
    ? "#f8fafc"
    : lower.includes("áo xanh")
    ? "#0284c7"
    : isTeacher
    ? "#0d9488"
    : isPastelGouache
    ? "#f5d0c5"
    : "#6366f1";

  const shirtShade = lower.includes("áo dài")
    ? "#be123c"
    : lower.includes("áo trắng") || isStudent
    ? "#cbd5e1"
    : lower.includes("áo xanh")
    ? "#1e40af"
    : isTeacher
    ? "#0f766e"
    : isPastelGouache
    ? "#e2a69c"
    : "#4338ca";

  const hairTone = isPastelGouache && isFemale ? "#5c3a2e" : "#1f1b24";
  const hairFrontTone = isPastelGouache && isFemale ? "#6d4537" : "#231f2a";

  const hairBack = isFemale
    ? `<path d="M394,352 C390,210 444,160 500,160 C556,160 610,210 606,352 C614,444 592,505 578,540 L422,540 C408,505 386,444 394,352 Z" fill="${hairTone}"/>`
    : "";

  const hairFront = isFemale
    ? `<path d="M412,315 C412,218 455,176 500,176 C545,176 588,218 588,315 C566,255 538,228 502,226 C462,224 434,256 412,315 Z" fill="${hairFrontTone}"/>`
    : `<path d="M416,306 C414,218 456,176 506,178 C552,180 584,218 580,306 C562,256 534,234 500,236 C466,238 436,260 416,306 Z" fill="#1e1b22"/>`;

  const scarfOrTie = isStudent
    ? `<path d="M454,484 L500,564 L546,484 L518,480 L500,518 L482,480 Z" fill="#dc2626"/>`
    : isTeacher
    ? `<path d="M456,486 Q500,536 544,486" fill="none" stroke="#fde047" stroke-width="8" stroke-linecap="round"/>`
    : isPastelGouache
    ? `<path d="M446,488 Q500,528 554,488" fill="none" stroke="#fff7ed" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`
    : "";

  const bgGradientStops = isPastelGouache
    ? `<stop offset="0%" stop-color="#fdf2f8"/>
      <stop offset="52%" stop-color="#fde8d7"/>
      <stop offset="100%" stop-color="#fef3c7"/>`
    : `<stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="48%" stop-color="#0369a1"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.85"/>`;

  const glowStops = isPastelGouache
    ? `<stop offset="0%" stop-color="#fffbeb" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="#fbcfe8" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>`
    : `<stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/>
      <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>`;

  const painterlyWashes = isPastelGouache
    ? `<circle cx="210" cy="250" r="145" fill="#fbcfe8" opacity="0.42" filter="url(#${uid}_blur)"/>
    <circle cx="805" cy="275" r="160" fill="#bae6fd" opacity="0.34" filter="url(#${uid}_blur)"/>
    <circle cx="240" cy="760" r="175" fill="#d9f99d" opacity="0.28" filter="url(#${uid}_blur)"/>
    <circle cx="775" cy="740" r="165" fill="#fed7aa" opacity="0.42" filter="url(#${uid}_blur)"/>
    <path d="M90,190 Q240,120 390,185" fill="none" stroke="#f9a8d4" stroke-width="26" stroke-linecap="round" opacity="0.24"/>
    <path d="M625,145 Q775,205 910,160" fill="none" stroke="#fde68a" stroke-width="30" stroke-linecap="round" opacity="0.32"/>
    <path d="M120,860 Q285,810 420,875" fill="none" stroke="#a7f3d0" stroke-width="28" stroke-linecap="round" opacity="0.24"/>
    <path d="M600,880 Q760,825 900,870" fill="none" stroke="#fbcfe8" stroke-width="24" stroke-linecap="round" opacity="0.28"/>`
    : `<circle cx="200" cy="240" r="34" fill="#fef08a" opacity="0.22" filter="url(#${uid}_blur)"/>
    <circle cx="810" cy="290" r="42" fill="#bae6fd" opacity="0.24" filter="url(#${uid}_blur)"/>
    <circle cx="760" cy="680" r="28" fill="#fde68a" opacity="0.22" filter="url(#${uid}_blur)"/>`;

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="${uid}_bg" x1="10%" y1="0%" x2="90%" y2="100%">
      ${bgGradientStops}
    </linearGradient>
    <radialGradient id="${uid}_glow" cx="50%" cy="42%" r="54%">
      ${glowStops}
    </radialGradient>
    <linearGradient id="${uid}_cloth" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${shirtColor}"/>
      <stop offset="100%" stop-color="${shirtShade}"/>
    </linearGradient>
    <filter id="${uid}_blur" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
    <filter id="${uid}_bloom" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#${uid}_bg)"/>
  <g transform="translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)}) scale(${scale.toFixed(4)})">
    <circle cx="500" cy="410" r="350" fill="url(#${uid}_glow)" filter="url(#${uid}_blur)"/>
    ${painterlyWashes}

    ${hairBack}

    <path d="M275,960 C285,685 352,510 442,484 L558,484 C648,510 715,685 725,960 Z" fill="url(#${uid}_cloth)"/>
    <path d="M558,484 C638,512 695,675 712,920" fill="none" stroke="${isPastelGouache ? "#fffbeb" : "#fef08a"}" stroke-width="6" stroke-linecap="round" opacity="0.62" filter="url(#${uid}_bloom)"/>
    <rect x="462" y="405" width="76" height="96" rx="30" fill="#e2a884"/>
    <path d="M462,438 Q500,470 538,438" fill="#c98964" opacity="0.55"/>
    ${scarfOrTie}

    <ellipse cx="500" cy="332" rx="92" ry="104" fill="#f7cbb0"/>
    <circle cx="448" cy="356" r="18" fill="#fb7185" opacity="0.34" filter="url(#${uid}_blur)"/>
    <circle cx="552" cy="356" r="18" fill="#fb7185" opacity="0.34" filter="url(#${uid}_blur)"/>
    <path d="M424,385 Q500,444 576,385 Q555,434 500,437 Q445,434 424,385 Z" fill="#dfa27f" opacity="0.45"/>

    <ellipse cx="462" cy="328" rx="11" ry="13" fill="#291d1a"/>
    <circle cx="466" cy="323" r="4" fill="#ffffff"/>
    <circle cx="458" cy="333" r="2" fill="#fde68a" opacity="0.85"/>
    <ellipse cx="538" cy="328" rx="11" ry="13" fill="#291d1a"/>
    <circle cx="542" cy="323" r="4" fill="#ffffff"/>
    <circle cx="534" cy="333" r="2" fill="#fde68a" opacity="0.85"/>

    <path d="M442,302 Q462,293 482,302" fill="none" stroke="${hairTone}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M518,302 Q538,293 558,302" fill="none" stroke="${hairTone}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M498,338 Q504,352 496,356" fill="none" stroke="#c98964" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M474,380 Q500,400 526,380" fill="none" stroke="#e11d48" stroke-width="4.8" stroke-linecap="round"/>

    ${hairFront}
    <path d="M445,222 Q502,194 556,226" fill="none" stroke="#fffbeb" stroke-width="6" stroke-linecap="round" opacity="0.38" filter="url(#${uid}_bloom)"/>
    <circle cx="285" cy="360" r="4.5" fill="#fef08a" filter="url(#${uid}_bloom)"/>
    <circle cx="715" cy="240" r="5" fill="#ffffff" filter="url(#${uid}_bloom)"/>
  </g>
</svg>`;

  return {
    svgMarkup,
    explanation: `⚡ **Max10 AI** đã vẽ chân dung theo yêu cầu *"${escapeXml(prompt)}"* phong cách Procreate${isPastelGouache ? " màu gouache & màu nước pastel ấm áp" : ""}! Bạn có thể bấm **Phóng to**, **Vẽ trên Procreate**, hoặc **Tải ảnh xuống** ngay.`,
  };
}

export function buildProcreateCharacterOrPlayerSvg(
  prompt: string,
  width: number,
  height: number,
  seed: number
): { svgMarkup: string; explanation: string } {
  if (isFootballPlayerPrompt(prompt)) {
    return buildFootballPlayerProcreateSvg(prompt, width, height, seed);
  }
  return buildHumanProcreateSvg(prompt, width, height, seed);
}
