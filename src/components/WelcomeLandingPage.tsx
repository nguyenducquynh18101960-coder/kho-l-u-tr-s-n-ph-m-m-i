import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Crown,
  FastForward,
  Flame,
  Gift,
  Lock,
  Radio,
  Rocket,
  RotateCcw,
  ShoppingBag,
  Camera,
} from 'lucide-react';
import { ChristmasSnowfall, BirthdayGiftButton } from './chatgpt/ChristmasSnowAndGift';

interface WelcomeLandingPageProps {
  onEnterApp: () => void;
  onOpenBirthdayGift: () => void;
}

type SpeakerRole = 'admin' | 'minh-anh' | 'tuan-kiet';

interface ScriptMessage {
  id: string;
  speaker: SpeakerRole;
  senderName: string;
  roleLabel: string;
  avatarText: string;
  text: string;
  typingDurationMs: number;
  readDelayMs: number;
  timeLabel: string;
  reactions?: string[];
}

const WELCOME_CHAT_SCRIPT: ScriptMessage[] = [
  {
    id: 'msg-admin-welcome',
    speaker: 'admin',
    senderName: 'Mạc Khánh Duy',
    roleLabel: '👑 FOUNDER',
    avatarText: 'KD',
    text: 'Chào mừng bạn đến với Max10 AI — Nền tảng Học tập Thông minh & Cộng đồng kết nối học sinh THCS!',
    typingDurationMs: 1050,
    readDelayMs: 950,
    timeLabel: 'Vừa xong',
    reactions: ['❤️', '👑'],
  },
  {
    id: 'msg-ma-1',
    speaker: 'minh-anh',
    senderName: 'Minh Anh',
    roleLabel: 'Bạn A',
    avatarText: 'MA',
    text: 'Ê Kiệt ơi, dạo này thấy bạn học nhàn mà điểm cao thế, dùng app gì chỉ mình với?',
    typingDurationMs: 1150,
    readDelayMs: 1100,
    timeLabel: '1 phút trước',
  },
  {
    id: 'msg-tk-1',
    speaker: 'tuan-kiet',
    senderName: 'Tuấn Kiệt',
    roleLabel: 'Bạn B',
    avatarText: 'TK',
    text: 'Mình dùng Max10 AI của Mạc Khánh Duy đấy! Chụp ảnh bài khó gửi lên là Gia sư AI giải chi tiết từng bước, còn tự vẽ sơ đồ SVG siêu dễ hiểu luôn.',
    typingDurationMs: 1450,
    readDelayMs: 1350,
    timeLabel: 'Vừa xong',
    reactions: ['✨', '👏'],
  },
  {
    id: 'msg-ma-2',
    speaker: 'minh-anh',
    senderName: 'Minh Anh',
    roleLabel: 'Bạn A',
    avatarText: 'MA',
    text: 'Xịn thế á? Thế có chỗ nào học nhóm hay giải trí không?',
    typingDurationMs: 950,
    readDelayMs: 900,
    timeLabel: 'Vừa xong',
  },
  {
    id: 'msg-tk-2',
    speaker: 'tuan-kiet',
    senderName: 'Tuấn Kiệt',
    roleLabel: 'Bạn B',
    avatarText: 'TK',
    text: 'Có luôn! Khu nhắn tin y hệt mạng xã hội xịn: vào Follow nhau để cày chuỗi lửa (🔥), mở phòng LIVE học bài chung nhận 10 XP mỗi 5 phút, rồi lấy XP đổi cả kho bong bóng chat VIP cực đẹp. Đang có sự kiện Giáng sinh & Sinh nhật tác giả 24/12 nữa đấy!',
    typingDurationMs: 1750,
    readDelayMs: 1500,
    timeLabel: 'Vừa xong',
    reactions: ['🔥', '🎁', '❤️'],
  },
  {
    id: 'msg-ma-3',
    speaker: 'minh-anh',
    senderName: 'Minh Anh',
    roleLabel: 'Bạn A',
    avatarText: 'MA',
    text: 'Nghe cuốn thật sự! Cho mình xin link vào trải nghiệm ngay với!',
    typingDurationMs: 1050,
    readDelayMs: 0,
    timeLabel: 'Vừa xong',
    reactions: ['🚀'],
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    icon: Camera,
    title: 'Gia sư AI & Vẽ sơ đồ SVG',
    desc: 'Chụp ảnh bài khó, giải chi tiết từng bước kèm hình minh họa vector.',
    color: 'text-emerald-600',
  },
  {
    icon: Flame,
    title: 'Follow bạn bè & Cày chuỗi lửa',
    desc: 'Nhắn tin thật, giữ chuỗi lửa mỗi ngày và tự báo khi mất chuỗi.',
    color: 'text-orange-500',
  },
  {
    icon: Radio,
    title: 'Phòng học LIVE & Quà tặng XP',
    desc: 'Phát LIVE nhận +10 XP mỗi 5 phút, bình luận và tặng quà trực tiếp.',
    color: 'text-rose-500',
  },
  {
    icon: ShoppingBag,
    title: 'Kho bong bóng chat VIP',
    desc: 'Tích lũy XP đổi hơn 16 mẫu bong bóng chat cùng đặc quyền Giáng sinh 24/12.',
    color: 'text-sky-600',
  },
];

