export interface MaxScriptMaterial {
  diffuse: [number, number, number];
  specularLevel: number;
  glossiness: number;
}

export type MaxPrimitiveKind = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus';

export interface MaxScriptPrimitive {
  id: string;
  kind: MaxPrimitiveKind;
  name: string;
  artworkIndex: number; // 1..N if created inside artwork loop, else 0
  artworkLabel: string;
  pos: [number, number, number]; // 3ds Max coordinates [x, y, z] (Z-up)
  rotationDeg: [number, number, number]; // eulerAngles [rx, ry, rz]
  params: {
    w?: number;
    l?: number;
    h?: number;
    r?: number;
    r1?: number;
    r2?: number;
    segments?: number;
  };
  material: MaxScriptMaterial;
}

export interface MaxScriptLight {
  name: string;
  pos: [number, number, number];
  multiplier: number;
}

export interface ParsedArtworkSummary {
  index: number;
  title: string;
  center: [number, number, number]; // 3ds Max [x, y, z]
  objectCount: number;
}

export interface ParsedMaxScene {
  objects: MaxScriptPrimitive[];
  artworks: ParsedArtworkSummary[];
  lights: MaxScriptLight[];
  backgroundRgb: [number, number, number];
  warnings: string[];
}

export const ARTWORK_TITLES_VI: Record<number, string> = {
  1: '01. Núi Non & Mặt Trời',
  2: '02. Lâu Đài Cổ Tích',
  3: '03. Ngôi Nhà Ấm Áp',
  4: '04. Bông Hoa Rực Rỡ',
  5: '05. Thác Nước Thiên Nhiên',
  6: '06. Siêu Xe Thể Thao',
  7: '07. Tên Lửa Vũ Trụ',
  8: '08. Ngọn Hải Đăng',
  9: '09. Khu Rừng Thông',
  10: '10. Người Máy Robot',
  11: '11. Ngôi Đền Cổ',
  12: '12. Thuyền Buồm Ra Khơi',
  13: '13. Hành Tinh Có Vành Đai',
  14: '14. Vườn Nấm Rừng',
  15: '15. Đài Phun Nước',
  16: '16. Khinh Khí Cầu',
  17: '17. Người Tuyết Mùa Đông',
  18: '18. Thành Phố Hiện Đại',
  19: '19. Khủng Long Xanh',
  20: '20. Tượng Điêu Khắc Trừu Tượng',
};

