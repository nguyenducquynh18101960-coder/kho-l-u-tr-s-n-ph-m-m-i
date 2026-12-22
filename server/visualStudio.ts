import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Express } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { buildSmartSubjectVectorArt } from "./smartVectorArt";
import {
  buildFallbackDiagramSvg,
  detectDiagramCategory,
  sanitizeSvgMarkup,
} from "./svgDiagramGenerator";

export type VisualStudioMode =
  | "flashcard"
  | "literature"
  | "mindmap_infographic"
  | "avatar"
  | "poster"
  | "free_image";

export interface OverlayMetadata {
  title: string;
  subtitle?: string;
  word?: string;
  phonetic?: string;
  partOfSpeech?: string;
  vietnameseMeaning?: string;
  exampleEn?: string;
  exampleVi?: string;
  eraOrWork?: string;
  quoteOrCaption?: string;
  branches?: Array<{ heading: string; detail: string }>;
  keyTip?: string;
  badgeLabel?: string;
}

export interface CachedVisualAsset {
  cacheKey: string;
  canonicalKeyword: string;
  originalPrompt: string;
  mode: VisualStudioMode;
  style: string;
  aspectRatio: string;
  fileName: string;
  imageUrl: string;
  enhancedEnglishPrompt: string;
  overlay: OverlayMetadata;
  provider: string;
  seed: number;
  width: number;
  height: number;
  createdAt: number;
  hitCount: number;
}

export interface ImageQueueJob {
  jobId: string;
  userId: string;
  prompt: string;
  mode: VisualStudioMode;
  style: string;
  aspectRatio: string;
  avatarArchetype?: string;
  status: "queued" | "enhancing_prompt" | "generating_image" | "caching_asset" | "completed" | "failed";
  progress: number;
  stageLabel: string;
  position: number;
  createdAt: number;
  updatedAt: number;
  error?: string;
  result?: {
    cached: boolean;
    quotaConsumed: boolean;
    imageUrl: string;
    prompt: string;
    enhancedPrompt: string;
    mode: VisualStudioMode;
    style: string;
    aspectRatio: string;
    provider: string;
    seed: number;
    width: number;
    height: number;
    canonicalKeyword: string;
    overlay: OverlayMetadata;
    quota: DailyImageQuotaInfo;
  };
}

export interface DailyImageQuotaInfo {
  userId: string;
  plan: string;
  role: string;
  date: string;
  used: number;
  limit: number;
  remaining: number;
  isUnlimited: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), "data");
const IMAGE_CACHE_DIR = path.resolve(DATA_DIR, "image_cache");
const IMAGE_CACHE_INDEX_PATH = path.resolve(DATA_DIR, "image_cache_index.json");
const IMAGE_QUOTA_PATH = path.resolve(DATA_DIR, "image_daily_quota.json");
const FREE_TIER_GEMINI_MODEL = "gemini-2.5-flash";
const FREE_TIER_FAST_GEMINI_MODEL = "gemini-3.5-flash-lite";
const FREE_TIER_BACKUP_GEMINI_MODEL = "gemini-4-hydrogen";
export const HF_FLUX_MODEL = "black-forest-labs/FLUX.1-schnell";
export const HF_FLUX_API_URL = `https://router.huggingface.co/hf-inference/models/${HF_FLUX_MODEL}`;

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(IMAGE_CACHE_DIR)) fs.mkdirSync(IMAGE_CACHE_DIR, { recursive: true });
}

function getGenAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Canonical educational synonym map for cross-language Keyword Cache (e.g. "photosynthesis" == "quang hợp")
const CANONICAL_SYNONYMS: Record<string, string> = {
  "quang hop": "photosynthesis",
  "photosynthesis": "photosynthesis",
  "quang hợp": "photosynthesis",
  "te bao": "cell_biology",
  "tế bào": "cell_biology",
  "cell": "cell_biology",
  "biological cell": "cell_biology",
  "he mat troi": "solar_system",
  "hệ mặt trời": "solar_system",
  "solar system": "solar_system",
  "vong tuan hoan nuoc": "water_cycle",
  "vòng tuần hoàn nước": "water_cycle",
  "water cycle": "water_cycle",
  "adn": "dna_helix",
  "dna": "dna_helix",
  "cau truc adn": "dna_helix",
  "cấu trúc adn": "dna_helix",
  "truyen kieu": "truyen_kieu",
  "truyện kiều": "truyen_kieu",
  "nui lua": "volcano",
  "núi lửa": "volcano",
  "volcano": "volcano",
  "nguyen tu": "atom_structure",
  "nguyên tử": "atom_structure",
  "atom": "atom_structure",
  "dien bien phu": "dien_bien_phu",
  "điện biên phủ": "dien_bien_phu",
  "bach dang": "bach_dang_938",
  "bạch đằng": "bach_dang_938",
  "ngo quyen": "bach_dang_938",
  "ngô quyền": "bach_dang_938",
};

export function normalizeCacheKeyword(raw: string): string {
  const trimmed = (raw || "").trim().toLowerCase();
  if (CANONICAL_SYNONYMS[trimmed]) {
    return CANONICAL_SYNONYMS[trimmed];
  }
  const stripped = trimmed
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (CANONICAL_SYNONYMS[stripped]) {
    return CANONICAL_SYNONYMS[stripped];
  }
  return stripped || "educational_visual";
}

