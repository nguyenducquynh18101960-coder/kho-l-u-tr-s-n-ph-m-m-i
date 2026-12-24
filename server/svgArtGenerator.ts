import { ThinkingLevel } from "@google/genai";
import {
  buildFallbackDiagramSvg,
  detectDiagramCategory,
  encodeSvgDataUrl,
  isEducationalSvgDiagramRequest,
  sanitizeSvgMarkup,
} from "./svgDiagramGenerator";
import {
  buildProcreateCharacterOrPlayerSvg,
  hasComplexCustomScene,
  isPersonOrPlayerPrompt,
} from "./procreateCharacterArt";
import { buildSmartSubjectVectorArt } from "./smartVectorArt";

export interface ArtisticSvgResult {
  svgMarkup: string;
  imageUrl: string;
  fallbackUrl: string;
  width: number;
  height: number;
  aspectRatio: "1:1" | "16:9" | "9:16" | "3:4" | "4:3";
  seed: number;
  explanation: string;
  provider: string;
  usedFallback: boolean;
}

export function getSvgCanvasDimensions(aspectRatio: string): {
  width: number;
  height: number;
  aspectRatio: "1:1" | "16:9" | "9:16" | "3:4" | "4:3";
} {
  switch (aspectRatio) {
    case "16:9":
      return { width: 1280, height: 720, aspectRatio: "16:9" };
    case "9:16":
      return { width: 720, height: 1280, aspectRatio: "9:16" };
    case "3:4":
      return { width: 900, height: 1200, aspectRatio: "3:4" };
    case "4:3":
      return { width: 1200, height: 900, aspectRatio: "4:3" };
    default:
      return { width: 1024, height: 1024, aspectRatio: "1:1" };
  }
}

/**
 * Generates crisp, colorful, detailed SVG vector artwork using the app's default
 * Gemini text model (zero external image APIs, zero Imagen quota limits).
 * Falls back smoothly to local rich SVG builders if the model times out or returns
 * incomplete XML so students never encounter broken images.
 */