export const DEFAULT_20_ARTWORKS_MAXSCRIPT = `-- ==========================================
-- 20 BEAUTIFUL 3D ARTWORKS
-- 3DS MAX 10 - MAXSCRIPT
-- ==========================================

resetMaxFile #noPrompt

-- MATERIALS
fn M c =
(
    local a = standardMaterial()
    a.diffuse = c
    a.specularLevel = 45
    a.glossiness = 35
    a
)

red = M (color 210 55 55)
blue = M (color 55 130 220)
green = M (color 55 170 95)
yellow = M (color 245 190 45)
white = M (color 235 230 210)
black = M (color 35 35 42)
orange = M (color 245 115 35)
pink = M (color 240 110 165)
brown = M (color 115 70 40)
cyan = M (color 50 205 210)
purple = M (color 135 80 210)

-- OBJECT FUNCTIONS
fn B n p w l h m =
(
    local o = box name:n width:w length:l height:h
    o.pos = p
    o.material = m
    o
)

fn S n p r m =
(
    local o = sphere name:n radius:r segments:24
    o.pos = p
    o.material = m
    o
)

fn C n p r h m =
(
    local o = cylinder name:n radius:r height:h sides:24
    o.pos = p
    o.material = m
    o
)

fn K n p r1 r2 h m =
(
    local o = cone name:n radius1:r1 radius2:r2 height:h sides:24
    o.pos = p
    o.material = m
    o
)

fn T n p r1 r2 m =
(
    local o = torus name:n radius1:r1 radius2:r2
    o.pos = p
    o.material = m
    o
)

-- CREATE ARTWORKS
for i = 1 to 20 do
(
    local x = ((mod (i-1) 5) - 2) * 42
    local y = (floor ((i-1)/5) - 1.5) * 42
    local z = 2

    local nm = "ART_" + (i as string)

    -- DISPLAY BASE
    B (nm+"_BASE") [x,y,0] 34 34 2 (M (color 65 75 90))

    case i of
    (
        -- 01 MOUNTAIN
        1:
        (
            K "Mountain1" [x-7,y,3] 9 0 20 green
            K "Mountain2" [x+7,y+3,3] 11 0 24 blue
            S "Sun" [x,y+7,22] 5 yellow
        )

        -- 02 CASTLE
        2:
        (
            B "CastleBody" [x,y,3] 19 16 12 white
            C "Tower1" [x-9,y,3] 3 20 red
            C "Tower2" [x+9,y,3] 3 20 blue
            K "TowerRoof1" [x-9,y,23] 4 8 8 red
            K "TowerRoof2" [x+9,y,23] 4 8 8 red
            K "MainRoof" [x,y,15] 11 0 10 yellow
        )

        -- 03 HOUSE
        3:
        (
            B "House" [x,y,3] 18 16 12 orange
            K "HouseRoof" [x,y,15] 14 0 9 red
            B "Door" [x,y-8,3] 4 1 8 brown
            B "Window1" [x-6,y-8,9] 4 1 4 cyan
            B "Window2" [x+6,y-8,9] 4 1 4 cyan
        )

        -- 04 FLOWER
        4:
        (
            C "Stem" [x,y,3] 1 13 green
            S "FlowerCenter" [x,y,17] 3 yellow
            S "Petal1" [x+4,y,17] 3 pink
            S "Petal2" [x-4,y,17] 3 pink
            S "Petal3" [x,y+4,17] 3 pink
            S "Petal4" [x,y-4,17] 3 pink
            S "Leaf1" [x-4,y,8] 2 green
            S "Leaf2" [x+4,y,11] 2 green
        )

        -- 05 WATERFALL
        5:
        (
            B "Water" [x,y,3] 25 22 2 blue
            K "Rock1" [x-7,y,4] 7 0 13 black
            K "Rock2" [x+7,y+4,4] 7 0 17 black
            B "WaterFall" [x,y-5,8] 5 2 13 cyan
            S "WaterFoam" [x,y-7,8] 4 white
        )

        -- 06 SPORTS CAR
        6:
        (
            B "CarBody" [x,y,6] 21 9 4 red
            B "CarTop" [x,y,10] 11 8 5 yellow
            for a in #(-7,7) do
            (
                for b in #(-5,5) do
                (
                    local w = C "Wheel" [x+a,y+b,4] 2.5 2 black
                    w.rotation = eulerAngles 90 0 0
                )
            )
        )

        -- 07 ROCKET
        7:
        (
            C "RocketBody" [x,y,7] 4 16 white
            K "RocketHead" [x,y,23] 4 0 8 red
            K "RocketFlame" [x,y,2] 3 0 8 orange
            B "Fin1" [x-4,y,6] 3 2 7 blue
            B "Fin2" [x+4,y,6] 3 2 7 blue
            S "Window" [x,y-3,15] 2 cyan
        )

        -- 08 LIGHTHOUSE
        8:
        (
            C "Tower" [x,y,3] 5 22 white
            C "Top" [x,y,25] 6 3 red
            K "Roof" [x,y,28] 6 0 6 red
            S "Light" [x,y-5,26] 2 yellow
            B "Sea" [x,y-10,3] 28 7 2 blue
        )

        -- 09 FOREST
        9:
        (
            for a in #(-9,0,9) do
            (
                C "TreeTrunk" [x+a,y,3] 1.5 7 brown
                K "Tree1" [x+a,y,10] 6 0 12 green
                K "Tree2" [x+a,y,18] 4 0 9 green
            )
        )

        -- 10 ROBOT
        10:
        (
            B "RobotBody" [x,y,9] 10 7 12 blue
            B "RobotHead" [x,y,22] 11 9 8 white
            S "Eye1" [x-3,y-5,23] 1.5 cyan
            S "Eye2" [x+3,y-5,23] 1.5 cyan
            B "Arm1" [x-8,y,11] 3 3 10 red
            B "Arm2" [x+8,y,11] 3 3 10 red
            B "Leg1" [x-3,y,3] 3 3 6 black
            B "Leg2" [x+3,y,3] 3 3 6 black
        )

        -- 11 TEMPLE
        11:
        (
            B "TempleBase" [x,y,3] 23 20 3 yellow
            B "TempleRoof" [x,y,17] 26 22 4 red
            for a in #(-8,-3,3,8) do
                C "Pillar" [x+a,y-7,6] 1.5 11 white
            B "TempleTop" [x,y,21] 17 15 3 orange
        )

        -- 12 SAILBOAT
        12:
        (
            B "BoatHull" [x,y,4] 22 9 4 brown
            C "Mast" [x,y,8] 0.8 18 black
            K "Sail" [x-4,y,10] 8 0 13 white
            K "Sail2" [x+5,y,10] 6 0 11 red
            B "Ocean" [x,y-10,3] 29 5 2 blue
        )

        -- 13 PLANET
        13:
        (
            S "Planet" [x,y,14] 9 blue
            T "PlanetRing" [x,y,14] 13 1 yellow
            S "Moon1" [x+12,y,7] 2 white
            S "Moon2" [x-13,y+3,19] 2 purple
        )

        -- 14 MUSHROOMS
        14:
        (
            for a in #(-7,5) do
            (
                C "MushroomStem" [x+a,y,3] 2 8 white
                S "MushroomCap" [x+a,y,12] 5 red
                S "Spot" [x+a,y-4,13] 1 white
            )
            S "SmallMushroom" [x,y+6,7] 4 pink
        )

        -- 15 FOUNTAIN
        15:
        (
            C "FountainBase" [x,y,3] 10 3 blue
            C "FountainPillar" [x,y,6] 3 9 white
            C "FountainTop" [x,y,15] 7 2 cyan
            S "Water" [x,y,19] 4 blue
        )

        -- 16 HOT AIR BALLOON
        16:
        (
            S "Balloon" [x,y,20] 9 red
            C "Basket" [x,y,5] 3 4 brown
            C "Rope1" [x-3,y,8] 0.3 7 black
            C "Rope2" [x+3,y,8] 0.3 7 black
            S "Decoration" [x,y-7,20] 2 yellow
        )

        -- 17 SNOWMAN
        17:
        (
            S "SnowBody" [x,y,9] 7 white
            S "SnowHead" [x,y,19] 5 white
            K "Nose" [x,y-5,19] 1 0 4 orange
            S "Eye1" [x-2,y-4,21] 0.8 black
            S "Eye2" [x+2,y-4,21] 0.8 black
            K "Hat" [x,y,24] 5 0 5 black
        )

        -- 18 CITY
        18:
        (
            B "Building1" [x-8,y,3] 7 8 19 blue
            B "Building2" [x,y,3] 7 8 25 white
            B "Building3" [x+8,y,3] 7 8 15 orange
            for a in #(-8,0,8) do
                S "BuildingLight" [x+a,y-5,12] 1 yellow
        )

        -- 19 DINOSAUR
        19:
        (
            S "DinoBody" [x,y,11] 7 green
            S "DinoHead" [x+6,y-1,17] 4 green
            S "DinoTail" [x-8,y,10] 3 green
            C "Leg1" [x-3,y,3] 2 7 green
            C "Leg2" [x+4,y,3] 2 7 green
            S "DinoEye" [x+7,y-4,18] 1 black
        )

        -- 20 ABSTRACT SCULPTURE
        20:
        (
            T "ArtRing1" [x,y,15] 10 2 purple
            T "ArtRing2" [x,y,15] 7 1.5 cyan
            S "ArtSphere" [x,y,15] 5 yellow
            C "ArtColumn" [x,y,3] 2 10 white
            K "ArtPeak" [x,y,22] 4 0 9 red
        )
    )
)

-- LIGHTING
omniLight name:"Main_Light" \\
    pos:[0,-110,180] multiplier:1.5

omniLight name:"Fill_Light" \\
    pos:[110,100,130] multiplier:0.8

-- BACKGROUND
backgroundColor = color 35 43 58

-- VIEW
max zoomextents
redrawViews()

format "20 ARTWORKS CREATED SUCCESSFULLY!"`;