function makeCacheKey(
  prompt: string,
  mode: VisualStudioMode,
  style: string,
  aspectRatio: string,
  avatarArchetype?: string
): { cacheKey: string; canonicalKeyword: string } {
  const canonicalKeyword = normalizeCacheKeyword(prompt);
  const rawKey = `${canonicalKeyword}|${mode}|${style}|${aspectRatio}|${avatarArchetype || ""}|svg_v2`;
  const cacheKey = crypto.createHash("sha256").update(rawKey).digest("hex").slice(0, 24);
  return { cacheKey, canonicalKeyword };
}

function loadCacheIndex(): Record<string, CachedVisualAsset> {
  ensureDirs();
  try {
    if (fs.existsSync(IMAGE_CACHE_INDEX_PATH)) {
      return JSON.parse(fs.readFileSync(IMAGE_CACHE_INDEX_PATH, "utf-8"));
    }
  } catch (e) {
    console.warn("Failed to load image cache index:", e);
  }
  return {};
}

function saveCacheIndex(index: Record<string, CachedVisualAsset>) {
  ensureDirs();
  try {
    fs.writeFileSync(IMAGE_CACHE_INDEX_PATH, JSON.stringify(index, null, 2), "utf-8");
  } catch (e) {
    console.warn("Failed to save image cache index:", e);
  }
}

function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

export function getDailyLimitForUser(plan: string = "free", role: string = "student", isAdmin: boolean = false): number {
  if (isAdmin || role === "admin") return 200;
  if (role === "teacher") return 100;
  if (plan === "premium") return 100;
  if (plan === "plus") return 25;
  return 5;
}

function loadQuotaStore(): Record<string, Record<string, number>> {
  ensureDirs();
  try {
    if (fs.existsSync(IMAGE_QUOTA_PATH)) {
      return JSON.parse(fs.readFileSync(IMAGE_QUOTA_PATH, "utf-8"));
    }
  } catch (e) {
    console.warn("Failed to load image quota store:", e);
  }
  return {};
}

