import { GoogleGenAI } from "@google/genai";

export interface GroundingSource {
  title: string;
  url: string;
}

export interface WebPhotoCandidate {
  imageUrl: string;
  fallbackUrl: string;
  sourceUrl: string;
  sourceTitle: string;
  caption?: string;
}

export interface RealPhotoIntentAnalysis {
  needsRealPhotoSearch: boolean;
  needsRealtimeWebInfo: boolean;
  wantsStylizedArt: boolean;
  cleanSearchSubject: string;
}

const FREE_GROUNDING_MODELS = ["gemini-3.1-flash-lite", "gemini-4-hydrogen"];
let searchGroundingCooldownUntil = 0;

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

/**
 * Extract verified web URLs and titles from Gemini's groundingMetadata.groundingChunks.
 */
export function extractGroundingSources(response: any): GroundingSource[] {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];

  const seen = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of chunks) {
    const uri = String(chunk?.web?.uri || chunk?.retrievedContext?.uri || "").trim();
    const title = String(chunk?.web?.title || chunk?.retrievedContext?.title || "").trim();
    if (!uri || !/^https?:\/\//i.test(uri)) continue;
    if (seen.has(uri)) continue;
    seen.add(uri);
    let fallbackDomain = uri;
    try {
      fallbackDomain = new URL(uri).hostname.replace(/^www\./, "");
    } catch {}
    sources.push({
      title: title || fallbackDomain,
      url: uri,
    });
    if (sources.length >= 8) break;
  }

  return sources;
}

/**
 * Detect whether the user is asking for real-world photos of celebrities, characters,
 * events, or latest/real-time web information vs. artistic/creative AI drawing.
 */
