import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, Gift, Rocket, RotateCcw, Sparkles } from 'lucide-react';

interface WelcomeLandingPageProps {
  onEnterApp: () => void;
  onOpenBirthdayGift: () => void;
  isDark?: boolean;
}

type SegmentKind = 'title' | 'intro' | 'feature' | 'outro';

interface WelcomeSegment {
  id: string;
  kind: SegmentKind;
  lead?: string;
  text: string;
  chars: string[];
  leadChars: string[];
  startOffset: number;
  leadEndOffset: number;
  endOffset: number;
}

const RAW_SEGMENTS: Array<{ id: string; kind: SegmentKind; lead?: string; text: string }> = [
  {
    id: 'title',
    kind: 'title',
    text: 'Chào mừng bạn đến với Max10 – Trợ lý Học tập & Sáng tạo Toàn diện dành cho Học sinh THCS & THPT! 🚀',
  },
  {
    id: 'intro',
    kind: 'intro',
    text: 'Không còn nỗi lo bài tập khó, đề cương dài hay những giờ ôn thi nhàm chán. Max10 kết hợp trí tuệ nhân tạo thế hệ mới cùng không gian học nhóm tương tác, giúp bạn chinh phục điểm 10 nhẹ nhàng và hứng thú hơn mỗi ngày:',
  },
  {
    id: 'feat-tutor',
    kind: 'feature',
    lead: '🎓 Gia sư AI thông minh đủ 10 môn học:',
    text: ' Hỗ trợ giải chi tiết từng bước các môn Toán, Ngữ văn, Tiếng Anh, Vật lí, Hóa học, Sinh học, Lịch sử, Địa lí, Tin học và GDCD. Tự động cảnh báo bẫy đề thi và giải thích cặn kẽ bản chất để bạn hiểu sâu nhớ lâu.',
  },
  {
    id: 'feat-docs',
    kind: 'feature',
    lead: '📄 Đọc & Phân tích tài liệu siêu tốc:',
    text: ' Chỉ cần chụp ảnh đề bài hoặc tải lên tệp PDF, DOCX, TXT—Max10 sẽ tự động tóm tắt kiến thức trọng tâm, lập bảng tổng hợp và giải trọn bộ đề cương không bỏ sót câu nào.',
  },
  {
    id: 'feat-creative',
    kind: 'feature',
    lead: '🎨 Tạo ảnh & Vẽ sơ đồ tư duy AI:',
    text: ' Biến những bài học dài dòng thành sơ đồ tư duy trực quan dễ nhớ, đồng thời hỗ trợ tạo và chỉnh sửa hình ảnh minh họa, poster, thiệp chúc mừng chỉ bằng câu lệnh tiếng Việt.',
  },
  {
    id: 'feat-live',
    kind: 'feature',
    lead: '📺 Phòng LIVE học nhóm & Chia sẻ màn hình:',
    text: ' Không gian học tập trực tiếp chuẩn giao diện hiện đại—cho phép chia sẻ màn hình giải đề, trò chuyện thời gian thực và gửi quà tương tác ngay giữa màn hình phát.',
  },
  {
    id: 'feat-xp',
    kind: 'feature',
    lead: '🎁 Học mà chơi – Cày XP đổi quà & Sự kiện lễ hội:',
    text: ' Tích lũy điểm học tập (XP) mỗi ngày để tham gia Vòng quay may mắn, mở khóa bong bóng chat độc quyền, màu tên VIP trong Cửa hàng và trải nghiệm giao diện hiệu ứng rực rỡ theo các dịp lễ lớn trong năm.',
  },
  {
    id: 'outro',
    kind: 'outro',
    text: 'Tất cả đã sẵn sàng trên cả điện thoại, máy tính bảng và máy tính. Bấm "Bắt đầu ngay" để cùng Max10 bứt phá điểm số hôm nay!',
  },
];

// Use Unicode code points (Array.from) so emoji surrogate pairs never tear mid-animation
const TYPING_INTERVAL_MS = 12;

