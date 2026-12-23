import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Gamepad2,
  Zap,
  Trophy,
  RotateCw,
  Timer,
  Flame,
  Sparkles,
  CheckCircle2,
  XCircle,
  Lightbulb,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import {
  CHAT_BUBBLE_STYLES,
  awardBonusXp,
  loadShopInventory,
  saveShopInventory,
  spendXp,
} from '../../data/tiktokHubStore';
import { celebrationEngine } from '../../utils/confettiFireworks';
import { soundEffects } from '../../utils/soundEffects';

interface MiniGamesArenaViewProps {
  totalXp: number;
  onNotify: (msg: string) => void;
  onXpChanged?: () => void;
}

type MiniGameTab = 'sprint' | 'millionaire' | 'wheel';
type SprintSubject = 'math' | 'english';

interface SprintQuestion {
  prompt: string;
  options: string[];
  answer: string;
  tag: string;
}

interface MillionaireQuestion {
  q: string;
  options: string[];
  answerIndex: number;
  hint: string;
  levelLabel: string;
}

const ENGLISH_VOCAB_POOL: Array<{ word: string; meaning: string; wrong: string[] }> = [
  { word: 'Environment', meaning: 'Môi trường', wrong: ['Thời tiết', 'Phương tiện', 'Lịch sử'] },
  { word: 'Achievement', meaning: 'Thành tựu', wrong: ['Thử thách', 'Kỷ niệm', 'Dự định'] },
  { word: 'Sustainable', meaning: 'Bền vững', wrong: ['Nguy hiểm', 'Phức tạp', 'Nhanh chóng'] },
  { word: 'Encourage', meaning: 'Khuyến khích', wrong: ['Ngăn cản', 'Phàn nàn', 'Giải thích'] },
  { word: 'Curious', meaning: 'Tò mò', wrong: ['Mệt mỏi', 'Chán nản', 'Lo lắng'] },
  { word: 'Solution', meaning: 'Giải pháp', wrong: ['Vấn đề', 'Bí mật', 'Nguyên nhân'] },
  { word: 'Confidence', meaning: 'Sự tự tin', wrong: ['Sự cẩn thận', 'Sự kiên nhẫn', 'Sự trung thực'] },
  { word: 'Improve', meaning: 'Cải thiện', wrong: ['Từ bỏ', 'Sao chép', 'Bắt đầu'] },
  { word: 'Knowledge', meaning: 'Kiến thức', wrong: ['Kinh nghiệm', 'Kỹ năng', 'Sở thích'] },
  { word: 'Independent', meaning: 'Độc lập', wrong: ['Phụ thuộc', 'Thân thiện', 'Thông minh'] },
  { word: 'Advantage', meaning: 'Lợi thế', wrong: ['Khó khăn', 'Cơ hội', 'Thói quen'] },
  { word: 'Protect', meaning: 'Bảo vệ', wrong: ['Phá hủy', 'Tiết kiệm', 'Sửa chữa'] },
  { word: 'Pollution', meaning: 'Ô nhiễm', wrong: ['Tài nguyên', 'Năng lượng', 'Khí hậu'] },
  { word: 'Responsible', meaning: 'Có trách nhiệm', wrong: ['Hài hước', 'Bình tĩnh', 'Nhạy cảm'] },
  { word: 'Discovery', meaning: 'Sự khám phá', wrong: ['Sự chuẩn bị', 'Sự thất bại', 'Sự lựa chọn'] },
  { word: 'Volunteer', meaning: 'Tình nguyện viên', wrong: ['Chuyên gia', 'Hành khách', 'Kỹ sư'] },
];

