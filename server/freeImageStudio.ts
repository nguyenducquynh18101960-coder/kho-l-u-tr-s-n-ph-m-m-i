import { ThinkingLevel, Type } from "@google/genai";
import { encodeSvgDataUrl, sanitizeSvgMarkup } from "./svgDiagramGenerator";
import {
  buildProcreateCharacterOrPlayerSvg,
  hasComplexCustomScene,
  isPersonOrPlayerPrompt,
} from "./procreateCharacterArt";
import { applySmartEditToSvg, buildSmartSubjectVectorArt } from "./smartVectorArt";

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
  seed: number,
  styleHint?: string
): string {
  return buildSmartSubjectVectorArt(topic, width, height, seed, styleHint);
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
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
    : { svgMarkup: buildFallbackRichVectorArt(params.prompt, width, height, seed, styleDesc), explanation: "" };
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
    const res: any = await Promise.race([
      params.generateWithGemini({
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Vector edit timeout 9s")), 9000)),
    ]);
    rawOutput = String(res?.text || "");
  } catch (err) {
    console.warn("Free vector art edit fallback:", err);
  }

  const sanitized = sanitizeSvgMarkup(rawOutput, width, height);
  const smartFallback = sanitized
    ? null
    : applySmartEditToSvg(
        params.previousSvg || "",
        params.previousPrompt || "",
        params.editInstruction,
        width,
        height,
        seed
      );
  const svgMarkup = sanitized || smartFallback!.svgMarkup;
  const imageUrl = encodeSvgDataUrl(svgMarkup);

  let explanation = "";
  if (sanitized && rawOutput) {
    const endIdx = rawOutput.toLowerCase().lastIndexOf("</svg>");
    if (endIdx !== -1) {
      explanation = rawOutput.slice(endIdx + 6).replace(/```/g, "").trim();
    }
  } else if (smartFallback?.summary) {
    explanation = smartFallback.summary;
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
  // Strip appended UI style/ratio suffix before detecting redraw style vs photo adjust!
  const cleanInstruction = (params.editInstruction || "")
    .replace(/\s*\(phong cách[^)]*\)\s*/gi, " ")
    .replace(/\s*\(tỉ lệ[^)]*\)\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const lower = cleanInstruction.toLowerCase();
  const wantsRedrawStyle = [
    "vẽ lại",
    "chuyển thành tranh",
    "hoạt hình",
    "anime",
    "chibi",
    "biến thành tranh",
    "phác thảo",
    "hoàn thiện nét vẽ",
    "tô màu đẹp",
    "sơn dầu",
    "màu nước",
    "svg",
    "vector",
  ].some((k) => lower.includes(k));

  const cleanMime = params.mimeType && params.mimeType.startsWith("image/") ? params.mimeType : "image/jpeg";

  if (wantsRedrawStyle) {
    const { width, height, aspectRatio } = getDimensionsForRatio(params.aspectRatio || "1:1");
    const seed = Math.floor(Math.random() * 900000) + 100000;
    let rawOutput = "";
    try {
      const res: any = await Promise.race([
        params.generateWithGemini({
          contents: {
            parts: [
              { inlineData: { data: params.imageBase64, mimeType: cleanMime } },
              {
                text: `Observe every line, silhouette, pose, composition, and color zone in this uploaded drawing/photo carefully.
Transform and elevate it into a lush, luminous Procreate-style digital painting SVG (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">...</svg>) following the user's instruction: "${cleanInstruction}".
Paint with layered multi-stop gradients, soft <feGaussianBlur> ambient lighting/glow halos, smooth organic Bézier brushwork, rich depth shading, and crisp warm rim-lights while faithfully preserving the user's original drawing layout!
Output the complete valid SVG first, followed by a brief 1-2 sentence Vietnamese description after </svg>. Never use <script>, <foreignObject>, external URLs, or event attributes.`,
              },
            ],
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Photo vector restyle timeout 9s")), 9000)),
      ]);
      rawOutput = String(res?.text || "");
    } catch (err) {
      console.warn("Photo vector restyle fallback:", err);
    }

    const sanitized = sanitizeSvgMarkup(rawOutput, width, height);
    const svgMarkup = sanitized || buildFallbackRichVectorArt(cleanInstruction, width, height, seed);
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
        `✨ **Max10 AI** đã vẽ lại ảnh của bạn theo yêu cầu *"${cleanInstruction}"*! Bạn có thể bấm **Phóng to** hoặc **Tải ảnh xuống**.`,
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
User edit instruction: "${cleanInstruction}"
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
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Photo edit vision timeout 9s")), 9000)
      ),
    ]);

    const parsed = JSON.parse(res?.text || "{}") as PhotoEditRecipe;
    return {
      mode: "photo_adjust_overlay",
      photoEditRecipe: parsed,
      explanation:
        parsed.summaryVi ||
        `✨ **Max10 AI** đã chỉnh sửa ảnh theo yêu cầu *"${cleanInstruction}"*! Bạn có thể tải ảnh mới về máy hoặc nhắn tiếp để chỉnh thêm.`,
    };
  } catch (err) {
    console.warn("Photo edit recipe heuristic fallback:", err);
    const captionMatch = cleanInstruction.match(
      /(?:viết chữ|thêm chữ|chèn chữ|ghi chữ|thêm tiêu đề)\s*[:\-]?\s*["“]?([^"”,.;\n]{1,40})["”]?/i
    );
    const stickers: PhotoEditRecipe["stickers"] = [];
    if (lower.includes("sao") || lower.includes("lấp lánh") || lower.includes("sparkle")) stickers.push("sparkles");
    if (lower.includes("tim") || lower.includes("heart")) stickers.push("hearts");
    if (lower.includes("nắng") || lower.includes("sun")) stickers.push("sun_glow");
    if (lower.includes("pháo") || lower.includes("chúc mừng")) stickers.push("confetti");

    const heuristic: PhotoEditRecipe = {
      brightness: lower.includes("sáng") ? 124 : lower.includes("tối") ? 82 : 104,
      contrast: lower.includes("tương phản") || lower.includes("nét") || lower.includes("rõ") ? 120 : 106,
      saturate: lower.includes("đen trắng") || lower.includes("trắng đen") ? 0 : lower.includes("rực") || lower.includes("tươi") ? 135 : 108,
      grayscale: lower.includes("đen trắng") || lower.includes("trắng đen") ? 100 : 0,
      sepia: lower.includes("cổ điển") || lower.includes("vintage") || lower.includes("ấm") ? 45 : 0,
      hueRotate: lower.includes("lạnh") || lower.includes("xanh") ? 15 : 0,
      blur: lower.includes("mờ") ? 2 : 0,
      vignette: lower.includes("nổi bật") || lower.includes("viền tối") ? 0.35 : 0.1,
      tintColor: lower.includes("xanh") ? "#0ea5e9" : lower.includes("vàng") || lower.includes("ấm") ? "#f59e0b" : lower.includes("hồng") ? "#ec4899" : "",
      tintOpacity: lower.includes("xanh") || lower.includes("vàng") || lower.includes("hồng") ? 0.16 : 0,
      rotation: lower.includes("180") ? 180 : lower.includes("xoay") ? 90 : 0,
      flipHorizontal: lower.includes("lật"),
      cropRatio: lower.includes("vuông") || lower.includes("1:1")
        ? "1:1"
        : lower.includes("16:9") || lower.includes("ngang")
        ? "16:9"
        : lower.includes("9:16") || lower.includes("dọc")
        ? "9:16"
        : lower.includes("4:3")
        ? "4:3"
        : "original",
      frameStyle: lower.includes("polaroid")
        ? "polaroid"
        : lower.includes("vàng") && lower.includes("khung")
        ? "golden"
        : lower.includes("neon")
        ? "neon_emerald"
        : lower.includes("khung")
        ? "clean_white"
        : "none",
      captionText: captionMatch ? captionMatch[1].trim() : "",
      captionPosition: lower.includes("phía trên") || lower.includes("ở trên") ? "top" : "bottom",
      captionColor: "#ffffff",
      stickers,
      summaryVi: `✨ **Max10 AI** đã chỉnh sửa ảnh theo yêu cầu *"${cleanInstruction}"*! Bạn có thể tải ảnh về máy hoặc nhắn tiếp để chỉnh thêm.`,
    };
    return {
      mode: "photo_adjust_overlay",
      photoEditRecipe: heuristic,
      explanation: heuristic.summaryVi!,
    };
  }
}