function saveQuotaStore(store: Record<string, Record<string, number>>) {
  ensureDirs();
  try {
    fs.writeFileSync(IMAGE_QUOTA_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch (e) {
    console.warn("Failed to save image quota store:", e);
  }
}

export function getUserDailyImageQuota(
  userId: string = "guest",
  plan: string = "free",
  role: string = "student",
  isAdmin: boolean = false
): DailyImageQuotaInfo {
  const date = getTodayKey();
  const limit = getDailyLimitForUser(plan, role, isAdmin);
  const store = loadQuotaStore();
  const dayMap = store[date] || {};
  const used = dayMap[userId] || 0;
  const remaining = Math.max(0, limit - used);
  return {
    userId,
    plan,
    role,
    date,
    used,
    limit,
    remaining,
    isUnlimited: limit >= 100,
  };
}

function incrementUserDailyImageQuota(
  userId: string = "guest",
  plan: string = "free",
  role: string = "student",
  isAdmin: boolean = false
): DailyImageQuotaInfo {
  const date = getTodayKey();
  const store = loadQuotaStore();
  if (!store[date]) {
    const keys = Object.keys(store).sort();
    while (keys.length > 3) {
      const oldest = keys.shift();
      if (oldest) delete store[oldest];
    }
    store[date] = {};
  }
  store[date][userId] = (store[date][userId] || 0) + 1;
  saveQuotaStore(store);
  return getUserDailyImageQuota(userId, plan, role, isAdmin);
}

// Student Safety Guardrail
const BLOCKED_SAFETY_TERMS = [
  "nsfw",
  "nude",
  "naked",
  "sex",
  "porn",
  "blood",
  "gore",
  "kill",
  "murder",
  "suicide",
  "weapon",
  "gun",
  "khỏa thân",
  "khiêu dâm",
  "bạo lực",
  "máu me",
  "tự tử",
  "ma túy",
];

function checkPromptSafety(prompt: string): { safe: boolean; reason?: string } {
  const lower = (prompt || "").toLowerCase();
  for (const term of BLOCKED_SAFETY_TERMS) {
    if (lower.includes(term)) {
      return {
        safe: false,
        reason: "Nội dung không phù hợp với môi trường học đường. Vui lòng nhập chủ đề học tập lành mạnh.",
      };
    }
  }
  return { safe: true };
}

function getDimensions(aspectRatio: string): { width: number; height: number } {
  if (aspectRatio === "16:9") return { width: 1280, height: 720 };
  if (aspectRatio === "9:16") return { width: 720, height: 1280 };
  if (aspectRatio === "4:3") return { width: 1024, height: 768 };
  return { width: 1024, height: 1024 };
}

function getStyleDescription(style: string, mode: VisualStudioMode, avatarArchetype?: string): string {
  if (mode === "avatar") {
    const archetypes: Record<string, string> = {
      cartoon_3d: "friendly 3D-shaded vector student portrait with glowing studio rim light and expressive eyes",
      superhero: "heroic young student superhero vector portrait with energy cape and glowing emblem",
      scientist: "young scientist vector portrait with lab goggles and glowing holographic orbital atoms",
      scholar: "noble academic scholar crest portrait with golden laurel wreath and starry royal blue background",
    };
    return archetypes[avatarArchetype || "cartoon_3d"] || archetypes.cartoon_3d;
  }

  const map: Record<string, string> = {
    chatgpt:
      "Digital illustration in Procreate style, soft gouache and watercolor brush textures, warm lighting, visible hand-drawn brush strokes, pastel color palette",
    procreate:
      "Digital illustration in Procreate style, soft gouache and watercolor brush textures, warm lighting, visible hand-drawn brush strokes, pastel color palette",
    watercolor:
      "Digital illustration in Procreate style, soft gouache and watercolor brush textures, warm lighting, visible hand-drawn brush strokes, pastel color palette",
    photorealistic: "atmospheric scenic vector illustration with realistic sunset/sky gradients and silhouettes",
    "3d_cartoon": "playful colorful Pixar-inspired shaded vector illustration with rounded forms",
    anime: "warm sunlit Studio Ghibli inspired scenic vector illustration with expressive clouds",
    literature_art: "evocative historical and literary vector painting with warm atmospheric moonlight/river/lantern lighting",
    diagram: "clean modern minimalist educational vector backdrop with subtle geometric patterns",
  };
  return map[style] || map.chatgpt;
}

async function generateTextFreePromptAndOverlay(
  rawPrompt: string,
  mode: VisualStudioMode,
  style: string,
  avatarArchetype?: string
): Promise<{ enhancedEnglishPrompt: string; overlay: OverlayMetadata; isSafe: boolean; safetyReason?: string }> {
  const styleDesc = getStyleDescription(style, mode, avatarArchetype);
  const ai = getGenAIClient();

  const instruction = `You are Max10 Visual Studio Prompt & Curriculum Architect.
Analyze the student's input: "${rawPrompt}" for mode="${mode}".
1. Safety check: Ensure it is 100% appropriate for middle/high school education. If harmful/inappropriate, set isSafe=false.
2. Text-Free Visual Prompt Rule:
   Your "enhancedEnglishPrompt" MUST describe ONLY the visual scene/illustration with STRICTLY NO TEXT, NO LETTERS, NO WORDS, NO NUMBERS, NO LABELS inside the SVG art itself, so the app's HTML5 Canvas can render crisp Vietnamese text on top.
   Include style nuance: ${styleDesc}. Keep enhancedEnglishPrompt under 55 words.
3. Structured Vietnamese Overlay Metadata (for HTML5 Canvas rendering):
   - For mode="flashcard": Fill word (English or main concept), phonetic (IPA), partOfSpeech (e.g. "Danh từ (n.)"), vietnameseMeaning (accurate Vietnamese meaning), exampleEn, exampleVi, title, subtitle.
   - For mode="literature": Fill title (tên tác phẩm/sự kiện), eraOrWork (giai đoạn/tác giả), quoteOrCaption (câu thơ/trích dẫn/nhận định đắt giá 1-2 dòng tiếng Việt chuẩn dấu), subtitle.
   - For mode="mindmap_infographic": Fill title (chủ đề ngắn gọn), subtitle (tóm tắt 1 câu), branches (3 to 4 concise items with {heading, detail}), keyTip (1 mẹo ghi nhớ nhanh).
   - For mode="avatar": Fill title (danh hiệu cá nhân), badgeLabel (e.g., "SIÊU ANH HÙNG HỌC TẬP" / "NHÀ KHOA HỌC NHÍ"), subtitle.
   - For mode="poster" or "free_image": Fill title, subtitle, keyTip.`;

  try {
    let response: any = null;
    for (const model of [FREE_TIER_GEMINI_MODEL, FREE_TIER_FAST_GEMINI_MODEL]) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: instruction,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                isSafe: { type: Type.BOOLEAN },
                safetyReason: { type: Type.STRING },
                enhancedEnglishPrompt: { type: Type.STRING },
                overlay: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    subtitle: { type: Type.STRING },
                    word: { type: Type.STRING },
                    phonetic: { type: Type.STRING },
                    partOfSpeech: { type: Type.STRING },
                    vietnameseMeaning: { type: Type.STRING },
                    exampleEn: { type: Type.STRING },
                    exampleVi: { type: Type.STRING },
                    eraOrWork: { type: Type.STRING },
                    quoteOrCaption: { type: Type.STRING },
                    keyTip: { type: Type.STRING },
                    badgeLabel: { type: Type.STRING },
                    branches: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          heading: { type: Type.STRING },
                          detail: { type: Type.STRING },
                        },
                        required: ["heading", "detail"],
                      },
                    },
                  },
                  required: ["title"],
                },
              },
              required: ["isSafe", "enhancedEnglishPrompt", "overlay"],
            },
          },
        });
        if (response?.text) break;
      } catch {
        // try fallback free-tier model
      }
    }

    const parsed = JSON.parse(response?.text || "{}");
    const cleanPrompt =
      (parsed.enhancedEnglishPrompt || `${rawPrompt}, ${styleDesc}`).trim() +
      ", strictly no text, no letters, no words, no numbers";

    return {
      isSafe: parsed.isSafe !== false,
      safetyReason: parsed.safetyReason,
      enhancedEnglishPrompt: cleanPrompt,
      overlay: parsed.overlay || { title: rawPrompt },
    };
  } catch (err) {
    console.warn("Gemini prompt separation fallback:", err);
    return {
      isSafe: true,
      enhancedEnglishPrompt: `${rawPrompt}, ${styleDesc}, strictly no text, no letters, no words`,
      overlay: {
        title: rawPrompt,
        subtitle: "Minh họa học tập trực quan Max10",
        word: mode === "flashcard" ? rawPrompt : undefined,
        vietnameseMeaning: mode === "flashcard" ? "Khái niệm / Từ vựng trọng tâm" : undefined,
        branches:
          mode === "mindmap_infographic"
            ? [
                { heading: "Bản chất trọng tâm", detail: rawPrompt.slice(0, 80) },
                { heading: "Ứng dụng thực tế", detail: "Liên hệ giải bài tập và ví dụ minh họa." },
                { heading: "Lưu ý điểm 10", detail: "Tránh nhầm lẫn điều kiện và công thức." },
              ]
            : undefined,
      },
    };
  }
}