const MILLIONAIRE_BANK: MillionaireQuestion[] = [
  {
    levelLabel: 'Câu 1 · Khởi động',
    q: 'Kết quả của phép tính 12 × 8 - 16 là bao nhiêu?',
    options: ['70', '80', '84', '96'],
    answerIndex: 1,
    hint: '12 × 8 = 96, sau đó trừ đi 16 nhé!',
  },
  {
    levelLabel: 'Câu 2 · Dễ',
    q: 'Đơn vị chuẩn đo cường độ dòng điện trong hệ SI là gì?',
    options: ['Vôn (V)', 'Ôm (Ω)', 'Ampe (A)', 'Oát (W)'],
    answerIndex: 2,
    hint: 'Dụng cụ đo cường độ dòng điện là Ampe kế.',
  },
  {
    levelLabel: 'Câu 3 · Dễ',
    q: 'Công thức hóa học của khí Carbon dioxide (khí cacbonic) là:',
    options: ['CO', 'CO₂', 'SO₂', 'O₂'],
    answerIndex: 1,
    hint: 'Gồm 1 nguyên tử C và 2 nguyên tử O.',
  },
  {
    levelLabel: 'Câu 4 · Trung bình',
    q: 'Tác giả của truyện ngắn "Làng" (Ngữ văn 9) là ai?',
    options: ['Kim Lân', 'Nam Cao', 'Tô Hoài', 'Nguyễn Thành Long'],
    answerIndex: 0,
    hint: 'Ông là nhà văn gắn liền với nhân vật ông Hai yêu làng Chợ Dầu.',
  },
  {
    levelLabel: 'Câu 5 · Mốc +100 XP',
    q: 'Phương trình x² - 5x + 6 = 0 có hai nghiệm là:',
    options: ['1 và 6', '-2 và -3', '2 và 3', '-1 và 6'],
    answerIndex: 2,
    hint: 'Theo hệ thức Vi-ét: tổng hai nghiệm là 5, tích là 6.',
  },
  {
    levelLabel: 'Câu 6 · Khá',
    q: 'Choose the correct sentence: "If it ___ tomorrow, we will stay at home."',
    options: ['rain', 'rains', 'rained', 'will rain'],
    answerIndex: 1,
    hint: 'Câu điều kiện loại 1: mệnh đề If chia hiện tại đơn (chủ ngữ "it" thêm -s).',
  },
  {
    levelLabel: 'Câu 7 · Khá',
    q: 'Trong tam giác vuông ABC (vuông tại A), định lý Pythagore cho biết:',
    options: ['AB² + AC² = BC²', 'AB + AC = BC', 'AB² = AC² + BC²', 'AC² = AB² + BC²'],
    answerIndex: 0,
    hint: 'Bình phương cạnh huyền BC bằng tổng bình phương hai cạnh góc vuông.',
  },
  {
    levelLabel: 'Câu 8 · Khó',
    q: 'Bào quan nào được ví như "nhà máy năng lượng" của tế bào?',
    options: ['Nhân tế bào', 'Ti thể', 'Lục lạp', 'Bộ máy Golgi'],
    answerIndex: 1,
    hint: 'Bào quan này thực hiện hô hấp tế bào để tạo ra ATP.',
  },
  {
    levelLabel: 'Câu 9 · Rất khó',
    q: 'Chiến thắng Điện Biên Phủ diễn ra vào năm nào?',
    options: ['1945', '1954', '1968', '1975'],
    answerIndex: 1,
    hint: 'Sự kiện "lừng lẫy năm châu, chấn động địa cầu" ngày 7/5.',
  },
  {
    levelLabel: 'Câu 10 · Mốc +500 XP',
    q: 'Với x ≥ 0, giá trị nhỏ nhất của biểu thức P = x - 2√x + 5 là:',
    options: ['3', '4', '5', '2'],
    answerIndex: 1,
    hint: 'Viết lại thành P = (√x - 1)² + 4 nhé!',
  },
];

