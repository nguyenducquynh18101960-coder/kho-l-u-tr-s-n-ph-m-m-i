import React, { useMemo, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Download,
  Image as ImageIcon,
  ListChecks,
  FileText,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { exportSvgMarkupToPng } from '../../utils/vipLicenseStore';

interface AiCanvasPanelProps {
  title: string;
  content: string;
  svgMarkup?: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

interface ParsedQuizItem {
  question: string;
  options: Array<{ letter: string; text: string }>;
  answerLetter?: string;
}

function parseMultipleChoiceQuiz(text: string): ParsedQuizItem[] {
  const blocks = text.split(/(?=(?:^|\n)\s*(?:\*\*|###?\s*)?Câu\s+\d+[:.)\s])/i);
  const items: ParsedQuizItem[] = [];
  for (const blk of blocks) {
    const lines = blk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 3) continue;
    const qHeaderMatch = lines[0].match(/^(?:\*\*|###?\s*)?(Câu\s+\d+[:.)\s].*?)(?:\*\*)?$/i);
    if (!qHeaderMatch) continue;
    const options: Array<{ letter: string; text: string }> = [];
    let answerLetter: string | undefined;
    for (const ln of lines.slice(1)) {
      const optMatch = ln.match(/^(?:\*\*|\-\s*)?([A-D])[.)]\s*(.+?)(?:\*\*)?$/);
      if (optMatch) {
        options.push({ letter: optMatch[1], text: optMatch[2].replace(/\*\*$/, '').trim() });
      }
      const ansMatch = ln.match(/Đáp án(?:\s+đúng)?\s*[:\-]\s*\*?\*?([A-D])\b/i);
      if (ansMatch) answerLetter = ansMatch[1].toUpperCase();
    }
    if (options.length >= 2) {
      items.push({ question: qHeaderMatch[1].trim(), options, answerLetter });
    }
  }
  return items;
}

function extractReasoningSection(raw: string): { reasoning: string; body: string } | null {
  const match = raw.match(
    /(?:^|\n)##+\s*Quá trình suy luận từng bước[\s\S]*?(?=\n##+\s*(?:Lời giải chính thức|Kết luận|Đáp án)|$)/i
  );
  if (!match) return null;
  const reasoning = match[0].trim();
  const body = raw.replace(match[0], '').trim();
  return { reasoning, body };
}

function extractSafeSvgDataUrl(svgMarkup: string): string {
  const cleaned = svgMarkup
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\s+on[a-zA-Z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}`;
}

export const AiCanvasPanel: React.FC<AiCanvasPanelProps> = ({
  title,
  content,
  svgMarkup,
  onClose,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'preview' | 'quiz' | 'svg'>(() =>
    svgMarkup ? 'svg' : 'preview'
  );
  const [showReasoning, setShowReasoning] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  const quizItems = useMemo(() => parseMultipleChoiceQuiz(content), [content]);
  const reasoningSplit = useMemo(() => extractReasoningSection(content), [content]);
  const safeSvgUrl = useMemo(
    () => (svgMarkup ? extractSafeSvgDataUrl(svgMarkup) : ''),
    [svgMarkup]
  );

  React.useEffect(() => {
    if (svgMarkup) setMode('svg');
    else if (quizItems.length >= 2) setMode('quiz');
    else setMode('preview');
    setAnswers({});
    setSubmittedQuiz(false);
  }, [content, svgMarkup, quizItems.length]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(mode === 'svg' && svgMarkup ? svgMarkup : content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      onNotify('Đã sao chép nội dung Canvas!');
    } catch {
      onNotify('Không thể tự động sao chép.');
    }
  };

  const handleDownloadText = () => {
    const isSvg = mode === 'svg' && Boolean(svgMarkup);
    const payload = isSvg ? svgMarkup! : content;
    const blob = new Blob([payload], {
      type: isSvg ? 'image/svg+xml;charset=utf-8' : 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isSvg ? `max10-so-do-${Date.now()}.svg` : `max10-canvas-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify(isSvg ? 'Đã tải file SVG về máy!' : 'Đã tải tài liệu Canvas (.md) về máy!');
  };

  const handleDownloadPng = () => {
    if (!svgMarkup) return;
    const ok = exportSvgMarkupToPng(svgMarkup, `max10-so-do-${Date.now()}.png`);
    if (ok) onNotify('Đang xuất sơ đồ vector sang ảnh PNG sắc nét...');
  };

  const quizScore = useMemo(() => {
    let correct = 0;
    let totalWithKey = 0;
    quizItems.forEach((q, idx) => {
      if (q.answerLetter) {
        totalWithKey += 1;
        if (answers[idx] === q.answerLetter) correct += 1;
      }
    });
    return { correct, totalWithKey };
  }, [quizItems, answers]);

  return (
    <aside className="w-full shrink-0 h-full flex flex-col bg-white text-slate-900 border-l border-slate-200 shadow-lg z-20">
      {/* Canvas Header */}
      <div className="shrink-0 px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/80">
        <div className="min-w-0 flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 truncate">{title}</div>
            <div className="text-[10px] font-semibold text-slate-500">Không gian Canvas / Artifact</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
          aria-label="Đóng Canvas"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="shrink-0 px-4 py-2 border-b border-slate-200 flex flex-wrap items-center gap-1.5 bg-white">
        <button
          type="button"
          onClick={() => setMode('preview')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
            mode === 'preview'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Tài liệu</span>
        </button>
        {quizItems.length > 0 && (
          <button
            type="button"
            onClick={() => setMode('quiz')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'quiz'
                ? 'bg-sky-600 text-white'
                : 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>Làm trắc nghiệm trực tiếp ({quizItems.length})</span>
          </button>
        )}
        {svgMarkup && (
          <button
            type="button"
            onClick={() => setMode('svg')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              mode === 'svg'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Sơ đồ Vector SVG</span>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
        {/* DeepThink Collapsible Reasoning Box */}
        {reasoningSplit && mode === 'preview' && (
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowReasoning((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-extrabold text-indigo-900 cursor-pointer"
            >
              <span>🧠 Quá trình suy luận từng bước...</span>
              {showReasoning ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showReasoning && (
              <div className="px-3.5 pb-3 text-xs text-indigo-950 whitespace-pre-wrap leading-relaxed border-t border-indigo-200/70 pt-2.5">
                {reasoningSplit.reasoning}
              </div>
            )}
          </div>
        )}

        {mode === 'svg' && svgMarkup && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 flex items-center justify-center shadow-xs">
              <img
                src={safeSvgUrl}
                alt="Sơ đồ Vector SVG minh họa"
                className="w-full h-auto max-h-[380px] object-contain"
              />
            </div>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Tải ảnh PNG sắc nét (1600×1000)</span>
            </button>
          </div>
        )}

        {mode === 'quiz' && quizItems.length > 0 && (
          <div className="space-y-3.5">
            {quizItems.map((q, qIdx) => (
              <div key={qIdx} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-900 leading-snug">{q.question}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const selected = answers[qIdx] === opt.letter;
                    const isRight = submittedQuiz && q.answerLetter && opt.letter === q.answerLetter;
                    const isWrong = submittedQuiz && selected && q.answerLetter && opt.letter !== q.answerLetter;
                    return (
                      <button
                        key={opt.letter}
                        type="button"
                        onClick={() => {
                          if (!submittedQuiz) setAnswers((prev) => ({ ...prev, [qIdx]: opt.letter }));
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold flex items-start gap-2 cursor-pointer transition-colors ${
                          isRight
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                            : isWrong
                            ? 'bg-rose-50 border-rose-500 text-rose-900'
                            : selected
                            ? 'bg-sky-50 border-sky-500 text-sky-900'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <span className="font-black shrink-0">{opt.letter}.</span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex items-center gap-2 pt-1">
              {!submittedQuiz ? (
                <button
                  type="button"
                  onClick={() => setSubmittedQuiz(true)}
                  className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  Chấm điểm ngay
                </button>
              ) : (
                <>
                  <div className="flex-1 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-800">
                    {quizScore.totalWithKey > 0
                      ? `Kết quả: ${quizScore.correct}/${quizScore.totalWithKey} câu đúng!`
                      : 'Đã nộp bài làm!'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmittedQuiz(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm lại</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {mode === 'preview' && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
            {reasoningSplit ? reasoningSplit.body : content || 'Chưa có nội dung Canvas. Hãy hỏi Gia sư AI để tạo đề kiểm tra, sơ đồ tư duy hoặc tóm tắt bài học!'}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="shrink-0 px-4 py-3 border-t border-slate-200 bg-white flex items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadText}
          className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Tải về</span>
        </button>
        {svgMarkup && mode !== 'svg' && (
          <button
            type="button"
            onClick={handleDownloadPng}
            className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>
        )}
      </div>
    </aside>
  );
};
