import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  ArrowUp,
  Download,
  Maximize2,
  RotateCcw,
  UserCircle2,
  MessageSquare,
  X,
  Check,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
  Upload,
  SlidersHorizontal,
  RotateCw,
  FlipHorizontal,
  Brush,
  Bot,
  Zap,
  Wand2,
} from 'lucide-react';
import { GradeLevel } from '../types';
import { UserAccount, isUserAdmin } from '../types/auth';
import { SubscriptionPlan } from './chatgpt/PricingUpgradeModal';
import {
  DailyImageQuotaStatus,
  fetchServerImageQuota,
  getPlanDailyImageLimit,
} from '../data/imageQuota';
import { downloadMediaImage, isSvgImageUrl } from '../utils/downloadImage';
import {
  SvgVectorFrame,
  exportSvgToHighResPng,
  extractSvgMarkup,
} from './SvgVectorFrame';
import {
  PhotoEditRecipe,
  DEFAULT_PHOTO_EDIT_RECIPE,
  applyPhotoEditToDataUrl,
} from '../utils/photoEditor';

interface ImageGeneratorProps {
  currentGrade: GradeLevel;
  onSendToChat?: (text: string, imageUrl?: string) => void;
  isDark?: boolean;
  currentUser?: UserAccount | null;
  subscriptionPlan?: SubscriptionPlan;
  onUpdateAvatar?: (avatarUrl: string) => void;
  onOpenPricing?: () => void;
  onOpenInProcreate?: (imageUrl?: string) => void;
}

interface AttachedPhoto {
  name: string;
  mimeType: string;
  data: string;
  previewUrl: string;
}

interface ImageChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  fallbackUrl?: string;
  svgMarkup?: string;
  userPreviewUrl?: string;
  prompt?: string;
  enhancedPrompt?: string;
  aspectRatio?: string;
  style?: string;
  roleLabel?: string;
  modelUsed?: string;
  isError?: boolean;
  sourceUrl?: string;
  sourceTitle?: string;
  isWebSearchPhoto?: boolean;
  groundingSources?: Array<{ title: string; url: string }>;
}

type ImageChatbotRoleId = 'illustrator' | 'character' | 'poster' | 'retoucher';
type ImageChatbotModelId = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';

const STORAGE_KEY_IMAGE_CHAT_HISTORY = 'max10_image_chatbot_history_v1';

const IMAGE_CHATBOT_ROLES: Array<{
  id: ImageChatbotRoleId;
  label: string;
  desc: string;
}> = [
  {
    id: 'illustrator',
    label: '🎨 Họa sĩ Procreate',
    desc: 'Vẽ tranh nghệ thuật ánh sáng rực rỡ, giữ mạch ngữ cảnh qua nhiều lượt',
  },
  {
    id: 'character',
    label: '⚽ Nhân vật & Cầu thủ',
    desc: 'Chuyên phác họa chân dung người, học sinh & cầu thủ siêu tốc',
  },
  {
    id: 'poster',
    label: '🖼️ Thiết kế Poster',
    desc: 'Tư vấn bố cục & thiết kế poster, banner, thiệp chuẩn tiếng Việt',
  },
  {
    id: 'retoucher',
    label: '✨ Chỉnh sửa Ảnh',
    desc: 'Phân tích ảnh tải lên, chỉnh màu, ánh sáng & đổi phong cách',
  },
];

const FOLLOWUP_REFINEMENT_CHIPS = [
  'Thêm ánh nắng hoàng hôn rực rỡ',
  'Đổi nền bầu trời đêm đầy sao',
  'Chuyển sang phong cách màu nước',
  'Gợi ý thêm 3 ý tưởng vẽ tiếp',
];

const QUICK_IMAGE_PROMPTS = [
  {
    title: 'Vẽ Cầu Thủ Sút Bóng',
    prompt: 'Vẽ cầu thủ Ronaldo áo đỏ số 7 sút bóng cực ngầu trên sân cỏ rực sáng kiểu Procreate',
  },
  {
    title: 'Nguyễn Đình Bắc (#7 VN)',
    prompt: 'Vẽ cầu thủ Nguyễn Đình Bắc mặc áo đỏ tuyển Việt Nam số 7 ăn mừng bàn thắng trên sân vận động chật kín khán giả',
  },
  {
    title: 'Chân dung Procreate Pastel',
    prompt:
      'Digital illustration in Procreate style, soft gouache and watercolor brush textures, aesthetic portrait of a young woman, warm lighting, visible hand-drawn brush strokes, pastel color palette.',
  },
  {
    title: 'Chân Dung Người Procreate',
    prompt: 'Vẽ chân dung cô giáo áo dài tươi cười phong cách tranh vẽ Procreate ánh sáng ấm áp',
  },
  {
    title: 'Minh họa Khoa học',
    prompt: 'Vẽ minh họa quá trình quang hợp của cây xanh dưới ánh nắng mặt trời, rõ nét sinh động',
  },
  {
    title: 'Avatar Học sinh 3D',
    prompt: 'Tạo avatar học sinh đeo kính thông minh phong cách hoạt hình ngồi học bên bàn vũ trụ',
  },
  {
    title: 'Poster Chúc Mừng 20/11',
    prompt: 'Thiết kế poster chào mừng ngày Nhà giáo Việt Nam 20-11 với hoa hướng dương, bảng xanh và sách vở rực rỡ',
  },
];