export function detectRealWebSearchOrPhotoIntent(rawPrompt: string): RealPhotoIntentAnalysis {
  const raw = String(rawPrompt || "").trim();
  const lower = raw.toLowerCase();

  const stylizedArtKeywords = [
    "anime",
    "chibi",
    "hoạt hình",
    "hoat hinh",
    "cartoon",
    "3d",
    "tranh vẽ",
    "tranh ve",
    "tranh sơn dầu",
    "sơn dầu",
    "màu nước",
    "mau nuoc",
    "watercolor",
    "procreate",
    "pixel",
    "cyberpunk",
    "poster",
    "banner",
    "logo",
    "sticker",
    "icon",
    "sơ đồ",
    "so do",
    "mindmap",
    "hình học",
    "phác họa",
    "tô màu",
    "biếm họa",
    "sci-fi",
    "viễn tưởng",
    "giả tưởng",
    "siêu thực",
    "surreal",
  ];
  const wantsStylizedArt = stylizedArtKeywords.some((k) => lower.includes(k));

  const explicitPhotoSearchPatterns = [
    /\btìm\s*(kiếm\s*)?(hình\s*)?ảnh\b/i,
    /\bcho\s*(mình\s*|tôi\s*)?(xem|xin)\s*(hình\s*)?ảnh\b/i,
    /\bảnh\s*(thật|thực\s*tế|ngoài\s*đời|trên\s*mạng|gốc|chính\s*thức|của)\b/i,
    /\bhình\s*(ảnh\s*)?(thật|thực\s*tế|ngoài\s*đời|trên\s*mạng)\b/i,
    /\b(find|search|show|get|look\s*up)\s+(a\s+|an\s+|real\s+)?(photo|photos|image|images|picture|pictures)\b/i,
    /\breal\s+(photo|image|picture)\s+of\b/i,
    /\bgoogle\s*(search|ảnh|hình)\b/i,
  ];
  const isExplicitPhotoSearch = explicitPhotoSearchPatterns.some((re) => re.test(raw));

  const famousOrRealEntityPatterns = [
    /\b(ronaldo|cristiano|messi|lionel|neymar|mbappe|haaland|yamal|bellingham|pele|maradona|beckham)\b/i,
    /\b(nguyễn\s+đình\s+bắc|đình\s+bắc|quang\s+hải|công\s+phượng|tiến\s+linh|xuân\s+son|hoàng\s+đức|văn\s+hậu|park\s+hang\s*seo|kim\s+sang\s*sik)\b/i,
    /\b(sơn\s+tùng|mỹ\s+tâm|đen\s+vâu|hòa\s+minzy|mono|jack|trấn\s+thành|taylor\s+swift|blackpink|lisa|jennie|ros[eé]|jisoo|bts|jungkook|v\b|bieber|rihanna|beyonce)\b/i,
    /\b(hồ\s+chí\s+minh|bác\s+hồ|võ\s+nguyên\s+giáp|trần\s+hưng\s+đạo|quang\s+trung|nguyễn\s+huệ|einstein|newton|tesla|elon\s+musk|bill\s+gates|steve\s+jobs|mark\s+zuckerberg|donald\s+trump|barack\s+obama|putin)\b/i,
    /\b(world\s*cup|euro\s*20|sea\s*games|olympic|champions\s*league|v-league|aff\s*cup|asean\s*cup|asiad)\b/i,
    /\b(cầu\s+thủ|ca\s+sĩ|diễn\s+viên|nghệ\s+sĩ|hoa\s+hậu|tổng\s+thống|thủ\s+tướng|chủ\s+tịch|danh\s+nhân|nhân\s+vật\s+lịch\s+sử|người\s+nổi\s+tiếng|sự\s+kiện\s+lịch\s+sử|địa\s+danh)\b/i,
  ];
  const mentionsRealPersonOrEvent = famousOrRealEntityPatterns.some((re) => re.test(raw));

  const asksForImageCreation =
    /\b(tạo\s*ảnh|vẽ\s*ảnh|vẽ\s*hình|tạo\s*hình|vẽ\s*chân\s+dung|chân\s+dung|create\s+(a\s+|an\s+)?(realistic\s+)?(image|photo|picture)|generate\s+(a\s+|an\s+)?(realistic\s+)?(image|photo|picture))\b/i.test(
      raw
    );

  // Also catch "tạo ảnh <Real Person Name>" or "ảnh <Famous Person>" when user doesn't ask for stylized art
  const needsRealPhotoSearch =
    isExplicitPhotoSearch ||
    (!wantsStylizedArt && mentionsRealPersonOrEvent && (asksForImageCreation || /\bảnh\b|\bhình\b/i.test(lower)));

  const realtimeWebPatterns = [
    /\b(mới\s+nhất|hiện\s+tại|hiện\s+nay|gần\s+đây|hôm\s+nay|hôm\s+qua|tuần\s+này|tháng\s+này|năm\s+202[5-9])\b/i,
    /\b(tin\s+tức|thời\s+sự|tỷ\s+số|kết\s+quả\s+trận|lịch\s+thi\s+đấu|bảng\s+xếp\s+hạng|giá\s+vàng|tỷ\s+giá|thời\s+tiết\s+hôm\s+nay|ai\s+vô\s+địch|đoạt\s+giải)\b/i,
    /\b(tìm\s+trên\s+(google|mạng|web)|tra\s+cứu\s+(google|mạng|web)|google\s+search|nguồn\s+tham\s+khảo)\b/i,
  ];
  const needsRealtimeWebInfo = realtimeWebPatterns.some((re) => re.test(raw));

  const cleanSearchSubject = raw
    .replace(
      /^(hãy\s+|làm\s+ơn\s+|giúp\s+mình\s+|cho\s+tôi\s+|cho\s+mình\s+)?(tìm\s+kiếm\s+|tìm\s+|cho\s+xem\s+|tra\s+cứu\s+|tạo\s+|vẽ\s+)?(hình\s+ảnh\s+|ảnh\s+)?(thực\s+tế\s+|thật\s+|ngoài\s+đời\s+|trên\s+mạng\s+|của\s+)?/i,
      ""
    )
    .replace(/\b(trên\s+mạng|bằng\s+google|từ\s+google|ngoài\s+đời\s+thật|thực\s+tế|chính\s+xác|mới\s+nhất)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim() || raw;

  return {
    needsRealPhotoSearch,
    needsRealtimeWebInfo,
    wantsStylizedArt,
    cleanSearchSubject,
  };
}

/**
 * Call Gemini Free Tier directly with Google Search Grounding (`tools: [{ googleSearch: {} }]`).
 */
export async function runGoogleSearchWithGemini(params: {
  query: string;
  systemInstruction?: string;
}): Promise<{
  ok: boolean;
  quotaExhausted?: boolean;
  text: string;
  groundingSources: GroundingSource[];
  searchQueries: string[];
  modelUsed?: string;
}> {
  if (searchGroundingCooldownUntil > Date.now()) {
    return {
      ok: false,
      quotaExhausted: true,
      text: "",
      groundingSources: [],
      searchQueries: [],
    };
  }

  const ai = getGenAIClient();
  let quotaExhausted = false;

  for (const model of FREE_GROUNDING_MODELS) {
    try {
      const response: any = await Promise.race([
        ai.models.generateContent({
          model,
          contents: params.query,
          config: {
            ...(params.systemInstruction ? { systemInstruction: params.systemInstruction } : {}),
            tools: [{ googleSearch: {} }],
          },
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error(`Google Search Grounding (${model}) timed out`)), 18000)
        ),
      ]);

      const text = String(response?.text || "").trim();
      const groundingSources = extractGroundingSources(response);
      const searchQueries: string[] = Array.isArray(
        response?.candidates?.[0]?.groundingMetadata?.webSearchQueries
      )
        ? response.candidates[0].groundingMetadata.webSearchQueries.map((q: any) => String(q))
        : [];

      if (text || groundingSources.length > 0) {
        return {
          ok: true,
          text,
          groundingSources,
          searchQueries,
          modelUsed: model,
        };
      }
    } catch (err: any) {
      const msg = String(err?.message || "");
      const status = err?.status;
      if (status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        quotaExhausted = true;
      }
    }
  }

  if (quotaExhausted) {
    searchGroundingCooldownUntil = Date.now() + 10 * 60 * 1000;
  }

  return {
    ok: false,
    quotaExhausted,
    text: "",
    groundingSources: [],
    searchQueries: [],
  };
}