export function isMaxScriptCode(text: string): boolean {
  const lower = (text || '').toLowerCase();
  const strongHits = [
    'resetmaxfile',
    'standardmaterial',
    'maxscript',
    '3ds max',
    'omnilight',
    'eulerangles',
    'zoomextents',
    'redrawviews',
  ].filter((k) => lower.includes(k)).length;
  return strongHits >= 2 || (lower.includes('case i of') && lower.includes('box name:'));
}

// Strip trailing natural-language instructions if user pasted MAXScript + explanation together
export function extractCleanMaxScript(raw: string): string {
  const markerIdx = raw.indexOf('Cách chạy');
  const sliced = markerIdx > 40 ? raw.slice(0, markerIdx) : raw;
  return sliced.replace(/^\s*dán\s+code\s*/i, '').trim();
}

function splitTopLevelArgs(expr: string): string[] {
  const tokens: string[] = [];
  let cur = '';
  let depthParen = 0;
  let depthBracket = 0;
  let inQuotes = false;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"' && expr[i - 1] !== '\\') {
      inQuotes = !inQuotes;
      cur += ch;
      continue;
    }
    if (!inQuotes) {
      if (ch === '(') depthParen++;
      else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
      else if (ch === '[') depthBracket++;
      else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);

      if (/\s/.test(ch) && depthParen === 0 && depthBracket === 0) {
        if (cur.trim()) {
          tokens.push(cur.trim());
          cur = '';
        }
        continue;
      }
    }
    cur += ch;
  }
  if (cur.trim()) tokens.push(cur.trim());
  return tokens;
}

