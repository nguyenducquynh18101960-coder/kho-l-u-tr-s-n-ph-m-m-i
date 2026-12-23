import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Timer,
  Presentation,
  Compass,
  PenTool,
  GraduationCap,
  Zap,
  Brain,
  Feather,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PanelRightOpen,
  BookOpen,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { DiagramCodeStudio } from '../DiagramCodeStudio';
import { StudyBoostHub, StudyBoostTab } from '../StudyBoostHub';
import { ChristmasSnowfall } from '../chatgpt/ChristmasSnowAndGift';
import {
  AiTutorMode,
  Max10StudyMemory,
  STUDY_MEMORY_UPDATED_EVENT,
  TextbookSeries,
  ThcsGrade,
  loadStudyMemory,
  saveStudyMemory,
} from '../../utils/vipLicenseStore';
import { AiCanvasPanel } from './AiCanvasPanel';

export type TutorHomeTool = 'chat' | 'quiz' | 'project' | 'explore' | 'svg';

interface TutorHomeViewProps {
  currentGrade: GradeLevel;
  initialTool?: TutorHomeTool;
  isDark?: boolean;
  latestAssistantMessage?: string;
  latestAssistantSvg?: string;
  renderTutorChat: () => React.ReactNode;
  onAskVoicePrompt?: (prompt: string) => void;
  onGradeMemoryChange?: (grade: GradeLevel) => void;
  onNotify: (msg: string) => void;
}

const TOOL_TABS: Array<{
  id: TutorHomeTool;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'chat',
    label: 'Gia sư AI hỏi bài',
    shortLabel: 'Hỏi bài AI',
    icon: Sparkles,
    accent: 'from-emerald-500 to-sky-500 text-white',
  },
  {
    id: 'quiz',
    label: 'Luyện đề trắc nghiệm',
    shortLabel: 'Luyện đề',
    icon: Timer,
    accent: 'from-amber-400 to-orange-400 text-[#050814]',
  },
  {
    id: 'project',
    label: 'Trợ lý Dự án & Thuyết trình',
    shortLabel: 'Dự án',
    icon: Presentation,
    accent: 'from-fuchsia-500 to-pink-500 text-white',
  },
  {
    id: 'explore',
    label: 'Khám phá Tư duy mở',
    shortLabel: 'Tư duy mở',
    icon: Compass,
    accent: 'from-sky-500 to-indigo-500 text-white',
  },
  {
    id: 'svg',
    label: 'Vẽ Sơ đồ SVG',
    shortLabel: 'Sơ đồ SVG',
    icon: PenTool,
    accent: 'from-cyan-500 to-emerald-500 text-white',
  },
];

const AI_MODES: Array<{
  id: AiTutorMode;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  activeCls: string;
}> = [
  {
    id: 'fast',
    label: '⚡ Max10 Fast',
    shortLabel: 'Fast',
    icon: Zap,
    activeCls: 'bg-emerald-600 text-white border-emerald-600',
  },
  {
    id: 'deepthink',
    label: '🧠 Max10 DeepThink',
    shortLabel: 'DeepThink',
    icon: Brain,
    activeCls: 'bg-indigo-600 text-white border-indigo-600',
  },
  {
    id: 'literature',
    label: '✍️ Max10 Văn Chương',
    shortLabel: 'Văn Chương',
    icon: Feather,
    activeCls: 'bg-rose-600 text-white border-rose-600',
  },
];

const GRADES: ThcsGrade[] = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'];
const TEXTBOOKS: TextbookSeries[] = ['Kết nối tri thức', 'Chân trời sáng tạo', 'Cánh diều'];

function extractSvgFromMarkdown(text: string): string | undefined {
  const match = text.match(/```svg\s*([\s\S]*?)```/i);
  if (match && /<svg[\s\S]*<\/svg>/i.test(match[1])) {
    return match[1].trim();
  }
  const inline = text.match(/(<svg[\s\S]*?<\/svg>)/i);
  return inline ? inline[1].trim() : undefined;
}

