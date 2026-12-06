import { Type } from "@google/genai";
import { encodeSvgDataUrl, sanitizeSvgMarkup } from "./svgDiagramGenerator";
import {
  buildProcreateCharacterOrPlayerSvg,
  hasComplexCustomScene,
  isPersonOrPlayerPrompt,
} from "./procreateCharacterArt";

export interface PhotoEditRecipe {
  brightness?: number; // 50..180 (default 100)
  contrast?: number; // 50..180 (default 100)
  saturate?: number; // 0..220 (default 100)
  sepia?: number; // 0..100 (default 0)
  grayscale?: number; // 0..100 (default 0)
  hueRotate?: number; // -180..180 (default 0)
  blur?: number; // 0..8 (default 0)
  vignette?: number; // 0..0.8 (default 0)
  tintColor?: string; // hex e.g. #0ea5e9
  tintOpacity?: number; // 0..0.45
  rotation?: 0 | 90 | 180 | 270;
  flipHorizontal?: boolean;
  cropRatio?: "original" | "1:1" | "16:9" | "9:16" | "4:3";
  frameStyle?: "none" | "clean_white" | "golden" | "neon_emerald" | "polaroid";
  captionText?: string;
  captionPosition?: "top" | "bottom";
  captionColor?: string;
  stickers?: Array<"sparkles" | "stars" | "hearts" | "sun_glow" | "confetti">;
  summaryVi?: string;
}

export interface FreeImageGenerationResult {
  imageUrl: string;
  fallbackUrl: string;
  svgMarkup: string;
  width: number;
  height: number;
  aspectRatio: "1:1" | "16:9" | "9:16" | "3:4" | "4:3";
  seed: number;
  explanation?: string;
}

export function getDimensionsForRatio(ratio: string): {
  width: number;
  height: number;
  aspectRatio: "1:1" | "16:9" | "9:16" | "3:4" | "4:3";
} {
  if (ratio === "16:9") return { width: 1344, height: 768, aspectRatio: "16:9" };
  if (ratio === "9:16") return { width: 768, height: 1344, aspectRatio: "9:16" };
  if (ratio === "3:4") return { width: 896, height: 1152, aspectRatio: "3:4" };
  if (ratio === "4:3") return { width: 1152, height: 896, aspectRatio: "4:3" };
  return { width: 1024, height: 1024, aspectRatio: "1:1" };
}

