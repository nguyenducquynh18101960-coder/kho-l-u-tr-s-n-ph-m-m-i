import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Trophy,
  Zap,
  Sparkles,
  Flame,
  Clock,
  RotateCcw,
  Volume2,
  VolumeX,
  Share2,
  Check,
  Lightbulb,
  Crown,
  ArrowLeft,
  Play,
  Layers,
  Image as ImageIcon,
  Award,
  TrendingUp,
  ChevronRight,
  SkipForward,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import {
  loadStudentAchievements,
  saveStudentAchievements,
  StudentAchievementStats,
} from '../../data/initialAchievements';
import { calculateLevel, formatLevelLabel } from '../../types/achievements';
import {
  celebrateMilestone,
  launchCanvasFireworks,
  launchGoldenStarBurst,
  celebrationEngine,
} from '../../utils/confettiFireworks';
import { soundEffects } from '../../utils/soundEffects';
import { addBonusXpSpins, loadBonusXpSpins } from './XpSpinScreen';
import { PictureWordSvgFallback } from './PictureWordSvgFallback';

export type MinigameMode = 'speed_quiz' | 'flashcard' | 'picture_word';

interface SpeedQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface FlashcardPair {
  id: string;
  front: string;
  back: string;
  hint?: string;
  category?: string;
}

interface FlippedTile {
  uid: string;
  pairId: string;
  text: string;
  side: 'front' | 'back';
  category?: string;
  isMatched: boolean;
}

interface PicturePuzzle {
  id: string;
  clue: string;
  hint: string;
  answer: string;
  acceptableAnswers: string[];
  emojiVisual: string;
  imagePrompt: string;
}

interface LeaderboardEntry {
  id: string;
  playerName: string;
  avatar?: string;
  grade: string;
  subject: string;
  mode: string;
  score: number;
  maxCombo: number;
  xpEarned: number;
  level: number;
  badgeLabel?: string;
  updatedAt?: string;
}

export interface MemorizeMinigameHubProps {
  isDark: boolean;
  currentGrade: GradeLevel;
  currentSubject?: string;
  userName?: string;
  userAvatar?: string;
  onOpenSpin?: () => void;
}

const GRADE_OPTIONS = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9', 'Tổng hợp mọi người'];
const SUBJECT_OPTIONS = [
  'Toán học',
  'Ngữ văn',
  'Tiếng Anh',
  'Khoa học Tự nhiên',
  'Lịch sử & Địa lí',
  'Kiến thức chung & Đố vui',
];

const MODE_LABELS: Record<MinigameMode, string> = {
  speed_quiz: 'Đấu Trường Tốc Độ 60s',
  flashcard: 'Vua Lật Thẻ Ghi Nhớ',
  picture_word: 'Đuổi Hình Bắt Chữ',
};