const QUICK_POSTER_PRESETS: Array<{
  label: string;
  prompt: string;
  ratio: '9:16' | '16:9' | '1:1' | 'auto';
}> = [
  {
    label: 'Poster Chào mừng Năm học mới / 20-11',
    prompt:
      'Thiết kế poster chào mừng Năm học mới và ngày Nhà giáo Việt Nam 20-11, học sinh mặc áo trắng khăn quàng đỏ tặng bó hoa hướng dương rực rỡ cho cô giáo, sân trường rợp bóng cây và cờ hoa tươi sáng, chữ ngắn 20-11',
    ratio: '9:16',
  },
  {
    label: 'Poster An toàn giao thông / Bảo vệ môi trường',
    prompt:
      'Vẽ poster tuyên truyền An toàn giao thông và Bảo vệ môi trường xanh sạch đẹp, các bạn học sinh đội mũ bảo hiểm đi xe đạp qua đường đúng vạch kẻ, thành phố nhiều cây xanh và bầu trời trong lành, màu sắc tươi sáng rõ nét',
    ratio: '9:16',
  },
  {
    label: 'Tranh minh họa Lịch sử / Địa lý Việt Nam',
    prompt:
      'Vẽ tranh minh họa Lịch sử và Địa lý Việt Nam hào hùng với ruộng bậc thang Tây Bắc, vịnh non nước hùng vĩ, hoa sen và trống đồng Đông Sơn trang trọng, bố cục trung tâm rõ nét rực rỡ',
    ratio: '16:9',
  },
  {
    label: 'Thiệp chúc mừng Lễ hội (Tết / Trung thu / Noel)',
    prompt:
      'Thiết kế thiệp chúc mừng lễ hội Tết cổ truyền Việt Nam và Trung thu rực rỡ sắc màu với hoa mai vàng, hoa đào hồng, đèn lồng đỏ lung linh và bánh chưng xanh ấm áp, phong cách poster hiện đại tươi vui',
    ratio: '9:16',
  },
];