const WHEEL_SEGMENTS = [
  { id: 'xp20a', label: '+20 XP', color: '#0ea5e9', type: 'xp' as const, value: 20 },
  { id: 'xp50a', label: '+50 XP', color: '#10b981', type: 'xp' as const, value: 50 },
  { id: 'bubble', label: 'Bong bóng XP', color: '#8b5cf6', type: 'bubble' as const, value: 0 },
  { id: 'xp20b', label: '+20 XP', color: '#f59e0b', type: 'xp' as const, value: 20 },
  { id: 'xp150', label: '+150 XP', color: '#ef4444', type: 'xp' as const, value: 150 },
  { id: 'xp50b', label: '+50 XP', color: '#14b8a6', type: 'xp' as const, value: 50 },
];

const STORAGE_FREE_SPIN_KEY = 'max10_wheel_last_free_date_v1';

function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function generateSprintQuestion(subject: SprintSubject): SprintQuestion {
  if (subject === 'english') {
    const item = ENGLISH_VOCAB_POOL[Math.floor(Math.random() * ENGLISH_VOCAB_POOL.length)];
    const options = [item.meaning, ...item.wrong].sort(() => Math.random() - 0.5);
    return {
      prompt: `"${item.word}" có nghĩa là gì?`,
      options,
      answer: item.meaning,
      tag: 'Từ vựng Anh',
    };
  }
  const opType = Math.floor(Math.random() * 4);
  let a = 0;
  let b = 0;
  let ans = 0;
  let sym = '+';
  if (opType === 0) {
    a = 12 + Math.floor(Math.random() * 68);
    b = 9 + Math.floor(Math.random() * 51);
    ans = a + b;
    sym = '+';
  } else if (opType === 1) {
    a = 35 + Math.floor(Math.random() * 65);
    b = 11 + Math.floor(Math.random() * 34);
    ans = a - b;
    sym = '−';
  } else if (opType === 2) {
    a = 4 + Math.floor(Math.random() * 14);
    b = 3 + Math.floor(Math.random() * 9);
    ans = a * b;
    sym = '×';
  } else {
    b = 2 + Math.floor(Math.random() * 11);
    ans = 3 + Math.floor(Math.random() * 14);
    a = b * ans;
    sym = '÷';
  }
  const optionSet = new Set<number>([ans]);
  while (optionSet.size < 4) {
    const delta = (Math.floor(Math.random() * 5) + 1) * (Math.random() > 0.5 ? 1 : -1) * (opType === 2 ? Math.max(1, Math.min(a, 4)) : 1);
    const candidate = ans + delta;
    if (candidate >= 0) optionSet.add(candidate);
  }
  return {
    prompt: `${a} ${sym} ${b} = ?`,
    options: Array.from(optionSet).sort(() => Math.random() - 0.5).map(String),
    answer: String(ans),
    tag: 'Tính nhẩm',
  };
}