function evalMathExpr(expr: string, vars: Record<string, any>): number {
  let s = expr.trim();
  if (s.startsWith('(') && s.endsWith(')')) {
    // Only strip matching outer parens
    let d = 0;
    let balanced = true;
    for (let i = 0; i < s.length - 1; i++) {
      if (s[i] === '(') d++;
      else if (s[i] === ')') d--;
      if (d === 0) {
        balanced = false;
        break;
      }
    }
    if (balanced) s = s.slice(1, -1).trim();
  }

  // Handle MAXScript `mod a b` and `floor x`
  s = s.replace(/\bmod\s+(\([^)]+\)|[a-zA-Z0-9_.+-]+)\s+(\([^)]+\)|[a-zA-Z0-9_.+-]+)/gi, (_, a, b) => {
    const av = evalMathExpr(a, vars);
    const bv = evalMathExpr(b, vars);
    return String(bv !== 0 ? av % bv : 0);
  });
  s = s.replace(/\bfloor\s+(\([^)]+\)|[a-zA-Z0-9_.+-]+)/gi, (_, a) => {
    return String(Math.floor(evalMathExpr(a, vars)));
  });

  // Replace known numeric variables
  const replaced = s.replace(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g, (id) => {
    if (typeof vars[id] === 'number') return String(vars[id]);
    if (id === 'Math') return 'Math';
    return '0';
  });

  if (!/^[0-9+\-*/().\s]+$/.test(replaced)) {
    const n = Number(replaced);
    return Number.isFinite(n) ? n : 0;
  }
  try {
    // Pure arithmetic expression after strict character allowlist check
    const val = Function(`"use strict"; return (${replaced});`)();
    return typeof val === 'number' && Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function evalPoint3(expr: string, vars: Record<string, any>): [number, number, number] {
  const trimmed = expr.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1);
    const parts = inner.split(',');
    if (parts.length === 3) {
      return [
        evalMathExpr(parts[0], vars),
        evalMathExpr(parts[1], vars),
        evalMathExpr(parts[2], vars),
      ];
    }
  }
  return [0, 0, 0];
}