export const WelcomeLandingPage: React.FC<WelcomeLandingPageProps> = ({
  onEnterApp,
  onOpenBirthdayGift,
  isDark = false,
}) => {
  const { segments, totalChars } = useMemo(() => {
    let cursor = 0;
    const built: WelcomeSegment[] = RAW_SEGMENTS.map((seg) => {
      const leadChars = seg.lead ? Array.from(seg.lead) : [];
      const bodyChars = Array.from(seg.text);
      const startOffset = cursor;
      const leadEndOffset = startOffset + leadChars.length;
      const endOffset = leadEndOffset + bodyChars.length;
      cursor = endOffset;
      return {
        id: seg.id,
        kind: seg.kind,
        lead: seg.lead,
        text: seg.text,
        chars: bodyChars,
        leadChars,
        startOffset,
        leadEndOffset,
        endOffset,
      };
    });
    return { segments: built, totalChars: cursor };
  }, []);

  const [typedCount, setTypedCount] = useState<number>(0);
  const [leaving, setLeaving] = useState<boolean>(false);
  const [runToken, setRunToken] = useState<number>(0);

  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const cursorAnchorRef = useRef<HTMLSpanElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  const isComplete = typedCount >= totalChars;
  const progressPct = totalChars > 0 ? Math.min(100, Math.round((typedCount / totalChars) * 100)) : 100;

  const stopTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    stopTimer();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedCount(totalChars);
      return;
    }

    setTypedCount(0);
    intervalRef.current = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev + 1 >= totalChars) {
          stopTimer();
          return totalChars;
        }
        return prev + 1;
      });
    }, TYPING_INTERVAL_MS);

    return stopTimer;
  }, [runToken, totalChars, stopTimer]);

  // Gently keep the active typing cursor in view inside the scrollable modal body
  useEffect(() => {
    if (isComplete) return;
    const bodyEl = scrollBodyRef.current;
    if (!bodyEl) return;
    const nearBottom = bodyEl.scrollHeight - bodyEl.scrollTop - bodyEl.clientHeight < 140;
    if (nearBottom) {
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }
  }, [typedCount, isComplete]);

  const handleRevealAll = useCallback(() => {
    if (isComplete) return;
    stopTimer();
    setTypedCount(totalChars);
  }, [isComplete, stopTimer, totalChars]);

  const handleReplay = useCallback(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
    setRunToken((n) => n + 1);
  }, []);

  const handleEnterClick = useCallback(() => {
    if (leaving) return;
    stopTimer();
    setLeaving(true);
    window.setTimeout(() => {
      onEnterApp();
    }, 220);
  }, [leaving, stopTimer, onEnterApp]);

  const handleTextAreaClick = () => {
    if (isComplete) return;
    const selection = typeof window !== 'undefined' ? window.getSelection() : null;
    if (selection && selection.toString().length > 0) return;
    handleRevealAll();
  };

  const renderCursor = () => (
    <span
      ref={cursorAnchorRef}
      aria-hidden="true"
      className={`inline-block w-[2.5px] h-[1.05em] ml-0.5 align-[-0.14em] rounded-full animate-pulse ${
        isDark ? 'bg-sky-400' : 'bg-blue-600'
      }`}
    />
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Giới thiệu Max10 – Trợ lý Học tập & Sáng tạo Toàn diện"
      className={`fixed inset-0 z-[10120] flex items-center justify-center p-3 sm:p-5 md:p-6 transition-opacity duration-200 ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      } ${
        isDark
          ? 'bg-slate-950/90 backdrop-blur-md text-slate-100'
          : 'bg-gradient-to-br from-blue-900/35 via-indigo-900/25 to-slate-900/35 backdrop-blur-md text-slate-900'
      }`}
    >
      {/* Ambient soft gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[340px] rounded-full blur-[110px] ${
            isDark ? 'bg-blue-500/20' : 'bg-sky-400/25'
          }`}
        />
        <div
          className={`absolute -bottom-24 right-1/4 w-[420px] h-[300px] rounded-full blur-[110px] ${
            isDark ? 'bg-indigo-500/20' : 'bg-indigo-400/20'
          }`}
        />
      </div>

      {/* Main Responsive Welcome Card */}
      <div
        className={`relative z-10 w-full max-w-3xl max-h-[85dvh] flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-slate-900/95 border-indigo-400/20 shadow-black/60'
            : 'bg-white/95 border-blue-200/80 shadow-blue-950/15'
        }`}
      >
        {/* Header Bar */}
        <header
          className={`shrink-0 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 border-b ${
            isDark
              ? 'bg-slate-900/90 border-white/10'
              : 'bg-gradient-to-r from-blue-50/90 via-white to-indigo-50/80 border-blue-100'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white font-display font-black text-xs flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
              M10
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`font-display text-sm sm:text-base font-extrabold tracking-tight truncate ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Max10 AI
                </span>
                <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              </div>
              <p
                className={`text-[11px] truncate ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Trợ lý Học tập &amp; Sáng tạo THCS &amp; THPT
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenBirthdayGift}
              className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                isDark
                  ? 'bg-rose-500/15 border-rose-400/30 text-rose-200 hover:bg-rose-500/25'
                  : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
              }`}
              title="Mở quà sự kiện"
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Quà tặng</span>
            </button>

            {!isComplete ? (
              <button
                type="button"
                onClick={handleRevealAll}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                  isDark
                    ? 'bg-blue-500/20 border border-blue-400/35 text-blue-200 hover:bg-blue-500/30'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                }`}
              >
                <FastForward className="w-3.5 h-3.5 shrink-0" />
                <span>Hiện toàn bộ</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReplay}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap active:scale-95 ${
                  isDark
                    ? 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Xem lại</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Typewriter Content Frame (click/tap to show all immediately) */}
        <div
          ref={scrollBodyRef}
          onClick={handleTextAreaClick}
          title={!isComplete ? 'Chạm vào khung chữ để hiện toàn bộ ngay lập tức' : undefined}
          className={`flex-1 min-h-0 overflow-y-auto px-4 sm:px-7 py-5 sm:py-6 space-y-4 sm:space-y-5 ${
            !isComplete ? 'cursor-pointer' : ''
          }`}
        >
          {segments.map((seg) => {
            if (typedCount <= seg.startOffset && seg.id !== 'title') return null;

            const isCursorInSegment =
              !isComplete &&
              typedCount >= seg.startOffset &&
              typedCount < seg.endOffset;

            if (seg.kind === 'title') {
              const shown = seg.chars.slice(0, Math.max(0, typedCount - seg.startOffset)).join('');
              return (
                <h1
                  key={seg.id}
                  className="font-display text-xl sm:text-2xl md:text-[26px] font-extrabold leading-snug tracking-tight bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-600 dark:from-sky-300 dark:via-blue-300 dark:to-indigo-300 bg-clip-text text-transparent"
                  style={{ textWrap: 'balance' }}
                >
                  {shown}
                  {(isCursorInSegment || (typedCount === 0 && !isComplete)) && renderCursor()}
                </h1>
              );
            }

            if (seg.kind === 'intro') {
              const shown = seg.chars.slice(0, Math.max(0, typedCount - seg.startOffset)).join('');
              return (
                <p
                  key={seg.id}
                  className={`text-sm sm:text-[15px] leading-relaxed ${
                    isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  {shown}
                  {isCursorInSegment && renderCursor()}
                </p>
              );
            }

            if (seg.kind === 'feature') {
              const shownLead = seg.leadChars
                .slice(0, Math.max(0, typedCount - seg.startOffset))
                .join('');
              const shownBody = seg.chars
                .slice(0, Math.max(0, typedCount - seg.leadEndOffset))
                .join('');
              return (
                <div
                  key={seg.id}
                  className={`rounded-2xl px-3.5 sm:px-4 py-3 border text-[13.5px] sm:text-[14.5px] leading-relaxed transition-colors ${
                    isDark
                      ? 'bg-slate-800/60 border-indigo-400/15 text-slate-200'
                      : 'bg-gradient-to-r from-blue-50/75 via-white to-indigo-50/60 border-blue-100/90 text-slate-700'
                  }`}
                >
                  <strong
                    className={`font-bold ${
                      isDark ? 'text-sky-300' : 'text-blue-900'
                    }`}
                  >
                    {shownLead}
                  </strong>
                  <span>{shownBody}</span>
                  {isCursorInSegment && renderCursor()}
                </div>
              );
            }

            const shown = seg.chars.slice(0, Math.max(0, typedCount - seg.startOffset)).join('');
            return (
              <p
                key={seg.id}
                className={`pt-1 text-sm sm:text-[15px] font-semibold leading-relaxed rounded-2xl px-4 py-3 border ${
                  isDark
                    ? 'bg-indigo-500/10 border-indigo-400/25 text-indigo-100'
                    : 'bg-indigo-50/80 border-indigo-200/80 text-indigo-900'
                }`}
              >
                {shown}
                {isCursorInSegment && renderCursor()}
              </p>
            );
          })}

          {!isComplete && (
            <p
              className={`text-[11px] text-center select-none pt-1 ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              Chạm vào khung chữ hoặc bấm &ldquo;Hiện toàn bộ&rdquo; để xem ngay
            </p>
          )}
        </div>

        {/* Fixed Bottom Action Dock */}
        <footer
          className={`shrink-0 px-4 sm:px-6 pt-3 pb-4 border-t space-y-2.5 ${
            isDark
              ? 'bg-slate-900/95 border-white/10'
              : 'bg-white/95 border-blue-100'
          }`}
        >
          {/* Slim Progress Track */}
          <div className="flex items-center gap-3">
            <div
              className={`flex-1 h-1.5 rounded-full overflow-hidden ${
                isDark ? 'bg-slate-800' : 'bg-blue-100/80'
              }`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 transition-[width] duration-75"
                style={{ width: `${Math.max(2, progressPct)}%` }}
              />
            </div>
            <span
              className={`text-[11px] font-mono font-bold tabular-nums shrink-0 ${
                isDark ? 'text-sky-300' : 'text-blue-700'
              }`}
            >
              {progressPct}%
            </span>
          </div>

          {/* Primary Launch Button */}
          <button
            type="button"
            onClick={handleEnterClick}
            className="w-full min-h-[48px] px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:brightness-105 active:scale-[0.99] text-white text-sm sm:text-base font-extrabold shadow-lg shadow-blue-600/25 inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Rocket className="w-4.5 h-4.5 shrink-0" />
            <span>Bắt đầu khám phá Max10</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
