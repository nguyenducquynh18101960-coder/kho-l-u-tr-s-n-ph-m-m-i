import React, { useState } from 'react';
import {
  Sparkles,
  Timer,
  Presentation,
  Compass,
  PenTool,
  GraduationCap,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { DiagramCodeStudio } from '../DiagramCodeStudio';
import { StudyBoostHub, StudyBoostTab } from '../StudyBoostHub';
import { ChristmasSnowfall } from '../chatgpt/ChristmasSnowAndGift';

export type TutorHomeTool = 'chat' | 'quiz' | 'project' | 'explore' | 'svg';

interface TutorHomeViewProps {
  currentGrade: GradeLevel;
  initialTool?: TutorHomeTool;
  isDark?: boolean;
  renderTutorChat: () => React.ReactNode;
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
    accent: 'from-[#00f59b] to-[#00f0ff] text-[#050814]',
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
    accent: 'from-fuchsia-400 to-pink-400 text-[#050814]',
  },
  {
    id: 'explore',
    label: 'Khám phá Tư duy mở',
    shortLabel: 'Tư duy mở',
    icon: Compass,
    accent: 'from-sky-400 to-indigo-400 text-[#050814]',
  },
  {
    id: 'svg',
    label: 'Vẽ Sơ đồ SVG',
    shortLabel: 'Sơ đồ SVG',
    icon: PenTool,
    accent: 'from-cyan-300 to-emerald-300 text-[#050814]',
  },
];

export const TutorHomeView: React.FC<TutorHomeViewProps> = ({
  currentGrade,
  initialTool = 'chat',
  isDark = false,
  renderTutorChat,
}) => {
  const [activeTool, setActiveTool] = useState<TutorHomeTool>(initialTool);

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
      {/* Gentle Christmas Snowfall (24/12) */}
      <ChristmasSnowfall isDark={isDark} />

      {/* Compact Study Toolbar */}
      <header
        className={`relative z-10 shrink-0 backdrop-blur-xl border-b px-3 sm:px-5 py-2.5 flex items-center gap-2.5 overflow-x-auto tt-no-scrollbar pr-24 md:pr-5 ${
          isDark
            ? 'bg-[#080e1c]/95 border-white/10'
            : 'bg-white/95 border-slate-200 shadow-2xs'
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
            <div
              className={`text-xs font-extrabold whitespace-nowrap ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Gia sư THCS
            </div>
            <div
              className={`text-[10px] font-semibold whitespace-nowrap ${
                isDark ? 'text-emerald-300' : 'text-emerald-700'
              }`}
            >
              {currentGrade}
            </div>
          </div>
        </div>

        <nav
          className="flex items-center gap-1.5 sm:gap-2 min-w-0"
          aria-label="Công cụ học tập nhanh"
        >
          {TOOL_TABS.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTool(tool.id)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                  active
                    ? `bg-gradient-to-r ${tool.accent} shadow-sm`
                    : isDark
                    ? 'bg-white/[0.05] text-slate-300 border border-white/10 hover:bg-white/[0.1] hover:text-white'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200/70 hover:text-slate-900'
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

      {/* Focused Main Learning Canvas */}
      <div className="relative z-10 flex-1 min-h-0 overflow-hidden pb-[64px] md:pb-0">
        {activeTool === 'chat' && (
          <div className="w-full h-full flex flex-col">
            {renderTutorChat()}
          </div>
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
                  <h1
                    className={`font-display text-lg font-bold ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    Vẽ Sơ đồ &amp; Hình minh họa SVG Thông minh
                  </h1>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Nhập yêu cầu hình học, sơ đồ tư duy hoặc thí nghiệm — AI tự tạo hình SVG tiếng Việt sắc nét kèm nút tải về máy.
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