const QUICK_FILTER_PRESETS: Array<{ label: string; patch: Partial<PhotoEditRecipe> }> = [
  { label: 'Ảnh gốc', patch: { ...DEFAULT_PHOTO_EDIT_RECIPE } },
  { label: 'Tươi sáng', patch: { brightness: 115, contrast: 112, saturate: 122, sepia: 0, grayscale: 0 } },
  { label: 'Cổ điển', patch: { brightness: 104, contrast: 108, saturate: 85, sepia: 52, grayscale: 0, vignette: 0.25 } },
  { label: 'Đen trắng', patch: { brightness: 105, contrast: 122, saturate: 0, grayscale: 100, sepia: 0 } },
  { label: 'Ấm áp', patch: { brightness: 108, saturate: 125, tintColor: '#f59e0b', tintOpacity: 0.14, sepia: 12, grayscale: 0 } },
  { label: 'Mát lành', patch: { brightness: 105, contrast: 108, saturate: 115, tintColor: '#0ea5e9', tintOpacity: 0.14, grayscale: 0 } },
];

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  currentGrade,
  onSendToChat,
  isDark = false,
  currentUser = null,
  subscriptionPlan = 'free',
  onUpdateAvatar,
  onOpenPricing,
  onOpenInProcreate,
}) => {
  const userId = currentUser?.id || 'guest-student';
  const userRole = currentUser?.role || 'student';
  const isAdmin = isUserAdmin(currentUser);
  const displayName = currentUser?.name || 'bạn';

  const [messages, setMessages] = useState<ImageChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_IMAGE_CHAT_HISTORY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(-16);
      }
    } catch {}
    return [];
  });
  const [chatbotRole, setChatbotRole] = useState<ImageChatbotRoleId>('illustrator');
  const [geminiModel, setGeminiModel] = useState<ImageChatbotModelId>('gemini-3.5-flash-lite');
  const [input, setInput] = useState('');
  const [ratioHint, setRatioHint] = useState<'auto' | '1:1' | '16:9' | '9:16' | '4:3'>('auto');
  const [artStyleHint, setArtStyleHint] = useState<
    'realistic' | 'anime' | '3d' | 'cartoon' | 'poster' | 'mindmap' | 'holiday_card' | 'procreate' | 'watercolor'
  >('realistic');
  const [attachedPhoto, setAttachedPhoto] = useState<AttachedPhoto | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [brokenImageIds, setBrokenImageIds] = useState<Record<string, boolean>>({});

  // Manual Photo Editor Modal State
  const [editingSourceUrl, setEditingSourceUrl] = useState<string | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<PhotoEditRecipe>({ ...DEFAULT_PHOTO_EDIT_RECIPE });
  const [editingPreviewUrl, setEditingPreviewUrl] = useState<string | null>(null);
  const [isApplyingManualEdit, setIsApplyingManualEdit] = useState(false);

  const [quota, setQuota] = useState<DailyImageQuotaStatus>(() => {
    const limit = getPlanDailyImageLimit(subscriptionPlan, userRole, isAdmin);
    return {
      limit,
      used: 0,
      remaining: limit,
      isUnlimited: isAdmin,
      date: new Date().toISOString().slice(0, 10),
      plan: subscriptionPlan,
      role: userRole,
    };
  });

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetchServerImageQuota({ userId, plan: subscriptionPlan, role: userRole, isAdmin })
      .then((q) => {
        if (q) setQuota(q);
      })
      .catch(() => {});
  }, [userId, subscriptionPlan, userRole, isAdmin]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  useEffect(() => {
    try {
      const compactHistory = messages.slice(-14).map((m, idx, arr) => {
        const isLatestMedia = idx >= arr.length - 2;
        const trimIfTooLarge = (val?: string) =>
          val && val.length > (isLatestMedia ? 900000 : 120000) ? undefined : val;
        return {
          ...m,
          userPreviewUrl:
            m.userPreviewUrl && m.userPreviewUrl.length > 150000 ? undefined : m.userPreviewUrl,
          imageUrl: trimIfTooLarge(m.imageUrl),
          fallbackUrl: trimIfTooLarge(m.fallbackUrl),
          svgMarkup: undefined,
        };
      });
      localStorage.setItem(STORAGE_KEY_IMAGE_CHAT_HISTORY, JSON.stringify(compactHistory));
    } catch {
      try {
        const textOnlyHistory = messages.slice(-14).map((m) => ({
          ...m,
          userPreviewUrl: undefined,
          imageUrl: m.imageUrl && m.imageUrl.length > 80000 ? undefined : m.imageUrl,
          fallbackUrl: m.fallbackUrl && m.fallbackUrl.length > 80000 ? undefined : m.fallbackUrl,
          svgMarkup: undefined,
        }));
        localStorage.setItem(STORAGE_KEY_IMAGE_CHAT_HISTORY, JSON.stringify(textOnlyHistory));
      } catch {}
    }
  }, [messages]);

  // Live preview update for Manual Photo Editor
  useEffect(() => {
    if (!editingSourceUrl) {
      setEditingPreviewUrl(null);
      return;
    }
    let cancelled = false;
    applyPhotoEditToDataUrl(editingSourceUrl, editingRecipe)
      .then((rendered) => {
        if (!cancelled) setEditingPreviewUrl(rendered);
      })
      .catch(() => {
        if (!cancelled) setEditingPreviewUrl(editingSourceUrl);
      });
    return () => {
      cancelled = true;
    };
  }, [editingSourceUrl, editingRecipe]);

  const handleTextareaChange = (val: string) => {
    setInput(val);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 130)}px`;
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
      if (!base64Data) return;
      setAttachedPhoto({
        name: file.name || 'photo.png',
        mimeType: file.type || 'image/png',
        data: base64Data,
        previewUrl: dataUrl,
      });
      textareaRef.current?.focus();
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const openManualEditor = (sourceUrl: string) => {
    setEditingSourceUrl(sourceUrl);
    setEditingRecipe({ ...DEFAULT_PHOTO_EDIT_RECIPE });
    setEditingPreviewUrl(sourceUrl);
  };

  const handleCommitManualEdit = async () => {
    if (!editingSourceUrl || isApplyingManualEdit) return;
    setIsApplyingManualEdit(true);
    try {
      const finalDataUrl = await applyPhotoEditToDataUrl(editingSourceUrl, editingRecipe);
      setMessages((prev) => [
        ...prev,
        {
          id: `img-manual-${Date.now()}`,
          role: 'assistant',
          content: '✨ Max10 Studio đã áp dụng chỉnh sửa ảnh thủ công (màu sắc, ánh sáng, khung & chữ) theo tùy chọn của bạn!',
          imageUrl: finalDataUrl,
          fallbackUrl: finalDataUrl,
          prompt: editingRecipe.captionText || 'Ảnh đã chỉnh sửa thủ công',
          style: 'photo_edit',
        },
      ]);
      setEditingSourceUrl(null);
    } finally {
      setIsApplyingManualEdit(false);
    }
  };

  const extractDataUrlAttachment = (url?: string): AttachedPhoto | null => {
    if (!url || !url.startsWith('data:image/') || url.startsWith('data:image/svg+xml')) {
      return null;
    }
    const commaIdx = url.indexOf(',');
    if (commaIdx < 0) return null;
    const header = url.slice(5, commaIdx);
    const mimeType = header.split(';')[0] || 'image/png';
    const data = url.slice(commaIdx + 1);
    return {
      name: 'edited-photo.png',
      mimeType,
      data,
      previewUrl: url,
    };
  };

  const handleSendPrompt = async (overrideText?: string) => {
    const rawText = (overrideText ?? input).trim();
    if ((!rawText && !attachedPhoto) || isGenerating) return;

    const effectivePromptText =
      rawText || 'Chỉnh sửa ảnh cho sáng đẹp, màu sắc hài hòa và sắc nét hơn';

    const ratioSuffix =
      ratioHint === '16:9'
        ? ' (khung hình ngang 16:9)'
        : ratioHint === '9:16'
        ? ' (khung hình dọc 9:16)'
        : ratioHint === '4:3'
        ? ' (khung hình chuẩn 4:3)'
        : ratioHint === '1:1'
        ? ' (khung hình vuông 1:1)'
        : '';

    const styleSuffix =
      artStyleHint === 'realistic'
        ? ' (phong cách chân thực sắc nét, ánh sáng tự nhiên sống động)'
        : artStyleHint === 'anime'
        ? ' (phong cách Anime Nhật Bản sắc nét, màu sắc rực rỡ)'
        : artStyleHint === '3d'
        ? ' (phong cách đồ họa 3D Pixar/Blender mịn màng có chiều sâu)'
        : artStyleHint === 'cartoon'
        ? ' (phong cách hoạt hình dễ thương tươi sáng cho học sinh THCS)'
        : artStyleHint === 'poster'
        ? ' (phong cách thiết kế Poster hiện đại, bố cục cân đối, chữ rõ nét)'
        : artStyleHint === 'mindmap'
        ? ' (phong cách Sơ đồ tư duy học tập khoa học, nhánh rõ ràng dễ nhớ)'
        : artStyleHint === 'holiday_card'
        ? ' (phong cách Thiệp chúc mừng ngày lễ Việt Nam rực rỡ, trang trọng)'
        : artStyleHint === 'watercolor'
        ? ' (phong cách vẽ màu nước mềm mại, ánh sáng ấm lung linh)'
        : ' (phong cách vẽ kỹ thuật số Procreate đẹp có chiều sâu và ánh sáng rực rỡ)';


    // Multi-turn raster photo edit support: if user didn't pick a new file, reuse previous photo_edit image if request sounds like editing
    const prevAssistant = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant' && m.imageUrl);

    let photoToSend = attachedPhoto;
    if (!photoToSend && prevAssistant?.imageUrl) {
      const isRasterPhotoPrev =
        prevAssistant.style === 'photo_edit' ||
        (prevAssistant.imageUrl.startsWith('data:image/') &&
          !prevAssistant.imageUrl.startsWith('data:image/svg+xml'));
      const looksLikeFollowupPhotoEdit =
        isRasterPhotoPrev &&
        /^(thêm|đổi|bỏ|xóa|sửa|chỉnh|làm|biến|chuyển|tô|xoay|lật|cắt|viết)/i.test(
          effectivePromptText
        );
      if (looksLikeFollowupPhotoEdit) {
        photoToSend = extractDataUrlAttachment(prevAssistant.imageUrl);
      }
    }

    // Do NOT append "Procreate" / "màu nước" style suffix onto photo edit prompts!
    const fullPrompt = photoToSend
      ? effectivePromptText
      : `${effectivePromptText}${styleSuffix}${ratioSuffix}`;

    const userMsg: ImageChatMessage = {
      id: `img-u-${Date.now()}`,
      role: 'user',
      content: effectivePromptText,
      userPreviewUrl: attachedPhoto?.previewUrl,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    const pendingPhotoRef = photoToSend;
    setAttachedPhoto(null);

    if (!overrideText) {
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
    setIsGenerating(true);

    try {
      const apiMessages = nextHistory.map((m) => ({
        role: m.role,
        content: m.role === 'user' && m.id === userMsg.id ? fullPrompt : m.content,
        prompt: m.prompt,
        revisedPrompt: m.enhancedPrompt || m.prompt,
      }));

      const res = await fetch('/api/image-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleId: chatbotRole,
          model: geminiModel,
          style: artStyleHint,
          aspectRatio: ratioHint,
          messages: apiMessages,
          message: fullPrompt,
          previousSvg: prevAssistant?.svgMarkup || '',
          image: pendingPhotoRef
            ? {
                mimeType: pendingPhotoRef.mimeType,
                data: pendingPhotoRef.data,
                name: pendingPhotoRef.name,
              }
            : null,
          attachment: pendingPhotoRef
            ? {
                mimeType: pendingPhotoRef.mimeType,
                data: pendingPhotoRef.data,
                name: pendingPhotoRef.name,
              }
            : null,
          userName: displayName,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: `img-err-${Date.now()}`,
            role: 'assistant',
            content:
              data.error ||
              'Rất tiếc, Gemini chưa thể xử lý ảnh này lúc này. Bạn hãy thử mô tả lại rõ hơn nhé!',
            isError: true,
          },
        ]);
      } else {
        const genImg =
          data.generatedImage ||
          (Array.isArray(data.generatedImages) ? data.generatedImages[0] : null);

        let finalImageUrl = genImg?.url || '';
        let finalFallbackUrl = genImg?.fallbackUrl || finalImageUrl;

        if (genImg?.photoEditRecipe && pendingPhotoRef?.previewUrl) {
          try {
            finalImageUrl = await applyPhotoEditToDataUrl(
              pendingPhotoRef.previewUrl,
              genImg.photoEditRecipe
            );
            finalFallbackUrl = finalImageUrl;
          } catch (canvasErr) {
            console.warn('Studio canvas edit fallback:', canvasErr);
            finalImageUrl = pendingPhotoRef.previewUrl;
            finalFallbackUrl = pendingPhotoRef.previewUrl;
          }
        }

        const newMsgId = `img-a-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: newMsgId,
            role: 'assistant',
            content:
              data.reply ||
              `Max10 đã hoàn thành hình ảnh theo yêu cầu "${effectivePromptText}". Bạn có thể nhắn tiếp để chỉnh sửa hoặc bấm Chỉnh thủ công!`,
            imageUrl: finalImageUrl || undefined,
            fallbackUrl: finalFallbackUrl || undefined,
            svgMarkup: genImg?.svgMarkup,
            prompt: genImg?.prompt || effectivePromptText,
            enhancedPrompt: genImg?.enhancedPrompt,
            aspectRatio: genImg?.aspectRatio,
            style: genImg?.style,
            roleLabel: data.roleLabel,
            modelUsed: data.modelUsed || geminiModel,
            isWebSearchPhoto: Boolean(genImg?.isWebSearchPhoto),
          },
        ]);

        // Persist large raster data URLs to server image cache so reload preserves them cleanly
        if (finalImageUrl && finalImageUrl.startsWith('data:image/') && finalImageUrl.length > 90000) {
          fetch('/api/image-cache/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl: finalImageUrl }),
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((cachedRes) => {
              if (cachedRes?.success && cachedRes?.imageUrl) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === newMsgId
                      ? { ...m, imageUrl: cachedRes.imageUrl, fallbackUrl: cachedRes.imageUrl }
                      : m
                  )
                );
              }
            })
            .catch(() => {});
        }

        fetchServerImageQuota({ userId, plan: subscriptionPlan, role: userRole, isAdmin })
          .then((q) => {
            if (q) setQuota(q);
          })
          .catch(() => {});
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `img-net-${Date.now()}`,
          role: 'assistant',
          content: 'Lỗi kết nối máy chủ khi xử lý ảnh. Vui lòng kiểm tra mạng và thử nhắn lại.',
          isError: true,
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImage = async (
    url: string,
    msgId: string,
    format: 'auto' | 'png' | 'svg' = 'auto',
    rawSvgMarkup?: string
  ) => {
    try {
      const svgContent = extractSvgMarkup(rawSvgMarkup, url);
      if (svgContent && format !== 'svg') {
        const ok = await exportSvgToHighResPng(svgContent, `max10-vector-${msgId}.png`, 1800);
        if (ok) {
          setCopiedId(`${msgId}-png`);
          setTimeout(() => setCopiedId(null), 1800);
          return;
        }
      }
      if (svgContent && format === 'svg') {
        const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `max10-vector-${msgId}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
        setCopiedId(`${msgId}-svg`);
        setTimeout(() => setCopiedId(null), 1800);
        return;
      }
      const targetFormat = format === 'auto' && isSvgImageUrl(url) ? 'png' : format;
      await downloadMediaImage(url, `max10-image-${msgId}`, targetFormat);
      setCopiedId(`${msgId}-${targetFormat}`);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendPrompt();
    }
  };

  return (
    <div
      className={`h-full w-full flex flex-col overflow-hidden ${
        isDark ? 'bg-[#0f172a] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Hidden photo file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      {/* Top Status Bar & Gemini Chatbot Role/Model Controls */}
      <div
        className={`shrink-0 px-4 sm:px-6 py-2.5 border-b space-y-2 ${
          isDark ? 'bg-slate-900/80 border-white/[0.07]' : 'bg-white border-slate-200/80'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-emerald-600 dark:text-emerald-400">
              <Bot className="w-4 h-4" />
              <span>Trình tạo Đồ họa Vector SVG (Gemini) &amp; Xuất PNG</span>
            </span>
            <span className="hidden md:inline text-slate-400">
              · Sơ đồ, hình học, tranh minh họa sắc nét · không lỗi API ({currentGrade})
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`px-2.5 py-1 rounded-lg border font-bold tabular-nums ${
                isAdmin || quota.isUnlimited
                  ? 'bg-amber-500/12 border-amber-500/25 text-amber-600 dark:text-amber-300'
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isAdmin || quota.isUnlimited
                ? 'Vô hạn lượt vẽ'
                : `Còn ${quota.remaining}/${quota.limit} lượt hôm nay`}
            </span>

            {subscriptionPlan === 'free' && userRole === 'student' && !isAdmin && onOpenPricing && (
              <button
                type="button"
                onClick={onOpenPricing}
                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] cursor-pointer transition-colors"
              >
                Mở rộng VIP
              </button>
            )}

            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setAttachedPhoto(null);
                  try {
                    localStorage.removeItem(STORAGE_KEY_IMAGE_CHAT_HISTORY);
                  } catch {}
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-slate-200'
                    : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Chat mới</span>
              </button>
            )}
          </div>
        </div>

        {/* Role & Gemini Model Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            {IMAGE_CHATBOT_ROLES.map((r) => {
              const active = chatbotRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  title={r.desc}
                  onClick={() => setChatbotRole(r.id)}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-2xs'
                      : isDark
                      ? 'bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <select
              value={geminiModel}
              onChange={(e) => setGeminiModel(e.target.value as ImageChatbotModelId)}
              aria-label="Chọn model Gemini tạo ảnh"
              className={`px-2 py-1 rounded-lg border font-bold outline-none cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-white/10 text-amber-300'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <option value="gemini-4-hydrogen">Gemini 4 Hydrogen (Sáng tạo đa lượt)</option>
              <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite (Siêu nhanh)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.length === 0 ? (
            <div className="py-6 sm:py-10 text-center space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-3xl overflow-hidden border-2 border-emerald-500/50 shadow-lg bg-emerald-500/10">
                  <img
                    src="/max10-avatar.jpg"
                    alt="Max10 AI"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-black tracking-tight">
                    Tạo Ảnh Mới &amp; Sửa Ảnh Miễn Phí
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Nhập mô tả để vẽ tranh/poster mới, hoặc bấm nút Tải ảnh lên bên dưới để sửa màu, cắt ghép, viết chữ và biến đổi phong cách hoàn toàn miễn phí.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Tải ảnh có sẵn lên để chỉnh sửa</span>
                  </button>
                  {onOpenInProcreate && (
                    <button
                      type="button"
                      onClick={() => onOpenInProcreate()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      <Brush className="w-4 h-4" />
                      <span>Mở Bảng Vẽ Procreate tự vẽ</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
                {QUICK_IMAGE_PROMPTS.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendPrompt(item.prompt)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer group ${
                      isDark
                        ? 'bg-slate-900/90 border-white/[0.08] hover:border-emerald-500/50 hover:bg-slate-800/80'
                        : 'bg-white border-slate-200/80 hover:border-emerald-400 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                        {item.title}
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500 opacity-70 group-hover:opacity-100" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {item.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, msgIdx) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start items-start gap-3'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-9 h-9 rounded-2xl overflow-hidden shrink-0 border border-emerald-500/40 bg-emerald-500/10 mt-0.5">
                    <img
                      src="/max10-avatar.jpg"
                      alt="Max10 AI"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                {msg.role === 'user' ? (
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm border space-y-2 ${
                      isDark
                        ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-50'
                        : 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    }`}
                  >
                    {msg.userPreviewUrl && (
                      <div className="flex items-center gap-2">
                        <img
                          src={msg.userPreviewUrl}
                          alt="Ảnh đã tải lên"
                          className="max-h-36 rounded-xl border border-white/25 object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => openManualEditor(msg.userPreviewUrl!)}
                          className="px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Chỉnh thủ công</span>
                        </button>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  </div>
                ) : (
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-2xl p-4 border space-y-3 ${
                      msg.isError
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                        : isDark
                        ? 'bg-slate-900/90 border-white/[0.08] text-slate-100'
                        : 'bg-white border-slate-200/80 text-slate-800 shadow-xs'
                    }`}
                  >
                    {!msg.isError && (msg.roleLabel || msg.modelUsed) && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold opacity-80">
                        {msg.roleLabel && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            {msg.roleLabel}
                          </span>
                        )}
                        {msg.modelUsed && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 font-mono">
                            {msg.modelUsed}
                          </span>
                        )}
                      </div>
                    )}

                    {msg.isError ? (
                      <div className="flex items-start gap-2 text-xs sm:text-sm font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{msg.content}</span>
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                        {msg.content.replace(/\*\*/g, '')}
                      </p>
                    )}

                    {(msg.svgMarkup || msg.imageUrl) && (() => {
                      const inlineSvg = extractSvgMarkup(msg.svgMarkup, msg.imageUrl);
                      const hasSvg = Boolean(inlineSvg);
                      const displayUrl = msg.imageUrl || '';
                      const prevBeforePhoto = msgIdx > 0 ? messages[msgIdx - 1]?.userPreviewUrl : undefined;
                      return (
                      <div className="space-y-2.5">
                        {prevBeforePhoto && displayUrl && (
                          <div className="grid grid-cols-2 gap-2 p-2 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-white/10">
                            <div className="space-y-1 text-center">
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                                Trước (Ảnh gốc)
                              </span>
                              <img
                                src={prevBeforePhoto}
                                alt="Ảnh trước khi sửa"
                                className="w-full max-h-[180px] object-contain rounded-xl mx-auto"
                              />
                            </div>
                            <div className="space-y-1 text-center">
                              <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                                Sau (Đã sửa AI)
                              </span>
                              <img
                                src={displayUrl}
                                alt="Ảnh sau khi sửa"
                                className="w-full max-h-[180px] object-contain rounded-xl mx-auto cursor-zoom-in"
                                onClick={() => setFullscreenImage(displayUrl)}
                              />
                            </div>
                          </div>
                        )}
                        <div
                          className={`relative rounded-2xl overflow-hidden border max-w-sm ${
                            hasSvg
                              ? 'border-slate-200 bg-white p-2 sm:p-3 shadow-xs'
                              : isDark
                              ? 'border-white/10 bg-slate-950'
                              : 'border-slate-200 bg-slate-100'
                          }`}
                        >
                          {hasSvg ? (
                            <div className="relative">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold mb-2">
                                <Sparkles className="w-3 h-3" />
                                Vector SVG sắc nét • Sẵn sàng xuất PNG
                              </span>
                              <SvgVectorFrame
                                svgMarkup={inlineSvg}
                                instanceId={msg.id}
                                title={msg.prompt || 'Đồ họa Vector SVG Max10 AI'}
                                onClick={() =>
                                  setFullscreenImage(
                                    displayUrl || `data:image/svg+xml;charset=utf-8,${encodeURIComponent(inlineSvg)}`
                                  )
                                }
                                className="max-w-sm max-h-[360px] object-contain border border-slate-100"
                              />
                            </div>
                          ) : brokenImageIds[msg.id] ? (
                            <div className="p-6 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
                              <AlertCircle className="w-6 h-6 text-amber-500 mx-auto" />
                              <p className="font-semibold">Không thể hiển thị ảnh trực tiếp từ liên kết cũ.</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setBrokenImageIds((p) => ({ ...p, [msg.id]: false }));
                                  handleSendPrompt(msg.prompt || 'Vẽ lại bức ảnh này đẹp hơn');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                              >
                                Vẽ lại ảnh này
                              </button>
                            </div>
                          ) : (
                            <img
                              src={displayUrl}
                              alt={msg.prompt || 'Ảnh Max10 AI tạo'}
                              onClick={() => setFullscreenImage(displayUrl)}
                              onError={(e) => {
                                const imgEl = e.currentTarget;
                                if (msg.fallbackUrl && imgEl.src !== msg.fallbackUrl) {
                                  imgEl.src = msg.fallbackUrl;
                                  return;
                                }
                                setBrokenImageIds((p) => ({ ...p, [msg.id]: true }));
                              }}
                              referrerPolicy="no-referrer"
                              className="w-full max-w-sm max-h-[360px] object-contain mx-auto cursor-zoom-in"
                            />
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setFullscreenImage(
                                displayUrl || `data:image/svg+xml;charset=utf-8,${encodeURIComponent(inlineSvg)}`
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                              isDark
                                ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-slate-200'
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Phóng to</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownloadImage(displayUrl, msg.id, 'png', inlineSvg)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
                          >
                            {copiedId === `${msg.id}-png` ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Đã tải PNG về máy!</span>
                              </>
                            ) : (
                              <>
                                <Download className="w-3.5 h-3.5" />
                                <span>Tải ảnh PNG về máy</span>
                              </>
                            )}
                          </button>

                          {hasSvg && (
                            <button
                              type="button"
                              onClick={() => handleDownloadImage(displayUrl, msg.id, 'svg', inlineSvg)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                isDark
                                  ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-emerald-300'
                                  : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Tải SVG gốc</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isGenerating}
                            onClick={() => handleSendPrompt(msg.prompt || 'Tạo lại hình ảnh này đẹp và rõ nét hơn')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors disabled:opacity-50 ${
                              isDark
                                ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-sky-300'
                                : 'bg-sky-50 border-sky-200 hover:bg-sky-100 text-sky-700'
                            }`}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Tạo lại</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openManualEditor(msg.imageUrl!)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                              isDark
                                ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-indigo-300'
                                : 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-700'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Chỉnh thủ công</span>
                          </button>

                          {onOpenInProcreate && (
                            <button
                              type="button"
                              onClick={() => onOpenInProcreate(msg.imageUrl!)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                isDark
                                  ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-sky-300'
                                  : 'bg-sky-50 border-sky-200 hover:bg-sky-100 text-sky-700'
                              }`}
                            >
                              <Brush className="w-3.5 h-3.5" />
                              <span>Vẽ trên Procreate</span>
                            </button>
                          )}

                          {onUpdateAvatar && (
                            <button
                              type="button"
                              onClick={() => onUpdateAvatar(msg.imageUrl!)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                isDark
                                  ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-amber-300'
                                  : 'bg-amber-50 border-amber-200 hover:bg-amber-100 text-amber-800'
                              }`}
                            >
                              <UserCircle2 className="w-3.5 h-3.5" />
                              <span>Đặt làm Avatar</span>
                            </button>
                          )}

                          {onSendToChat && (
                            <button
                              type="button"
                              onClick={() =>
                                onSendToChat(
                                  `Hãy phân tích hoặc thuyết trình thêm về hình ảnh mình vừa tạo: "${msg.prompt || 'ảnh minh họa'}"`,
                                  msg.imageUrl
                                )
                              }
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                                isDark
                                  ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-sky-300'
                                  : 'bg-sky-50 border-sky-200 hover:bg-sky-100 text-sky-700'
                              }`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Hỏi Gia sư về ảnh</span>
                            </button>
                          )}
                        </div>

                        {/* Multi-turn quick refinement suggestions */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                            <Wand2 className="w-3 h-3 text-emerald-500" />
                            <span>Sửa tiếp:</span>
                          </span>
                          {FOLLOWUP_REFINEMENT_CHIPS.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              disabled={isGenerating}
                              onClick={() => handleSendPrompt(chip)}
                              className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold cursor-pointer transition-colors ${
                                isDark
                                  ? 'bg-slate-800/80 border-white/10 hover:border-emerald-500/40 text-slate-300'
                                  : 'bg-slate-50 border-slate-200 hover:border-emerald-400 text-slate-700'
                              }`}
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            ))
          )}

          {isGenerating && (
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-2xl overflow-hidden shrink-0 border border-emerald-500/40 bg-emerald-500/10">
                <img
                  src="/max10-avatar.jpg"
                  alt="Max10 AI"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div
                className={`w-full max-w-sm rounded-2xl p-3.5 border space-y-3 backdrop-blur-2xl shadow-lg ${
                  isDark
                    ? 'bg-slate-900/90 border-emerald-500/30 text-slate-100'
                    : 'bg-white border-emerald-200 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Max10 Studio đang vẽ &amp; xử lý ảnh...</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15">
                    Miễn phí
                  </span>
                </div>
                <div
                  className={`relative aspect-square max-h-64 w-full rounded-xl overflow-hidden border ${
                    isDark ? 'bg-slate-950 border-white/10' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute -top-6 -left-6 w-36 h-36 rounded-full bg-emerald-400/35 blur-2xl animate-pulse"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-6 -right-6 w-40 h-40 rounded-full bg-sky-400/30 blur-2xl animate-pulse"
                    style={{ animationDelay: '0.6s' }}
                  />
                  <div className="absolute inset-0 backdrop-blur-2xl bg-white/5 dark:bg-slate-950/20" />
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 w-3/4 bg-gradient-to-r from-transparent via-white/35 dark:via-emerald-200/20 to-transparent animate-image-frosted-shimmer"
                  />
                  <div className="relative z-10 h-full flex flex-col items-center justify-center gap-2 px-5 text-center">
                    <Sparkles className="w-7 h-7 text-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Đang kết xuất hình ảnh sắc nét...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Bottom Chat Bar for Max10 Image Creation & Photo Editing */}
      <div
        className={`shrink-0 px-4 sm:px-6 py-3 border-t ${
          isDark ? 'bg-slate-950/90 border-white/[0.08]' : 'bg-white/95 border-slate-200/80'
        }`}
      >
        <div className="max-w-3xl mx-auto space-y-2.5">
          {/* Quick Poster Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mr-1">
              <Sparkles className="w-3 h-3" />
              <span>Gợi ý tạo Poster nhanh:</span>
            </span>
            {QUICK_POSTER_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  handleTextareaChange(preset.prompt);
                  setRatioHint(preset.ratio);
                  textareaRef.current?.focus();
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 border-white/10 hover:border-emerald-500/50 hover:bg-emerald-950/40 text-slate-200'
                    : 'bg-slate-50 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 text-slate-700'
                }`}
                title="Bấm để điền mô tả chuẩn vào thanh chat"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Attached Photo Preview Chip */}
          {attachedPhoto && (
            <div
              className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl border ${
                isDark ? 'bg-indigo-950/35 border-indigo-500/35' : 'bg-indigo-50 border-indigo-200'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={attachedPhoto.previewUrl}
                  alt={attachedPhoto.name}
                  className="w-12 h-12 rounded-xl object-cover border border-white/20 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{attachedPhoto.name}</p>
                  <p className="text-[11px] opacity-75 truncate">
                    Nhập lệnh sửa ảnh (VD: Làm sáng, cổ điển, thêm chữ Kỷ niệm, vẽ lại thành hoạt hình)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openManualEditor(attachedPhoto.previewUrl)}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Chỉnh tay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAttachedPhoto(null)}
                  className="p-1.5 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                  aria-label="Gỡ ảnh đính kèm"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div
            className={`flex items-end gap-2 p-2 pl-2.5 rounded-2xl border transition-all ${
              isDark
                ? 'bg-slate-900 border-white/10 focus-within:border-emerald-500/60'
                : 'bg-slate-50 border-slate-200 focus-within:border-emerald-500 focus-within:bg-white shadow-xs'
            }`}
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`h-10 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-bold border shrink-0 transition-colors cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-white/10 hover:bg-slate-700 text-indigo-300'
                  : 'bg-white border-slate-200 hover:bg-indigo-50 text-indigo-700'
              }`}
              title="Tải ảnh lên để chỉnh sửa miễn phí"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Tải ảnh sửa</span>
            </button>

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => handleTextareaChange(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={
                attachedPhoto
                  ? 'Nhập yêu cầu chỉnh sửa ảnh (VD: Làm sáng rực rỡ, cổ điển, thêm chữ Kỷ niệm, vẽ lại thành hoạt hình)...'
                  : 'Nhắn để vẽ siêu nhanh (VD: Vẽ cầu thủ Messi ăn mừng, Vẽ chân dung học sinh, Vẽ mèo phi hành gia)...'
              }
              className={`flex-1 bg-transparent border-0 focus:outline-none focus:ring-0 text-xs sm:text-sm resize-none leading-relaxed py-2 ${
                isDark ? 'text-slate-100 placeholder-slate-400' : 'text-slate-900 placeholder-slate-400'
              }`}
            />

            <select
              value={artStyleHint}
              onChange={(e) => setArtStyleHint(e.target.value as any)}
              aria-label="Phong cách vẽ"
              className={`px-2 py-2 rounded-xl text-[11px] font-bold border outline-none shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-white/10 text-sky-300'
                  : 'bg-white border-slate-200 text-sky-700'
              }`}
            >
              <option value="realistic">Chân thực</option>
              <option value="anime">Anime</option>
              <option value="3d">3D</option>
              <option value="cartoon">Hoạt hình</option>
              <option value="poster">Poster</option>
              <option value="mindmap">Sơ đồ tư duy</option>
              <option value="holiday_card">Thiệp ngày lễ</option>
              <option value="procreate">Procreate</option>
              <option value="watercolor">Màu nước</option>
            </select>

            <select
              value={ratioHint}
              onChange={(e) => setRatioHint(e.target.value as any)}
              aria-label="Tỷ lệ ảnh"
              className={`px-2 py-2 rounded-xl text-[11px] font-bold border outline-none shrink-0 cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-white/10 text-slate-200'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <option value="auto">Tỷ lệ: Tự động</option>
              <option value="1:1">1:1 Vuông</option>
              <option value="16:9">16:9 Ngang</option>
              <option value="9:16">9:16 Dọc</option>
              <option value="4:3">4:3 Chuẩn</option>
            </select>

            <button
              type="button"
              onClick={() => handleSendPrompt()}
              disabled={(!input.trim() && !attachedPhoto) || isGenerating}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                (input.trim() || attachedPhoto) && !isGenerating
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                  : isDark
                  ? 'bg-white/[0.06] text-slate-600 cursor-not-allowed'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
              title="Gửi yêu cầu tạo hoặc sửa ảnh"
              aria-label="Gửi yêu cầu ảnh"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Manual Photo Editor Modal (100% Free Canvas Studio) */}
      {editingSourceUrl && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div
            className={`w-full max-w-4xl max-h-[92vh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${
              isDark ? 'bg-slate-900 border-white/10 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="px-5 py-3.5 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
                <span>Chỉnh sửa ảnh thủ công (Max10 Studio Miễn Phí)</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingSourceUrl(null)}
                className="p-1.5 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Đóng trình chỉnh sửa ảnh"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Live Canvas Preview */}
              <div
                className={`rounded-2xl border p-3 flex items-center justify-center min-h-[260px] ${
                  isDark ? 'bg-slate-950 border-white/10' : 'bg-slate-100 border-slate-200'
                }`}
              >
                <img
                  src={editingPreviewUrl || editingSourceUrl}
                  alt="Xem trước chỉnh sửa"
                  className="max-h-[380px] max-w-full object-contain rounded-xl shadow-md"
                />
              </div>

              {/* Editor Controls */}
              <div className="space-y-4 text-xs">
                {/* 1-tap Filter Presets */}
                <div className="space-y-1.5">
                  <div className="font-bold opacity-80">Bộ lọc màu nhanh</div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_FILTER_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          setEditingRecipe((prev) => ({
                            ...prev,
                            ...preset.patch,
                          }))
                        }
                        className={`px-2.5 py-1.5 rounded-xl border font-semibold cursor-pointer transition-colors ${
                          isDark
                            ? 'bg-slate-800 border-white/10 hover:border-emerald-400'
                            : 'bg-slate-50 border-slate-200 hover:border-emerald-500'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders */}
                <div className="space-y-2.5">
                  <label className="flex items-center justify-between gap-3">
                    <span className="font-semibold w-24">Độ sáng</span>
                    <input
                      type="range"
                      min={50}
                      max={180}
                      value={editingRecipe.brightness ?? 100}
                      onChange={(e) =>
                        setEditingRecipe((p) => ({ ...p, brightness: Number(e.target.value) }))
                      }
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="w-10 text-right tabular-nums">{editingRecipe.brightness ?? 100}%</span>
                  </label>
                  <label className="flex items-center justify-between gap-3">
                    <span className="font-semibold w-24">Tương phản</span>
                    <input
                      type="range"
                      min={50}
                      max={180}
                      value={editingRecipe.contrast ?? 100}
                      onChange={(e) =>
                        setEditingRecipe((p) => ({ ...p, contrast: Number(e.target.value) }))
                      }
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="w-10 text-right tabular-nums">{editingRecipe.contrast ?? 100}%</span>
                  </label>
                  <label className="flex items-center justify-between gap-3">
                    <span className="font-semibold w-24">Độ rực màu</span>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={editingRecipe.saturate ?? 100}
                      onChange={(e) =>
                        setEditingRecipe((p) => ({ ...p, saturate: Number(e.target.value) }))
                      }
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="w-10 text-right tabular-nums">{editingRecipe.saturate ?? 100}%</span>
                  </label>
                </div>

                {/* Transform & Crop */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingRecipe((p) => ({
                        ...p,
                        rotation: (((p.rotation ?? 0) + 90) % 360) as 0 | 90 | 180 | 270,
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      isDark ? 'bg-slate-800 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Xoay 90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingRecipe((p) => ({ ...p, flipHorizontal: !p.flipHorizontal }))
                    }
                    className={`px-3 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      editingRecipe.flipHorizontal
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : isDark
                        ? 'bg-slate-800 border-white/10'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <FlipHorizontal className="w-3.5 h-3.5" />
                    <span>Lật ngang</span>
                  </button>
                  <select
                    value={editingRecipe.cropRatio ?? 'original'}
                    onChange={(e) =>
                      setEditingRecipe((p) => ({ ...p, cropRatio: e.target.value as any }))
                    }
                    className={`px-2.5 py-1.5 rounded-xl border font-bold cursor-pointer ${
                      isDark ? 'bg-slate-800 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="original">Cắt: Gốc</option>
                    <option value="1:1">Cắt: 1:1 Vuông</option>
                    <option value="16:9">Cắt: 16:9 Ngang</option>
                    <option value="9:16">Cắt: 9:16 Dọc</option>
                    <option value="4:3">Cắt: 4:3</option>
                  </select>
                  <select
                    value={editingRecipe.frameStyle ?? 'none'}
                    onChange={(e) =>
                      setEditingRecipe((p) => ({ ...p, frameStyle: e.target.value as any }))
                    }
                    className={`px-2.5 py-1.5 rounded-xl border font-bold cursor-pointer ${
                      isDark ? 'bg-slate-800 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <option value="none">Khung: Không</option>
                    <option value="clean_white">Khung Trắng</option>
                    <option value="golden">Khung Vàng Kim</option>
                    <option value="neon_emerald">Khung Ngọc Bích</option>
                    <option value="polaroid">Khung Polaroid</option>
                  </select>
                </div>

                {/* Caption overlay */}
                <div className="space-y-2">
                  <div className="font-bold opacity-80">Chèn chữ lên ảnh</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingRecipe.captionText || ''}
                      onChange={(e) =>
                        setEditingRecipe((p) => ({ ...p, captionText: e.target.value }))
                      }
                      placeholder="Nhập tiêu đề ngắn hiển thị trên ảnh..."
                      className={`flex-1 px-3 py-2 rounded-xl border outline-none ${
                        isDark
                          ? 'bg-slate-800 border-white/10 text-slate-100'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    <select
                      value={editingRecipe.captionPosition || 'bottom'}
                      onChange={(e) =>
                        setEditingRecipe((p) => ({
                          ...p,
                          captionPosition: e.target.value as 'top' | 'bottom',
                        }))
                      }
                      className={`px-2.5 py-2 rounded-xl border font-bold ${
                        isDark ? 'bg-slate-800 border-white/10' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <option value="bottom">Dưới</option>
                      <option value="top">Trên</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setEditingRecipe({ ...DEFAULT_PHOTO_EDIT_RECIPE })}
                className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  isDark ? 'bg-slate-800 border-white/10 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 hover:bg-slate-200'
                }`}
              >
                Đặt lại mặc định
              </button>
              <div className="flex items-center gap-2">
                {editingPreviewUrl && (
                  <button
                    type="button"
                    onClick={() => downloadMediaImage(editingPreviewUrl, 'max10-edited', 'png')}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      isDark ? 'bg-slate-800 border-white/10 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải về ngay</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCommitManualEdit}
                  disabled={isApplyingManualEdit}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isApplyingManualEdit ? 'Đang lưu...' : 'Lưu vào Studio'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {fullscreenImage && (() => {
        const zoomSvg = extractSvgMarkup(null, fullscreenImage);
        return (
          <div
            onClick={() => setFullscreenImage(null)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute top-4 right-4 flex items-center gap-2 z-10"
            >
              <button
                type="button"
                onClick={() => handleDownloadImage(fullscreenImage, 'lightbox', 'png', zoomSvg)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Tải ảnh PNG về máy</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenImage(null)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                aria-label="Đóng ảnh phóng to"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            {zoomSvg ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl max-h-[86vh] overflow-auto rounded-2xl bg-white p-3 sm:p-4 shadow-2xl"
              >
                <SvgVectorFrame
                  svgMarkup={zoomSvg}
                  instanceId="img-gen-lightbox"
                  title="Phóng to đồ họa Vector SVG"
                />
              </div>
            ) : (
              <img
                src={fullscreenImage}
                alt="Phóng to ảnh Max10"
                onClick={(e) => e.stopPropagation()}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
              />
            )}
          </div>
        );
      })()}
    </div>
  );
};