function buildFallbackArtSvg(
  width: number,
  height: number,
  mode: VisualStudioMode,
  seed: number,
  topic: string = ""
): string {
  return buildSmartSubjectVectorArt(topic || mode || "Tác phẩm học tập Max10", width, height, seed, mode);
}

/**
 * Expand & translate any Vietnamese/English user prompt into a vivid ChatGPT-style English
 * visual description using Gemini Free Tier (gemini-4-hydrogen / gemini-3.1-flash-lite).
 */
export async function expandImagePromptWithGeminiFree(
  rawPrompt: string,
  styleHint: string = "balanced vertical poster layout, cinematic lighting, vibrant harmonious colors, generous clean negative space, high resolution"
): Promise<string> {
  const cleaned = String(rawPrompt || "").trim();
  if (!cleaned) {
    return "A breathtaking vertical art poster with balanced rule-of-thirds composition, cinematic volumetric lighting, vibrant harmonious colors, generous clean negative space, ultra-sharp high resolution";
  }

  try {
    const ai = getGenAIClient();
    const expansionInstruction = `You are a world-class ChatGPT/DALL-E visual art & editorial poster prompt engineer.
Translate and richly expand the user's Vietnamese/English request into a single vivid, ultra-detailed English artistic prompt (45-75 words) for vertical poster image generation.
User request: "${cleaned}"
Visual style direction: ${styleHint}.

MANDATORY POSTER DESIGN RULES:
1. Preserve every specific subject, Vietnamese cultural/educational detail, character pose, clothing, number, color, object, and emotion accurately.
2. Enrich graphic design & photography direction: balanced poster composition with clear central/rule-of-thirds focal hierarchy, cinematic dramatic lighting with soft rim glow, vibrant harmonious color palette, ultra-sharp high resolution textures, and generous clean breathing/negative space around the subject.
3. Avoid cluttered borders, watermarks, or random gibberish text (only include short exact text if the user explicitly asks for words).
4. Return ONLY the English prompt string without quotes, markdown, or extra commentary.`;

    for (const model of [FREE_TIER_GEMINI_MODEL, FREE_TIER_FAST_GEMINI_MODEL, FREE_TIER_BACKUP_GEMINI_MODEL]) {
      try {
        const res = await Promise.race([
          ai.models.generateContent({
            model,
            contents: expansionInstruction,
          }),
          new Promise<never>((_, rej) => setTimeout(() => rej(new Error("prompt expand timeout")), 9000)),
        ]);
        const text = String((res as any)?.text || "").trim().replace(/^["']|["']$/g, "");
        if (text && text.length >= 12) {
          return `${text}, balanced poster composition, cinematic lighting, vibrant harmonious colors, generous clean negative space, crisp high resolution`;
        }
      } catch {
        // try next Gemini model
      }
    }
  } catch {
    // fallback below
  }

  return `${cleaned}, ${styleHint}, balanced vertical poster layout, cinematic volumetric lighting, vibrant harmonious colors, generous clean negative space, ultra-sharp high resolution`;
}

/**
 * Generate an image via Hugging Face Inference API (black-forest-labs/FLUX.1-schnell)
 * using HF_TOKEN from environment variables and converting returned bytes to Base64.
 */
export async function generateHuggingFaceFluxImage(params: {
  prompt: string;
  width?: number;
  height?: number;
  style?: string;
  expandWithGemini?: boolean;
}): Promise<{
  ok: boolean;
  reason?: "missing_hf_token" | "hf_error";
  errorDetail?: string;
  imageUrl?: string;
  base64DataUrl?: string;
  buffer?: Buffer;
  mimeType?: string;
  ext?: string;
  enhancedPrompt?: string;
  provider?: string;
}> {
  const hfToken = String(process.env.HF_TOKEN || "").trim();
  if (!hfToken || hfToken === "MY_HUGGINGFACE_TOKEN") {
    return { ok: false, reason: "missing_hf_token" };
  }

  const width = Math.max(256, Math.min(1408, Math.round((params.width || 1024) / 16) * 16));
  const height = Math.max(256, Math.min(1408, Math.round((params.height || 1024) / 16) * 16));
  const enhancedPrompt =
    params.expandWithGemini !== false
      ? await expandImagePromptWithGeminiFree(params.prompt, params.style || "vivid cinematic lighting, rich detail")
      : String(params.prompt || "").trim();

  const callHf = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);
    try {
      return await fetch(HF_FLUX_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hfToken}`,
          "Content-Type": "application/json",
          Accept: "image/png",
        },
        body: JSON.stringify({
          inputs: enhancedPrompt,
          parameters: {
            width,
            height,
            num_inference_steps: 4,
          },
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    let hfRes = await callHf();
    // Handle cold-start 503 warm-up once cleanly
    if (hfRes.status === 503) {
      let waitMs = 3000;
      try {
        const bodyJson: any = await hfRes.json();
        if (typeof bodyJson?.estimated_time === "number") {
          waitMs = Math.min(6000, Math.max(1500, Math.round(bodyJson.estimated_time * 400)));
        }
      } catch {}
      await new Promise((r) => setTimeout(r, waitMs));
      hfRes = await callHf();
    }

    if (!hfRes.ok) {
      const errText = await hfRes.text().catch(() => "");
      return {
        ok: false,
        reason: "hf_error",
        errorDetail: `HTTP ${hfRes.status}: ${errText.slice(0, 180)}`,
        enhancedPrompt,
      };
    }

    const contentType = String(hfRes.headers.get("content-type") || "image/png").toLowerCase();
    if (!contentType.startsWith("image/")) {
      const bodyPreview = await hfRes.text().catch(() => "");
      return {
        ok: false,
        reason: "hf_error",
        errorDetail: `Unexpected response type (${contentType}): ${bodyPreview.slice(0, 140)}`,
        enhancedPrompt,
      };
    }

    const arrayBuf = await hfRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    if (!buffer.length) {
      return {
        ok: false,
        reason: "hf_error",
        errorDetail: "Empty image buffer from Hugging Face",
        enhancedPrompt,
      };
    }

    const mimeType = contentType.split(";")[0].trim() || "image/png";
    const ext = mimeType.includes("jpeg") || mimeType.includes("jpg") ? "jpg" : mimeType.includes("webp") ? "webp" : "png";
    const base64DataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;

    return {
      ok: true,
      imageUrl: base64DataUrl,
      base64DataUrl,
      buffer,
      mimeType,
      ext,
      enhancedPrompt,
      provider: `Hugging Face ${HF_FLUX_MODEL} (Free)`,
    };
  } catch (err: any) {
    return {
      ok: false,
      reason: "hf_error",
      errorDetail: err?.message || "Hugging Face request failed",
      enhancedPrompt,
    };
  }
}

/**
 * Free-Tier Vector Illustration Fallback using Gemini 4 Hydrogen (GEMINI_API_KEY)
 */
async function generateFreeSvgIllustration(
  enhancedEnglishPrompt: string,
  mode: VisualStudioMode,
  width: number,
  height: number,
  seed: number,
  rawTopic: string = ""
): Promise<{ buffer: Buffer; ext: string; provider: string }> {
  const ai = getGenAIClient();

  const focusGuidance =
    mode === "avatar"
      ? "Center a charming illustrated student character portrait (head, shoulders, glasses/cape/laurel) in the upper 70% of the frame, leaving the bottom 25% uncluttered."
      : mode === "flashcard"
      ? "Illustrate the core science/English concept vividly in the upper 62% of the canvas using rich shapes, gradients, sunlight rays, molecules/leaves/planets/objects, leaving the bottom 35% darker and calm for the Flashcard text overlay."
      : mode === "literature"
      ? "Compose a cinematic atmospheric landscape/historical scene with layered silhouettes, moon/sunlight, river/architecture/figures in the upper 70%, keeping the bottom 28% dark for the caption overlay."
      : "Create an atmospheric abstract educational backdrop with subtle luminous waves, geometric constellations, and soft radial lighting.";

  const svgPrompt = `You are a master vector illustrator creating rich, vibrant, multi-layered SVG artwork.
Create a complete standalone SVG illustration for: "${enhancedEnglishPrompt}".
Canvas size: width="${width}" height="${height}" viewBox="0 0 ${width} ${height}".
Composition rule: ${focusGuidance}

STRICT SVG RULES:
1. Return ONLY valid raw <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">...</svg> XML. No markdown fences, no explanations.
2. STRICTLY NO TEXT: Do NOT use <text> or <tspan> elements, no letters, no numbers, no words anywhere in the SVG!
3. Use rich <defs> with <linearGradient> and <radialGradient>, layered paths, smooth Bézier curves, crisp highlights, shadows, and atmospheric details (15-40 rich vector shapes).
4. Never include <script> or external image links.`;

  try {
    const response: any = await Promise.race([
      ai.models.generateContent({
        model: FREE_TIER_GEMINI_MODEL,
        contents: svgPrompt,
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("VisualStudio SVG timeout 9s")), 9000)),
    ]);
    let svgText = (response?.text || "").trim();
    // Strip markdown code fences if present
    svgText = svgText.replace(/^```(?:svg|xml)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const startIdx = svgText.indexOf("<svg");
    const endIdx = svgText.lastIndexOf("</svg>");
    if (startIdx !== -1 && endIdx !== -1) {
      svgText = svgText.slice(startIdx, endIdx + 6);
      // Sanitize any scripts or accidental <text> elements
      svgText = svgText
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
        .replace(/<text[\s\S]*?>[\s\S]*?<\/text>/gi, "")
        .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g, "&amp;");

      // Ensure xmlns, width, height are set for crisp Canvas drawing
      if (!svgText.includes("xmlns=")) {
        svgText = svgText.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`);
      }
      if (!/\bwidth=/.test(svgText.slice(0, 220))) {
        svgText = svgText.replace("<svg", `<svg width="${width}" height="${height}"`);
      }

      return {
        buffer: Buffer.from(svgText, "utf-8"),
        ext: "svg",
        provider: "Gemini 3.1 Flash Lite Free-Tier Vector SVG",
      };
    }
  } catch (err) {
    console.warn("Gemini Free SVG illustration fallback:", err);
  }

  const fallbackSvg = buildFallbackArtSvg(width, height, mode, seed, rawTopic || enhancedEnglishPrompt);
  return {
    buffer: Buffer.from(fallbackSvg, "utf-8"),
    ext: "svg",
    provider: "Max10 Procedural Vector Engine (Free)",
  };
}

// Async Queue State
const jobMap = new Map<string, ImageQueueJob>();
const pendingJobIds: string[] = [];
let activeWorkers = 0;
const MAX_CONCURRENT_WORKERS = 2;

function updatePendingPositions() {
  pendingJobIds.forEach((id, idx) => {
    const job = jobMap.get(id);
    if (job && job.status === "queued") {
      job.position = idx + 1;
    }
  });
}

async function processQueueWorker(jobParamsMap: Map<string, { plan: string; role: string; isAdmin: boolean }>) {
  if (activeWorkers >= MAX_CONCURRENT_WORKERS || pendingJobIds.length === 0) return;

  const jobId = pendingJobIds.shift();
  if (!jobId) return;
  updatePendingPositions();

  const job = jobMap.get(jobId);
  const authMeta = jobParamsMap.get(jobId) || { plan: "free", role: "student", isAdmin: false };
  if (!job) {
    processQueueWorker(jobParamsMap);
    return;
  }

  activeWorkers++;
  try {
    // Stage 1: Safety + Text-Free Prompt Engineering
    job.status = "enhancing_prompt";
    job.progress = 30;
    job.stageLabel = "Đang tách chữ Tiếng Việt & kiểm duyệt an toàn học đường...";
    job.position = 0;
    job.updatedAt = Date.now();

    const { enhancedEnglishPrompt, overlay, isSafe, safetyReason } =
      await generateTextFreePromptAndOverlay(job.prompt, job.mode, job.style, job.avatarArchetype);

    if (!isSafe) {
      job.status = "failed";
      job.progress = 100;
      job.error = safetyReason || "Nội dung vi phạm quy chuẩn an toàn học sinh.";
      job.updatedAt = Date.now();
      return;
    }

    // Stage 2: Hugging Face FLUX.1-schnell (Free Inference API) -> fallback to Free-Tier Vector SVG
    job.status = "generating_image";
    job.progress = 68;
    job.stageLabel = "Đang vẽ ảnh miễn phí qua Hugging Face FLUX.1-schnell (hoặc SVG Gemini)...";
    job.updatedAt = Date.now();

    const { width, height } = getDimensions(job.aspectRatio);
    const seed = Math.floor(Math.random() * 900000) + 100000;
    const hfResult = await generateHuggingFaceFluxImage({
      prompt: enhancedEnglishPrompt,
      width,
      height,
      style: getStyleDescription(job.style, job.mode, job.avatarArchetype),
      expandWithGemini: false, // already expanded in Stage 1
    });

    const { buffer, ext, provider } =
      hfResult.ok && hfResult.buffer && hfResult.ext && hfResult.provider
        ? {
            buffer: hfResult.buffer,
            ext: hfResult.ext,
            provider: hfResult.provider,
          }
        : await generateFreeSvgIllustration(
            enhancedEnglishPrompt,
            job.mode,
            width,
            height,
            seed,
            job.prompt
          );

    // Stage 3: Save to Keyword Cache + Deduct Daily Quota
    job.status = "caching_asset";
    job.progress = 92;
    job.stageLabel = "Đang lưu bộ nhớ đệm từ khóa & chuẩn bị Canvas chữ Việt...";
    job.updatedAt = Date.now();

    const { cacheKey, canonicalKeyword } = makeCacheKey(
      job.prompt,
      job.mode,
      job.style,
      job.aspectRatio,
      job.avatarArchetype
    );

    ensureDirs();
    const fileName = `${cacheKey}.${ext}`;
    fs.writeFileSync(path.resolve(IMAGE_CACHE_DIR, fileName), buffer);
    const finalImageUrl = `/api/image-cache/${fileName}`;

    const index = loadCacheIndex();
    index[cacheKey] = {
      cacheKey,
      canonicalKeyword,
      originalPrompt: job.prompt,
      mode: job.mode,
      style: job.style,
      aspectRatio: job.aspectRatio,
      fileName,
      imageUrl: finalImageUrl,
      enhancedEnglishPrompt,
      overlay,
      provider,
      seed,
      width,
      height,
      createdAt: Date.now(),
      hitCount: 1,
    };
    saveCacheIndex(index);

    const updatedQuota = incrementUserDailyImageQuota(
      job.userId,
      authMeta.plan,
      authMeta.role,
      authMeta.isAdmin
    );

    job.status = "completed";
    job.progress = 100;
    job.stageLabel = "Hoàn tất! Sẵn sàng ghép chữ Tiếng Việt chuẩn nét trên Canvas.";
    job.updatedAt = Date.now();
    job.result = {
      cached: false,
      quotaConsumed: true,
      imageUrl: finalImageUrl,
      prompt: job.prompt,
      enhancedPrompt: enhancedEnglishPrompt,
      mode: job.mode,
      style: job.style,
      aspectRatio: job.aspectRatio,
      provider,
      seed,
      width,
      height,
      canonicalKeyword,
      overlay,
      quota: updatedQuota,
    };
  } catch (err: any) {
    console.error("Image queue worker failed:", err);
    job.status = "failed";
    job.progress = 100;
    job.error = err?.message || "Lỗi xử lý hàng đợi tạo minh họa.";
    job.updatedAt = Date.now();
  } finally {
    activeWorkers--;
    jobParamsMap.delete(jobId);
    const now = Date.now();
    for (const [k, v] of jobMap.entries()) {
      if (now - v.updatedAt > 15 * 60 * 1000) jobMap.delete(k);
    }
    processQueueWorker(jobParamsMap);
  }
}

const jobAuthParams = new Map<string, { plan: string; role: string; isAdmin: boolean }>();

export function registerVisualStudioRoutes(app: Express) {
  ensureDirs();

  // 1. Serve Cached Vector/Image Assets (Same-Origin => Zero CORS tainting on HTML5 Canvas!)
  app.get("/api/image-cache/:fileName", (req, res) => {
    const safeName = path.basename(req.params.fileName || "");
    const filePath = path.resolve(IMAGE_CACHE_DIR, safeName);
    if (!filePath.startsWith(IMAGE_CACHE_DIR + path.sep) || !fs.existsSync(filePath)) {
      return res.status(404).send("Cached visual not found");
    }
    const ext = path.extname(safeName).toLowerCase();
    const mime =
      ext === ".svg"
        ? "image/svg+xml; charset=utf-8"
        : ext === ".png"
        ? "image/png"
        : ext === ".webp"
        ? "image/webp"
        : "image/jpeg";
    res.setHeader("Content-Type", mime);
    res.setHeader("Cache-Control", "public, max-age=86400");
    fs.createReadStream(filePath).pipe(res);
  });

  // 2. List Popular Cached Keywords so students can browse instant 0-cost results
  app.get("/api/image-cache-list", (_req, res) => {
    const index = loadCacheIndex();
    const items = Object.values(index)
      .filter((item) => item.fileName && fs.existsSync(path.resolve(IMAGE_CACHE_DIR, item.fileName)))
      .sort((a, b) => b.hitCount - a.hitCount || b.createdAt - a.createdAt)
      .slice(0, 24);
    res.json({ success: true, items });
  });

  // 3. Get User Daily Image Quota
  app.get("/api/image-quota", (req, res) => {
    const userId = String(req.query.userId || "guest");
    const plan = String(req.query.plan || "free");
    const role = String(req.query.role || "student");
    const isAdmin = req.query.isAdmin === "true";
    const quota = getUserDailyImageQuota(userId, plan, role, isAdmin);
    res.json({ success: true, quota });
  });

  // 4. Enqueue Async Image Job (Checks Cache first -> Checks Quota -> Enqueues safely)
  app.post("/api/image-jobs/enqueue", (req, res) => {
    try {
      const {
        prompt,
        mode = "flashcard",
        style = "chatgpt",
        aspectRatio = "1:1",
        avatarArchetype,
        userId = "guest",
        plan = "free",
        role = "student",
        isAdmin = false,
        bypassCache = false,
      } = req.body || {};

      const cleanPrompt = String(prompt || "").trim();
      if (!cleanPrompt) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập mô tả hoặc từ khóa." });
      }

      const safety = checkPromptSafety(cleanPrompt);
      if (!safety.safe) {
        return res.status(400).json({ success: false, error: safety.reason });
      }

      const validMode: VisualStudioMode = [
        "flashcard",
        "literature",
        "mindmap_infographic",
        "avatar",
        "poster",
        "free_image",
      ].includes(mode)
        ? mode
        : "free_image";

      const { cacheKey, canonicalKeyword } = makeCacheKey(
        cleanPrompt,
        validMode,
        style,
        aspectRatio,
        avatarArchetype
      );

      // Step A: Keyword Cache Lookup (Instant return & ZERO daily quota cost!)
      if (!bypassCache) {
        const index = loadCacheIndex();
        const hit = index[cacheKey];
        if (hit && hit.fileName && fs.existsSync(path.resolve(IMAGE_CACHE_DIR, hit.fileName))) {
          hit.hitCount = (hit.hitCount || 1) + 1;
          saveCacheIndex(index);
          const quota = getUserDailyImageQuota(userId, plan, role, isAdmin);
          const instantJobId = `job-cache-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const completedJob: ImageQueueJob = {
            jobId: instantJobId,
            userId,
            prompt: cleanPrompt,
            mode: validMode,
            style,
            aspectRatio,
            avatarArchetype,
            status: "completed",
            progress: 100,
            stageLabel: "⚡ Trả về tức thì từ Bộ nhớ đệm (Cache) — Không tốn lượt tạo!",
            position: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            result: {
              cached: true,
              quotaConsumed: false,
              imageUrl: hit.imageUrl,
              prompt: cleanPrompt,
              enhancedPrompt: hit.enhancedEnglishPrompt,
              mode: validMode,
              style: hit.style,
              aspectRatio: hit.aspectRatio,
              provider: `${hit.provider} (Cached #${hit.hitCount})`,
              seed: hit.seed,
              width: hit.width,
              height: hit.height,
              canonicalKeyword,
              overlay: hit.overlay,
              quota,
            },
          };
          jobMap.set(instantJobId, completedJob);
          return res.json({ success: true, job: completedJob });
        }
      }

      // Step B: Daily Quota Check before queuing new AI call
      const quota = getUserDailyImageQuota(userId, plan, role, isAdmin);
      if (quota.remaining <= 0) {
        return res.status(429).json({
          success: false,
          quotaExceeded: true,
          quota,
          error: `Bạn đã dùng hết ${quota.limit}/${quota.limit} lượt tạo mới hôm nay. Hãy nâng cấp gói VIP hoặc dùng các từ khóa đã lưu trong Bộ nhớ đệm (0 lượt)!`,
        });
      }

      // Step C: Enqueue Async Job
      const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const position = pendingJobIds.length + 1;
      const newJob: ImageQueueJob = {
        jobId,
        userId,
        prompt: cleanPrompt,
        mode: validMode,
        style,
        aspectRatio,
        avatarArchetype,
        status: "queued",
        progress: 12,
        stageLabel: `Đang xếp hàng xử lý bất đồng bộ (Vị trí #${position})...`,
        position,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      jobMap.set(jobId, newJob);
      jobAuthParams.set(jobId, { plan, role, isAdmin });
      pendingJobIds.push(jobId);

      setImmediate(() => processQueueWorker(jobAuthParams));

      return res.json({ success: true, job: newJob });
    } catch (err: any) {
      console.error("Enqueue image job error:", err);
      return res.status(500).json({ success: false, error: err?.message || "Lỗi xếp hàng tạo minh họa." });
    }
  });

  // 5. Poll Async Job Progress
  app.get("/api/image-jobs/:jobId", (req, res) => {
    const job = jobMap.get(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, error: "Không tìm thấy tiến trình tạo minh họa." });
    }
    res.json({ success: true, job });
  });

  // 6. Exact STEM & Educational Diagram Generator (Vibrant Vietnamese SVG & Mermaid.js — Zero Pollinations.ai)
  app.post("/api/generate-diagram", async (req, res) => {
    try {
      const {
        prompt,
        subject = "Toán Hình Học",
        preferredFormat = "auto",
        grade = "Lớp 9",
      } = req.body || {};

      const cleanPrompt = String(prompt || "").trim();
      if (!cleanPrompt) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập đề bài hoặc nội dung cần vẽ hình/sơ đồ." });
      }

      const category = detectDiagramCategory(`${subject} ${cleanPrompt}`);
      let parsed: any = null;

      try {
        const ai = getGenAIClient();
        const diagramInstruction = `Bạn là chuyên gia thiết kế Đồ họa Vector Giáo dục (SVG Architect) của Max10 AI dành cho học sinh ${grade} Việt Nam (môn ${subject}).
Yêu cầu vẽ: "${cleanPrompt}"
Định dạng ưu tiên: "${preferredFormat}"

QUY TẮC BẮT BUỘC:
1. Tạo mã SVG độc lập, sắc nét, màu sắc sinh động, có chú thích tiếng Việt rõ ràng:
   - Thẻ gốc: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640" width="960" height="640">
   - Nền sáng sạch sẽ, hiện đại (#ffffff hoặc gradient nhẹ #f8fafc -> #ecfdf5), khung lưới nhẹ cho hình học/đồ thị, đường nét nổi bật với bảng màu Emerald (#059669), Tech Blue (#0284c7), Indigo (#4f46e5), Amber (#d97706), Rose (#e11d48).
   - Font chữ: font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif", tiếng Việt có dấu chuẩn xác 100%, không chồng chữ, không tràn khung (giữ trong vùng x: [36..924], y: [30..610]).
   - Đường khuất dùng stroke-dasharray="6,5", mũi tên dùng <marker>, ký hiệu góc vuông chuẩn xác, có tiêu đề lớn ở trên và hộp Chú giải/Công thức gọn gàng.
   - TUYỆT ĐỐI KHÔNG dùng <script>, <foreignObject>, sự kiện onclick/onload hay URL ảnh bên ngoài.
2. Tạo thêm "mermaidCode" (flowchart TD hoặc mindmap) với nhãn bọc trong dấu ngoặc kép A["Nội dung"].
3. Đặt primaryFormat = "mermaid" nếu preferredFormat === "mermaid", còn lại là "svg".
4. Trả về explanation ngắn gọn dễ hiểu bằng tiếng Việt và mảng keyFormulas (3 công thức/từ khóa trọng tâm).`;

        const response = await Promise.race([
          ai.models.generateContent({
            model: FREE_TIER_GEMINI_MODEL,
            contents: diagramInstruction,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  primaryFormat: { type: Type.STRING },
                  svgCode: { type: Type.STRING },
                  mermaidCode: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  keyFormulas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["title", "primaryFormat", "svgCode", "explanation", "keyFormulas"],
              },
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Diagram generation timed out")), 15000)
          ),
        ]);

        parsed = JSON.parse(response.text || "{}");
      } catch (aiErr: any) {
        console.warn("Gemini SVG generation notice, using clean educational SVG fallback:", aiErr?.message || aiErr);
      }

      const rawSvg = String(parsed?.svgCode || "").trim();
      const sanitizedSvg = sanitizeSvgMarkup(rawSvg, 960, 640);
      const svgCode = sanitizedSvg || buildFallbackDiagramSvg(cleanPrompt, category, subject, grade);

      return res.json({
        success: true,
        diagram: {
          title: parsed?.title || cleanPrompt,
          subject,
          primaryFormat: parsed?.primaryFormat === "mermaid" && parsed?.mermaidCode ? "mermaid" : "svg",
          svgCode,
          mermaidCode: String(parsed?.mermaidCode || "").trim(),
          explanation:
            parsed?.explanation ||
            `Max10 AI đã dựng sơ đồ vector SVG trực quan cho "${cleanPrompt}" với chú thích tiếng Việt rõ nét.`,
          keyFormulas: Array.isArray(parsed?.keyFormulas) && parsed.keyFormulas.length > 0
            ? parsed.keyFormulas
            : ["Quan sát các nhãn chú thích và mũi tên để nắm rõ bản chất kiến thức."],
        },
      });
    } catch (err: any) {
      console.error("Generate diagram code error:", err);
      return res.status(500).json({
        success: false,
        error: err?.message || "Lỗi khi AI sinh mã SVG/Mermaid chuẩn xác.",
      });
    }
  });
}