function evalMaterial(
  expr: string,
  vars: Record<string, any>,
  materials: Record<string, MaxScriptMaterial>
): MaxScriptMaterial {
  const t = expr.trim();
  if (materials[t]) return materials[t];
  const colorMatch = t.match(/color\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)/i);
  if (colorMatch) {
    return {
      diffuse: [Number(colorMatch[1]), Number(colorMatch[2]), Number(colorMatch[3])],
      specularLevel: 45,
      glossiness: 35,
    };
  }
  if (t.startsWith('(') && t.endsWith(')')) {
    return evalMaterial(t.slice(1, -1), vars, materials);
  }
  return { diffuse: [200, 205, 215], specularLevel: 40, glossiness: 30 };
}

function evalStringExpr(expr: string, vars: Record<string, any>): string {
  const t = expr.trim();
  if (t.startsWith('"') && t.endsWith('"') && !t.includes('+')) {
    return t.slice(1, -1);
  }
  if (t.startsWith('(') && t.endsWith(')')) {
    return evalStringExpr(t.slice(1, -1), vars);
  }
  if (t.includes('+')) {
    return t
      .split('+')
      .map((part) => evalStringExpr(part, vars))
      .join('');
  }
  const asStr = t.match(/^\(?([a-zA-Z_]\w*)\s+as\s+string\)?$/i);
  if (asStr) return String(vars[asStr[1]] ?? '');
  if (vars[t] !== undefined) return String(vars[t]);
  return t.replace(/^"|"$/g, '');
}

function extractParenBlock(lines: string[], startLineIdx: number): { body: string[]; endIdx: number } {
  const body: string[] = [];
  let depth = 0;
  let started = false;
  for (let i = startLineIdx; i < lines.length; i++) {
    const line = lines[i];
    for (const ch of line) {
      if (ch === '(') {
        depth++;
        started = true;
      } else if (ch === ')') {
        depth--;
      }
    }
    body.push(line);
    if (started && depth <= 0) {
      return { body, endIdx: i };
    }
  }
  return { body, endIdx: lines.length - 1 };
}