function shouldAutoOpenCanvas(text: string): boolean {
  if (!text || text.length < 180) return false;
  return (
    /```svg/i.test(text) ||
    /Câu\s+1[:.)\s][\s\S]*Câu\s+2[:.)\s]/i.test(text) ||
    /đề kiểm tra\s*(15|45)\s*phút|sơ đồ tư duy|tóm tắt bài học/i.test(text)
  );
}

export const TutorHomeView: React.FC<TutorHomeViewProps> = ({
  currentGrade,
  initialTool = 'chat',
  isDark = false,
  latestAssistantMessage = '',
  latestAssistantSvg,
  renderTutorChat,
  onAskVoicePrompt,
  onGradeMemoryChange,
  onNotify,
}) => {
  const [activeTool, setActiveTool] = useState<TutorHomeTool>(initialTool);
  const [memory, setMemory] = useState<Max10StudyMemory>(() => loadStudyMemory());
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const lastAutoCanvasHashRef = useRef<string>('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const syncMem = () => setMemory(loadStudyMemory());
    window.addEventListener(STUDY_MEMORY_UPDATED_EVENT, syncMem);
    return () => window.removeEventListener(STUDY_MEMORY_UPDATED_EVENT, syncMem);
  }, []);

  const extractedSvg = useMemo(
    () => latestAssistantSvg || extractSvgFromMarkdown(latestAssistantMessage || ''),
    [latestAssistantSvg, latestAssistantMessage]
  );

  // Auto-open Split-Screen Canvas when AI returns quiz / mindmap / summary / SVG
  useEffect(() => {
    if (!latestAssistantMessage) return;
    const key = latestAssistantMessage.slice(0, 80) + ':' + latestAssistantMessage.length;
    if (key === lastAutoCanvasHashRef.current) return;
    if (shouldAutoOpenCanvas(latestAssistantMessage) || Boolean(extractedSvg)) {
      lastAutoCanvasHashRef.current = key;
      setCanvasOpen(true);
    }
  }, [latestAssistantMessage, extractedSvg]);

  const updateMemory = (patch: Partial<Max10StudyMemory>) => {
    const next: Max10StudyMemory = { ...memory, ...patch };
    setMemory(next);
    saveStudyMemory(next);
    if (patch.grade) {
      onGradeMemoryChange?.(patch.grade);
    }
    if (patch.aiMode) {
      const label =
        patch.aiMode === 'deepthink'
          ? 'Max10 DeepThink (Suy luận sâu)'
          : patch.aiMode === 'literature'
          ? 'Max10 Văn Chương'
          : 'Max10 Fast (Nhanh & gọn)';
      onNotify(`Đã chuyển chế độ AI sang: ${label}`);
    }
  };

  // Browser-native Speech-to-Text (Web Speech API)
  const handleToggleVoiceInput = () => {
    const win = window as any;
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onNotify('Trình duyệt hiện tại chưa hỗ trợ nhập giọng nói (Speech API).');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    try {
      const rec = new SpeechRecognition();
      rec.lang = 'vi-VN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev: any) => {
        const transcript = ev?.results?.[0]?.[0]?.transcript;
        if (transcript && transcript.trim()) {
          onAskVoicePrompt?.(transcript.trim());
          onNotify(`🎙️ Đã nhận câu hỏi giọng nói: "${transcript.trim()}"`);
        }
      };
      rec.onerror = () => {
        setListening(false);
        onNotify('Không nhận được giọng nói, bạn vui lòng thử lại.');
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      onNotify('Không thể mở micro trên trình duyệt này.');
    }
  };

  // Browser-native Text-to-Speech (Read Aloud)
  const handleToggleReadAloud = () => {
    if (!('speechSynthesis' in window)) {
      onNotify('Trình duyệt chưa hỗ trợ đọc văn bản thành tiếng.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!latestAssistantMessage?.trim()) {
      onNotify('Chưa có câu trả lời nào của Gia sư AI để đọc.');
      return;
    }
    const plainText = latestAssistantMessage
      .replace(/```[\s\S]*?```/g, '')
      .replace(/[#*_`>]/g, '')
      .slice(0, 1200);
    const utter = new SpeechSynthesisUtterance(plainText);
    utter.lang = 'vi-VN';
    utter.rate = 1.02;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const studyBoostSubTab: StudyBoostTab =
    activeTool === 'quiz'
      ? 'quiz'
      : activeTool === 'project'
      ? 'project'
      : 'explore';

  return (
    <div
      className={`relative w-full h-full flex flex-col overflow-hidden transition-colors duration-200 ${
        isDark ? 'bg-[#050812] text-slate-100' : 'bg-[#f6f8fc] text-slate-900'
      }`}
    >
      <ChristmasSnowfall isDark={isDark} />

      {/* Row 1: Compact Study Toolbar */}
      <header
        className={`relative z-10 shrink-0 backdrop-blur-xl border-b px-3 sm:px-5 py-2 flex items-center gap-2 overflow-x-auto tt-no-scrollbar pr-24 md:pr-5 ${
          isDark
            ? 'bg-[#080e1c]/95 border-white/10'
            : 'bg-white border-slate-200 shadow-2xs'
        }`}
      >
        <div
          className={`hidden lg:flex items-center gap-2 pr-3 mr-1 border-r shrink-0 ${
            isDark ? 'border-white/10' : 'border-slate-200'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
              isDark
                ? 'bg-emerald-500/15 border-emerald-400/35 text-[#00f59b]'
                : 'bg-emerald-50 border-emerald-300 text-emerald-700'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
          </div>
          <div className="leading-tight">
            <div className={`text-xs font-extrabold whitespace-nowrap ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Gia sư THCS
            </div>
            <div className={`text-[10px] font-semibold whitespace-nowrap ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
              {memory.grade} · GDPT 2018
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-1.5 min-w-0" aria-label="Công cụ học tập nhanh">
          {TOOL_TABS.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                  active
                    ? `bg-gradient-to-r ${tool.accent} shadow-xs`
                    : isDark
                    ? 'bg-white/[0.05] text-slate-300 border border-white/10 hover:bg-white/[0.1]'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">{tool.label}</span>
                <span className="md:hidden">{tool.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Row 2: AI Mode Switcher + Max10 Memory + Voice I/O + Canvas Toggle */}
      {activeTool === 'chat' && (
        <div
          className={`relative z-10 shrink-0 px-3 sm:px-5 py-2 border-b flex flex-wrap items-center justify-between gap-2 overflow-x-auto tt-no-scrollbar ${
            isDark
              ? 'bg-[#070b15] border-white/10'
              : 'bg-slate-50/90 border-slate-200'
          }`}
        >
          {/* 3 AI Modes */}
          <div className="flex items-center gap-1.5 shrink-0">
            {AI_MODES.map((m) => {
              const active = memory.aiMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateMemory({ aiMode: m.id })}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border whitespace-nowrap cursor-pointer transition-all ${
                    active
                      ? m.activeCls + ' shadow-xs'
                      : isDark
                      ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="hidden sm:inline">{m.label}</span>
                  <span className="sm:hidden">{m.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Max10 Memory (Grade + Textbook) + Voice + Canvas */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white border border-slate-200 text-slate-700">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <select
                value={memory.grade}
                onChange={(e) => updateMemory({ grade: e.target.value as ThcsGrade })}
                aria-label="Chọn lớp THCS"
                className="bg-transparent text-[11px] font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <span className="text-slate-300">|</span>
              <select
                value={memory.textbook}
                onChange={(e) => updateMemory({ textbook: e.target.value as TextbookSeries })}
                aria-label="Chọn bộ sách giáo khoa"
                className="bg-transparent text-[11px] font-bold text-slate-800 focus:outline-none cursor-pointer max-w-[125px] truncate"
              >
                {TEXTBOOKS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleToggleVoiceInput}
              className={`h-7 px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                listening
                  ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Hỏi bài bằng giọng nói (Web Speech API)"
            >
              {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-sky-600" />}
              <span className="hidden xl:inline">{listening ? 'Đang nghe...' : 'Nói'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleReadAloud}
              className={`h-7 px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                speaking
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Đọc thành tiếng câu trả lời AI"
            >
              {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-600" />}
              <span className="hidden xl:inline">{speaking ? 'Dừng đọc' : 'Đọc AI'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCanvasOpen((v) => !v)}
              className={`h-7 px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                canvasOpen
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
              title="Mở không gian Canvas / Artifact chia đôi màn hình"
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Canvas</span>
            </button>
          </div>
        </div>
      )}

      {/* Focused Main Learning Canvas (+ Split-Screen Artifact Panel) */}
      <div className="relative z-10 flex-1 min-h-0 overflow-hidden pb-[64px] md:pb-0 flex">
        {activeTool === 'chat' && (
          <>
            <div className="flex-1 min-w-0 h-full flex flex-col">
              {renderTutorChat()}
            </div>
            {canvasOpen && (
              <div className="fixed inset-0 z-40 lg:static lg:inset-auto lg:w-[44%] xl:w-[42%] lg:z-auto flex">
                <AiCanvasPanel
                  title={extractedSvg ? 'Sơ đồ minh họa Vector SVG' : 'Đề bài & Tóm tắt Canvas'}
                  content={latestAssistantMessage || ''}
                  svgMarkup={extractedSvg}
                  onClose={() => setCanvasOpen(false)}
                  onNotify={onNotify}
                />
              </div>
            )}
          </>
        )}

        {(activeTool === 'quiz' || activeTool === 'project' || activeTool === 'explore') && (
          <div className="w-full h-full overflow-y-auto px-2 sm:px-4 pt-2 pb-8">
            <StudyBoostHub
              key={studyBoostSubTab}
              currentGrade={currentGrade}
              isDark={isDark}
              initialSubTab={studyBoostSubTab}
              onOpenSvgStudio={() => setActiveTool('svg')}
              onOpenClassicExam={() => setActiveTool('chat')}
            />
          </div>
        )}

        {activeTool === 'svg' && (
          <div className="w-full h-full overflow-y-auto px-3 sm:px-6 pt-4 pb-10">
            <div className="max-w-5xl mx-auto space-y-4">
              <div
                className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                  isDark
                    ? 'bg-[#0b1224] border-cyan-400/25'
                    : 'bg-white border-sky-200 shadow-xs'
                }`}
              >
                <div>
                  <h1 className={`font-display text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Vẽ Sơ đồ &amp; Hình minh họa SVG Thông minh
                  </h1>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Nhập yêu cầu hình học, sơ đồ tư duy hoặc thí nghiệm — AI tự tạo hình SVG tiếng Việt sắc nét kèm nút tải ảnh PNG.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTool('chat')}
                  className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  Quay lại khung chat
                </button>
              </div>
              <DiagramCodeStudio currentGrade={currentGrade} isDark={isDark} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