export async function generateArtisticSvgWithGemini(params: {
  prompt: string;
  style?: string;
  aspectRatio?: string;
  subject?: string;
  grade?: string;
  generateWithGemini: (req: { contents: any; config?: any }) => Promise<any>;
}): Promise<ArtisticSvgResult> {
  const cleanPrompt = String(params.prompt || "Tranh minh họa sáng tạo").trim();
  const styleDesc = String(params.style || "Minh họa nghệ thuật vector đầy màu sắc").trim();
  const { width, height, aspectRatio } = getSvgCanvasDimensions(params.aspectRatio || "4:3");
  const seed = Math.floor(Math.random() * 900000) + 100000;

  const isEduDiagram = isEducationalSvgDiagramRequest(cleanPrompt);
  const diagramCategory = isEduDiagram ? detectDiagramCategory(cleanPrompt) : null;

  const systemInstruction = `Bạn là Họa sĩ Đồ họa Vector SVG & Chuyên gia Thiết kế Minh họa Học thuật xuất sắc của Max10 AI.
Nhiệm vụ: Tạo ra một bức tranh / sơ đồ SVG nghệ thuật, NHIỀU MÀU SẮC, CHI TIẾT, CÂN ĐỐI và SẮC NÉT cho mô tả của học sinh.

THÔNG SỐ KHUNG HÌNH:
- <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">

YÊU CẦU CHẤT LƯỢNG ĐỒ HỌA:
1. BẢNG MÀU & ÁNH SÁNG:
   - Khai báo <defs> gồm nhiều <linearGradient> / <radialGradient> hài hòa, tươi sáng (không dùng màu tối xỉn trừ khi đề yêu cầu ban đêm/vũ trụ).
   - Có hiệu ứng bóng đổ mềm (<feDropShadow> hoặc <feGaussianBlur>) để vật thể nổi khối 3D nhẹ nhàng.
   - Bố cục nhiều lớp rõ ràng: nền (background) → cảnh phụ/họa tiết (midground) → chủ thể chính chi tiết ở trung tâm (hero subject) → điểm sáng & chi tiết nhỏ (highlights & accents).
2. NỘI DUNG CHỦ ĐỀ:
   - Nếu là Sơ đồ thí nghiệm / Khoa học: vẽ dụng cụ thủy tinh, tia sáng, mũi tên chỉ chiều, chú thích tiếng Việt chuẩn dấu, dễ đọc.
   - Nếu là Hình học / Đồ thị Toán: vẽ lưới tọa độ mờ tinh tế, đường nét rõ, đánh dấu điểm (A, B, C, O, R...), góc vuông, ký hiệu rõ ràng.
   - Nếu là Bản đồ tư duy / Infographic: vẽ node trung tâm nổi bật, nhánh cong Bézier nhiều màu, các thẻ nội dung gọn gàng không tràn chữ.
   - Nếu là Tranh minh họa / Nhân vật hoạt hình / Phong cảnh: tạo hình dễ thương, biểu cảm sinh động, đường cong Bézier mượt mà, nhiều chi tiết phụ đáng yêu (mây, lá cây, ánh sáng lấp lánh, bong bóng...).
3. CHỮ TIẾNG VIỆT:
   - Chỉ thêm chữ <text> khi đề bài cần nhãn/chú thích/sơ đồ/poster; luôn dùng font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", font-weight rõ ràng, có dấu tiếng Việt chính xác và không chồng lấn lên nhau.
4. QUY TẮC BẢO MẬT & ĐỊNH DẠNG BẮT BUỘC:
   - Trả về DUY NHẤT mã <svg ...>...</svg> hoàn chỉnh (có đầy đủ thẻ đóng </svg>).
   - Tuyệt đối KHÔNG dùng <script>, <foreignObject>, <iframe>, <image href="http...">, thuộc tính on* hay đường dẫn ngoài.
   - Sau thẻ </svg>, có thể viết thêm đúng 1 câu tiếng Việt ngắn gọn giới thiệu bức vẽ.`;

  const userContent = isEduDiagram
    ? `Hãy vẽ SVG sắc nét, nhiều màu sắc, chi tiết cho chủ đề học tập (${diagramCategory || "minh họa"}): "${cleanPrompt}". Phong cách: ${styleDesc}. Kích thước viewBox 0 0 ${width} ${height}. Đảm bảo mọi chữ tiếng Việt gọn đẹp, không tràn khung.`
    : `Hãy vẽ bức tranh đồ họa vector SVG nghệ thuật, rực rỡ, nhiều chi tiết, bố cục cân đối cho yêu cầu: "${cleanPrompt}". Phong cách mong muốn: ${styleDesc}. Kích thước viewBox 0 0 ${width} ${height}. Dùng gradient, đường cong Bézier mượt mà, hiệu ứng ánh sáng và nhiều chi tiết sinh động.`;

  let rawOutput = "";
  try {
    const response: any = await Promise.race([
      params.generateWithGemini({
        contents: userContent,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Gemini SVG generation timeout after 22s")), 22000)
      ),
    ]);
    rawOutput = String(response?.text || "");
  } catch (err: any) {
    console.warn("Gemini text-to-SVG notice (using local vector fallback):", String(err?.message || err).slice(0, 160));
  }

  const sanitized = sanitizeSvgMarkup(rawOutput, width, height);
  const looksRichEnough =
    sanitized.length > 260 &&
    /<(?:path|circle|ellipse|rect|polygon|polyline|line)\b/i.test(sanitized);

  if (looksRichEnough) {
    const imageUrl = encodeSvgDataUrl(sanitized);
    let explanation = "";
    const endIdx = rawOutput.toLowerCase().lastIndexOf("</svg>");
    if (endIdx !== -1) {
      explanation = rawOutput
        .slice(endIdx + 6)
        .replace(/```/g, "")
        .trim()
        .slice(0, 320);
    }
    return {
      svgMarkup: sanitized,
      imageUrl,
      fallbackUrl: imageUrl,
      width,
      height,
      aspectRatio,
      seed,
      explanation:
        explanation ||
        `✨ Đã vẽ minh họa Vector SVG sắc nét cho "${cleanPrompt.slice(0, 80)}". Bạn có thể bấm Tải ảnh PNG về máy để lưu ngay nhé!`,
      provider: "Max10 Vector SVG (Gemini)",
      usedFallback: false,
    };
  }

  // Graceful local vector fallback so students NEVER see errors or broken images
  let fallbackSvg = "";
  let fallbackExplanation = "";

  if (isEduDiagram && diagramCategory) {
    fallbackSvg = buildFallbackDiagramSvg(
      cleanPrompt,
      diagramCategory,
      params.subject || "Tổng hợp",
      params.grade || "Lớp 9"
    );
    fallbackExplanation = `✨ Đã tạo sơ đồ minh họa Vector SVG sắc nét cho "${cleanPrompt.slice(0, 80)}".`;
  } else if (isPersonOrPlayerPrompt(cleanPrompt) && !hasComplexCustomScene(cleanPrompt)) {
    const charArt = buildProcreateCharacterOrPlayerSvg(cleanPrompt, width, height, seed);
    fallbackSvg = charArt.svgMarkup;
    fallbackExplanation =
      charArt.explanation || `✨ Đã vẽ minh họa Vector SVG nhân vật cho "${cleanPrompt.slice(0, 80)}".`;
  } else {
    fallbackSvg = buildSmartSubjectVectorArt(cleanPrompt, width, height, seed, styleDesc);
    fallbackExplanation = `✨ Đã vẽ minh họa Vector SVG nghệ thuật cho "${cleanPrompt.slice(0, 80)}". Bấm "Tải ảnh PNG về máy" để lưu ảnh chất lượng cao nhé!`;
  }

  const safeFallback = sanitizeSvgMarkup(fallbackSvg, width, height) || fallbackSvg;
  const imageUrl = encodeSvgDataUrl(safeFallback);

  return {
    svgMarkup: safeFallback,
    imageUrl,
    fallbackUrl: imageUrl,
    width,
    height,
    aspectRatio,
    seed,
    explanation: fallbackExplanation,
    provider: "Max10 Vector SVG Studio",
    usedFallback: true,
  };
}