export function parseMaxScriptScene(rawCode: string): ParsedMaxScene {
  const cleanCode = extractCleanMaxScript(rawCode);
  // Join line continuations ending with backslash `\`
  const joinedCode = cleanCode.replace(/\\\r?\n\s*/g, ' ');
  const rawLines = joinedCode.split(/\r?\n/);

  // Clean comments while preserving indentation structure
  const lines = rawLines
    .map((line) => {
      let inStr = false;
      for (let i = 0; i < line.length - 1; i++) {
        if (line[i] === '"' && line[i - 1] !== '\\') inStr = !inStr;
        if (!inStr && line[i] === '-' && line[i + 1] === '-') {
          return line.slice(0, i).trim();
        }
      }
      return line.trim();
    })
    .filter((l) => l.length > 0);

  const materials: Record<string, MaxScriptMaterial> = {
    red: { diffuse: [210, 55, 55], specularLevel: 45, glossiness: 35 },
    blue: { diffuse: [55, 130, 220], specularLevel: 45, glossiness: 35 },
    green: { diffuse: [55, 170, 95], specularLevel: 45, glossiness: 35 },
    yellow: { diffuse: [245, 190, 45], specularLevel: 45, glossiness: 35 },
    white: { diffuse: [235, 230, 210], specularLevel: 45, glossiness: 35 },
    black: { diffuse: [35, 35, 42], specularLevel: 45, glossiness: 35 },
    orange: { diffuse: [245, 115, 35], specularLevel: 45, glossiness: 35 },
    pink: { diffuse: [240, 110, 165], specularLevel: 45, glossiness: 35 },
    brown: { diffuse: [115, 70, 40], specularLevel: 45, glossiness: 35 },
    cyan: { diffuse: [50, 205, 210], specularLevel: 45, glossiness: 35 },
    purple: { diffuse: [135, 80, 210], specularLevel: 45, glossiness: 35 },
  };

  const objects: MaxScriptPrimitive[] = [];
  const lights: MaxScriptLight[] = [];
  const warnings: string[] = [];
  let backgroundRgb: [number, number, number] = [35, 43, 58];
  let objCounter = 0;

  const execBlock = (
    blockLines: string[],
    vars: Record<string, any>,
    currentArtworkIdx: number
  ) => {
    let i = 0;
    while (i < blockLines.length) {
      const line = blockLines[i];
      if (!line || line === '(' || line === ')') {
        i++;
        continue;
      }

      // Skip fn definition blocks
      if (/^fn\s+/i.test(line)) {
        const nextLine = blockLines[i + 1] || '';
        if (nextLine.trim() === '(') {
          const { endIdx } = extractParenBlock(blockLines, i + 1);
          i = endIdx + 1;
        } else {
          i++;
        }
        continue;
      }

      // backgroundColor = color r g b
      const bgMatch = line.match(/^backgroundColor\s*=\s*color\s+(\d+)\s+(\d+)\s+(\d+)/i);
      if (bgMatch) {
        backgroundRgb = [Number(bgMatch[1]), Number(bgMatch[2]), Number(bgMatch[3])];
        i++;
        continue;
      }

      // omniLight name:"..." pos:[...] multiplier:...
      if (/^omniLight\b/i.test(line)) {
        const nmMatch = line.match(/name:"([^"]+)"/i);
        const posMatch = line.match(/pos:(\[[^\]]+\])/i);
        const mulMatch = line.match(/multiplier:([0-9.]+)/i);
        lights.push({
          name: nmMatch?.[1] || `Omni_${lights.length + 1}`,
          pos: posMatch ? evalPoint3(posMatch[1], vars) : [0, -100, 160],
          multiplier: mulMatch ? Number(mulMatch[1]) : 1.2,
        });
        i++;
        continue;
      }

      // Material assignment: red = M (color 210 55 55)
      const matMatch = line.match(/^([a-zA-Z_]\w*)\s*=\s*M\s*\(?\s*(color\s+[^)]+)\)?/i);
      if (matMatch) {
        materials[matMatch[1]] = evalMaterial(matMatch[2], vars, materials);
        i++;
        continue;
      }

      // for i = 1 to 20 do
      const forRange = line.match(/^for\s+([a-zA-Z_]\w*)\s*=\s*(\d+)\s+to\s+(\d+)\s+do$/i);
      if (forRange) {
        const varName = forRange[1];
        const startVal = Number(forRange[2]);
        const endVal = Number(forRange[3]);
        const { body, endIdx } = extractParenBlock(blockLines, i + 1);
        for (let v = startVal; v <= endVal; v++) {
          const innerVars = { ...vars, [varName]: v };
          const artIdx = varName === 'i' ? v : currentArtworkIdx;
          execBlock(body.slice(1, -1), innerVars, artIdx);
        }
        i = endIdx + 1;
        continue;
      }

      // for a in #(-7,7) do
      const forArray = line.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+#\(([^)]+)\)\s+do$/i);
      if (forArray) {
        const varName = forArray[1];
        const items = forArray[2].split(',').map((n) => evalMathExpr(n, vars));
        if ((blockLines[i + 1] || '').trim().startsWith('(')) {
          const { body, endIdx } = extractParenBlock(blockLines, i + 1);
          for (const item of items) {
            execBlock(body.slice(1, -1), { ...vars, [varName]: item }, currentArtworkIdx);
          }
          i = endIdx + 1;
        } else {
          const singleLine = blockLines[i + 1] ? [blockLines[i + 1]] : [];
          for (const item of items) {
            execBlock(singleLine, { ...vars, [varName]: item }, currentArtworkIdx);
          }
          i += 2;
        }
        continue;
      }

      // case <var> of ( 1: (...) 2: (...) )
      const caseMatch = line.match(/^case\s+([a-zA-Z_]\w*)\s+of$/i);
      if (caseMatch) {
        const targetVal = Number(vars[caseMatch[1]]);
        const { body, endIdx } = extractParenBlock(blockLines, i + 1);
        const inner = body.slice(1, -1);
        let k = 0;
        while (k < inner.length) {
          const lbl = inner[k].match(/^(\d+)\s*:\s*$/);
          if (lbl) {
            const caseNum = Number(lbl[1]);
            const sub = extractParenBlock(inner, k + 1);
            if (caseNum === targetVal) {
              execBlock(sub.body.slice(1, -1), { ...vars }, caseNum);
            }
            k = sub.endIdx + 1;
          } else {
            k++;
          }
        }
        i = endIdx + 1;
        continue;
      }

      // Property rotation assignment: w.rotation = eulerAngles 90 0 0
      const rotMatch = line.match(/^([a-zA-Z_]\w*)\.rotation\s*=\s*eulerAngles\s+([0-9.-]+)\s+([0-9.-]+)\s+([0-9.-]+)/i);
      if (rotMatch) {
        const refObj = vars[rotMatch[1]] as MaxScriptPrimitive | undefined;
        if (refObj && typeof refObj === 'object' && 'rotationDeg' in refObj) {
          refObj.rotationDeg = [Number(rotMatch[2]), Number(rotMatch[3]), Number(rotMatch[4])];
        }
        i++;
        continue;
      }

      // Local variable assignment (numeric, string, or primitive call `local w = C ...`)
      const localAssign = line.match(/^(?:local\s+)?([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (localAssign) {
        const lhs = localAssign[1];
        const rhs = localAssign[2].trim();
        const primCall = rhs.match(/^([BSCKT])\s+(.+)$/);
        if (primCall) {
          const created = createPrimitiveFromCall(
            primCall[1],
            primCall[2],
            vars,
            materials,
            currentArtworkIdx,
            ++objCounter
          );
          if (created) {
            objects.push(created);
            vars[lhs] = created;
          }
        } else if (rhs.includes('"') || rhs.includes('as string')) {
          vars[lhs] = evalStringExpr(rhs, vars);
        } else {
          vars[lhs] = evalMathExpr(rhs, vars);
        }
        i++;
        continue;
      }

      // Standalone primitive call: B / S / C / K / T
      const directCall = line.match(/^([BSCKT])\s+(.+)$/);
      if (directCall) {
        const created = createPrimitiveFromCall(
          directCall[1],
          directCall[2],
          vars,
          materials,
          currentArtworkIdx,
          ++objCounter
        );
        if (created) objects.push(created);
        i++;
        continue;
      }

      i++;
    }
  };

  execBlock(lines, {}, 0);

  // Build artwork summaries
  const artMap = new Map<number, MaxScriptPrimitive[]>();
  for (const obj of objects) {
    if (obj.artworkIndex > 0) {
      const list = artMap.get(obj.artworkIndex) || [];
      list.push(obj);
      artMap.set(obj.artworkIndex, list);
    }
  }

  const artworks: ParsedArtworkSummary[] = [];
  Array.from(artMap.entries())
    .sort((a, b) => a[0] - b[0])
    .forEach(([idx, list]) => {
      const base = list.find((o) => o.name.endsWith('_BASE')) || list[0];
      artworks.push({
        index: idx,
        title: ARTWORK_TITLES_VI[idx] || `Mẫu 3D #${idx}`,
        center: [base.pos[0], base.pos[1], 10],
        objectCount: list.length,
      });
    });

  if (objects.length === 0) {
    warnings.push('Chưa tìm thấy hình khối 3D hợp lệ (B, S, C, K, T) trong đoạn code vừa dán.');
  }

  return { objects, artworks, lights, backgroundRgb, warnings };
}