export const MiniGamesArenaView: React.FC<MiniGamesArenaViewProps> = ({
  totalXp,
  onNotify,
  onXpChanged,
}) => {
  const [activeTab, setActiveTab] = useState<MiniGameTab>('sprint');

  // --- Game 1: Đấu trường Tốc độ 60s ---
  const [sprintSubject, setSprintSubject] = useState<SprintSubject>('math');
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintTimeLeft, setSprintTimeLeft] = useState(60);
  const [sprintQuestion, setSprintQuestion] = useState<SprintQuestion>(() => generateSprintQuestion('math'));
  const [sprintScore, setSprintScore] = useState(0);
  const [sprintStreak, setSprintStreak] = useState(0);
  const [sprintXpEarned, setSprintXpEarned] = useState(0);
  const [sprintFeedback, setSprintFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const sprintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!sprintRunning) return;
    sprintTimerRef.current = window.setInterval(() => {
      setSprintTimeLeft((prev) => {
        if (prev <= 1) {
          if (sprintTimerRef.current) window.clearInterval(sprintTimerRef.current);
          setSprintRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (sprintTimerRef.current) window.clearInterval(sprintTimerRef.current);
    };
  }, [sprintRunning]);

  const startSprint = () => {
    setSprintScore(0);
    setSprintStreak(0);
    setSprintXpEarned(0);
    setSprintTimeLeft(60);
    setSprintFeedback(null);
    setSprintQuestion(generateSprintQuestion(sprintSubject));
    setSprintRunning(true);
  };

  const answerSprint = (choice: string) => {
    if (!sprintRunning) return;
    if (choice === sprintQuestion.answer) {
      const nextStreak = sprintStreak + 1;
      const mult = nextStreak >= 10 ? 2 : nextStreak >= 5 ? 1.5 : 1;
      const gained = Math.round(10 * mult);
      setSprintStreak(nextStreak);
      setSprintScore((s) => s + 1);
      setSprintXpEarned((x) => x + gained);
      awardBonusXp(gained);
      onXpChanged?.();
      try { soundEffects.playCorrect(); } catch {}
      setSprintFeedback({ ok: true, text: `Chính xác! +${gained} XP (Chuỗi ${nextStreak}x${mult > 1 ? ` · x${mult}` : ''})` });
    } else {
      setSprintStreak(0);
      try { soundEffects.playWrong(); } catch {}
      setSprintFeedback({ ok: false, text: `Chưa đúng! Đáp án: ${sprintQuestion.answer}` });
    }
    setSprintQuestion(generateSprintQuestion(sprintSubject));
  };

  // --- Game 2: Ai là Triệu phú Tri thức ---
  const [mIndex, setMIndex] = useState(0);
  const [mStatus, setMStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [mHiddenOptions, setMHiddenOptions] = useState<number[]>([]);
  const [mUsed5050, setMUsed5050] = useState(false);
  const [mUsedHint, setMUsedHint] = useState(false);
  const [mShowHint, setMShowHint] = useState(false);
  const [mSelected, setMSelected] = useState<number | null>(null);
  const [mEarnedXp, setMEarnedXp] = useState(0);

  const currentMQ = MILLIONAIRE_BANK[mIndex];

  const resetMillionaire = () => {
    setMIndex(0);
    setMStatus('playing');
    setMHiddenOptions([]);
    setMUsed5050(false);
    setMUsedHint(false);
    setMShowHint(false);
    setMSelected(null);
    setMEarnedXp(0);
  };

  const handleUse5050 = () => {
    if (mUsed5050 || mStatus !== 'playing' || mSelected !== null) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentMQ.answerIndex);
    const toHide = wrongIndices.sort(() => Math.random() - 0.5).slice(0, 2);
    setMHiddenOptions(toHide);
    setMUsed5050(true);
  };

  const handleUseHint = () => {
    if (mUsedHint || mStatus !== 'playing' || mSelected !== null) return;
    setMShowHint(true);
    setMUsedHint(true);
  };

  const handleAnswerMillionaire = (idx: number) => {
    if (mStatus !== 'playing' || mSelected !== null || mHiddenOptions.includes(idx)) return;
    setMSelected(idx);
    const isCorrect = idx === currentMQ.answerIndex;
    window.setTimeout(() => {
      if (isCorrect) {
        try { soundEffects.playCorrect(); } catch {}
        if (mIndex === 4) {
          awardBonusXp(100);
          setMEarnedXp((v) => v + 100);
          onXpChanged?.();
          onNotify('🎉 Vượt mốc câu 5! Bạn nhận +100 XP!');
        }
        if (mIndex === MILLIONAIRE_BANK.length - 1) {
          awardBonusXp(500);
          setMEarnedXp((v) => v + 500);
          onXpChanged?.();
          setMStatus('won');
          try { celebrationEngine.launchConfetti(100); } catch {}
          onNotify('🏆 Chúc mừng! Bạn chinh phục câu 10 và nhận +500 XP!');
        } else {
          setMIndex((i) => i + 1);
          setMHiddenOptions([]);
          setMShowHint(false);
          setMSelected(null);
        }
      } else {
        try { soundEffects.playWrong(); } catch {}
        setMStatus('lost');
      }
    }, 650);
  };

  // --- Game 3: Vòng quay Nhân phẩm ---
  const [lastFreeDate, setLastFreeDate] = useState<string>(() => {
    try { return localStorage.getItem(STORAGE_FREE_SPIN_KEY) || ''; } catch { return ''; }
  });
  const hasFreeSpinToday = lastFreeDate !== getTodayDateKey();
  const [spinning, setSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [wheelResult, setWheelResult] = useState<string>('');

  const conicGradient = useMemo(() => {
    const step = 360 / WHEEL_SEGMENTS.length;
    return `conic-gradient(${WHEEL_SEGMENTS.map(
      (seg, i) => `${seg.color} ${i * step}deg ${(i + 1) * step}deg`
    ).join(', ')})`;
  }, []);

  const handleSpinWheel = () => {
    if (spinning) return;
    const isFree = hasFreeSpinToday;
    if (!isFree) {
      const debit = spendXp(30);
      if (!debit.ok) {
        onNotify(`Cần 30 XP cho lượt quay thêm (hiện có ${debit.remainingXp.toLocaleString('vi-VN')} XP).`);
        return;
      }
      onXpChanged?.();
    } else {
      const today = getTodayDateKey();
      setLastFreeDate(today);
      try { localStorage.setItem(STORAGE_FREE_SPIN_KEY, today); } catch {}
    }

    const chosenIndex = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const segAngle = 360 / WHEEL_SEGMENTS.length;
    // Target pointer at top (0deg)
    const targetOffset = 360 - (chosenIndex * segAngle + segAngle / 2);
    const totalRotation = rotationDeg + 360 * 5 + ((targetOffset - (rotationDeg % 360) + 360) % 360);
    setSpinning(true);
    setWheelResult('');
    setRotationDeg(totalRotation);

    window.setTimeout(() => {
      setSpinning(false);
      const prize = WHEEL_SEGMENTS[chosenIndex];
      if (prize.type === 'xp') {
        awardBonusXp(prize.value);
        onXpChanged?.();
        const msg = `🎉 Bạn trúng ${prize.label}! Đã cộng thẳng vào quỹ XP.`;
        setWheelResult(msg);
        onNotify(msg);
      } else {
        const inv = loadShopInventory();
        const lockedStandard = CHAT_BUBBLE_STYLES.filter(
          (b) => b.tier === 'xp' && !b.free && !inv.ownedBubbles.includes(b.id)
        );
        if (lockedStandard.length > 0) {
          const picked = lockedStandard[Math.floor(Math.random() * lockedStandard.length)];
          saveShopInventory({
            ...inv,
            ownedBubbles: Array.from(new Set([...inv.ownedBubbles, picked.id])),
          });
          const msg = `🎁 Chúc mừng! Bạn mở khóa miễn phí bong bóng chat "${picked.name}"!`;
          setWheelResult(msg);
          onNotify(msg);
        } else {
          awardBonusXp(120);
          onXpChanged?.();
          const msg = '🎁 Bạn đã sở hữu hết bong bóng XP nên được tặng +120 XP!';
          setWheelResult(msg);
          onNotify(msg);
        }
      }
      try {
        soundEffects.playMissionComplete();
        celebrationEngine.launchConfetti(60);
      } catch {}
    }, 3400);
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-[#f6f8fc] text-slate-900 pb-24 md:pb-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Crisp Light Header */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Gamepad2 className="w-6 h-6 text-emerald-600" />
              <span>Giải trí &amp; Mini Game cày XP</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Chơi offline trực tiếp trên trình duyệt — tích điểm XP đổi bong bóng chat và đặc quyền học tập!
            </p>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span className="font-mono text-base font-extrabold text-emerald-700 tabular-nums">
              {totalXp.toLocaleString('vi-VN')} XP
            </span>
          </div>
        </div>

        {/* Game Switcher Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { id: 'sprint' as const, label: 'Đấu trường Tốc độ 60s', sub: '+10 XP/câu · Chuỗi x2', icon: Zap, activeCls: 'border-sky-500 bg-sky-50 text-sky-900' },
            { id: 'millionaire' as const, label: 'Ai là Triệu phú Tri thức', sub: '10 câu · Mốc 100/500 XP', icon: Trophy, activeCls: 'border-amber-500 bg-amber-50 text-amber-900' },
            { id: 'wheel' as const, label: 'Vòng quay Nhân phẩm', sub: hasFreeSpinToday ? '1 lượt FREE hôm nay!' : '30 XP / lượt', icon: RotateCw, activeCls: 'border-violet-500 bg-violet-50 text-violet-900' },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                  active ? t.activeCls + ' shadow-xs' : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold truncate">{t.label}</div>
                  <div className="text-[11px] font-medium text-slate-500 truncate">{t.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 1. ĐẤU TRƯỜNG TỐC ĐỘ 60S */}
        {activeTab === 'sprint' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['math', 'english'] as SprintSubject[]).map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    disabled={sprintRunning}
                    onClick={() => {
                      setSprintSubject(sub);
                      setSprintQuestion(generateSprintQuestion(sub));
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer disabled:opacity-60 ${
                      sprintSubject === sub
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {sub === 'math' ? 'Toán tính nhẩm' : 'Từ vựng Tiếng Anh'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 tabular-nums">
                  <Timer className="w-4 h-4 text-sky-600" />
                  {sprintTimeLeft}s
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-50 text-orange-700 border border-orange-200 tabular-nums">
                  <Flame className="w-4 h-4" />
                  Chuỗi {sprintStreak}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                  +{sprintXpEarned} XP
                </span>
              </div>
            </div>

            {!sprintRunning ? (
              <div className="py-10 text-center space-y-4">
                <div className="text-3xl font-display font-black text-slate-900">
                  {sprintTimeLeft === 0 ? `Hết giờ! Bạn đạt ${sprintScore} câu (+${sprintXpEarned} XP)` : 'Sẵn sàng thử thách 60 giây?'}
                </div>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Mỗi câu đúng nhận +10 XP. Trả lời đúng liên tiếp từ 5 câu được nhân 1.5x, từ 10 câu được nhân 2x XP!
                </p>
                <button
                  type="button"
                  onClick={startSprint}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-sky-600 to-emerald-600 text-white text-sm font-extrabold shadow-md cursor-pointer hover:brightness-105"
                >
                  {sprintTimeLeft === 0 ? 'Chơi lại ngay' : 'Bắt đầu 60 giây'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                    {sprintQuestion.tag}
                  </span>
                  <div className="font-display text-2xl sm:text-4xl font-black text-slate-900">
                    {sprintQuestion.prompt}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {sprintQuestion.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => answerSprint(opt)}
                      className="py-4 px-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-sky-500 hover:bg-sky-50 text-base font-extrabold text-slate-900 cursor-pointer transition-all active:scale-[0.98]"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {sprintFeedback && (
                  <div className={`text-xs font-bold flex items-center justify-center gap-1.5 ${sprintFeedback.ok ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {sprintFeedback.ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span>{sprintFeedback.text}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. AI LÀ TRIỆU PHÚ TRI THỨC */}
        {activeTab === 'millionaire' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                  {currentMQ.levelLabel}
                </div>
                <div className="text-xs text-slate-500">
                  Mốc 5 câu: +100 XP · Vô địch 10 câu: +500 XP
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={mUsed5050 || mStatus !== 'playing'}
                  onClick={handleUse5050}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>50/50</span>
                </button>
                <button
                  type="button"
                  disabled={mUsedHint || mStatus !== 'playing'}
                  onClick={handleUseHint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-300 text-sky-800 text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Gợi ý từ Max10</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-10 gap-1">
              {MILLIONAIRE_BANK.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full ${
                    i < mIndex || mStatus === 'won'
                      ? 'bg-emerald-500'
                      : i === mIndex && mStatus === 'playing'
                      ? 'bg-amber-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>

            {mStatus === 'playing' ? (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-base sm:text-lg font-extrabold text-slate-900">
                  {currentMQ.q}
                </div>
                {mShowHint && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
                    <span>Gợi ý từ Max10: {currentMQ.hint}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentMQ.options.map((opt, idx) => {
                    if (mHiddenOptions.includes(idx)) {
                      return <div key={idx} className="h-14 rounded-2xl bg-slate-100 border border-dashed border-slate-200" />;
                    }
                    const letter = String.fromCharCode(65 + idx);
                    const picked = mSelected === idx;
                    const right = picked && idx === currentMQ.answerIndex;
                    const wrong = picked && idx !== currentMQ.answerIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleAnswerMillionaire(idx)}
                        className={`min-h-[56px] px-4 py-3 rounded-2xl border-2 text-left text-sm font-bold flex items-center gap-3 cursor-pointer transition-all ${
                          right
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                            : wrong
                            ? 'bg-rose-50 border-rose-500 text-rose-900'
                            : 'bg-white border-slate-200 hover:border-amber-500 hover:bg-amber-50/40 text-slate-900'
                        }`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                          {letter}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="py-10 text-center space-y-4">
                <div className="text-2xl sm:text-3xl font-display font-black text-slate-900">
                  {mStatus === 'won' ? '🏆 Xuất sắc! Vô địch Triệu phú Tri thức!' : 'Rất tiếc! Bạn đã dừng bước'}
                </div>
                <p className="text-sm text-slate-600">
                  {mStatus === 'won'
                    ? `Bạn đã vượt qua trọn bộ 10 câu và nhận tổng +${mEarnedXp} XP!`
                    : `Bạn đạt câu ${mIndex + 1}/10 · Tổng thưởng đã nhận: +${mEarnedXp} XP. Đáp án đúng là "${currentMQ.options[currentMQ.answerIndex]}".`}
                </p>
                <button
                  type="button"
                  onClick={resetMillionaire}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-sm font-extrabold cursor-pointer shadow-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Chơi lại</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. VÒNG QUAY NHÂN PHẨM */}
        {activeTab === 'wheel' && (
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs flex flex-col items-center gap-5 text-center">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                Vòng quay Nhân phẩm mỗi ngày
              </h2>
              <p className="text-xs text-slate-600">
                {hasFreeSpinToday
                  ? 'Bạn đang có 1 lượt quay MIỄN PHÍ hôm nay!'
                  : 'Bạn đã dùng lượt miễn phí hôm nay · Quay thêm với 30 XP/lượt.'}
              </p>
            </div>

            <div className="relative w-64 h-64 sm:w-72 sm:h-72">
              {/* Top Pointer */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-slate-900 drop-shadow" />
              <div
                className="w-full h-full rounded-full border-4 border-slate-900 shadow-lg relative overflow-hidden"
                style={{
                  background: conicGradient,
                  transform: `rotate(${rotationDeg}deg)`,
                  transition: spinning ? 'transform 3.3s cubic-bezier(0.17, 0.67, 0.14, 0.99)' : 'none',
                }}
              >
                {WHEEL_SEGMENTS.map((seg, i) => {
                  const angle = i * (360 / WHEEL_SEGMENTS.length) + 360 / WHEEL_SEGMENTS.length / 2;
                  return (
                    <div
                      key={seg.id}
                      className="absolute inset-0 flex justify-center pt-7 sm:pt-8 pointer-events-none"
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <span className="text-[11px] font-black text-white drop-shadow whitespace-nowrap">
                        {seg.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-white border-4 border-slate-900 flex items-center justify-center font-display font-black text-xs text-slate-900 shadow">
                M10
              </div>
            </div>

            <button
              type="button"
              disabled={spinning}
              onClick={handleSpinWheel}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-extrabold shadow-md cursor-pointer hover:brightness-105 disabled:opacity-60"
            >
              {spinning ? 'Đang quay...' : hasFreeSpinToday ? 'Quay miễn phí ngay!' : 'Quay thêm (30 XP)'}
            </button>

            {wheelResult && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-800 max-w-md">
                {wheelResult}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