function escapeXmlArt(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildFallbackRichVectorArt(
  topic: string,
  width: number,
  height: number,
  seed: number
): string {
  const safeTopic = escapeXmlArt((topic || "Tác phẩm Procreate Max10").slice(0, 62));
  const cx = Math.round(width * 0.52);
  const cy = Math.round(height * 0.42);
  const r = Math.round(Math.min(width, height) * 0.17);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="sky_${seed}" x1="12%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="38%" stop-color="#1e3a5f"/>
      <stop offset="72%" stop-color="#0d9488"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.88"/>
    </linearGradient>
    <radialGradient id="glow_${seed}" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.92"/>
      <stop offset="40%" stop-color="#38bdf8" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ridgeFar_${seed}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="ridgeNear_${seed}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f766e"/>
      <stop offset="55%" stop-color="#065f46"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <filter id="softGlow_${seed}" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
    <filter id="bloom_${seed}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#sky_${seed})"/>
  <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 2.3)}" fill="url(#glow_${seed})" filter="url(#softGlow_${seed})"/>
  <ellipse cx="${Math.round(width * 0.34)}" cy="${Math.round(height * 0.25)}" rx="${Math.round(width * 0.24)}" ry="${Math.round(height * 0.08)}" fill="#fde68a" opacity="0.16" filter="url(#softGlow_${seed})"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fef9c3" fill-opacity="0.9" filter="url(#bloom_${seed})"/>
  <path d="M0,${Math.round(height * 0.66)} Q${Math.round(width * 0.22)},${Math.round(height * 0.51)} ${Math.round(width * 0.48)},${Math.round(height * 0.62)} T${width},${Math.round(height * 0.56)} L${width},${height} L0,${height} Z" fill="url(#ridgeFar_${seed})"/>
  <path d="M0,${Math.round(height * 0.77)} Q${Math.round(width * 0.3)},${Math.round(height * 0.62)} ${Math.round(width * 0.66)},${Math.round(height * 0.75)} T${width},${Math.round(height * 0.7)} L${width},${height} L0,${height} Z" fill="url(#ridgeNear_${seed})"/>
  <path d="M${Math.round(width * 0.08)},${Math.round(height * 0.78)} Q${Math.round(width * 0.34)},${Math.round(height * 0.65)} ${Math.round(width * 0.65)},${Math.round(height * 0.75)}" fill="none" stroke="#5eead4" stroke-width="3.5" stroke-linecap="round" opacity="0.7" filter="url(#bloom_${seed})"/>
  <circle cx="${Math.round(width * 0.2)}" cy="${Math.round(height * 0.22)}" r="4.5" fill="#fef08a" filter="url(#bloom_${seed})"/>
  <circle cx="${Math.round(width * 0.79)}" cy="${Math.round(height * 0.18)}" r="5" fill="#ffffff" filter="url(#bloom_${seed})"/>
  <circle cx="${Math.round(width * 0.85)}" cy="${Math.round(height * 0.36)}" r="3.5" fill="#bae6fd"/>
  <circle cx="${Math.round(width * 0.14)}" cy="${Math.round(height * 0.42)}" r="3.5" fill="#fde68a"/>
  <g opacity="0.92">
    <rect x="${Math.round(width * 0.16)}" y="${Math.round(height * 0.82)}" width="${Math.round(width * 0.68)}" height="${Math.round(height * 0.1)}" rx="22" fill="#0f172a" fill-opacity="0.68" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
    <text x="50%" y="${Math.round(height * 0.882)}" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-size="${Math.max(18, Math.round(width * 0.024))}" font-weight="700" fill="#f8fafc">${safeTopic}</text>
  </g>
</svg>`;
}

export async function createFreeVectorArt(params: {
  prompt: string;
  style?: string;
  aspectRatio?: string;
  generateWithGemini: (req: { contents: any; config?: any }) => Promise<any>;
}): Promise<FreeImageGenerationResult> {
  const { width, height, aspectRatio } = getDimensionsForRatio(params.aspectRatio || "1:1");
  const seed = Math.floor(Math.random() * 900000) + 100000;
  const styleDesc = (params.style || "Procreate digital painting illustration").trim();

  // Ultra-fast instant path (<10ms) for people & football/sports players!
  if (isPersonOrPlayerPrompt(params.prompt) && !hasComplexCustomScene(params.prompt)) {
    const instant = buildProcreateCharacterOrPlayerSvg(params.prompt, width, height, seed);
    const imageUrl = encodeSvgDataUrl(instant.svgMarkup);
    return {
      imageUrl,
      fallbackUrl: imageUrl,
      svgMarkup: instant.svgMarkup,
      width,
      height,
      aspectRatio,
      seed,
      explanation: instant.explanation,
    };
  }

  const systemInstruction = `You are a fast Procreate digital illustrator outputting compact, luminous SVG artwork.
Canvas: width="${width}" height="${height}" viewBox="0 0 ${width} ${height}".
Artistic style: ${styleDesc}.

FAST PROCREATE ART RULES (use 22-40 crisp vector elements with integer coordinates for instant speed!):
1. ATMOSPHERE: Full-bleed <linearGradient> / <radialGradient> backdrop + 1-2 soft <filter id="softGlow"><feGaussianBlur stdDeviation="12"/></filter> lighting blooms.
2. SUBJECT SCULPTING: Build the EXACT subject clearly! If drawing a person or football/sports player, sculpt balanced head + hair + expressive eyes/smile, proportional jersey/torso + collar/number, dynamic bent arms & legs + cleats, soccer ball, and warm rim highlight.
3. TEXT RULE: Only add short crisp Vietnamese <text> if the user explicitly requested words/numbers/poster titles; otherwise pure artwork with NO random captions.
4. STRICT OUTPUT: Return ONLY valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">...</svg> followed optionally by 1 short Vietnamese sentence after </svg>. No <script>, <foreignObject>, external URLs, or on* handlers.`;

  let rawOutput = "";
  try {
    const res = await Promise.race([
      params.generateWithGemini({
        contents: `Paint a fast, vibrant Procreate-style SVG illustration depicting: "${params.prompt}". Keep SVG concise (22-40 elements, integer coordinates) and expressive.`,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: "LOW" },
        },
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Fast vector timeout 9s")), 9000)),
    ]);
    rawOutput = String(res?.text || "");
  } catch (err) {
    console.warn("Free vector art generation fallback triggered:", err);
  }

  const sanitized = sanitizeSvgMarkup(rawOutput, width, height);
  const fallbackArt = isPersonOrPlayerPrompt(params.prompt)
    ? buildProcreateCharacterOrPlayerSvg(params.prompt, width, height, seed)
    : { svgMarkup: buildFallbackRichVectorArt(params.prompt, width, height, seed), explanation: "" };
  const svgMarkup = sanitized || fallbackArt.svgMarkup;
  const imageUrl = encodeSvgDataUrl(svgMarkup);

  let explanation = "";
  if (sanitized && rawOutput) {
    const endIdx = rawOutput.toLowerCase().lastIndexOf("</svg>");
    if (endIdx !== -1) {
      explanation = rawOutput.slice(endIdx + 6).replace(/```/g, "").trim();
    }
  } else if (!sanitized && fallbackArt.explanation) {
    explanation = fallbackArt.explanation;
  }

  return {
    imageUrl,
    fallbackUrl: imageUrl,
    svgMarkup,
    width,
    height,
    aspectRatio,
    seed,
    explanation,
  };
}

export async function editFreeVectorArt(params: {
  previousSvg?: string;
  previousPrompt?: string;
  editInstruction: string;
  aspectRatio?: string;
  generateWithGemini: (req: { contents: any; config?: any }) => Promise<any>;
}): Promise<FreeImageGenerationResult> {
  const { width, height, aspectRatio } = getDimensionsForRatio(params.aspectRatio || "1:1");
  const seed = Math.floor(Math.random() * 900000) + 100000;

  const hasPreviousSvg = Boolean(params.previousSvg && params.previousSvg.includes("<svg"));
  const systemInstruction = `You are a master SVG artwork editor.
Canvas: width="${width}" height="${height}" viewBox="0 0 ${width} ${height}".
Task: Apply the user's requested edit cleanly while keeping the core subject and composition intact.
STRICT RULES:
1. Output the COMPLETE updated <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">...</svg> (never partial diffs!).
2. Apply the requested changes accurately (colors, lighting, background, added objects, text/badges, mood).
3. Keep font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", accurate Vietnamese diacritics, and NO <script>, <foreignObject>, external URLs, or event attributes.
4. Optionally add a 1-sentence Vietnamese note after </svg> summarizing what changed.`;

  const userPrompt = hasPreviousSvg
    ? `Here is the current SVG illustration:\n${params.previousSvg}\n\nUser edit request: "${params.editInstruction}"\nReturn the complete modified SVG.`
    : `Original artwork description: "${params.previousPrompt || "Creative illustration"}"\nUser edit request: "${params.editInstruction}"\nCreate the updated complete SVG illustration reflecting both the original scene and the requested edit.`;

  let rawOutput = "";
  try {
    const res = await params.generateWithGemini({
      contents: userPrompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: "LOW" },
      },
    });
    rawOutput = String(res?.text || "");
  } catch (err) {
    console.warn("Free vector art edit fallback:", err);
  }

  const sanitized = sanitizeSvgMarkup(rawOutput, width, height);
  const svgMarkup =
    sanitized ||
    (hasPreviousSvg ? params.previousSvg! : buildFallbackRichVectorArt(params.editInstruction, width, height, seed));
  const imageUrl = encodeSvgDataUrl(svgMarkup);

  let explanation = "";
  if (sanitized && rawOutput) {
    const endIdx = rawOutput.toLowerCase().lastIndexOf("</svg>");
    if (endIdx !== -1) {
      explanation = rawOutput.slice(endIdx + 6).replace(/```/g, "").trim();
    }
  }

  return {
    imageUrl,
    fallbackUrl: imageUrl,
    svgMarkup,
    width,
    height,
    aspectRatio,
    seed,
    explanation,
  };
}

export async function editUploadedPhotoFree(params: {
  imageBase64: string;
  mimeType: string;
  editInstruction: string;
  aspectRatio?: string;
  generateWithGemini: (req: { contents: any; config?: any }) => Promise<any>;
}): Promise<{
  mode: "photo_adjust_overlay" | "vector_restyle";
  photoEditRecipe?: PhotoEditRecipe;
  vectorResult?: FreeImageGenerationResult;
  explanation: string;
}> {
  const lower = (params.editInstruction || "").toLowerCase();
  const wantsRedrawStyle = [
    "vẽ lại",
    "chuyển thành tranh",
    "hoạt hình",
    "anime",
    "chibi",
    "biến thành tranh",
    "phác thảo",
    "procreate",
    "hoàn thiện nét vẽ",
    "tô màu đẹp",
    "sơn dầu",
    "màu nước",
    "vẽ đẹp",
    "svg",
    "vector",
  ].some((k) => lower.includes(k));

  const cleanMime = params.mimeType && params.mimeType.startsWith("image/") ? params.mimeType : "image/jpeg";

  if (wantsRedrawStyle) {
    const { width, height, aspectRatio } = getDimensionsForRatio(params.aspectRatio || "1:1");
    const seed = Math.floor(Math.random() * 900000) + 100000;
    let rawOutput = "";
    try {
      const res = await params.generateWithGemini({
        contents: {
          parts: [
            { inlineData: { data: params.imageBase64, mimeType: cleanMime } },
            {
              text: `Observe every line, silhouette, pose, composition, and color zone in this uploaded drawing/photo carefully.
Transform and elevate it into a lush, luminous Procreate-style digital painting SVG (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">...</svg>) following the user's instruction: "${params.editInstruction}".
Paint with layered multi-stop gradients, soft <feGaussianBlur> ambient lighting/glow halos, smooth organic Bézier brushwork, rich depth shading, and crisp warm rim-lights while faithfully preserving the user's original drawing layout!
Output the complete valid SVG first, followed by a brief 1-2 sentence Vietnamese description after </svg>. Never use <script>, <foreignObject>, external URLs, or event attributes.`,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: "LOW" },
        },
      });
      rawOutput = String(res?.text || "");
    } catch (err) {
      console.warn("Photo vector restyle fallback:", err);
    }

    const sanitized = sanitizeSvgMarkup(rawOutput, width, height);
    const svgMarkup = sanitized || buildFallbackRichVectorArt(params.editInstruction, width, height, seed);
    const imageUrl = encodeSvgDataUrl(svgMarkup);
    let explanation = "";
    if (sanitized && rawOutput) {
      const endIdx = rawOutput.toLowerCase().lastIndexOf("</svg>");
      if (endIdx !== -1) explanation = rawOutput.slice(endIdx + 6).replace(/```/g, "").trim();
    }
    return {
      mode: "vector_restyle",
      vectorResult: {
        imageUrl,
        fallbackUrl: imageUrl,
        svgMarkup,
        width,
        height,
        aspectRatio,
        seed,
        explanation,
      },
      explanation:
        explanation ||
        `✨ **Max10 AI** đã vẽ lại ảnh của bạn theo yêu cầu *"${params.editInstruction}"*! Bạn có thể bấm **Phóng to** hoặc **Tải ảnh xuống**.`,
    };
  }

  // Default: Real non-destructive Canvas Photo Edit Recipe generated by multimodal vision
  try {
    const res: any = await Promise.race([
      params.generateWithGemini({
        contents: {
          parts: [
            { inlineData: { data: params.imageBase64, mimeType: cleanMime } },
            {
              text: `You are an expert photo editor. Analyze the uploaded image and convert the user's editing request into exact visual adjustment parameters.
User edit instruction: "${params.editInstruction}"
Return JSON with:
- brightness: integer 50..180 (100 is unchanged)
- contrast: integer 50..180 (100 is unchanged)
- saturate: integer 0..220 (100 is unchanged, 0 is B&W)
- sepia: integer 0..100 (0 is none)
- grayscale: integer 0..100 (0 is none)
- hueRotate: integer -180..180 (0 is unchanged)
- blur: number 0..6 (0 is sharp)
- vignette: number 0..0.75 (0 is none)
- tintColor: hex string like "#0ea5e9" or "" if no tint
- tintOpacity: number 0..0.4 (0 if no tint)
- rotation: 0, 90, 180, or 270
- flipHorizontal: boolean
- cropRatio: "original", "1:1", "16:9", "9:16", or "4:3"
- frameStyle: "none", "clean_white", "golden", "neon_emerald", or "polaroid"
- captionText: short text to overlay ONLY if the user requested adding text/title/label, else ""
- captionPosition: "top" or "bottom"
- captionColor: hex color like "#ffffff"
- stickers: array from ["sparkles", "stars", "hearts", "sun_glow", "confetti"] ONLY if user asked for sparkles/stars/hearts/glow/confetti
- summaryVi: friendly 1-2 sentence Vietnamese summary of the edits applied.`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              brightness: { type: Type.NUMBER },
              contrast: { type: Type.NUMBER },
              saturate: { type: Type.NUMBER },
              sepia: { type: Type.NUMBER },
              grayscale: { type: Type.NUMBER },
              hueRotate: { type: Type.NUMBER },
              blur: { type: Type.NUMBER },
              vignette: { type: Type.NUMBER },
              tintColor: { type: Type.STRING },
              tintOpacity: { type: Type.NUMBER },
              rotation: { type: Type.NUMBER },
              flipHorizontal: { type: Type.BOOLEAN },
              cropRatio: { type: Type.STRING },
              frameStyle: { type: Type.STRING },
              captionText: { type: Type.STRING },
              captionPosition: { type: Type.STRING },
              captionColor: { type: Type.STRING },
              stickers: { type: Type.ARRAY, items: { type: Type.STRING } },
              summaryVi: { type: Type.STRING },
            },
            required: ["brightness", "contrast", "saturate", "summaryVi"],
          },
          thinkingConfig: { thinkingLevel: "LOW" },
        },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Photo edit vision timeout 12s")), 12000)
      ),
    ]);

    const parsed = JSON.parse(res?.text || "{}") as PhotoEditRecipe;
    return {
      mode: "photo_adjust_overlay",
      photoEditRecipe: parsed,
      explanation:
        parsed.summaryVi ||
        `✨ **Max10 AI** đã chỉnh sửa ảnh theo yêu cầu *"${params.editInstruction}"*! Bạn có thể tải ảnh mới về máy hoặc nhắn tiếp để chỉnh thêm.`,
    };
  } catch (err) {
    console.warn("Photo edit recipe heuristic fallback:", err);
    const captionMatch = params.editInstruction.match(
      /(?:viết chữ|thêm chữ|chèn chữ|ghi chữ)\s*[:\-]?\s*["“]?([^"”,.;\n]{1,40})["”]?/i
    );
    const stickers: PhotoEditRecipe["stickers"] = [];
    if (lower.includes("sao") || lower.includes("lấp lánh")) stickers.push("sparkles");
    if (lower.includes("tim")) stickers.push("hearts");
    if (lower.includes("nắng")) stickers.push("sun_glow");
    if (lower.includes("pháo") || lower.includes("chúc mừng")) stickers.push("confetti");

    const heuristic: PhotoEditRecipe = {
      brightness: lower.includes("sáng") ? 122 : lower.includes("tối") ? 82 : 105,
      contrast: lower.includes("tương phản") || lower.includes("nét") ? 118 : 108,
      saturate: lower.includes("đen trắng") || lower.includes("trắng đen") ? 0 : lower.includes("rực") ? 135 : 112,
      grayscale: lower.includes("đen trắng") || lower.includes("trắng đen") ? 100 : 0,
      sepia: lower.includes("cổ điển") || lower.includes("vintage") || lower.includes("ấm") ? 45 : 0,
      hueRotate: lower.includes("lạnh") || lower.includes("xanh") ? 15 : 0,
      blur: lower.includes("mờ") ? 2 : 0,
      vignette: lower.includes("nổi bật") || lower.includes("viền tối") ? 0.35 : 0.12,
      tintColor: lower.includes("xanh") ? "#0ea5e9" : lower.includes("vàng") || lower.includes("ấm") ? "#f59e0b" : "",
      tintOpacity: lower.includes("xanh") || lower.includes("vàng") ? 0.16 : 0,
      rotation: lower.includes("180") ? 180 : lower.includes("xoay") ? 90 : 0,
      flipHorizontal: lower.includes("lật"),
      cropRatio: lower.includes("vuông") || lower.includes("1:1")
        ? "1:1"
        : lower.includes("16:9") || lower.includes("ngang")
        ? "16:9"
        : lower.includes("9:16") || lower.includes("dọc")
        ? "9:16"
        : "original",
      frameStyle: lower.includes("polaroid")
        ? "polaroid"
        : lower.includes("vàng") && lower.includes("khung")
        ? "golden"
        : lower.includes("khung")
        ? "clean_white"
        : "none",
      captionText: captionMatch ? captionMatch[1].trim() : "",
      captionPosition: lower.includes("phía trên") || lower.includes("ở trên") ? "top" : "bottom",
      captionColor: "#ffffff",
      stickers,
      summaryVi: `✨ **Max10 AI** đã chỉnh sửa ảnh theo yêu cầu *"${params.editInstruction}"*! Bạn có thể tải ảnh về máy hoặc nhắn tiếp để chỉnh thêm.`,
    };
    return {
      mode: "photo_adjust_overlay",
      photoEditRecipe: heuristic,
      explanation: heuristic.summaryVi!,
    };
  }
}