function createPrimitiveFromCall(
  fnLetter: string,
  argString: string,
  vars: Record<string, any>,
  materials: Record<string, MaxScriptMaterial>,
  artworkIndex: number,
  objCounter: number
): MaxScriptPrimitive | null {
  const args = splitTopLevelArgs(argString);
  const name = evalStringExpr(args[0] || `"Obj_${objCounter}"`, vars);
  const pos = evalPoint3(args[1] || '[0,0,0]', vars);
  const label = ARTWORK_TITLES_VI[artworkIndex] || (artworkIndex > 0 ? `Mẫu #${artworkIndex}` : 'Cảnh 3D');

  if (fnLetter === 'B' && args.length >= 6) {
    return {
      id: `prim_${objCounter}`,
      kind: 'box',
      name,
      artworkIndex,
      artworkLabel: label,
      pos,
      rotationDeg: [0, 0, 0],
      params: {
        w: Math.max(0.1, evalMathExpr(args[2], vars)),
        l: Math.max(0.1, evalMathExpr(args[3], vars)),
        h: Math.max(0.1, evalMathExpr(args[4], vars)),
      },
      material: evalMaterial(args[5], vars, materials),
    };
  }
  if (fnLetter === 'S' && args.length >= 4) {
    return {
      id: `prim_${objCounter}`,
      kind: 'sphere',
      name,
      artworkIndex,
      artworkLabel: label,
      pos,
      rotationDeg: [0, 0, 0],
      params: {
        r: Math.max(0.1, evalMathExpr(args[2], vars)),
        segments: 24,
      },
      material: evalMaterial(args[3], vars, materials),
    };
  }
  if (fnLetter === 'C' && args.length >= 5) {
    return {
      id: `prim_${objCounter}`,
      kind: 'cylinder',
      name,
      artworkIndex,
      artworkLabel: label,
      pos,
      rotationDeg: [0, 0, 0],
      params: {
        r: Math.max(0.1, evalMathExpr(args[2], vars)),
        h: Math.max(0.1, evalMathExpr(args[3], vars)),
      },
      material: evalMaterial(args[4], vars, materials),
    };
  }
  if (fnLetter === 'K' && args.length >= 6) {
    return {
      id: `prim_${objCounter}`,
      kind: 'cone',
      name,
      artworkIndex,
      artworkLabel: label,
      pos,
      rotationDeg: [0, 0, 0],
      params: {
        r1: Math.max(0, evalMathExpr(args[2], vars)),
        r2: Math.max(0, evalMathExpr(args[3], vars)),
        h: Math.max(0.1, evalMathExpr(args[4], vars)),
      },
      material: evalMaterial(args[5], vars, materials),
    };
  }
  if (fnLetter === 'T' && args.length >= 5) {
    return {
      id: `prim_${objCounter}`,
      kind: 'torus',
      name,
      artworkIndex,
      artworkLabel: label,
      pos,
      rotationDeg: [0, 0, 0],
      params: {
        r1: Math.max(0.2, evalMathExpr(args[2], vars)),
        r2: Math.max(0.1, evalMathExpr(args[3], vars)),
      },
      material: evalMaterial(args[4], vars, materials),
    };
  }
  return null;
}