async function fetchWithTimeout(url: string, timeoutMs = 4500, headers: Record<string, string> = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      redirect: "follow",
      headers: {
        "User-Agent": "Max10AI-EducationalAssistant/1.0 (+https://max10.edu.vn)",
        ...headers,
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyImageUrlReachable(imageUrl: string): Promise<boolean> {
  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) return false;
  try {
    const res = await fetchWithTimeout(imageUrl, 3500);
    const ct = String(res.headers.get("content-type") || "").toLowerCase();
    return res.ok && ct.startsWith("image/");
  } catch {
    return false;
  }
}

async function extractOgImageFromPage(pageUrl: string): Promise<{ imageUrl: string; finalUrl: string; title: string } | null> {
  try {
    const res = await fetchWithTimeout(pageUrl, 4000, { Accept: "text/html,application/xhtml+xml" });
    if (!res.ok) return null;
    const ct = String(res.headers.get("content-type") || "").toLowerCase();
    if (ct.startsWith("image/")) {
      return { imageUrl: res.url || pageUrl, finalUrl: res.url || pageUrl, title: "" };
    }
    if (!ct.includes("text/html")) return null;

    const html = (await res.text()).slice(0, 140000);
    const titleMatch = html.match(/<title[^>]*>([^<]{2,140})<\/title>/i);
    const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
    const ogImg =
      html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image|og:image:secure_url)["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);

    const rawImg = ogImg?.[1]?.trim();
    if (!rawImg) return null;
    const resolvedImg = new URL(rawImg, res.url || pageUrl).toString();
    if (!/^https?:\/\//i.test(resolvedImg)) return null;
    if (/favicon|logo.*\.(svg|ico)|sprite|1x1|blank\./i.test(resolvedImg)) return null;

    return {
      imageUrl: resolvedImg,
      finalUrl: res.url || pageUrl,
      title: (ogTitle?.[1] || titleMatch?.[1] || "").trim(),
    };
  } catch {
    return null;
  }
}

async function searchWikipediaAndCommonsPhotos(subject: string): Promise<{
  photos: WebPhotoCandidate[];
  sources: GroundingSource[];
  summarySnippet: string;
}> {
  const photos: WebPhotoCandidate[] = [];
  const sources: GroundingSource[] = [];
  let summarySnippet = "";

  const cleanTopic = subject
    .replace(/\b(mặc áo.*|đang.*|ăn mừng.*|trên sân.*|ở đâu.*|năm \d{4})\b/gi, "")
    .replace(/\s+/g, " ")
    .trim() || subject;

  const isBareRonaldo = /^ronaldo$/i.test(cleanTopic);
  const queriesToTry = Array.from(
    new Set(
      [isBareRonaldo ? "Cristiano Ronaldo" : "", cleanTopic, subject].filter(
        (q) => q && q.length >= 2
      )
    )
  );

  for (const lang of ["vi", "en"]) {
    for (const q of queriesToTry) {
      if (photos.length >= 3) break;
      try {
        const apiUrl =
          `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search` +
          `&gsrsearch=${encodeURIComponent(q)}&gsrlimit=4` +
          `&prop=pageimages|info|extracts&exintro=1&explaintext=1&exsentences=3` +
          `&piprop=original|thumbnail&pithumbsize=960&inprop=url&format=json`;
        const res = await fetchWithTimeout(apiUrl, 4500);
        if (!res.ok) continue;
        const data: any = await res.json();
        const pagesObj = data?.query?.pages;
        if (!pagesObj || typeof pagesObj !== "object") continue;

        const pages = Object.values(pagesObj).sort((a: any, b: any) => (a.index || 99) - (b.index || 99));
        for (const p of pages as any[]) {
          const pageUrl = String(p?.fullurl || p?.canonicalurl || "").trim();
          const title = String(p?.title || "").trim();
          const imgOriginal = String(p?.original?.source || "").trim();
          const imgThumb = String(p?.thumbnail?.source || "").trim();
          const bestImg = imgThumb || imgOriginal;

          if (pageUrl && title && !sources.some((s) => s.url === pageUrl)) {
            sources.push({ title: `${title} — Wikipedia`, url: pageUrl });
          }
          if (!summarySnippet && p?.extract) {
            summarySnippet = String(p.extract).trim();
          }

          if (
            bestImg &&
            !/\/(?:Flag_of_|Map_of_|Commons-logo|Wikipedia-logo|Question_book|Ambox|Nuvola_)/i.test(bestImg) &&
            !/\.svg(?:\?|$)/i.test(imgOriginal || bestImg) &&
            !photos.some((ph) => ph.imageUrl === bestImg)
          ) {
            photos.push({
              imageUrl: bestImg,
              fallbackUrl: imgOriginal || bestImg,
              sourceUrl: pageUrl || bestImg,
              sourceTitle: title ? `${title} (Wikipedia)` : "Wikipedia",
              caption: title,
            });
          }
        }
      } catch {}
    }
  }

  // Backup: Wikimedia Commons File Search if Wikipedia article thumbnails returned nothing
  if (photos.length === 0) {
    try {
      const commonsUrl =
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search` +
        `&gsrnamespace=6&gsrsearch=${encodeURIComponent(queriesToTry[0] || cleanTopic)}&gsrlimit=4` +
        `&prop=imageinfo&iiprop=url|mime|extmetadata&iiurlwidth=1024&format=json`;
      const res = await fetchWithTimeout(commonsUrl, 4500);
      if (res.ok) {
        const data: any = await res.json();
        const pagesObj = data?.query?.pages || {};
        const sortedPages = Object.values(pagesObj).sort(
          (a: any, b: any) => (a.index || 99) - (b.index || 99)
        );
        for (const p of sortedPages as any[]) {
          const info = p?.imageinfo?.[0];
          const url = String(info?.thumburl || info?.url || "").trim();
          const mime = String(info?.mime || "").toLowerCase();
          const descUrl = String(info?.descriptionurl || url).trim();
          if (url && (mime.startsWith("image/jpeg") || mime.startsWith("image/png") || mime.startsWith("image/webp"))) {
            photos.push({
              imageUrl: url,
              fallbackUrl: String(info?.url || url),
              sourceUrl: descUrl,
              sourceTitle: String(p?.title || "Wikimedia Commons").replace(/^File:/i, ""),
              caption: String(p?.title || cleanTopic).replace(/^File:/i, ""),
            });
            if (descUrl && !sources.some((s) => s.url === descUrl)) {
              sources.push({
                title: String(p?.title || "Wikimedia Commons").replace(/^File:/i, ""),
                url: descUrl,
              });
            }
          }
        }
      }
    } catch {}
  }

  return { photos, sources, summarySnippet };
}

/**
 * Full Grounded Search + Real Web Photo pipeline:
 * 1. Tries Gemini Free Tier with `tools: [{ googleSearch: {} }]`.
 * 2. Extracts groundingChunks & resolves real photograph URLs from grounded pages or Wikipedia/Wikimedia.
 * 3. Returns real photo URLs + verified reference links + concise Vietnamese explanation.
 */
export async function searchGroundedInfoAndRealPhotos(params: {
  query: string;
  cleanSubject: string;
  needPhoto: boolean;
  userName?: string;
  generateWithGemini?: (args: { contents: any; config?: any }) => Promise<any>;
}): Promise<{
  found: boolean;
  reply: string;
  photos: WebPhotoCandidate[];
  groundingSources: GroundingSource[];
  usedGoogleSearchGrounding: boolean;
}> {
  const { query, cleanSubject, needPhoto, userName, generateWithGemini } = params;

  const groundingPrompt = needPhoto
    ? `Người dùng đang yêu cầu tìm thông tin chính xác và đường link hình ảnh thực tế của: "${query}" (chủ đề: "${cleanSubject}").
Hãy dùng công cụ Google Search để:
1. Tìm thông tin xác thực về nhân vật / người nổi tiếng / sự kiện / địa danh này bằng tiếng Việt tự nhiên, ngắn gọn (2-4 câu).
2. Liệt kê nguồn tham khảo uy tín kèm đường link hình ảnh thực tế (nếu tìm thấy trong kết quả tìm kiếm). KHÔNG tự bịa đường link.`
    : `Người dùng hỏi thông tin mới nhất / tra cứu thực tế: "${query}".
Hãy dùng công cụ Google Search để trả lời chính xác, cập nhật nhất bằng tiếng Việt rõ ràng, thân thiện cho "${userName || "bạn"}".`;

  const geminiSearch = await runGoogleSearchWithGemini({
    query: groundingPrompt,
    systemInstruction:
      "Bạn là Max10 AI với công cụ Google Search Grounding. Luôn dựa trên kết quả tìm kiếm thực tế, trung thực, không bịa đặt link hoặc thông tin.",
  });

  const groundingSources: GroundingSource[] = [...geminiSearch.groundingSources];
  const photos: WebPhotoCandidate[] = [];

  // Extract any direct image URLs mentioned in grounded Gemini text
  if (needPhoto && geminiSearch.text) {
    const urlMatches = geminiSearch.text.match(/https?:\/\/[^\s)"'<>]+?\.(?:jpg|jpeg|png|webp)(?:\?[^\s)"'<>]*)?/gi) || [];
    for (const candidateImg of urlMatches.slice(0, 3)) {
      if (await verifyImageUrlReachable(candidateImg)) {
        photos.push({
          imageUrl: candidateImg,
          fallbackUrl: candidateImg,
          sourceUrl: groundingSources[0]?.url || candidateImg,
          sourceTitle: groundingSources[0]?.title || "Google Search Grounding",
          caption: cleanSubject,
        });
      }
    }
  }

  // Extract og:image from top grounded web pages returned by Google Search Grounding
  if (needPhoto && photos.length === 0 && groundingSources.length > 0) {
    const resolvedList = await Promise.all(
      groundingSources.slice(0, 3).map((src) => extractOgImageFromPage(src.url))
    );
    for (let i = 0; i < resolvedList.length; i++) {
      const item = resolvedList[i];
      if (item && (await verifyImageUrlReachable(item.imageUrl))) {
        photos.push({
          imageUrl: item.imageUrl,
          fallbackUrl: item.imageUrl,
          sourceUrl: item.finalUrl || groundingSources[i].url,
          sourceTitle: item.title || groundingSources[i].title,
          caption: item.title || cleanSubject,
        });
        if (photos.length >= 2) break;
      }
    }
  }

  // Verified real photo + source lookup via Wikipedia & Wikimedia Commons
  // (used whenever we need a real portrait/photo not returned directly by Search Grounding, or when Search Grounding hit 429)
  let wikiSummary = "";
  if (needPhoto && photos.length === 0) {
    const wiki = await searchWikipediaAndCommonsPhotos(cleanSubject);
    wikiSummary = wiki.summarySnippet;
    for (const ph of wiki.photos) {
      if (!photos.some((existing) => existing.imageUrl === ph.imageUrl)) {
        photos.push(ph);
      }
    }
    for (const src of wiki.sources) {
      if (!groundingSources.some((s) => s.url === src.url)) {
        groundingSources.push(src);
      }
    }
  } else if (!needPhoto && !geminiSearch.ok) {
    const wiki = await searchWikipediaAndCommonsPhotos(cleanSubject);
    wikiSummary = wiki.summarySnippet;
    for (const src of wiki.sources) {
      if (!groundingSources.some((s) => s.url === src.url)) {
        groundingSources.push(src);
      }
    }
  }

  if (!geminiSearch.ok && photos.length === 0 && groundingSources.length === 0) {
    return {
      found: false,
      reply: "",
      photos: [],
      groundingSources: [],
      usedGoogleSearchGrounding: false,
    };
  }

  // Compose final Vietnamese response directly in chat with real photo links & reference sources
  let mainSummary = geminiSearch.text;
  if (!mainSummary && generateWithGemini) {
    try {
      const sourceContext = groundingSources
        .slice(0, 4)
        .map((s) => `- ${s.title}: ${s.url}`)
        .join("\n");
      const synthPrompt = needPhoto
        ? `Người dùng "${userName || "bạn"}" vừa yêu cầu tìm hình ảnh thực tế về "${cleanSubject}".
Thông tin xác thực từ nguồn tham khảo:
${wikiSummary || "(Xem nguồn đính kèm bên dưới)"}
${sourceContext}

Hãy viết 2-3 câu tiếng Việt ngắn gọn, tự nhiên giới thiệu đúng nhân vật/sự kiện này và thông báo đã lấy được ảnh thực tế kèm nguồn tham khảo bên dưới (không tự bịa thêm đường link nào ngoài các nguồn trên).`
        : `Người dùng "${userName || "bạn"}" hỏi: "${query}".
Thông tin tham khảo tìm được:
${wikiSummary}
${sourceContext}

Hãy trả lời súc tích, chính xác bằng tiếng Việt dựa trên thông tin trên và nêu rõ nếu cần tra cứu thêm tin tức mới nhất theo thời gian thực.`;
      const res = await generateWithGemini({ contents: synthPrompt });
      mainSummary = String(res?.text || "").trim();
    } catch {}
  }

  if (!mainSummary) {
    mainSummary = needPhoto
      ? `🔎 **Max10 AI** đã tìm thấy hình ảnh thực tế và nguồn tham khảo xác thực cho **${cleanSubject}** ngay bên dưới (giữ nguyên khuôn mặt và chi tiết thật thay vì để AI vẽ lại):`
      : wikiSummary || `🔎 Dưới đây là thông tin và nguồn tham khảo liên quan đến **${cleanSubject}**:`;
  }

  const parts: string[] = [mainSummary];
  if (photos.length > 0) {
    parts.push(
      `📸 **Link ảnh thực tế:**\n` +
        photos
          .slice(0, 2)
          .map((p, idx) => `- [Xem ảnh thực tế ${photos.length > 1 ? `#${idx + 1} ` : ""}(${p.sourceTitle})](${p.imageUrl})`)
          .join("\n")
    );
  }
  if (groundingSources.length > 0) {
    parts.push(
      `🔗 **Nguồn tham khảo:**\n` +
        groundingSources
          .slice(0, 4)
          .map((s) => `- [${s.title}](${s.url})`)
          .join("\n")
    );
  }

  return {
    found: true,
    reply: parts.join("\n\n"),
    photos: photos.slice(0, 2),
    groundingSources: groundingSources.slice(0, 6),
    usedGoogleSearchGrounding: geminiSearch.ok,
  };
}
