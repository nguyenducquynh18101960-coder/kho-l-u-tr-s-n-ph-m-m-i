import React, { useEffect, useState } from 'react';
import {
  Compass,
  Presentation,
  Timer,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Rocket,
  Layers,
  MessageSquareQuote,
  RotateCcw,
  Award,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { GradeLevel } from '../types';
import {
  loadStudentAchievements,
  saveStudentAchievements,
} from '../data/initialAchievements';
import { calculateLevel } from '../types/achievements';
import { celebrationEngine } from '../utils/confettiFireworks';

function grantStudyXp(amount: number): void {
  try {
    const stats = loadStudentAchievements();
    const totalXp = stats.totalXp + amount;
    const levelInfo = calculateLevel(totalXp);
    saveStudentAchievements({
      ...stats,
      totalXp,
      level: levelInfo.level,
      levelTitle: levelInfo.title,
    });
  } catch {}
}

export type StudyBoostTab = 'explore' | 'project' | 'quiz';

interface StudyBoostHubProps {
  currentGrade: GradeLevel;
  isDark: boolean;
  initialSubTab?: StudyBoostTab;
  onOpenSvgStudio?: () => void;
  onOpenClassicExam?: () => void;
}

interface ConceptExploration {
  title: string;
  essence: string;
  realLifeExample: string;
  keyTakeaways: string[];
  criticalQuestions: string[];
  miniProject: {
    title: string;
    steps: string[];
    outcome: string;
  };
}

interface ProjectPlan {
  title: string;
  goal: string;
  executionPlan: Array<{ step: number; title: string; detail: string; tip: string }>;
  slideOutline: Array<{ slide: number; heading: string; bullets: string[]; visualIdea: string }>;
  defenseQuestions: Array<{ question: string; suggestedAnswer: string }>;
}

interface QuickQuizData {
  title: string;
  grade: string;
  subject: string;
  durationSeconds: number;
  questions: Array<{
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

const SUBJECTS = [
  'Toán học',
  'Khoa học tự nhiên',
  'Ngữ văn',
  'Tiếng Anh',
  'Lịch sử',
  'Địa lý',
];

const GRADES: GradeLevel[] = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'];

const CONCEPT_PRESETS = [
  'Quang hợp ở thực vật',
  'Định lý Pytago',
  'Biến đổi khí hậu toàn cầu',
  'Áp suất chất lỏng',
  'Biện pháp tu từ ẩn dụ',
];

const PROJECT_PRESETS = [
  'Mô hình lọc nước mini từ vật liệu tái chế',
  'Thuyết trình về An toàn giao thông học đường',
  'Dự án Năng lượng mặt trời cho trường học xanh',
  'Giới thiệu di sản văn hóa Việt Nam qua poster số',
];

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const StudyBoostHub: React.FC<StudyBoostHubProps> = ({
  currentGrade,
  isDark,
  initialSubTab = 'explore',
  onOpenSvgStudio,
  onOpenClassicExam,
}) => {
  const [subTab, setSubTab] = useState<StudyBoostTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Explore Concept state
  const [concept, setConcept] = useState('');
  const [exploreSubject, setExploreSubject] = useState('Khoa học tự nhiên');
  const [exploreLoading, setExploreLoading] = useState(false);
  const [exploreError, setExploreError] = useState<string | null>(null);
  const [exploration, setExploration] = useState<ConceptExploration | null>(null);

  // Project Assistant state
  const [projectIdea, setProjectIdea] = useState('');
  const [projectSubject, setProjectSubject] = useState('Khoa học tự nhiên');
  const [teamSize, setTeamSize] = useState(4);
  const [projectLoading, setProjectLoading] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [projectPlan, setProjectPlan] = useState<ProjectPlan | null>(null);

  // Quick Quiz state
  const [quizGrade, setQuizGrade] = useState<GradeLevel>(currentGrade);
  const [quizSubject, setQuizSubject] = useState('Toán học');
  const [quizTopic, setQuizTopic] = useState('Kiến thức trọng tâm');
  const [quizCount, setQuizCount] = useState(5);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuickQuizData | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);

  useEffect(() => {
    setQuizGrade(currentGrade);
  }, [currentGrade]);

  useEffect(() => {
    if (!quiz || submitted || timeLeft <= 0) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [quiz, submitted, timeLeft]);

  useEffect(() => {
    if (quiz && !submitted && timeLeft === 0) {
      handleSubmitQuiz();
    }
  }, [timeLeft]);

  const cardClass = isDark
    ? 'bg-slate-900/70 backdrop-blur-xl border-white/[0.08] text-slate-100 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.6)]'
    : 'bg-white/95 border-slate-200/75 text-slate-900 shadow-[0_10px_28px_-10px_rgba(15,23,42,0.08)]';

  const inputClass = isDark
    ? 'bg-slate-950/70 border-white/10 text-slate-100 placeholder-slate-400 focus:border-sky-400'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-sky-500';

  const handleExplore = async (overrideConcept?: string) => {
    const query = (overrideConcept ?? concept).trim();
    if (!query || exploreLoading) return;
    setExploreLoading(true);
    setExploreError(null);
    try {
      const res = await fetch('/api/explore-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: query, subject: exploreSubject, grade: currentGrade }),
      });
      const data = await res.json();
      if (!data.success || !data.exploration) {
        setExploreError(data.error || 'Chưa tải được bài giải thích, bạn thử lại nhé.');
        return;
      }
      setExploration(data.exploration);
      grantStudyXp(20);
    } catch {
      setExploreError('Hệ thống đang bận, bạn vui lòng thử lại sau vài giây.');
    } finally {
      setExploreLoading(false);
    }
  };

  const handleBuildProject = async (overrideIdea?: string) => {
    const query = (overrideIdea ?? projectIdea).trim();
    if (!query || projectLoading) return;
    setProjectLoading(true);
    setProjectError(null);
    try {
      const res = await fetch('/api/project-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: query,
          subject: projectSubject,
          grade: currentGrade,
          teamSize,
        }),
      });
      const data = await res.json();
      if (!data.success || !data.project) {
        setProjectError(data.error || 'Chưa lập được kế hoạch, bạn thử lại nhé.');
        return;
      }
      setProjectPlan(data.project);
      grantStudyXp(25);
    } catch {
      setProjectError('Hệ thống đang bận, bạn vui lòng thử lại sau vài giây.');
    } finally {
      setProjectLoading(false);
    }
  };

  const handleStartQuiz = async () => {
    if (quizLoading) return;
    setQuizLoading(true);
    setQuizError(null);
    setSubmitted(false);
    setAnswers({});
    setXpAwarded(0);
    try {
      const res = await fetch('/api/quick-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: quizGrade,
          subject: quizSubject,
          topic: quizTopic.trim() || 'Kiến thức trọng tâm',
          count: quizCount,
        }),
      });
      const data = await res.json();
      if (!data.success || !data.quiz?.questions?.length) {
        setQuizError(data.error || 'Chưa tạo được bộ câu hỏi, bạn thử lại nhé.');
        return;
      }
      setQuiz(data.quiz);
      setTimeLeft(data.quiz.durationSeconds || data.quiz.questions.length * 45);
    } catch {
      setQuizError('Hệ thống đang bận, bạn vui lòng thử lại sau vài giây.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    if (!quiz || submitted) return;
    setSubmitted(true);
    const correctCount = quiz.questions.reduce(
      (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const reward = Math.max(15, correctCount * 20);
    setXpAwarded(reward);
    grantStudyXp(reward);
    if (correctCount >= Math.ceil(quiz.questions.length * 0.7)) {
      celebrationEngine.launchConfetti(60);
    }
  };

  const correctTotal = quiz
    ? quiz.questions.reduce((acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc), 0)
    : 0;

  return (
    <div className="h-full w-full overflow-y-auto px-3 sm:px-6 pt-4 pb-16">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Hero Header */}
        <section className={`rounded-3xl p-5 sm:p-6 border relative overflow-hidden ${cardClass}`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-emerald-400/18 to-sky-400/18 blur-3xl"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Trung tâm Tư duy &amp; Luyện đề · {currentGrade}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-black tracking-tight">
                Khám phá Sâu · Dự án Nhóm · Luyện đề Siêu tốc
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300">
                Học hiểu bản chất bằng ví dụ đời sống, chuẩn bị thuyết trình nổi bật và thử sức trắc nghiệm có đồng hồ đếm ngược.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenSvgStudio && (
                <button
                  type="button"
                  onClick={onOpenSvgStudio}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-sky-500/15 border-sky-400/30 text-sky-300 hover:bg-sky-500/25'
                      : 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Vẽ Sơ đồ SVG</span>
                </button>
              )}
              {onOpenClassicExam && (
                <button
                  type="button"
                  onClick={onOpenClassicExam}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Kho đề thi đầy đủ</span>
                </button>
              )}
            </div>
          </div>

          {/* 3 Clean Feature Tabs */}
          <div className="relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              {
                id: 'explore' as const,
                title: 'Khám phá & Tư duy mở',
                sub: 'Bản chất + Ví dụ + Dự án nhỏ',
                icon: Compass,
                activeCls: 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20',
              },
              {
                id: 'project' as const,
                title: 'Trợ lý Dự án & Thuyết trình',
                sub: 'Kế hoạch + Slide + Phản biện',
                icon: Presentation,
                activeCls: 'bg-gradient-to-r from-sky-600 to-indigo-500 text-white border-sky-500 shadow-md shadow-sky-500/20',
              },
              {
                id: 'quiz' as const,
                title: 'Luyện đề siêu tốc',
                sub: '5–10 câu · Đếm ngược · Chấm ngay',
                icon: Timer,
                activeCls: 'bg-gradient-to-r from-teal-600 to-sky-500 text-white border-teal-500 shadow-md shadow-teal-500/20',
              },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = subTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubTab(item.id)}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    isActive
                      ? item.activeCls
                      : isDark
                      ? 'bg-slate-950/50 border-white/[0.08] text-slate-200 hover:border-emerald-400/40'
                      : 'bg-slate-50/90 border-slate-200/80 text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isDark
                        ? 'bg-white/[0.06] text-emerald-400'
                        : 'bg-white text-emerald-600 shadow-2xs'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold truncate">{item.title}</div>
                    <div className={`text-[11px] truncate ${isActive ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'}`}>
                      {item.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* TAB 1: KHÁM PHÁ & TƯ DUY MỞ */}
        {subTab === 'explore' && (
          <div className="space-y-4">
            <div className={`rounded-3xl p-5 border space-y-4 ${cardClass}`}>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Môn học
                  </label>
                  <select
                    value={exploreSubject}
                    onChange={(e) => setExploreSubject(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none ${inputClass}`}
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-8">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Nhập khái niệm / kiến thức muốn hiểu sâu bản chất
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={concept}
                      onChange={(e) => setConcept(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleExplore()}
                      placeholder="VD: Vì sao nước đá nổi trên mặt nước? Định lý Talet..."
                      className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${inputClass}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleExplore()}
                      disabled={!concept.trim() || exploreLoading}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:brightness-105 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      {exploreLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
                      <span>Khám phá ngay</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Gợi ý nhanh:</span>
                {CONCEPT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setConcept(preset);
                      handleExplore(preset);
                    }}
                    className={`px-3 py-1 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-white/[0.04] border-white/10 text-slate-200 hover:border-emerald-400/40'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {exploreError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-semibold">
                  {exploreError}
                </div>
              )}
            </div>

            {exploration && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className={`lg:col-span-7 rounded-3xl p-5 border space-y-4 ${cardClass}`}>
                  <h2 className="font-display text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-300">
                    {exploration.title}
                  </h2>
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      Bản chất vấn đề
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-line">{exploration.essence}</p>
                  </div>
                  <div
                    className={`p-4 rounded-2xl border ${
                      isDark ? 'bg-emerald-500/10 border-emerald-400/25' : 'bg-emerald-50/90 border-emerald-200/80'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 mb-1 flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4" />
                      <span>Ví dụ thực tế sinh động</span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">{exploration.realLifeExample}</p>
                  </div>
                  {exploration.keyTakeaways?.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Ý chốt dễ nhớ
                      </div>
                      <ul className="space-y-1.5">
                        {exploration.keyTakeaways.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs sm:text-sm">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className={`rounded-3xl p-5 border space-y-3 ${cardClass}`}>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      <MessageSquareQuote className="w-4 h-4" />
                      <span>2 Câu hỏi tư duy phản biện</span>
                    </div>
                    <div className="space-y-2.5">
                      {(exploration.criticalQuestions || []).slice(0, 2).map((q, idx) => (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-medium leading-relaxed ${
                            isDark ? 'bg-sky-500/10 border-sky-400/20' : 'bg-sky-50/80 border-sky-200/70'
                          }`}
                        >
                          <span className="font-black text-sky-600 dark:text-sky-400 mr-1.5">Câu {idx + 1}:</span>
                          {q}
                        </div>
                      ))}
                    </div>
                  </div>

                  {exploration.miniProject && (
                    <div className={`rounded-3xl p-5 border space-y-3 ${cardClass}`}>
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <Rocket className="w-4 h-4" />
                        <span>Mini-Project thực hành</span>
                      </div>
                      <h3 className="font-display font-extrabold text-sm sm:text-base">
                        {exploration.miniProject.title}
                      </h3>
                      <ol className="space-y-1.5 list-decimal list-inside text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {(exploration.miniProject.steps || []).map((st, idx) => (
                          <li key={idx} className="leading-relaxed">{st}</li>
                        ))}
                      </ol>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 pt-1">
                        Sản phẩm đạt được: {exploration.miniProject.outcome}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TRỢ LÝ DỰ ÁN & THUYẾT TRÌNH */}
        {subTab === 'project' && (
          <div className="space-y-4">
            <div className={`rounded-3xl p-5 border space-y-4 ${cardClass}`}>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-3">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Môn học
                  </label>
                  <select
                    value={projectSubject}
                    onChange={(e) => setProjectSubject(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none ${inputClass}`}
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Số bạn
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={teamSize}
                    onChange={(e) => setTeamSize(Math.min(12, Math.max(1, Number(e.target.value) || 1)))}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none ${inputClass}`}
                  />
                </div>
                <div className="md:col-span-7">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Ý tưởng dự án nhóm hoặc chủ đề thuyết trình
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={projectIdea}
                      onChange={(e) => setProjectIdea(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleBuildProject()}
                      placeholder="VD: Thiết kế mô hình máy lọc nước mini tái chế..."
                      className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${inputClass}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleBuildProject()}
                      disabled={!projectIdea.trim() || projectLoading}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:brightness-105 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      {projectLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Presentation className="w-4 h-4" />}
                      <span>Lập kế hoạch</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Ý tưởng mẫu:</span>
                {PROJECT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setProjectIdea(preset);
                      handleBuildProject(preset);
                    }}
                    className={`px-3 py-1 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-white/[0.04] border-white/10 text-slate-200 hover:border-sky-400/40'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50 hover:border-sky-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {projectError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-semibold">
                  {projectError}
                </div>
              )}
            </div>

            {projectPlan && (
              <div className="space-y-4">
                <div className={`rounded-3xl p-5 border ${cardClass}`}>
                  <h2 className="font-display text-lg sm:text-xl font-black text-sky-700 dark:text-sky-300">
                    {projectPlan.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">{projectPlan.goal}</p>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(projectPlan.executionPlan || []).map((st) => (
                      <div
                        key={st.step}
                        className={`p-3.5 rounded-2xl border ${
                          isDark ? 'bg-slate-950/50 border-white/[0.08]' : 'bg-slate-50/90 border-slate-200/80'
                        }`}
                      >
                        <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                          Bước {st.step}: {st.title}
                        </div>
                        <p className="text-xs sm:text-sm mt-1 leading-relaxed">{st.detail}</p>
                        <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 mt-1.5">
                          Mẹo: {st.tip}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className={`lg:col-span-7 rounded-3xl p-5 border space-y-3 ${cardClass}`}>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      <Layers className="w-4 h-4" />
                      <span>Dàn ý Slide thuyết trình</span>
                    </div>
                    <div className="space-y-2.5">
                      {(projectPlan.slideOutline || []).map((sl) => (
                        <div
                          key={sl.slide}
                          className={`p-3.5 rounded-2xl border ${
                            isDark ? 'bg-white/[0.03] border-white/[0.08]' : 'bg-slate-50 border-slate-200/80'
                          }`}
                        >
                          <div className="font-extrabold text-xs sm:text-sm">
                            Slide {sl.slide}: {sl.heading}
                          </div>
                          <ul className="mt-1 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
                            {(sl.bullets || []).map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1.5">
                            Hình minh họa: {sl.visualIdea}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`lg:col-span-5 rounded-3xl p-5 border space-y-3 ${cardClass}`}>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      <MessageSquareQuote className="w-4 h-4" />
                      <span>3 Câu hỏi phản biện khó &amp; Gợi ý trả lời</span>
                    </div>
                    <div className="space-y-3">
                      {(projectPlan.defenseQuestions || []).slice(0, 3).map((dq, idx) => (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-2xl border space-y-1.5 ${
                            isDark ? 'bg-rose-500/8 border-rose-400/20' : 'bg-rose-50/60 border-rose-200/70'
                          }`}
                        >
                          <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
                            Câu {idx + 1}: {dq.question}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                            <strong>Gợi ý trả lời:</strong> {dq.suggestedAnswer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LUYỆN ĐỀ SIÊU TỐC (CÓ ĐỒNG HỒ ĐẾM NGƯỢC) */}
        {subTab === 'quiz' && (
          <div className="space-y-4">
            <div className={`rounded-3xl p-5 border space-y-4 ${cardClass}`}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Khối lớp
                  </label>
                  <select
                    value={quizGrade}
                    onChange={(e) => setQuizGrade(e.target.value as GradeLevel)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none ${inputClass}`}
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Môn học
                  </label>
                  <select
                    value={quizSubject}
                    onChange={(e) => setQuizSubject(e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none ${inputClass}`}
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Số câu
                  </label>
                  <select
                    value={quizCount}
                    onChange={(e) => setQuizCount(Number(e.target.value))}
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold outline-none ${inputClass}`}
                  >
                    {[5, 7, 10].map((n) => (
                      <option key={n} value={n}>{n} câu trắc nghiệm</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                    Chủ đề (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={quizTopic}
                    onChange={(e) => setQuizTopic(e.target.value)}
                    placeholder="VD: Phương trình bậc 2"
                    className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${inputClass}`}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartQuiz}
                disabled={quizLoading}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:brightness-105 disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {quizLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Timer className="w-4 h-4" />}
                <span>{quiz ? 'Tạo đề mới & Đếm ngược lại' : 'Bắt đầu Luyện đề siêu tốc'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {quizError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-semibold">
                  {quizError}
                </div>
              )}
            </div>

            {quiz && (
              <div className={`rounded-3xl p-5 border space-y-5 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-white/10">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-black">{quiz.title}</h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {quiz.grade} · {quiz.subject} · {quiz.questions.length} câu
                    </div>
                  </div>
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border font-mono text-sm font-black tabular-nums ${
                      submitted
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-600 dark:text-emerald-300'
                        : timeLeft <= 30
                        ? 'bg-rose-500/15 border-rose-400/40 text-rose-600 dark:text-rose-300'
                        : 'bg-sky-500/12 border-sky-400/30 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    <Timer className="w-4 h-4" />
                    <span>{submitted ? 'Đã nộp bài' : formatTimer(timeLeft)}</span>
                  </div>
                </div>

                {submitted && (
                  <div
                    className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                      isDark ? 'bg-emerald-500/12 border-emerald-400/30' : 'bg-emerald-50 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Award className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div>
                        <div className="font-display font-black text-base">
                          Điểm của bạn: {correctTotal}/{quiz.questions.length} câu đúng (
                          {Math.round((correctTotal / quiz.questions.length) * 100) / 10} điểm)
                        </div>
                        <div className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                          Thưởng +{xpAwarded} XP! Hãy xem kỹ giải thích bên dưới cho các câu chưa đúng.
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Làm bộ đề khác</span>
                    </button>
                  </div>
                )}

                <div className="space-y-4">
                  {quiz.questions.map((q, qIdx) => {
                    const chosen = answers[q.id];
                    const isCorrect = submitted && chosen === q.correctIndex;
                    const isWrong = submitted && chosen !== q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border space-y-3 ${
                          isWrong
                            ? 'border-rose-400/60 bg-rose-500/5'
                            : isCorrect
                            ? 'border-emerald-400/60 bg-emerald-500/5'
                            : isDark
                            ? 'bg-slate-950/45 border-white/[0.08]'
                            : 'bg-slate-50/80 border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-start gap-2 font-bold text-xs sm:text-sm">
                          <span className="text-sky-600 dark:text-sky-400 shrink-0">Câu {qIdx + 1}.</span>
                          <span>{q.question}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const letter = ['A', 'B', 'C', 'D'][optIdx] || '?';
                            const isPicked = chosen === optIdx;
                            const isAnswer = optIdx === q.correctIndex;
                            let optCls = isDark
                              ? 'bg-slate-900/70 border-white/10 hover:border-sky-400/40'
                              : 'bg-white border-slate-200 hover:border-sky-300';
                            if (submitted) {
                              if (isAnswer) {
                                optCls = 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold';
                              } else if (isPicked) {
                                optCls = 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-200 font-bold';
                              }
                            } else if (isPicked) {
                              optCls = 'bg-sky-600 border-sky-600 text-white font-bold';
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={submitted}
                                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer disabled:cursor-default ${optCls}`}
                              >
                                <span className="font-black shrink-0">{letter}.</span>
                                <span className="flex-1">{opt}</span>
                                {submitted && isAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                                {submitted && isPicked && !isAnswer && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                        {submitted && (
                          <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                            isWrong
                              ? 'bg-rose-500/10 text-rose-800 dark:text-rose-200'
                              : 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                          }`}>
                            <strong>{isWrong ? 'Giải thích sửa sai:' : 'Chính xác!'}</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!submitted && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Đã chọn {Object.keys(answers).length}/{quiz.questions.length} câu
                    </span>
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 text-white font-extrabold text-xs sm:text-sm shadow-md cursor-pointer"
                    >
                      Nộp bài &amp; Chấm điểm ngay
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