export const WelcomeLandingPage: React.FC<WelcomeLandingPageProps> = ({
  onEnterApp,
  onOpenBirthdayGift,
}) => {
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [typingSpeaker, setTypingSpeaker] = useState<ScriptMessage | null>(null);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [leaving, setLeaving] = useState<boolean>(false);
  const [runToken, setRunToken] = useState<number>(0);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Auto-scroll smoothly to newest message or typing indicator
  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    });
  }, [visibleCount, typingSpeaker, isUnlocked]);

  // Run the scripted chat sequence with realistic typing indicators
  useEffect(() => {
    clearScheduledTimers();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisibleCount(WELCOME_CHAT_SCRIPT.length);
      setTypingSpeaker(null);
      setIsUnlocked(true);
      return;
    }

    setVisibleCount(0);
    setTypingSpeaker(null);
    setIsUnlocked(false);

    let elapsed = 280;

    WELCOME_CHAT_SCRIPT.forEach((msg, idx) => {
      const startTypingId = window.setTimeout(() => {
        setTypingSpeaker(msg);
      }, elapsed);
      timersRef.current.push(startTypingId);

      elapsed += msg.typingDurationMs;

      const showMsgId = window.setTimeout(() => {
        setTypingSpeaker(null);
        setVisibleCount(idx + 1);
        if (idx === WELCOME_CHAT_SCRIPT.length - 1) {
          setIsUnlocked(true);
        }
      }, elapsed);
      timersRef.current.push(showMsgId);

      elapsed += msg.readDelayMs;
    });

    return clearScheduledTimers;
  }, [runToken, clearScheduledTimers]);

  const handleSkip = () => {
    clearScheduledTimers();
    setTypingSpeaker(null);
    setVisibleCount(WELCOME_CHAT_SCRIPT.length);
    setIsUnlocked(true);
  };

  const handleReplay = () => {
    setRunToken((n) => n + 1);
  };

  const handleEnterClick = () => {
    if (!isUnlocked || leaving) return;
    clearScheduledTimers();
    setLeaving(true);
    window.setTimeout(() => {
      onEnterApp();
    }, 320);
  };

  const progressPct = Math.round((visibleCount / WELCOME_CHAT_SCRIPT.length) * 100);
  const displayedMessages = WELCOME_CHAT_SCRIPT.slice(0, visibleCount);

  return (
    <div
      className={`fixed inset-0 z-[10120] flex flex-col bg-gradient-to-br from-[#f6f9fc] via-[#ffffff] to-[#eef5fb] text-slate-900 overflow-hidden transition-opacity duration-300 ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Gentle Christmas Snowfall */}
      <ChristmasSnowfall isDark={false} />

      {/* Clean Single-Row Top Bar */}
      <header className="relative z-20 shrink-0 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 bg-white/85 backdrop-blur-xl border-b border-slate-200/80">
        <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Max10 AI
        </span>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <BirthdayGiftButton onClick={onOpenBirthdayGift} isDark={false} />
          {!isUnlocked ? (
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              aria-label="Bỏ qua đoạn hội thoại giới thiệu"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Bỏ qua</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors active:scale-95"
              aria-label="Phát lại cuộc hội thoại"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xem lại</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Layout: Desktop 2-column (Editorial Intro + Live Chat Stage), Mobile Chat-Focused */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-7 grid grid-cols-1 lg:grid-cols-[minmax(300px,380px)_1fr] gap-6 lg:gap-10 items-stretch overflow-y-auto lg:overflow-hidden">
        {/* Left Column — Concise Context & Feature Highlights */}
        <aside className="hidden lg:flex flex-col justify-between py-2">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-emerald-700">
                Giáng sinh &amp; Sinh nhật tác giả 24/12
              </p>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance]">
                Học tập thông minh cùng cộng đồng học sinh THCS
              </h1>
              <p className="text-[15px] text-slate-600 leading-relaxed max-w-[34ch]">
                Theo dõi đoạn trò chuyện ngắn giữa Admin Mạc Khánh Duy, Minh Anh và Tuấn Kiệt để khám phá những gì Max10 AI mang lại.
              </p>
            </div>

            <div className="border-t border-slate-200/80 pt-5 space-y-4">
              {FEATURE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <Icon className={`w-4.5 h-4.5 mt-0.5 shrink-0 ${item.color}`} />
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full admin-crown-ring p-[2px] shrink-0">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-amber-300 text-xs font-black">
                  KD
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-sm font-bold text-slate-900 truncate">
                  <span>Mạc Khánh Duy</span>
                  <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                </div>
                <div className="text-xs text-slate-500 truncate">
                  Founder · Sinh nhật 24/12
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenBirthdayGift}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Mở quà</span>
            </button>
          </div>
        </aside>

        {/* Right Column — Auto-Playing Group Conversation Stage */}
        <section
          aria-label="Cuộc hội thoại giới thiệu Max10 AI"
          className="flex flex-col min-h-[520px] lg:min-h-0 h-full rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-900/[0.06] overflow-hidden"
        >
          {/* Chat Header */}
          <div className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Overlapping mini avatar group */}
              <div className="flex -space-x-2 shrink-0" aria-hidden="true">
                <div className="w-8 h-8 rounded-full admin-crown-ring p-[1.5px] ring-2 ring-white z-30">
                  <div className="w-full h-full rounded-full bg-slate-900 text-amber-300 text-[10px] font-black flex items-center justify-center">
                    KD
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white z-20">
                  MA
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-emerald-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white z-10">
                  TK
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-900 truncate">
                  Phòng trò chuyện Max10 AI
                </div>
                <div className="text-xs text-slate-500 truncate">
                  Mạc Khánh Duy · Minh Anh · Tuấn Kiệt
                </div>
              </div>
            </div>

            <div className="text-xs font-semibold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
              {visibleCount}/{WELCOME_CHAT_SCRIPT.length} tin nhắn
            </div>
          </div>

          {/* Mobile Compact Headline inside Scrollable Top */}
          <div
            ref={chatScrollRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-gradient-to-b from-slate-50/40 via-white to-sky-50/30"
          >
            <div className="lg:hidden pb-3 mb-1 border-b border-slate-100 text-center space-y-1">
              <h1 className="font-display text-lg font-extrabold text-slate-900 leading-snug">
                Chào mừng đến với Max10 AI
              </h1>
              <p className="text-xs text-slate-500">
                Học tập thông minh &amp; Cộng đồng học sinh THCS
              </p>
            </div>

            {displayedMessages.map((msg) => {
              if (msg.speaker === 'admin') {
                return (
                  <div
                    key={msg.id}
                    className="animate-welcome-chat-in flex flex-col items-center py-1"
                  >
                    <div className="w-full max-w-[92%] sm:max-w-[85%] rounded-2xl bg-gradient-to-br from-amber-50/90 via-white to-emerald-50/70 border border-amber-200/90 p-4 shadow-sm">
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-9 h-9 rounded-full admin-crown-ring p-[2px] shrink-0">
                          <div className="w-full h-full rounded-full bg-slate-900 text-amber-300 flex items-center justify-center">
                            <Crown className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                              {msg.senderName}
                            </span>
                            <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                            <span className="text-[11px] font-bold text-amber-700">
                              {msg.roleLabel}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Thông điệp chào mừng · {msg.timeLabel}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm sm:text-[15px] font-semibold text-slate-800 leading-relaxed">
                        {msg.text}
                      </p>
                      {msg.reactions && msg.reactions.length > 0 && (
                        <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                          {msg.reactions.map((emoji) => (
                            <span key={emoji} className="leading-none">
                              {emoji}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const isRight = msg.speaker === 'tuan-kiet';

              return (
                <div
                  key={msg.id}
                  className={`animate-welcome-chat-in flex items-end gap-2.5 ${
                    isRight ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-extrabold text-white shadow-sm ${
                      isRight
                        ? 'bg-gradient-to-br from-emerald-500 to-sky-600'
                        : 'bg-gradient-to-br from-rose-400 to-pink-500'
                    }`}
                    aria-hidden="true"
                  >
                    {msg.avatarText}
                  </div>

                  {/* Bubble Column */}
                  <div
                    className={`flex flex-col max-w-[82%] sm:max-w-[74%] ${
                      isRight ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 px-1 mb-1 text-[11px] text-slate-500">
                      <span className="font-bold text-slate-700">{msg.senderName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{msg.roleLabel}</span>
                    </div>

                    <div
                      className={`relative px-4 py-3 text-sm sm:text-[15px] leading-relaxed shadow-xs ${
                        isRight
                          ? 'bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-600 text-white rounded-2xl rounded-br-sm'
                          : 'bg-slate-100 text-slate-900 rounded-2xl rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>

                    <div className="flex items-center gap-2 px-1 mt-1 text-[11px] text-slate-400">
                      {msg.reactions && msg.reactions.length > 0 && (
                        <span className="flex items-center gap-0.5 text-xs">
                          {msg.reactions.map((emoji) => (
                            <span key={emoji}>{emoji}</span>
                          ))}
                        </span>
                      )}
                      <span>{msg.timeLabel}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Live Typing Indicator */}
            {typingSpeaker && (
              <div
                className={`animate-welcome-chat-in flex items-end gap-2.5 ${
                  typingSpeaker.speaker === 'tuan-kiet' ? 'flex-row-reverse' : 'flex-row'
                }`}
                aria-live="polite"
              >
                <div
                  className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-extrabold text-white shadow-sm ${
                    typingSpeaker.speaker === 'admin'
                      ? 'admin-crown-ring p-[2px]'
                      : typingSpeaker.speaker === 'tuan-kiet'
                      ? 'bg-gradient-to-br from-emerald-500 to-sky-600'
                      : 'bg-gradient-to-br from-rose-400 to-pink-500'
                  }`}
                >
                  {typingSpeaker.speaker === 'admin' ? (
                    <div className="w-full h-full rounded-full bg-slate-900 text-amber-300 flex items-center justify-center">
                      <Crown className="w-4 h-4" />
                    </div>
                  ) : (
                    typingSpeaker.avatarText
                  )}
                </div>

                <div
                  className={`flex flex-col ${
                    typingSpeaker.speaker === 'tuan-kiet' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="text-[11px] text-slate-500 px-1 mb-1">
                    {typingSpeaker.speaker === 'admin'
                      ? 'Admin Mạc Khánh Duy đang nhập...'
                      : `${typingSpeaker.senderName} đang nhập...`}
                  </div>
                  <div className="px-4 py-3 rounded-2xl bg-slate-100 inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full bg-slate-500 animate-welcome-typing-dot"
                      style={{ animationDelay: '0ms' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-slate-500 animate-welcome-typing-dot"
                      style={{ animationDelay: '180ms' }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-slate-500 animate-welcome-typing-dot"
                      style={{ animationDelay: '360ms' }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Dock: Progress Line + Unlockable Launch CTA */}
          <div className="shrink-0 px-4 sm:px-6 pt-3.5 pb-4 border-t border-slate-100 bg-white space-y-3">
            {/* Slim Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium truncate">
                  {isUnlocked
                    ? 'Hội thoại đã hoàn tất · Sẵn sàng vào Max10 AI!'
                    : typingSpeaker
                    ? `${typingSpeaker.senderName} đang gửi tin nhắn...`
                    : 'Đang phát cuộc hội thoại giới thiệu...'}
                </span>
                <span className="font-mono font-bold text-emerald-700 tabular-nums shrink-0 ml-2">
                  {progressPct}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isUnlocked
                      ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500'
                      : 'bg-slate-400'
                  }`}
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
            </div>

            {/* Grand Launch Button */}
            <button
              type="button"
              disabled={!isUnlocked}
              onClick={handleEnterClick}
              className={`w-full min-h-[48px] px-6 py-3 rounded-2xl text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-all duration-300 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                isUnlocked
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white hover:brightness-105 hover:scale-[1.01] active:scale-[0.99] cursor-pointer animate-welcome-cta-glow'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              }`}
            >
              {isUnlocked ? (
                <>
                  <Rocket className="w-4.5 h-4.5" />
                  <span>Trải nghiệm ngay</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Trải nghiệm ngay (Đang chờ tin nhắn cuối...)</span>
                </>
              )}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
