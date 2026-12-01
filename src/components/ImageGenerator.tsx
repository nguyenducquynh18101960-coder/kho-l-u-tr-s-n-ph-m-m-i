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
} from 'lucide-react';
import { GradeLevel } from '../types';
import { UserAccount, isUserAdmin } from '../types/auth';
import { SubscriptionPlan } from './chatgpt/PricingUpgradeModal';
import {
  DailyImageQuotaStatus,
  fetchServerImageQuota,
  getPlanDailyImageLimit,
} from '../data/imageQuota';

interface ImageGeneratorProps {
  currentGrade: GradeLevel;
  onSendToChat?: (text: string, imageUrl?: string) => void;
  isDark?: boolean;
  currentUser?: UserAccount | null;
  subscriptionPlan?: SubscriptionPlan;
  onUpdateAvatar?: (avatarUrl: string) => void;
  onOpenPricing?: () => void;
}

interface ImageChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  fallbackUrl?: string;
  prompt?: string;
  enhancedPrompt?: string;
  aspectRatio?: string;
  isError?: boolean;
}

const QUICK_IMAGE_PROMPTS = [
  {
    title: 'Minh họa Khoa học',
    prompt: 'Vẽ sơ đồ minh họa quá trình quang hợp của cây xanh dưới ánh nắng mặt trời, rõ nét sinh động',
  },
  {
    title: 'Avatar Học sinh 3D',
    prompt: 'Tạo avatar học sinh đeo kính thông minh phong cách hoạt hình 3D ngồi học bên bàn vũ trụ',
  },
  {
    title: 'Cảnh Lịch sử Việt Nam',
    prompt: 'Vẽ minh họa chiến thắng Bạch Đằng năm 938 của Ngô Quyền với bãi cọc gỗ trên sông hào hùng',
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

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  currentGrade,
  onSendToChat,
  isDark = false,
  currentUser = null,
  subscriptionPlan = 'free',
  onUpdateAvatar,
  onOpenPricing,
}) => {
  const userId = currentUser?.id || 'guest-student';
  const userRole = currentUser?.role || 'student';
  const isAdmin = isUserAdmin(currentUser);
  const displayName = currentUser?.name || 'bạn';

  const [messages, setMessages] = useState<ImageChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [ratioHint, setRatioHint] = useState<'auto' | '1:1' | '16:9' | '9:16'>('auto');
  const [isGenerating, setIsGenerating] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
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

  const handleTextareaChange = (val: string) => {
    setInput(val);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 130)}px`;
    }
  };

  const handleSendPrompt = async (overrideText?: string) => {
    const rawText = (overrideText ?? input).trim();
    if (!rawText || isGenerating) return;

    const ratioSuffix =
      ratioHint === '16:9'
        ? ' (khung hình ngang 16:9)'
        : ratioHint === '9:16'
        ? ' (khung hình dọc 9:16)'
        : ratioHint === '1:1'
        ? ' (khung hình vuông 1:1)'
        : '';

    const fullPrompt = `${rawText}${ratioSuffix}`;
    const userMsg: ImageChatMessage = {
      id: `img-u-${Date.now()}`,
      role: 'user',
      content: rawText,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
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
        type: m.imageUrl ? 'image' : 'text',
        revisedPrompt: m.enhancedPrompt || m.prompt,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: currentGrade,
          subject: 'Tạo ảnh sáng tạo AI',
          mode: 'tutor',
          isImageMode: true,
          messages: apiMessages,
          message: fullPrompt,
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
              'Rất tiếc, Max10 chưa thể tạo bức ảnh này lúc này. Bạn hãy thử mô tả lại rõ hơn nhé!',
            isError: true,
          },
        ]);
      } else {
        const genImg = data.generatedImage || (Array.isArray(data.generatedImages) ? data.generatedImages[0] : null);
        setMessages((prev) => [
          ...prev,
          {
            id: `img-a-${Date.now()}`,
            role: 'assistant',
            content:
              data.reply ||
              `Max10 đã vẽ xong bức ảnh theo yêu cầu "${rawText}". Bạn có thể nhắn tiếp để mình chỉnh sửa hoặc đổi màu sắc theo ý thích!`,
            imageUrl: genImg?.url,
            fallbackUrl: genImg?.fallbackUrl,
            prompt: genImg?.prompt || rawText,
            enhancedPrompt: genImg?.enhancedPrompt,
            aspectRatio: genImg?.aspectRatio,
          },
        ]);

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
          content: 'Lỗi kết nối máy chủ khi tạo ảnh. Vui lòng kiểm tra mạng và thử nhắn lại.',
          isError: true,
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImage = async (url: string, msgId: string) => {
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = `max10-image-${msgId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setCopiedId(msgId);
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
      {/* Top Status Bar */}
      <div
        className={`shrink-0 px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${
          isDark
            ? 'bg-slate-900/80 border-white/[0.07]'
            : 'bg-white border-slate-200/80'
        }`}
      >
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-emerald-600 dark:text-emerald-400">
            <ImageIcon className="w-4 h-4" />
            <span>Chat trực tiếp với Max10 để tạo &amp; chỉnh sửa ảnh</span>
          </span>
          <span className="hidden md:inline text-slate-400">
            · Hỗ trợ nhắn nối tiếp để đổi màu, thêm chi tiết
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
              onClick={() => setMessages([])}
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
                <div className="space-y-1">
                  <h3 className="text-lg sm:text-xl font-black tracking-tight">
                    Nhắn cho Max10 điều bạn muốn vẽ
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Không cần điền biểu mẫu phức tạp — chỉ cần gõ mô tả vào thanh chat bên dưới, Max10 sẽ vẽ ảnh và sẵn sàng chỉnh sửa theo lời nhắn tiếp theo của bạn.
                  </p>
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
            messages.map((msg) => (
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
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm border ${
                      isDark
                        ? 'bg-emerald-950/50 border-emerald-500/30 text-emerald-50'
                        : 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    }`}
                  >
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

                    {msg.imageUrl && (
                      <div className="space-y-2.5">
                        <div
                          className={`relative rounded-2xl overflow-hidden border ${
                            isDark ? 'border-white/10 bg-slate-950' : 'border-slate-200 bg-slate-100'
                          }`}
                        >
                          <img
                            src={msg.imageUrl}
                            alt={msg.prompt || 'Ảnh Max10 AI tạo'}
                            onClick={() => setFullscreenImage(msg.imageUrl!)}
                            onError={(e) => {
                              const imgEl = e.currentTarget;
                              if (msg.fallbackUrl && imgEl.src !== msg.fallbackUrl) {
                                imgEl.src = msg.fallbackUrl;
                              }
                            }}
                            referrerPolicy="no-referrer"
                            className="w-full max-h-[420px] object-contain mx-auto cursor-zoom-in"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setFullscreenImage(msg.imageUrl!)}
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
                            onClick={() => handleDownloadImage(msg.imageUrl!, msg.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Đã tải</span>
                              </>
                            ) : (
                              <>
                                <Download className="w-3.5 h-3.5" />
                                <span>Tải ảnh xuống</span>
                              </>
                            )}
                          </button>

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
                      </div>
                    )}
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
                    <span>Max10 đang nâng cấp Prompt &amp; vẽ ảnh...</span>
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15">
                    VIP 4K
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
                      Đang kết xuất hình ảnh từ Google AI...
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>
      </div>

      {/* Bottom Chat Bar for Max10 Image Creation */}
      <div
        className={`shrink-0 px-4 sm:px-6 py-3 border-t ${
          isDark
            ? 'bg-slate-950/90 border-white/[0.08]'
            : 'bg-white/95 border-slate-200/80'
        }`}
      >
        <div className="max-w-3xl mx-auto space-y-2.5">
          {/* 4 Quick Poster Suggestions — auto-fills standard Vietnamese prompt into chat bar */}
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

          <div
            className={`flex items-end gap-2 p-2 pl-3 rounded-2xl border transition-all ${
              isDark
                ? 'bg-slate-900 border-white/10 focus-within:border-emerald-500/60'
                : 'bg-slate-50 border-slate-200 focus-within:border-emerald-500 focus-within:bg-white shadow-xs'
            }`}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => handleTextareaChange(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Nhắn cho Max10 ảnh bạn muốn tạo hoặc chỉnh sửa (VD: Vẽ chú mèo phi hành gia, Đổi nền sang bầu trời sao)..."
              className={`flex-1 bg-transparent border-0 focus:outline-none focus:ring-0 text-xs sm:text-sm resize-none leading-relaxed py-2 ${
                isDark ? 'text-slate-100 placeholder-slate-400' : 'text-slate-900 placeholder-slate-400'
              }`}
            />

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
            </select>

            <button
              type="button"
              onClick={() => handleSendPrompt()}
              disabled={!input.trim() || isGenerating}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                input.trim() && !isGenerating
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                  : isDark
                  ? 'bg-white/[0.06] text-slate-600 cursor-not-allowed'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
              title="Gửi yêu cầu tạo ảnh cho Max10"
              aria-label="Gửi yêu cầu tạo ảnh"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {fullscreenImage && (
        <div
          onClick={() => setFullscreenImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setFullscreenImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Đóng ảnh phóng to"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={fullscreenImage}
            alt="Phóng to ảnh Max10"
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
