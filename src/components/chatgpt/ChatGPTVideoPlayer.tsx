import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  Film,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Edit3,
  Check,
  Mic,
  Loader2,
} from 'lucide-react';
import { GeneratedVideoInfo } from '../../types';

interface ChatGPTVideoPlayerProps {
  video: GeneratedVideoInfo;
  isDark: boolean;
  onOpenVideoStudio?: () => void;
}

const AI_VOICE_OPTIONS = [
  { id: 'Kore', label: 'Kore (Nữ truyền cảm)' },
  { id: 'Zephyr', label: 'Zephyr (Nữ ấm áp)' },
  { id: 'Puck', label: 'Puck (Nam năng động)' },
  { id: 'Charon', label: 'Charon (Nam trầm ấm)' },
  { id: 'Fenrir', label: 'Fenrir (Nam rõ ràng)' },
] as const;

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number,
  scale: number,
  panX: number,
  panY: number,
  alpha: number
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = cw / ch;
  let drawW = cw;
  let drawH = ch;
  if (imgRatio > canvasRatio) {
    drawH = ch;
    drawW = ch * imgRatio;
  } else {
    drawW = cw;
    drawH = cw / imgRatio;
  }
  drawW *= scale;
  drawH *= scale;
  const x = (cw - drawW) / 2 + panX;
  const y = (ch - drawH) / 2 + panY;
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function renderSlideshowFrame(
  ctx: CanvasRenderingContext2D,
  cw: number,
  ch: number,
  loadedImages: HTMLImageElement[],
  subtitles: string[],
  elapsedSec: number,
  totalSec: number,
  accentColor?: string
) {
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, cw, ch);

  const count = loadedImages.length;
  if (count === 0) return;

  const safeTotal = Math.max(4, totalSec);
  const clamped = Math.max(0, Math.min(safeTotal, elapsedSec));
  const slideDuration = safeTotal / count;
  const rawIdx = Math.min(count - 1, Math.floor(clamped / slideDuration));
  const localTime = clamped - rawIdx * slideDuration;
  const localProgress = Math.max(0, Math.min(1, localTime / slideDuration));

  // Alternate smooth Ken Burns zoom/pan directions per slide
  const dir = rawIdx % 4;
  const ease = 0.5 - 0.5 * Math.cos(Math.PI * localProgress);
  const maxPanX = cw * 0.04;
  const maxPanY = ch * 0.035;

  let scale = 1.06;
  let panX = 0;
  let panY = 0;
  if (dir === 0) {
    scale = 1.02 + ease * 0.11;
    panX = -maxPanX * 0.5 + ease * maxPanX;
    panY = -maxPanY * 0.3 + ease * maxPanY * 0.4;
  } else if (dir === 1) {
    scale = 1.13 - ease * 0.1;
    panX = maxPanX * 0.5 - ease * maxPanX;
    panY = maxPanY * 0.3 - ease * maxPanY * 0.5;
  } else if (dir === 2) {
    scale = 1.03 + ease * 0.1;
    panX = maxPanX * 0.3 - ease * maxPanX * 0.6;
    panY = maxPanY * 0.4 - ease * maxPanY * 0.8;
  } else {
    scale = 1.12 - ease * 0.09;
    panX = -maxPanX * 0.3 + ease * maxPanX * 0.6;
    panY = -maxPanY * 0.2 + ease * maxPanY * 0.4;
  }

  const fadeWindow = Math.min(0.85, slideDuration * 0.24);
  const nextIdx = (rawIdx + 1) % count;
  let nextAlpha = 0;
  if (rawIdx < count - 1 && localTime > slideDuration - fadeWindow) {
    nextAlpha = Math.max(0, Math.min(1, (localTime - (slideDuration - fadeWindow)) / fadeWindow));
  }

  const curImg = loadedImages[rawIdx];
  if (curImg) {
    drawCoverImage(ctx, curImg, cw, ch, scale, panX, panY, 1 - nextAlpha * 0.25);
  }
  if (nextAlpha > 0 && loadedImages[nextIdx]) {
    drawCoverImage(ctx, loadedImages[nextIdx], cw, ch, 1.04, 0, 0, nextAlpha);
  }

  // Subtle top & bottom cinematic gradient scrims
  const topGrad = ctx.createLinearGradient(0, 0, 0, ch * 0.22);
  topGrad.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
  topGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, cw, ch * 0.22);

  const bottomGrad = ctx.createLinearGradient(0, ch * 0.58, 0, ch);
  bottomGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
  bottomGrad.addColorStop(0.55, 'rgba(2, 6, 23, 0.52)');
  bottomGrad.addColorStop(1, 'rgba(2, 6, 23, 0.88)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, ch * 0.58, cw, ch * 0.42);

  // Subtle accent border glow
  if (accentColor) {
    ctx.save();
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(4, cw * 0.006);
    ctx.strokeRect(0, 0, cw, ch);
    ctx.restore();
  }

  // Scene indicator dots at top-center
  const dotRadius = Math.max(3, Math.round(cw * 0.0055));
  const dotGap = dotRadius * 3.4;
  const totalDotsW = (count - 1) * dotGap;
  const startDotX = cw / 2 - totalDotsW / 2;
  const dotY = Math.round(ch * 0.048);
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(startDotX + i * dotGap, dotY, i === rawIdx ? dotRadius * 1.35 : dotRadius, 0, Math.PI * 2);
    ctx.fillStyle = i === rawIdx ? '#34d399' : 'rgba(255,255,255,0.42)';
    ctx.fill();
  }

  // Vietnamese Subtitle Pill at bottom
  const activeSub = (subtitles[rawIdx] || subtitles[0] || '').trim();
  if (activeSub) {
    const fontSize = Math.max(20, Math.round(cw * 0.034));
    ctx.font = `700 ${fontSize}px "Be Vietnam Pro", "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxTextW = cw * 0.84;
    const lines = wrapCanvasText(ctx, activeSub, maxTextW);
    const lineHeight = fontSize * 1.34;
    const boxH = lines.length * lineHeight + fontSize * 0.9;
    const maxLineW = lines.reduce((m, l) => Math.max(m, ctx.measureText(l).width), 0);
    const boxW = Math.min(cw * 0.92, maxLineW + fontSize * 1.6);
    const boxX = (cw - boxW) / 2;
    const boxY = ch - boxH - Math.round(ch * 0.065);

    ctx.save();
    drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 16);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 6;
    lines.forEach((line, idx) => {
      const ly = boxY + fontSize * 0.45 + lineHeight * (idx + 0.5);
      ctx.fillText(line, cw / 2, ly);
    });
    ctx.restore();
  }
}

export const ChatGPTVideoPlayer: React.FC<ChatGPTVideoPlayerProps> = ({
  video,
  isDark,
  onOpenVideoStudio,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showTranscript, setShowTranscript] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [isDownloadingVideo, setIsDownloadingVideo] = useState(false);
  const [exportPercent, setExportPercent] = useState<number>(0);

  // Editable narration content & Gemini AI Voice state
  const [editableScript, setEditableScript] = useState<string>(
    video.script || video.title || 'Xin chào các bạn! Hôm nay chúng ta hãy cùng khám phá chủ đề thú vị này nhé!'
  );
  const [draftScript, setDraftScript] = useState<string>(
    video.script || video.title || 'Xin chào các bạn! Hôm nay chúng ta hãy cùng khám phá chủ đề thú vị này nhé!'
  );
  const [isEditingScript, setIsEditingScript] = useState(false);
  const [selectedAiVoice, setSelectedAiVoice] = useState<string>('Kore');
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [isAiVoiceActive, setIsAiVoiceActive] = useState(false);

  const motionSpeed =
    typeof video.motionSpeed === 'number' && Number.isFinite(video.motionSpeed)
      ? Math.max(0.65, Math.min(1.75, video.motionSpeed))
      : 1;
  const duration = video.duration || 24;

  const isSlideshowMode = !video.videoUrl && Array.isArray(video.frames) && video.frames.length > 0;
  const frameUrls = useMemo(() => (Array.isArray(video.frames) ? video.frames : []), [video.frames]);

  const subtitleChunks = useMemo(() => {
    if (Array.isArray(video.subtitles) && video.subtitles.length > 0) {
      return video.subtitles;
    }
    const rawParts = (editableScript || '')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (rawParts.length === 0) return [video.topic || video.title || 'Max10 AI Video'];
    return rawParts;
  }, [video.subtitles, editableScript, video.topic, video.title]);

  const frameType = video.khungHinh || 'ngang';
  const canvasDims = useMemo(() => {
    if (frameType === 'doc') return { width: 720, height: 1280 };
    if (frameType === 'vuong') return { width: 720, height: 720 };
    return { width: 1280, height: 720 };
  }, [frameType]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedFramesRef = useRef<HTMLImageElement[]>([]);
  const [framesReadyCount, setFramesReadyCount] = useState(0);

  const timerRef = useRef<any>(null);
  const mouthTimerRef = useRef<any>(null);
  const rafRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const ttsCacheRef = useRef<Map<string, string>>(new Map());
  const videoElRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const next =
      video.script || video.title || 'Xin chào các bạn! Hôm nay chúng ta hãy cùng khám phá chủ đề thú vị này nhé!';
    setEditableScript(next);
    setDraftScript(next);
  }, [video.script, video.title]);

  // Preload slideshow frames for zero-flicker HTML5 Canvas playback & recording
  useEffect(() => {
    if (!isSlideshowMode) return;
    let cancelled = false;
    const imgs: HTMLImageElement[] = new Array(frameUrls.length);
    loadedFramesRef.current = imgs;
    setFramesReadyCount(0);

    frameUrls.forEach((src, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (cancelled) return;
        imgs[idx] = img;
        setFramesReadyCount((c) => c + 1);
      };
      img.onerror = () => {
        const fb = video.frameFallbacks?.[idx];
        if (fb && img.src !== fb) {
          img.src = fb;
        }
      };
      img.src = src;
    });

    return () => {
      cancelled = true;
    };
  }, [isSlideshowMode, frameUrls, video.frameFallbacks]);

  // Draw initial / static frame when paused or frames finish loading
  useEffect(() => {
    if (!isSlideshowMode || isPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const validImgs = loadedFramesRef.current.filter((im) => im && im.complete && im.naturalWidth > 0);
    if (validImgs.length > 0) {
      renderSlideshowFrame(
        ctx,
        canvasDims.width,
        canvasDims.height,
        validImgs,
        subtitleChunks,
        elapsedRef.current,
        duration,
        video.accentColor
      );
    }
  }, [isSlideshowMode, isPlaying, framesReadyCount, canvasDims, subtitleChunks, duration, video.accentColor]);

  // 60fps HTML5 Canvas Ken Burns + Crossfade animation loop while playing
  useEffect(() => {
    if (!isSlideshowMode || !isPlaying) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    let lastTick = performance.now();
    const tick = (now: number) => {
      const dt = ((now - lastTick) / 1000) * motionSpeed;
      lastTick = now;
      elapsedRef.current = Math.min(duration, elapsedRef.current + dt);

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const validImgs = loadedFramesRef.current.filter((im) => im && im.complete && im.naturalWidth > 0);
      if (ctx && validImgs.length > 0) {
        renderSlideshowFrame(
          ctx,
          canvasDims.width,
          canvasDims.height,
          validImgs,
          subtitleChunks,
          elapsedRef.current,
          duration,
          video.accentColor
        );
      }

      if (elapsedRef.current >= duration) {
        stopPlayback();
        setProgress(100);
        setCurrentTime(duration);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isSlideshowMode, isPlaying, motionSpeed, duration, canvasDims, subtitleChunks, video.accentColor]);

  // Stop playback when unmounting
  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  useEffect(() => {
    if (videoElRef.current) {
      videoElRef.current.playbackRate = motionSpeed;
      videoElRef.current.volume = isMuted ? 0 : volume;
      videoElRef.current.muted = isMuted || isAiVoiceActive;
    }
    if (ttsAudioRef.current) {
      ttsAudioRef.current.volume = isMuted ? 0 : volume;
      ttsAudioRef.current.muted = isMuted;
      ttsAudioRef.current.playbackRate = motionSpeed;
    }
  }, [motionSpeed, volume, isMuted, isAiVoiceActive]);

  const stopAiSpeechOnly = () => {
    setIsAiVoiceActive(false);
    setIsGeneratingTts(false);
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current.currentTime = 0;
      ttsAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const stopPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (mouthTimerRef.current) clearInterval(mouthTimerRef.current);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopAiSpeechOnly();
    setMouthOpen(false);
  };

  const playWebSpeechFallback = (textToRead: string, onComplete?: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || isMuted || volume === 0) {
      setIsAiVoiceActive(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'vi-VN';
    utterance.rate = motionSpeed;
    utterance.volume = volume;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const viVoice = voices.find((v) => v.lang.startsWith('vi') || v.name.includes('Vietnamese'));
    if (viVoice) {
      utterance.voice = viVoice;
    }

    setIsAiVoiceActive(true);
    utterance.onend = () => {
      setIsAiVoiceActive(false);
      if (onComplete) onComplete();
    };
    utterance.onerror = () => {
      setIsAiVoiceActive(false);
    };

    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const playGeminiAiVoice = async (textToRead: string, onComplete?: () => void) => {
    const clean = textToRead.trim();
    if (!clean || isMuted || volume === 0) return;

    stopAiSpeechOnly();
    const cacheKey = `${selectedAiVoice}::${clean}`;
    const cachedUrl = ttsCacheRef.current.get(cacheKey);

    const playAudioUrl = async (audioUrl: string) => {
      const audio = new Audio(audioUrl);
      audio.volume = isMuted ? 0 : volume;
      audio.playbackRate = motionSpeed;
      ttsAudioRef.current = audio;
      setIsAiVoiceActive(true);
      audio.onended = () => {
        setIsAiVoiceActive(false);
        if (onComplete) onComplete();
      };
      audio.onerror = () => {
        playWebSpeechFallback(clean, onComplete);
      };
      await audio.play();
    };

    if (cachedUrl) {
      try {
        await playAudioUrl(cachedUrl);
        return;
      } catch {
        // fallback below
      }
    }

    setIsGeneratingTts(true);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: clean,
          voice: selectedAiVoice,
        }),
      });
      const data = await res.json();
      setIsGeneratingTts(false);
      if (data?.success && data?.audioUrl) {
        ttsCacheRef.current.set(cacheKey, data.audioUrl);
        await playAudioUrl(data.audioUrl);
        return;
      }
    } catch {
      setIsGeneratingTts(false);
    }

    playWebSpeechFallback(clean, onComplete);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      if (progress >= 99 || elapsedRef.current >= duration - 0.2) {
        elapsedRef.current = 0;
        setCurrentTime(0);
        setProgress(0);
      }
      startPlayback();
    }
  };

  const startPlayback = (overrideText?: string) => {
    setIsPlaying(true);
    const textToRead = (overrideText ?? editableScript).trim() || video.title || 'Xin chào các bạn học sinh!';

    if (!isMuted && volume > 0) {
      playGeminiAiVoice(textToRead, () => {
        if (!isSlideshowMode) {
          stopPlayback();
          setProgress(100);
          setCurrentTime(duration);
        }
      });
    }

    if (mouthTimerRef.current) clearInterval(mouthTimerRef.current);
    const mouthIntervalMs = Math.max(85, Math.round(180 / motionSpeed));
    mouthTimerRef.current = setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, mouthIntervalMs);

    if (timerRef.current) clearInterval(timerRef.current);
    const startTime = Date.now() - elapsedRef.current * 1000;
    timerRef.current = setInterval(() => {
      const elapsed = isSlideshowMode
        ? elapsedRef.current
        : ((Date.now() - startTime) / 1000) * motionSpeed;
      if (elapsed >= duration) {
        stopPlayback();
        setProgress(100);
        setCurrentTime(duration);
      } else {
        if (!isSlideshowMode) elapsedRef.current = elapsed;
        setCurrentTime(Math.floor(elapsed));
        setProgress((elapsed / duration) * 100);
      }
    }, 150);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const nextSec = pct * duration;
    elapsedRef.current = nextSec;
    setCurrentTime(Math.floor(nextSec));
    setProgress(pct * 100);
    if (isSlideshowMode) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const validImgs = loadedFramesRef.current.filter((im) => im && im.complete && im.naturalWidth > 0);
      if (ctx && validImgs.length > 0) {
        renderSlideshowFrame(
          ctx,
          canvasDims.width,
          canvasDims.height,
          validImgs,
          subtitleChunks,
          nextSec,
          duration,
          video.accentColor
        );
      }
    }
  };

  const handleSaveAndSpeakEditedScript = () => {
    const cleaned = draftScript.trim();
    if (!cleaned) return;
    setEditableScript(cleaned);
    setIsEditingScript(false);

    if (video.videoUrl) {
      if (videoElRef.current) {
        videoElRef.current.muted = true;
        videoElRef.current.currentTime = 0;
        videoElRef.current.play().catch(() => {});
      }
      playGeminiAiVoice(cleaned);
    } else {
      elapsedRef.current = 0;
      setCurrentTime(0);
      setProgress(0);
      startPlayback(cleaned);
    }
  };

  const handleSpeakEditedMp4Voiceover = () => {
    if (isAiVoiceActive || isGeneratingTts) {
      stopAiSpeechOnly();
      return;
    }
    const text = (isEditingScript ? draftScript : editableScript).trim();
    if (!text) return;
    if (videoElRef.current) {
      videoElRef.current.muted = true;
      videoElRef.current.play().catch(() => {});
    }
    playGeminiAiVoice(text);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownloadVideoScript = () => {
    const content = `🎬 MAX10 AI - VIDEO BÀI GIẢNG\nChủ đề: ${video.topic || video.title}\nGiọng AI: ${selectedAiVoice}\nThời lượng: ${duration}s\n\n--- KỊCH BẢN THUYẾT MINH ---\n${editableScript || 'Không có kịch bản'}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `video-max10-${(video.topic || 'bai-giang').replace(/[^a-z0-9]/gi, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportSlideshowCanvasVideo = async (safeSlug: string): Promise<boolean> => {
    if (typeof MediaRecorder === 'undefined') return false;
    const validImgs = loadedFramesRef.current.filter((im) => im && im.complete && im.naturalWidth > 0);
    if (validImgs.length === 0) return false;

    const offscreen = document.createElement('canvas');
    offscreen.width = canvasDims.width;
    offscreen.height = canvasDims.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx || typeof offscreen.captureStream !== 'function') return false;

    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const selectedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const stream = offscreen.captureStream(30);
    const recorder = selectedMime
      ? new MediaRecorder(stream, { mimeType: selectedMime, videoBitsPerSecond: 2_500_000 })
      : new MediaRecorder(stream);

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const exportDurationSec = Math.max(8, Math.min(12, validImgs.length * 2.5));

    await new Promise<void>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: selectedMime || 'video/webm' });
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl;
        a.download = `${safeSlug}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(objUrl), 2500);
        resolve();
      };

      recorder.start(250);
      const startMs = performance.now();

      const step = (now: number) => {
        const elapsedSec = (now - startMs) / 1000;
        const pct = Math.min(99, Math.round((elapsedSec / exportDurationSec) * 100));
        setExportPercent(pct);

        renderSlideshowFrame(
          ctx,
          canvasDims.width,
          canvasDims.height,
          validImgs,
          subtitleChunks,
          elapsedSec,
          exportDurationSec,
          video.accentColor
        );

        if (elapsedSec < exportDurationSec) {
          requestAnimationFrame(step);
        } else {
          setExportPercent(100);
          setTimeout(() => {
            if (recorder.state !== 'inactive') recorder.stop();
          }, 120);
        }
      };

      requestAnimationFrame(step);
    });

    return true;
  };

  const handleDownloadMedia = async () => {
    if (isDownloadingVideo) return;
    setIsDownloadingVideo(true);
    setExportPercent(0);
    const safeSlug =
      (video.topic || video.title || 'max10-video')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'max10-video';

    try {
      // Tier 1: Direct MP4 download
      if (video.videoUrl) {
        const resp = await fetch(video.videoUrl);
        if (resp.ok) {
          const blob = await resp.blob();
          const objUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = objUrl;
          a.download = `${safeSlug}.mp4`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(objUrl);
          return;
        }
      }

      // Tier 2: Real WebM video export from HTML5 Canvas slideshow
      if (isSlideshowMode) {
        const exported = await exportSlideshowCanvasVideo(safeSlug);
        if (exported) return;
      }

      const mediaTarget = video.presenterAvatar || video.url;
      if (mediaTarget) {
        const resp = await fetch(mediaTarget);
        if (resp.ok) {
          const blob = await resp.blob();
          const objUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = objUrl;
          a.download = `${safeSlug}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(objUrl);
          return;
        }
      }
      handleDownloadVideoScript();
    } catch {
      handleDownloadVideoScript();
    } finally {
      setIsDownloadingVideo(false);
      setExportPercent(0);
    }
  };

  const containerWidthClass =
    frameType === 'doc'
      ? 'max-w-[300px]'
      : frameType === 'vuong'
      ? 'max-w-sm'
      : 'max-w-md';
  const aspectClass =
    frameType === 'doc'
      ? 'aspect-[9/16]'
      : frameType === 'vuong'
      ? 'aspect-square'
      : 'aspect-video';
  const frameBadgeLabel =
    frameType === 'doc'
      ? '9:16 Dọc'
      : frameType === 'vuong'
      ? '1:1 Vuông'
      : '16:9 Ngang';

  if (video.videoUrl) {
    return (
      <div
        className={`mt-3.5 rounded-2xl overflow-hidden border shadow-lg bg-black text-white w-full ${containerWidthClass} ${
          isDark ? 'border-white/10' : 'border-black/10'
        }`}
        style={video.accentColor ? { borderColor: video.accentColor } : undefined}
      >
        <div className="flex items-center justify-between px-3 py-2 bg-zinc-900 border-b border-zinc-800 text-xs">
          <div className="flex items-center gap-1.5 truncate">
            <Film className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="font-bold text-[11px] truncate text-zinc-200">
              {video.title || 'Video AI Max10'}
            </span>
          </div>
          <span className="text-[10px] text-rose-400 font-bold shrink-0">
            {frameBadgeLabel}{motionSpeed !== 1 ? ` · ${motionSpeed}x` : ''}
          </span>
        </div>

        <div className={`relative ${aspectClass} bg-black`}>
          <video
            ref={videoElRef}
            src={video.videoUrl}
            poster={video.presenterAvatar || video.url}
            controls
            playsInline
            className="w-full h-full object-contain"
          />
          <button
            type="button"
            onClick={handleDownloadMedia}
            disabled={isDownloadingVideo}
            className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/95 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-lg backdrop-blur-xs transition-colors cursor-pointer"
            title="Tải Video về máy"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isDownloadingVideo ? 'Đang tải...' : 'Tải Video về máy'}</span>
          </button>
        </div>

        {/* AI Voice & Editable Script Bar for MP4 Video */}
        <div className="p-3 bg-zinc-950 border-t border-zinc-800 space-y-2.5 text-[11px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <select
                value={selectedAiVoice}
                onChange={(e) => setSelectedAiVoice(e.target.value)}
                aria-label="Chọn giọng nói AI"
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-[10px] font-bold text-zinc-200 outline-none cursor-pointer"
              >
                {AI_VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSpeakEditedMp4Voiceover}
                disabled={isGeneratingTts}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer disabled:opacity-60"
              >
                {isGeneratingTts ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : isAiVoiceActive ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3" />
                )}
                <span>
                  {isGeneratingTts ? 'Đang tạo giọng...' : isAiVoiceActive ? 'Dừng giọng AI' : 'Đọc giọng AI'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDraftScript(editableScript);
                  setIsEditingScript(!isEditingScript);
                }}
                className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-[10px] flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3 h-3 text-amber-400" />
                <span>{isEditingScript ? 'Đóng sửa' : 'Đổi nội dung nói'}</span>
              </button>
            </div>
          </div>

          {isEditingScript ? (
            <div className="space-y-2">
              <textarea
                value={draftScript}
                onChange={(e) => setDraftScript(e.target.value)}
                rows={3}
                placeholder="Nhập nội dung mới để giọng AI đọc cho video..."
                className="w-full p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-[11px] leading-relaxed outline-none focus:border-emerald-500 resize-none"
              />
              <button
                type="button"
                onClick={handleSaveAndSpeakEditedScript}
                className="w-full py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Cập nhật &amp; Cho giọng AI nói ngay</span>
              </button>
            </div>
          ) : (
            editableScript && (
              <div className="text-zinc-300 leading-relaxed">
                <span className="font-bold text-zinc-400 mr-1.5">Lời thoại AI:</span>
                <span className="italic">&ldquo;{editableScript}&rdquo;</span>
              </div>
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mt-3.5 rounded-2xl overflow-hidden border shadow-lg bg-black text-white w-full transition-all select-none ${containerWidthClass} ${
        isDark ? 'border-white/10' : 'border-black/10'
      }`}
      style={video.accentColor ? { borderColor: video.accentColor } : undefined}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-zinc-900 border-b border-zinc-800 text-xs">
        <div className="flex items-center gap-1.5 truncate">
          <Film className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span className="font-bold text-[11px] truncate text-zinc-200">
            {video.title || 'Video Thuyết Trình AI'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-bold text-rose-400">
            {frameBadgeLabel}{motionSpeed !== 1 ? ` · ${motionSpeed}x` : ''}
          </span>
          <span className="text-[10px] text-zinc-400 font-mono">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Video Screen: Tier 2 HTML5 Canvas Dynamic Slideshow OR Talking Presenter Fallback */}
      <div className={`relative ${aspectClass} bg-zinc-950 flex items-center justify-center overflow-hidden group`}>
        {isSlideshowMode ? (
          <canvas
            ref={canvasRef}
            width={canvasDims.width}
            height={canvasDims.height}
            onClick={handleTogglePlay}
            className="w-full h-full object-cover cursor-pointer block"
          />
        ) : video.presenterAvatar || video.url ? (
          <img
            src={video.presenterAvatar || video.url}
            alt={video.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-transform ${
              isPlaying ? 'scale-[1.04]' : 'group-hover:scale-105'
            }`}
            style={{
              transitionDuration: `${Math.round(600 / motionSpeed)}ms`,
            }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-zinc-900 via-rose-950/40 to-zinc-900 flex items-center justify-center">
            <Film className="w-12 h-12 text-zinc-700" />
          </div>
        )}

        {!isSlideshowMode && (
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none"
            style={
              video.accentColor
                ? { boxShadow: `inset 0 0 60px ${video.accentColor}45` }
                : undefined
            }
          />
        )}

        {/* Top-Right Real Video Download Button */}
        <button
          type="button"
          onClick={handleDownloadMedia}
          disabled={isDownloadingVideo}
          className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/95 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-lg backdrop-blur-xs transition-colors cursor-pointer disabled:opacity-80"
          title="Tải Video về máy"
        >
          {isDownloadingVideo ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>
            {isDownloadingVideo
              ? exportPercent > 0
                ? `Đang xuất ${exportPercent}%`
                : 'Đang xuất video...'
              : 'Tải Video về máy'}
          </span>
        </button>

        {/* Animated Lip-Sync Mouth Indicator (only when not in canvas slideshow mode) */}
        {isPlaying && !isSlideshowMode && (
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center">
            <div
              className={`w-4 bg-rose-500/80 rounded-full transition-all duration-150 border border-white/40 shadow-lg ${
                mouthOpen ? 'h-3 scale-110' : 'h-1.5 scale-90'
              }`}
            />
            <div className="flex items-end gap-1 mt-2">
              <span className="w-1 bg-emerald-400 h-3 animate-pulse rounded-full" />
              <span className="w-1 bg-emerald-400 h-5 animate-pulse rounded-full" style={{ animationDelay: '0.15s' }} />
              <span className="w-1 bg-teal-300 h-2 animate-pulse rounded-full" style={{ animationDelay: '0.3s' }} />
              <span className="w-1 bg-emerald-400 h-4 animate-pulse rounded-full" style={{ animationDelay: '0.45s' }} />
              <span className="w-1 bg-emerald-400 h-3 animate-pulse rounded-full" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>
        )}

        {/* Center Play Button Overlay */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`absolute p-4 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white transition-all transform hover:scale-110 active:scale-95 shadow-xl cursor-pointer ${
            isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-95'
          }`}
          title={isPlaying ? 'Tạm dừng video' : 'Phát video với giọng AI'}
        >
          {isGeneratingTts ? (
            <Loader2 className="w-7 h-7 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-7 h-7 fill-white" />
          ) : (
            <Play className="w-7 h-7 fill-white translate-x-0.5" />
          )}
        </button>

        {/* Top Floating Label */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-[10px] text-zinc-200 border border-white/10 pointer-events-none">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>
            {isGeneratingTts
              ? 'Đang tạo giọng AI...'
              : isSlideshowMode
              ? `Video AI (${frameUrls.length} cảnh)`
              : 'Video AI Giọng Nói'}
          </span>
        </div>
      </div>

      {/* Interactive Progress Scrub Bar */}
      <div
        onClick={handleSeek}
        className="h-1.5 bg-zinc-800 relative cursor-pointer group"
        title="Bấm để tua video"
      >
        <div
          className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls Footer */}
      <div className="p-3 bg-zinc-900/95 flex flex-wrap items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title={isPlaying ? 'Tạm dừng' : 'Phát'}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
          </button>

          <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title={isMuted ? 'Bật âm thanh' : 'Tắt tiếng'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const nextVol = Number(e.target.value);
                setVolume(nextVol);
                setIsMuted(nextVol === 0);
              }}
              aria-label="Âm lượng"
              className="hidden sm:block w-14 accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setShowTranscript(true);
              setDraftScript(editableScript);
              setIsEditingScript(!isEditingScript);
            }}
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-[11px] cursor-pointer ${
              isEditingScript
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                : 'hover:bg-white/10 text-zinc-300 hover:text-white'
            }`}
            title="Chỉnh sửa nội dung giọng AI nói"
          >
            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
            <span>Đổi lời nói</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTranscript(!showTranscript)}
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-[11px] cursor-pointer ${
              showTranscript
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                : 'hover:bg-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Xem kịch bản & chọn giọng AI"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kịch bản</span>
            {showTranscript ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadVideoScript}
            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Tải kịch bản thuyết trình (.txt)"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {onOpenVideoStudio && (
            <button
              type="button"
              onClick={onOpenVideoStudio}
              className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
              title="Mở Studio Ảnh & Video AI"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mở Studio</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Transcript & AI Voice Editor Box */}
      {(showTranscript || isEditingScript) && (
        <div className="p-3 bg-zinc-950 border-t border-zinc-800 text-[11px] text-zinc-300 leading-relaxed text-left space-y-2.5 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-zinc-400 flex items-center gap-1 text-[10px] uppercase">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Nội dung &amp; Giọng nói AI:</span>
            </div>
            <select
              value={selectedAiVoice}
              onChange={(e) => setSelectedAiVoice(e.target.value)}
              aria-label="Chọn giọng nói AI"
              className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-[10px] font-bold text-zinc-200 outline-none cursor-pointer"
            >
              {AI_VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          {isEditingScript ? (
            <div className="space-y-2">
              <textarea
                value={draftScript}
                onChange={(e) => setDraftScript(e.target.value)}
                rows={3}
                placeholder="Nhập nội dung mới để giọng AI nói trong video..."
                className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-[11px] leading-relaxed outline-none focus:border-emerald-500 resize-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveAndSpeakEditedScript}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Lưu &amp; Phát giọng AI mới ngay</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftScript(editableScript);
                    setIsEditingScript(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-[11px] cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <p className="italic bg-zinc-900/60 p-2.5 rounded-xl border border-white/5">
              &ldquo;{editableScript}&rdquo;
            </p>
          )}
        </div>
      )}
    </div>
  );
};