function normalizeViText(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const MemorizeMinigameHub: React.FC<MemorizeMinigameHubProps> = ({
  isDark,
  currentGrade,
  currentSubject,
  userName = 'Bạn học',
  userAvatar,
  onOpenSpin,
}) => {
  // User progression
  const [stats, setStats] = useState<StudentAchievementStats>(() => loadStudentAchievements());
  const [bonusSpins, setBonusSpins] = useState<number>(() => loadBonusXpSpins());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Lobby selection
  const [selectedGrade, setSelectedGrade] = useState<string>(currentGrade || 'Lớp 9');
  const [selectedSubject, setSelectedSubject] = useState<string>(
    currentSubject && SUBJECT_OPTIONS.includes(currentSubject)
      ? currentSubject
      : 'Kiến thức chung & Đố vui'
  );
  const [customTopic, setCustomTopic] = useState<string>('');

  // Active game session state
  const [phase, setPhase] = useState<'lobby' | 'loading' | 'playing' | 'result'>('lobby');
  const [activeMode, setActiveMode] = useState<MinigameMode>('speed_quiz');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Shared game telemetry
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [earnedXpResult, setEarnedXpResult] = useState<number>(0);
  const [earnedBonusSpinResult, setEarnedBonusSpinResult] = useState<boolean>(false);
  const [levelUpInfo, setLevelUpInfo] = useState<{ prev: number; next: number; title: string } | null>(
    null
  );

  // Non-repeating history across replays
  const seenPromptsRef = useRef<string[]>([]);

  // Mode 1: Speed Quiz 60s
  const [speedQuestions, setSpeedQuestions] = useState<SpeedQuestion[]>([]);
  const [speedIdx, setSpeedIdx] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [speedFeedback, setSpeedFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const speedTimerRef = useRef<number | null>(null);
  const speedAdvanceTimerRef = useRef<number | null>(null);

  // Mode 2: Flashcard Memory
  const [tiles, setTiles] = useState<FlippedTile[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [movesCount, setMovesCount] = useState<number>(0);
  const [matchedPairs, setMatchedPairs] = useState<number>(0);
  const [totalPairs, setTotalPairs] = useState<number>(6);
  const [memorySeconds, setMemorySeconds] = useState<number>(0);
  const [isCheckingPair, setIsCheckingPair] = useState<boolean>(false);
  const memoryTimerRef = useRef<number | null>(null);

  // Mode 3: Đuổi Hình Bắt Chữ
  const [puzzles, setPuzzles] = useState<PicturePuzzle[]>([]);
  const [puzzleIdx, setPuzzleIdx] = useState<number>(0);
  const [puzzleAnswerInput, setPuzzleAnswerInput] = useState<string>('');
  const [showPuzzleHint, setShowPuzzleHint] = useState<boolean>(false);
  const [puzzleStatus, setPuzzleStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [puzzleImages, setPuzzleImages] = useState<Record<string, string>>({});
  const [puzzleImgFallback, setPuzzleImgFallback] = useState<Record<string, boolean>>({});
  const [loadingPuzzleImg, setLoadingPuzzleImg] = useState<boolean>(false);

  // Leaderboard & Challenge Sharing
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(false);
  const [copiedChallengeToast, setCopiedChallengeToast] = useState<string | null>(null);

  const levelInfo = useMemo(() => calculateLevel(stats.totalXp), [stats.totalXp]);
  const levelSpan = Math.max(1, levelInfo.nextLevelXp - levelInfo.currentLevelXp);
  const xpIntoLevel = Math.max(0, stats.totalXp - levelInfo.currentLevelXp);
  const xpProgressPct = levelInfo.isMaxLevel
    ? 100
    : Math.min(100, Math.round((xpIntoLevel / levelSpan) * 100));

  const clearTimers = () => {
    if (speedTimerRef.current) {
      window.clearInterval(speedTimerRef.current);
      speedTimerRef.current = null;
    }
    if (speedAdvanceTimerRef.current) {
      window.clearTimeout(speedAdvanceTimerRef.current);
      speedAdvanceTimerRef.current = null;
    }
    if (memoryTimerRef.current) {
      window.clearInterval(memoryTimerRef.current);
      memoryTimerRef.current = null;
    }
  };

  const fetchLeaderboard = async () => {
    setLoadingLeaderboard(true);
    try {
      const res = await fetch('/api/minigame/leaderboard');
      const data = await res.json();
      if (data.success && Array.isArray(data.list)) {
        setLeaderboard(data.list);
      }
    } catch (e) {
      console.warn('Fetch leaderboard failed:', e);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    const syncStats = () => setStats(loadStudentAchievements());
    const syncBonus = () => setBonusSpins(loadBonusXpSpins());
    window.addEventListener('max10_achievements_updated', syncStats);
    window.addEventListener('max10_bonus_spins_updated', syncBonus);
    return () => {
      clearTimers();
      window.removeEventListener('max10_achievements_updated', syncStats);
      window.removeEventListener('max10_bonus_spins_updated', syncBonus);
    };
  }, []);

  useEffect(() => {
    soundEffects.setEnabled(soundEnabled);
  }, [soundEnabled]);

  // Speed Quiz 60s countdown
  useEffect(() => {
    if (phase === 'playing' && activeMode === 'speed_quiz') {
      speedTimerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearTimers();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (speedTimerRef.current) {
          window.clearInterval(speedTimerRef.current);
          speedTimerRef.current = null;
        }
      };
    }
  }, [phase, activeMode]);

  // Trigger finish when time hits 0 in speed_quiz
  useEffect(() => {
    if (phase === 'playing' && activeMode === 'speed_quiz' && timeLeft === 0) {
      finishGameSession(score, maxCombo, correctCount, 'speed_quiz');
    }
  }, [timeLeft, phase, activeMode]);

  // Memory elapsed timer
  useEffect(() => {
    if (phase === 'playing' && activeMode === 'flashcard') {
      memoryTimerRef.current = window.setInterval(() => {
        setMemorySeconds((prev) => prev + 1);
      }, 1000);
      return () => {
        if (memoryTimerRef.current) {
          window.clearInterval(memoryTimerRef.current);
          memoryTimerRef.current = null;
        }
      };
    }
  }, [phase, activeMode]);

  // Generate illustration for active picture_word stage on demand via Gemini API (5s timeout -> Vector SVG Fallback)
  useEffect(() => {
    if (phase !== 'playing' || activeMode !== 'picture_word') return;
    const activePuzzle = puzzles[puzzleIdx];
    if (!activePuzzle) return;

    const puzzleKey = `${activePuzzle.id}::${normalizeViText(activePuzzle.answer)}`;
    if (puzzleImages[puzzleKey] || puzzleImgFallback[puzzleKey]) {
      setLoadingPuzzleImg(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, 5000);

    setLoadingPuzzleImg(true);

    fetch('/api/minigame/picture-clue-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        puzzleId: activePuzzle.id,
        answer: activePuzzle.answer,
        clue: activePuzzle.clue,
        hint: activePuzzle.hint,
        imagePrompt: activePuzzle.imagePrompt,
        emojiVisual: activePuzzle.emojiVisual,
        subject: customTopic.trim() || selectedSubject,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const url = String(data?.imageUrl || '');
        if (data?.success && url && !url.includes('pollinations.ai')) {
          setPuzzleImages((prev) => ({
            ...prev,
            [puzzleKey]: url,
          }));
        } else {
          setPuzzleImgFallback((prev) => ({
            ...prev,
            [puzzleKey]: true,
          }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPuzzleImgFallback((prev) => ({
            ...prev,
            [puzzleKey]: true,
          }));
        }
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (!cancelled) setLoadingPuzzleImg(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [phase, activeMode, puzzleIdx, puzzles, selectedSubject, customTopic, puzzleImages, puzzleImgFallback]);

  const finishGameSession = async (
    finalScore: number,
    finalMaxCombo: number,
    finalCorrect: number,
    mode: MinigameMode
  ) => {
    clearTimers();
    setPhase('result');

    // Compute +100 to +500 XP directly based on performance
    let xpGain = 100;
    let qualifyBonusSpin = false;

    if (mode === 'speed_quiz') {
      xpGain = Math.min(500, Math.max(100, 100 + Math.round(finalScore / 5)));
      qualifyBonusSpin = finalScore >= 600 || finalCorrect >= 5;
    } else if (mode === 'flashcard') {
      xpGain = Math.min(500, Math.max(120, 150 + Math.round(finalScore / 4)));
      qualifyBonusSpin = finalScore >= 700 || finalMaxCombo >= 2;
    } else {
      xpGain = Math.min(500, Math.max(100, 100 + finalCorrect * 80));
      qualifyBonusSpin = finalCorrect >= 3;
    }

    setEarnedXpResult(xpGain);
    setEarnedBonusSpinResult(qualifyBonusSpin);

    // Save XP directly to user's progression
    const currentStats = loadStudentAchievements();
    const prevLv = calculateLevel(currentStats.totalXp).level;
    const nextTotalXp = currentStats.totalXp + xpGain;
    const nextLvInfo = calculateLevel(nextTotalXp);

    const updatedStats: StudentAchievementStats = {
      ...currentStats,
      totalXp: nextTotalXp,
      level: nextLvInfo.level,
      levelTitle: nextLvInfo.title,
      nextLevelXp: nextLvInfo.nextLevelXp,
    };
    saveStudentAchievements(updatedStats);
    setStats(updatedStats);

    if (nextLvInfo.level > prevLv) {
      setLevelUpInfo({ prev: prevLv, next: nextLvInfo.level, title: nextLvInfo.title });
    } else {
      setLevelUpInfo(null);
    }

    if (qualifyBonusSpin) {
      const nextSpins = addBonusXpSpins(1);
      setBonusSpins(nextSpins);
    }

    if (soundEnabled) {
      if (qualifyBonusSpin) {
        soundEffects.playMissionComplete();
      } else {
        soundEffects.playBadgeUnlocked();
      }
    }
    if (finalScore >= 700 || qualifyBonusSpin) {
      celebrateMilestone();
      launchGoldenStarBurst();
    } else {
      celebrationEngine.launchConfetti(60);
    }

    // Save to Top 10 Cao Thủ Leaderboard
    try {
      const badgeLabel =
        finalScore >= 1600
          ? '👑 Huyền Thoại Max10'
          : finalScore >= 900
          ? '🔥 Cao Thủ Thuộc Bài'
          : '⭐ Chiến Binh Tri Thức';

      const res = await fetch('/api/minigame/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: userName || 'Bạn học',
          avatar: userAvatar,
          grade: selectedGrade,
          subject: customTopic.trim() ? `${selectedSubject} · ${customTopic.trim()}` : selectedSubject,
          mode,
          score: finalScore,
          maxCombo: finalMaxCombo,
          xpEarned: xpGain,
          level: nextLvInfo.level,
          badgeLabel,
        }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.list)) {
        setLeaderboard(data.list);
      }
    } catch (e) {
      console.warn('Could not submit minigame score:', e);
    }
  };

  const startGame = async (mode: MinigameMode) => {
    clearTimers();
    setActiveMode(mode);
    setPhase('loading');
    setErrorMsg(null);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setEarnedXpResult(0);
    setEarnedBonusSpinResult(false);
    setLevelUpInfo(null);

    try {
      const res = await fetch('/api/minigame/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          grade: selectedGrade,
          subject: selectedSubject,
          topic: customTopic.trim(),
          excludeItems: seenPromptsRef.current,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Không tạo được bộ câu hỏi mới.');
      }

      if (mode === 'speed_quiz') {
        const items: SpeedQuestion[] = data.items || [];
        seenPromptsRef.current = [
          ...seenPromptsRef.current,
          ...items.map((q) => q.question),
        ].slice(-30);
        setSpeedQuestions(items);
        setSpeedIdx(0);
        setTimeLeft(60);
        setSelectedOpt(null);
        setSpeedFeedback(null);
      } else if (mode === 'flashcard') {
        const pairs: FlashcardPair[] = data.pairs || [];
        seenPromptsRef.current = [
          ...seenPromptsRef.current,
          ...pairs.map((p) => p.front),
        ].slice(-30);
        const builtTiles: FlippedTile[] = [];
        pairs.forEach((p) => {
          builtTiles.push({
            uid: `${p.id}-front`,
            pairId: p.id,
            text: p.front,
            side: 'front',
            category: p.category,
            isMatched: false,
          });
          builtTiles.push({
            uid: `${p.id}-back`,
            pairId: p.id,
            text: p.back,
            side: 'back',
            category: p.category,
            isMatched: false,
          });
        });
        // Fisher-Yates shuffle
        for (let i = builtTiles.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [builtTiles[i], builtTiles[j]] = [builtTiles[j], builtTiles[i]];
        }
        setTiles(builtTiles);
        setTotalPairs(pairs.length);
        setFlippedIndices([]);
        setMovesCount(0);
        setMatchedPairs(0);
        setMemorySeconds(0);
        setIsCheckingPair(false);
      } else if (mode === 'picture_word') {
        const pwList: PicturePuzzle[] = data.puzzles || [];
        seenPromptsRef.current = [
          ...seenPromptsRef.current,
          ...pwList.map((p) => p.answer),
        ].slice(-30);
        setPuzzleImages({});
        setPuzzleImgFallback({});
        setLoadingPuzzleImg(true);
        setPuzzles(pwList);
        setPuzzleIdx(0);
        setPuzzleAnswerInput('');
        setShowPuzzleHint(false);
        setPuzzleStatus('idle');
      }

      setPhase('playing');
      if (soundEnabled) soundEffects.playClick();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Lỗi kết nối AI tạo trò chơi. Vui lòng thử lại.');
      setPhase('lobby');
    }
  };

  // Mode 1: Speed Quiz Option Handler
  const handleSelectSpeedOption = (optIdx: number) => {
    if (selectedOpt !== null || phase !== 'playing') return;
    const q = speedQuestions[speedIdx];
    if (!q) return;

    setSelectedOpt(optIdx);
    const isCorrect = optIdx === q.correctIndex;

    let nextScore = score;
    let nextCombo = combo;
    let nextMaxCombo = maxCombo;
    let nextCorrect = correctCount;

    if (isCorrect) {
      nextCombo = combo + 1;
      nextMaxCombo = Math.max(maxCombo, nextCombo);
      const multiplier = nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
      const pts = 100 * multiplier;
      nextScore = score + pts;
      nextCorrect = correctCount + 1;

      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setSpeedFeedback({
        isCorrect: true,
        text:
          multiplier > 1
            ? `+${pts}đ · COMBO ${multiplier}X! 🔥 ${q.explanation}`
            : `+${pts}đ · Chính xác! ${q.explanation}`,
      });

      if (soundEnabled) soundEffects.playCorrect();
      if (nextCombo >= 3 && nextCombo % 3 === 0) {
        launchCanvasFireworks(1400);
      }
    } else {
      nextCombo = 0;
      setCombo(0);
      setSpeedFeedback({
        isCorrect: false,
        text: `Sai rồi! Đáp án đúng: ${q.options[q.correctIndex]}. ${q.explanation}`,
      });
      if (soundEnabled) soundEffects.playWrong();
    }

    speedAdvanceTimerRef.current = window.setTimeout(() => {
      if (speedIdx + 1 < speedQuestions.length) {
        setSpeedIdx((prev) => prev + 1);
        setSelectedOpt(null);
        setSpeedFeedback(null);
      } else {
        const timeBonus = timeLeft * 8;
        const totalWithBonus = nextScore + timeBonus;
        setScore(totalWithBonus);
        finishGameSession(totalWithBonus, nextMaxCombo, nextCorrect, 'speed_quiz');
      }
    }, 850);
  };

  // Mode 2: Flashcard Flip Handler
  const handleFlipTile = (idx: number) => {
    if (isCheckingPair || phase !== 'playing') return;
    const tile = tiles[idx];
    if (!tile || tile.isMatched || flippedIndices.includes(idx)) return;

    if (soundEnabled) soundEffects.playClick();
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      const firstTile = tiles[firstIdx];
      const secondTile = tiles[secondIdx];
      const nextMoves = movesCount + 1;
      setMovesCount(nextMoves);
      setIsCheckingPair(true);

      if (firstTile.pairId === secondTile.pairId) {
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const mult = nextCombo >= 4 ? 3 : nextCombo >= 2 ? 2 : 1;
        const pts = 150 * mult;
        const nextScore = score + pts;
        const nextMatched = matchedPairs + 1;

        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setScore(nextScore);
        setCorrectCount(nextMatched);
        setMatchedPairs(nextMatched);

        if (soundEnabled) soundEffects.playCorrect();
        if (nextCombo >= 3) {
          celebrationEngine.launchConfetti(35);
        }

        window.setTimeout(() => {
          setTiles((prev) =>
            prev.map((t, i) =>
              i === firstIdx || i === secondIdx ? { ...t, isMatched: true } : t
            )
          );
          setFlippedIndices([]);
          setIsCheckingPair(false);

          if (nextMatched >= totalPairs) {
            const speedBonus = Math.max(0, 300 - memorySeconds * 3);
            const finalMemScore = nextScore + speedBonus;
            setScore(finalMemScore);
            finishGameSession(finalMemScore, nextMaxCombo, nextMatched, 'flashcard');
          }
        }, 420);
      } else {
        setCombo(0);
        if (soundEnabled) soundEffects.playWrong();
        window.setTimeout(() => {
          setFlippedIndices([]);
          setIsCheckingPair(false);
        }, 750);
      }
    }
  };

  // Mode 3: Đuổi Hình Bắt Chữ Submit Handler
  const handleCheckPictureAnswer = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const currentPuzzle = puzzles[puzzleIdx];
    if (!currentPuzzle || puzzleStatus === 'correct') return;

    const userNorm = normalizeViText(puzzleAnswerInput);
    if (!userNorm) return;

    const validTargets = [
      currentPuzzle.answer,
      ...(currentPuzzle.acceptableAnswers || []),
    ].map(normalizeViText);

    const isMatch = validTargets.some(
      (target) => target === userNorm || (userNorm.length >= 4 && target.includes(userNorm) && userNorm.length >= target.length * 0.7)
    );

    if (isMatch) {
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const mult = nextCombo >= 3 ? 2 : 1;
      const pts = (showPuzzleHint ? 150 : 250) * mult;
      const nextScore = score + pts;
      const nextCorrect = correctCount + 1;

      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setPuzzleStatus('correct');
      if (soundEnabled) soundEffects.playCorrect();
      if (nextCombo >= 3) launchCanvasFireworks(1200);

      window.setTimeout(() => {
        if (puzzleIdx + 1 < puzzles.length) {
          setPuzzleIdx((prev) => prev + 1);
          setPuzzleAnswerInput('');
          setShowPuzzleHint(false);
          setPuzzleStatus('idle');
        } else {
          finishGameSession(nextScore, nextMaxCombo, nextCorrect, 'picture_word');
        }
      }, 950);
    } else {
      setCombo(0);
      setPuzzleStatus('wrong');
      if (soundEnabled) soundEffects.playWrong();
      window.setTimeout(() => setPuzzleStatus('idle'), 900);
    }
  };

  const handleSkipPuzzleStage = () => {
    setCombo(0);
    if (puzzleIdx + 1 < puzzles.length) {
      setPuzzleIdx((prev) => prev + 1);
      setPuzzleAnswerInput('');
      setShowPuzzleHint(false);
      setPuzzleStatus('idle');
    } else {
      finishGameSession(score, maxCombo, correctCount, 'picture_word');
    }
  };

  const handleCopyChallenge = async (customScore?: number, customMode?: MinigameMode) => {
    const shareUrl =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://ais-pre-vnf6pultt3mbsewyewcrws-816343972167.asia-east1.run.app';
    const bestTop = leaderboard.find(
      (e) => e.playerName.toLowerCase() === (userName || '').toLowerCase()
    );
    const displayScore = customScore ?? bestTop?.score ?? score ?? 0;
    const modeName = MODE_LABELS[customMode || activeMode];
    const message = [
      `🏆 THÁCH ĐẤU MINI GAME THUỘC BÀI — MAX10 AI!`,
      `👤 Cao thủ: ${userName || 'Bạn học'} (Cấp ${formatLevelLabel(levelInfo.level)})`,
      `🎮 Chế độ: ${modeName} · ${selectedSubject} (${selectedGrade})`,
      `🔥 Thành tích: ${displayScore.toLocaleString()} điểm${maxCombo > 1 ? ` · Combo x${maxCombo >= 5 ? 3 : 2}` : ''}`,
      `⚔️ Dám phá kỷ lục của mình không? Vào chơi ngay tại: ${shareUrl}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(message);
      setCopiedChallengeToast('Đã sao chép lời thách đấu & link Max10 AI! Gửi ngay cho bạn bè nhé 🚀');
    } catch {
      setCopiedChallengeToast(`Hãy chia sẻ link: ${shareUrl}`);
    }
    window.setTimeout(() => setCopiedChallengeToast(null), 3500);
  };

  const currentSpeedQ = speedQuestions[speedIdx];
  const currentPuzzle = puzzles[puzzleIdx];
  const currentPuzzleKey = currentPuzzle
    ? `${currentPuzzle.id}::${normalizeViText(currentPuzzle.answer)}`
    : '';
  const multiplierBadge = combo >= 5 ? 3 : combo >= 3 ? 2 : 1;

  return (
    <div
      className={`w-full min-h-full p-3 sm:p-6 pb-20 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#f4f6f9] text-slate-800'
      }`}
    >
      {/* Inline Copy / Challenge Toast */}
      {copiedChallengeToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white border border-emerald-500/50 shadow-2xl flex items-center gap-2.5 text-xs font-bold animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{copiedChallengeToast}</span>
        </div>
      )}

      <div className="max-w-5xl mx-auto space-y-5">
        {/* TOP HERO BANNER + LIVE XP HUD */}
        <div className="rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 text-white shadow-lg relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner shrink-0">
                <Trophy className="w-6 h-6 text-amber-200" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-black tracking-tight">
                    Mini Game Thuộc Bài Trí Tuệ
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/25 text-[10px] font-black uppercase tracking-wider">
                    Dành cho mọi người
                  </span>
                </div>
                <p className="text-xs text-white/90 mt-0.5">
                  3 chế độ chơi tương tác AI · Cộng thẳng +100 đến +500 XP · Thưởng lượt Quay XP Lên Cấp
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2.5 rounded-xl bg-black/20 hover:bg-black/30 text-white transition-colors cursor-pointer"
                title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {onOpenSpin && (
                <button
                  type="button"
                  onClick={onOpenSpin}
                  className="px-3.5 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>Quay XP{bonusSpins > 0 ? ` (${bonusSpins})` : ''}</span>
                </button>
              )}
            </div>
          </div>

          {/* Live XP Progress Strip */}
          <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-xl bg-white text-emerald-800 font-black tabular-nums">
                Cấp {formatLevelLabel(levelInfo.level)}
              </span>
              <span className="font-bold">{levelInfo.title}</span>
              <span className="opacity-85 tabular-nums">· {stats.totalXp.toLocaleString()} XP</span>
            </div>

            <div className="flex items-center gap-2.5">
              {bonusSpins > 0 && (
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-300 text-slate-950 font-black text-[11px]">
                  🎟️ {bonusSpins} lượt Quay XP thưởng
                </span>
              )}
              <div className="w-32 sm:w-44 h-2 rounded-full bg-black/25 overflow-hidden">
                <div
                  className="h-full bg-amber-300 rounded-full transition-all duration-500"
                  style={{ width: `${xpProgressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ERROR BANNER */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center justify-between">
            <span>⚠️ {errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="underline cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {/* ==================== LOBBY SCREEN ==================== */}
        {phase === 'lobby' && (
          <div className="space-y-5">
            {/* Grade / Audience + Subject + Custom Topic Card */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border backdrop-blur-xl space-y-4 ${
                isDark
                  ? 'bg-slate-900/75 border-white/[0.08]'
                  : 'bg-white border-slate-200/75 shadow-sm'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-black flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  <span>Chọn Cấp Độ &amp; Chủ Đề Thử Thách</span>
                </h2>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  AI tự tạo bộ câu hỏi mới không trùng lặp mỗi ván
                </span>
              </div>

              {/* Grade Pills */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  1. Trình độ / Đối tượng:
                </div>
                <div className="flex flex-wrap gap-2">
                  {GRADE_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGrade(g)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        selectedGrade === g
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                          : isDark
                          ? 'bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject Pills */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Môn học / Lĩnh vực kiến thức:
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setSelectedSubject(subj)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        selectedSubject === subj
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                          : isDark
                          ? 'bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Topic Input */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  3. Chủ đề cụ thể (tùy chọn):
                </div>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="VD: 7 hằng đẳng thức đáng nhớ, Từ vựng Tiếng Anh Unit 5, Lịch sử Triều Trần, Đố vui khoa học..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none transition-all ${
                    isDark
                      ? 'bg-slate-950/80 border-white/10 text-white placeholder-slate-500 focus:border-emerald-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500'
                  }`}
                />
              </div>
            </div>

            {/* 3 GAME MODE CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Mode 1: Speed Quiz 60s */}
              <div
                className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 ${
                  isDark
                    ? 'bg-gradient-to-b from-amber-500/15 to-slate-900/90 border-amber-400/30'
                    : 'bg-white border-amber-200 shadow-sm'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md">
                      <Zap className="w-6 h-6 fill-current" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px] font-black">
                      60 GIÂY · COMBO x3
                    </span>
                  </div>
                  <h3 className="text-base font-black">Đấu Trường Tốc Độ</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Trả lời liên tiếp các câu hỏi nhanh do AI tạo trong 60 giây. Chuỗi đúng liên tiếp kích hoạt nhân đôi (x2), nhân ba (x3) điểm số &amp; pháo hoa!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startGame('speed_quiz')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white font-black text-xs flex items-center justify-center gap-2 btn-3d-amber cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chơi Đấu Trường 60s</span>
                </button>
              </div>

              {/* Mode 2: Flashcard Memory */}
              <div
                className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 ${
                  isDark
                    ? 'bg-gradient-to-b from-emerald-500/15 to-slate-900/90 border-emerald-400/30'
                    : 'bg-white border-emerald-200 shadow-sm'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md">
                      <Layers className="w-6 h-6" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-black">
                      12 THẺ · LẬT CẶP
                    </span>
                  </div>
                  <h3 className="text-base font-black">Vua Lật Thẻ Ghi Nhớ</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Lật thẻ tìm cặp tương ứng (Từ vựng Anh – Việt, Công thức Toán/Hóa – Tên gọi, Sự kiện Lịch sử – Năm diễn ra) giúp thuộc bài siêu nhanh.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startGame('flashcard')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 text-white font-black text-xs flex items-center justify-center gap-2 btn-3d-emerald cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chơi Vua Lật Thẻ</span>
                </button>
              </div>

              {/* Mode 3: Đuổi Hình Bắt Chữ */}
              <div
                className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 ${
                  isDark
                    ? 'bg-gradient-to-b from-indigo-500/15 to-slate-900/90 border-indigo-400/30'
                    : 'bg-white border-indigo-200 shadow-sm'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center shadow-md">
                      <ImageIcon className="w-6 h-6" />
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-[10px] font-black">
                      5 ẢI · TRANH AI
                    </span>
                  </div>
                  <h3 className="text-base font-black">Đuổi Hình Bắt Chữ</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    AI vẽ hình minh họa &amp; đưa ra gợi ý tư duy, bạn gõ chính xác từ khóa đáp án để vượt qua từng ải và săn thưởng XP lớn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startGame('picture_word')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-105 text-white font-black text-xs flex items-center justify-center gap-2 btn-3d-indigo cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chơi Đuổi Hình Bắt Chữ</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== LOADING SCREEN ==================== */}
        {phase === 'loading' && (
          <div
            className={`p-10 rounded-3xl border text-center space-y-4 ${
              isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-500 flex items-center justify-center text-white animate-bounce shadow-lg">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black">
                AI đang tạo bộ thử thách {MODE_LABELS[activeMode]} mới tinh...
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chủ đề: {customTopic.trim() || selectedSubject} ({selectedGrade}) · Cam kết không trùng lặp câu cũ
              </p>
            </div>
          </div>
        )}

        {/* ==================== PLAYING: MODE 1 - SPEED QUIZ 60S ==================== */}
        {phase === 'playing' && activeMode === 'speed_quiz' && currentSpeedQ && (
          <div
            className={`p-4 sm:p-6 rounded-3xl border space-y-5 ${
              isDark ? 'bg-slate-900/85 border-white/10' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            {/* Top HUD */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  clearTimers();
                  setPhase('lobby');
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Đổi chế độ</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Combo Badge */}
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1 transition-transform ${
                    combo >= 5
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white scale-105 shadow-md animate-pulse'
                      : combo >= 3
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>
                    Combo {combo} {multiplierBadge > 1 ? `(x${multiplierBadge} điểm)` : ''}
                  </span>
                </span>

                {/* Score */}
                <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-black tabular-nums">
                  🏆 {score.toLocaleString()} điểm
                </span>

                {/* 60s Countdown */}
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 tabular-nums ${
                    timeLeft <= 10
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timeLeft}s</span>
                </span>
              </div>
            </div>

            {/* Timer Bar */}
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 linear ${
                  timeLeft <= 10
                    ? 'bg-rose-500'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400'
                }`}
                style={{ width: `${(timeLeft / 60) * 100}%` }}
              />
            </div>

            {/* Question Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span className="text-emerald-600 dark:text-emerald-400 uppercase font-black">
                  Câu {speedIdx + 1} / {speedQuestions.length}
                </span>
                <span>{selectedSubject} · {selectedGrade}</span>
              </div>
              <h3 className="text-base sm:text-lg font-black leading-snug">
                {currentSpeedQ.question}
              </h3>
            </div>

            {/* 4 Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSpeedQ.options.map((opt, idx) => {
                const letters = ['A', 'B', 'C', 'D'];
                const isChosen = selectedOpt === idx;
                const isRight = idx === currentSpeedQ.correctIndex;
                let styleClass = isDark
                  ? 'bg-slate-800/80 border-white/10 hover:border-emerald-400 text-slate-100'
                  : 'bg-slate-50 border-slate-200 hover:border-emerald-500 text-slate-800';

                if (selectedOpt !== null) {
                  if (isRight) {
                    styleClass = 'bg-emerald-500 border-emerald-400 text-white font-black shadow-md';
                  } else if (isChosen) {
                    styleClass = 'bg-rose-500 border-rose-400 text-white font-black';
                  } else {
                    styleClass = 'opacity-45 border-transparent';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedOpt !== null}
                    onClick={() => handleSelectSpeedOption(idx)}
                    className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-bold flex items-center gap-3 transition-all cursor-pointer ${styleClass}`}
                  >
                    <span className="w-7 h-7 rounded-xl bg-black/10 dark:bg-white/10 flex items-center justify-center font-black shrink-0 text-xs">
                      {letters[idx]}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {speedFeedback && (
              <div
                className={`p-3 rounded-2xl text-xs font-bold border ${
                  speedFeedback.isCorrect
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                }`}
              >
                {speedFeedback.text}
              </div>
            )}
          </div>
        )}

        {/* ==================== PLAYING: MODE 2 - FLASHCARD MEMORY ==================== */}
        {phase === 'playing' && activeMode === 'flashcard' && (
          <div
            className={`p-4 sm:p-6 rounded-3xl border space-y-5 ${
              isDark ? 'bg-slate-900/85 border-white/10' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  clearTimers();
                  setPhase('lobby');
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Đổi chế độ</span>
              </button>

              <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 tabular-nums">
                  ✓ {matchedPairs}/{totalPairs} cặp
                </span>
                <span className="px-3 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 tabular-nums">
                  🏆 {score.toLocaleString()}đ
                </span>
                <span className="px-3 py-1 rounded-xl bg-slate-200 dark:bg-white/10 tabular-nums">
                  Lượt lật: {movesCount} · {memorySeconds}s
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {tiles.map((tile, idx) => {
                const isRevealed = tile.isMatched || flippedIndices.includes(idx);
                return (
                  <button
                    key={tile.uid}
                    type="button"
                    disabled={isRevealed || isCheckingPair}
                    onClick={() => handleFlipTile(idx)}
                    className={`min-h-[104px] sm:min-h-[118px] p-2.5 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer select-none ${
                      tile.isMatched
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-700 dark:text-emerald-300 scale-[0.98]'
                        : isRevealed
                        ? isDark
                          ? 'bg-slate-800 border-amber-400 text-white shadow-md'
                          : 'bg-amber-50 border-amber-400 text-slate-900 shadow-md'
                        : 'bg-gradient-to-br from-emerald-600 to-teal-700 border-emerald-400/50 text-white hover:-translate-y-0.5 shadow-sm'
                    }`}
                  >
                    {isRevealed ? (
                      <>
                        {tile.category && (
                          <span className="text-[9px] font-black uppercase tracking-wider opacity-70 mb-1">
                            {tile.category}
                          </span>
                        )}
                        <span className="text-xs sm:text-sm font-black leading-snug break-words">
                          {tile.text}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl mb-1">🃏</span>
                        <span className="text-[10px] font-extrabold opacity-90">Lật thẻ</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== PLAYING: MODE 3 - ĐUỔI HÌNH BẮT CHỮ ==================== */}
        {phase === 'playing' && activeMode === 'picture_word' && currentPuzzle && (
          <div
            className={`p-4 sm:p-6 rounded-3xl border space-y-5 ${
              isDark ? 'bg-slate-900/85 border-white/10' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  clearTimers();
                  setPhase('lobby');
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Đổi chế độ</span>
              </button>

              <div className="flex items-center gap-2.5 text-xs font-black">
                <span className="px-3 py-1 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                  Ải {puzzleIdx + 1} / {puzzles.length}
                </span>
                <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 tabular-nums">
                  🏆 {score.toLocaleString()} điểm
                </span>
              </div>
            </div>

            {/* Visual Illustration + Smart Vector SVG Fallback Card */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              <div
                key={currentPuzzleKey}
                className="md:col-span-6 rounded-2xl overflow-hidden border border-indigo-500/25 bg-slate-950 relative min-h-[220px] aspect-video flex items-center justify-center"
              >
                {puzzleImages[currentPuzzleKey] && !puzzleImgFallback[currentPuzzleKey] ? (
                  <>
                    <img
                      src={puzzleImages[currentPuzzleKey]}
                      alt="Hình minh họa đuổi hình bắt chữ"
                      className="w-full h-full object-cover animate-in fade-in duration-300"
                      onError={() =>
                        setPuzzleImgFallback((prev) => ({
                          ...prev,
                          [currentPuzzleKey]: true,
                        }))
                      }
                    />
                    <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-xs text-[10px] font-extrabold text-sky-300 border border-sky-400/30">
                      ✨ Minh Họa AI Gemini
                    </div>
                  </>
                ) : !puzzleImgFallback[currentPuzzleKey] ? (
                  <div className="w-full h-full p-6 flex flex-col items-center justify-center text-center space-y-3.5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-400/10 to-transparent animate-pulse" />
                    <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 shadow-inner relative">
                      <Sparkles className="w-7 h-7 animate-spin" style={{ animationDuration: '3s' }} />
                    </div>
                    <div className="text-4xl sm:text-5xl tracking-widest select-none drop-shadow-md">
                      {currentPuzzle.emojiVisual}
                    </div>
                    <div className="space-y-1 relative">
                      <div className="text-xs font-black text-indigo-200 tracking-wide">
                        Đang vẽ gợi ý...
                      </div>
                      <div className="text-[10px] font-semibold text-indigo-300/75">
                        {loadingPuzzleImg
                          ? `Đang tạo tranh minh họa sát từ khóa ải ${puzzleIdx + 1}`
                          : `Đang chuẩn bị hình gợi ý ải ${puzzleIdx + 1}`}
                      </div>
                    </div>
                  </div>
                ) : (
                  <PictureWordSvgFallback
                    puzzle={currentPuzzle}
                    subject={customTopic.trim() || selectedSubject}
                    isDark={isDark}
                  />
                )}
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/65 text-white text-sm font-bold backdrop-blur-xs border border-white/10">
                  {currentPuzzle.emojiVisual}
                </div>
              </div>

              <div className="md:col-span-6 flex flex-col justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/10">
                <div className="space-y-2.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Đề bài gợi ý từ Max10 AI:
                  </span>
                  <p className="text-sm sm:text-base font-bold leading-relaxed">
                    {currentPuzzle.clue}
                  </p>

                  {showPuzzleHint ? (
                    <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-700 dark:text-amber-300">
                      💡 Gợi ý: {currentPuzzle.hint}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPuzzleHint(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>Mở gợi ý nhỏ</span>
                    </button>
                  )}
                </div>

                <form onSubmit={handleCheckPictureAnswer} className="space-y-2.5">
                  <input
                    type="text"
                    value={puzzleAnswerInput}
                    onChange={(e) => setPuzzleAnswerInput(e.target.value)}
                    placeholder="Gõ từ khóa đáp án chính xác..."
                    autoFocus
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold outline-none ${
                      puzzleStatus === 'correct'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                        : puzzleStatus === 'wrong'
                        ? 'border-rose-500 bg-rose-500/10'
                        : isDark
                        ? 'bg-slate-900 border-white/15 text-white focus:border-indigo-400'
                        : 'bg-white border-slate-300 text-slate-900 focus:border-indigo-500'
                    }`}
                  />

                  {puzzleStatus === 'correct' && (
                    <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                      ✅ Chính xác tuyệt đối: {currentPuzzle.answer}! Đang qua ải tiếp theo...
                    </div>
                  )}
                  {puzzleStatus === 'wrong' && (
                    <div className="text-xs font-bold text-rose-500">
                      Chưa khớp rồi — thử gõ lại hoặc mở gợi ý nhé!
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer btn-3d-indigo"
                    >
                      <span>Kiểm tra đáp án</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSkipPuzzleStage}
                      className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold flex items-center gap-1 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                      title="Bỏ qua ải này"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      <span>Qua ải</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ==================== RESULT & REWARD SCREEN ==================== */}
        {phase === 'result' && (
          <div
            className={`p-5 sm:p-7 rounded-3xl border text-center space-y-5 ${
              isDark ? 'bg-slate-900/85 border-emerald-400/25' : 'bg-white border-slate-200 shadow-md'
            }`}
          >
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-emerald-500 text-white flex items-center justify-center shadow-xl">
              <Crown className="w-11 h-11" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[11px] font-black uppercase">
                Hoàn thành {MODE_LABELS[activeMode]}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mt-2 tabular-nums">
                {score.toLocaleString()} Điểm
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Đạt chuỗi Combo cao nhất: <strong>{maxCombo}</strong> · Đúng/Hoàn thành:{' '}
                <strong>{correctCount}</strong>
              </p>
            </div>

            {/* Direct XP + Bonus Spin Rewards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto text-left">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/35 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                    XP Cộng Trực Tiếp Vào Cấp Độ
                  </div>
                  <div className="text-xs font-bold mt-0.5">
                    {levelUpInfo
                      ? `Thăng cấp ${levelUpInfo.prev} → ${formatLevelLabel(levelUpInfo.next)}!`
                      : `Hiện tại: Cấp ${formatLevelLabel(levelInfo.level)}`}
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-black text-sm shrink-0 tabular-nums">
                  +{earnedXpResult} XP
                </span>
              </div>

              <div
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  earnedBonusSpinResult
                    ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-400/50'
                    : isDark
                    ? 'bg-slate-800/70 border-white/10'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  <div className="text-[11px] font-black uppercase text-amber-600 dark:text-amber-400">
                    Thưởng Vòng Quay XP Lên Cấp
                  </div>
                  <div className="text-xs font-bold mt-0.5">
                    {earnedBonusSpinResult
                      ? 'Đạt điểm cao! Tặng thêm +1 lượt Quay XP!'
                      : 'Đạt điểm cao hơn ở ván sau để nhận lượt Quay!'}
                  </div>
                </div>
                {earnedBonusSpinResult && onOpenSpin ? (
                  <button
                    type="button"
                    onClick={onOpenSpin}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 cursor-pointer"
                  >
                    +1 Lượt · Quay!
                  </button>
                ) : (
                  <Award className="w-6 h-6 text-slate-400 shrink-0" />
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => startGame(activeMode)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-black text-xs flex items-center gap-2 btn-3d-emerald cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi lại ván mới (Câu hỏi mới 100%)</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopyChallenge(score, activeMode)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-xs flex items-center gap-2 btn-3d-amber cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Khoe điểm &amp; Thách đấu bạn bè</span>
              </button>

              <button
                type="button"
                onClick={() => setPhase('lobby')}
                className="px-4 py-3 rounded-2xl border border-slate-300 dark:border-white/15 font-bold text-xs hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                Về sảnh chọn chế độ
              </button>
            </div>
          </div>
        )}

        {/* ==================== TOP 10 CAO THỦ LEADERBOARD & CHALLENGE BAR ==================== */}
        <div
          className={`p-4 sm:p-5 rounded-3xl border space-y-4 ${
            isDark
              ? 'bg-slate-900/75 border-white/[0.08]'
              : 'bg-white border-slate-200/75 shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black">Bảng Xếp Hạng Top 10 Cao Thủ</h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cập nhật điểm số &amp; huy hiệu thật sau mỗi ván chơi
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopyChallenge()}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Khoe điểm &amp; Thách đấu bạn bè</span>
            </button>
          </div>

          {loadingLeaderboard && leaderboard.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              Đang tải Bảng Xếp Hạng Top 10 Cao Thủ...
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Chưa có cao thủ nào ghi danh — hãy hoàn thành 1 ván chơi ở trên để lên Top 1 ngay nhé! 🏆
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.slice(0, 10).map((entry, idx) => {
                const rank = idx + 1;
                const medal =
                  rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
                return (
                  <div
                    key={entry.id}
                    className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                      rank === 1
                        ? isDark
                          ? 'bg-amber-500/12 border-amber-400/35'
                          : 'bg-amber-50/80 border-amber-200'
                        : isDark
                        ? 'bg-slate-950/60 border-white/[0.06]'
                        : 'bg-slate-50/75 border-slate-200/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-center font-black text-sm shrink-0">{medal}</span>
                      <img
                        src={
                          entry.avatar ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                            entry.playerName
                          )}`
                        }
                        alt={entry.playerName}
                        className="w-9 h-9 rounded-xl object-cover shrink-0 border border-white/20"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-black text-xs sm:text-sm truncate">
                            {entry.playerName}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-black">
                            Lv.{entry.level || 1}
                          </span>
                          {entry.badgeLabel && (
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                              {entry.badgeLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {MODE_LABELS[entry.mode as MinigameMode] || entry.mode} · {entry.subject} ({entry.grade})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-black tabular-nums shrink-0">
                      {entry.maxCombo > 1 && (
                        <span className="px-2 py-0.5 rounded-lg bg-rose-500/12 text-rose-500 text-[10px]">
                          Combo {entry.maxCombo}
                        </span>
                      )}
                      <span className="text-emerald-600 dark:text-emerald-400">
                        +{entry.xpEarned} XP
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
                        {entry.score.toLocaleString()} đ
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
