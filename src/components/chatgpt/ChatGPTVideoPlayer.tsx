import React, { useState, useEffect, useRef } from 'react';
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
  const duration = video.duration || 60;
  const timerRef = useRef<any>(null);
  const mouthTimerRef = useRef<any>(null);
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
      startPlayback();
    }
  };

  const startPlayback = (overrideText?: string) => {
    setIsPlaying(true);
    const textToRead = (overrideText ?? editableScript).trim() || video.title || 'Xin chào các bạn học sinh!';

    // 1. Play real Gemini AI voice (falls back to Web Speech API if offline)
    if (!isMuted && volume > 0) {
      playGeminiAiVoice(textToRead, () => {
        stopPlayback();
        setProgress(100);
        setCurrentTime(duration);
      });
    }

    // 2. Animate mouth lip-sync proportional to motionSpeed
    if (mouthTimerRef.current) clearInterval(mouthTimerRef.current);
    const mouthIntervalMs = Math.max(85, Math.round(180 / motionSpeed));
    mouthTimerRef.current = setInterval(() => {
      setMouthOpen((prev) => !prev);
    }, mouthIntervalMs);

    // 3. Update progress bar
    if (timerRef.current) clearInterval(timerRef.current);
    const startTime = Date.now() - currentTime * 1000;
    timerRef.current = setInterval(() => {
      const elapsed = ((Date.now() - startTime) / 1000) * motionSpeed;
      if (elapsed >= duration) {
        stopPlayback();
        setProgress(100);
        setCurrentTime(duration);
      } else {
        setCurrentTime(Math.floor(elapsed));
        setProgress((elapsed / duration) * 100);
      }
    }, 200);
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

  const handleDownloadMedia = async () => {
    if (isDownloadingVideo) return;
    setIsDownloadingVideo(true);
    const safeSlug =
      (video.topic || video.title || 'max10-video')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'max10-video';

    try {
      const mediaTarget = video.videoUrl || video.presenterAvatar || video.url;
      if (mediaTarget) {
        const resp = await fetch(mediaTarget);
        if (resp.ok) {
          const blob = await resp.blob();
          const objUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = objUrl;
          const ext = video.videoUrl || blob.type.includes('mp4') ? 'mp4' : 'png';
          a.download = `${safeSlug}.${ext}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(objUrl);
          setIsDownloadingVideo(false);
          return;
        }
      }
      handleDownloadVideoScript();
    } catch {
      handleDownloadVideoScript();
    } finally {
      setIsDownloadingVideo(false);
    }
  };

  const frameType = video.khungHinh || 'ngang';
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
            title="Tải video về máy"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isDownloadingVideo ? 'Đang tải...' : 'Tải xuống'}</span>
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

      {/* Video Screen with Presenter Avatar & Lip-Sync Animation */}
      <div className={`relative ${aspectClass} bg-zinc-950 flex items-center justify-center overflow-hidden group`}>
        {video.presenterAvatar || video.url ? (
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

        {/* Ambient Dark Overlay (plus optional accent color tint) */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none"
          style={
            video.accentColor
              ? { boxShadow: `inset 0 0 60px ${video.accentColor}45` }
              : undefined
          }
        />

        {/* Top-Right Download Button (Directly inside video frame) */}
        <button
          type="button"
          onClick={handleDownloadMedia}
          disabled={isDownloadingVideo}
          className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/95 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-lg backdrop-blur-xs transition-colors cursor-pointer"
          title="Tải xuống khung hình / video"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isDownloadingVideo ? 'Đang tải...' : 'Tải xuống'}</span>
        </button>

        {/* Animated Lip-Sync Mouth Indicator */}
        {isPlaying && (
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center">
            <div
              className={`w-4 bg-rose-500/80 rounded-full transition-all duration-150 border border-white/40 shadow-lg ${
                mouthOpen ? 'h-3 scale-110' : 'h-1.5 scale-90'
              }`}
            />
            {/* Audio Waveform Bars */}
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
            isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-95'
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
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-[10px] text-zinc-200 border border-white/10">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>{isGeneratingTts ? 'Đang tạo giọng AI...' : 'Video AI Giọng Nói'}</span>
        </div>
      </div>

      {/* Progress Scrub Bar */}
      <div className="h-1 bg-zinc-800 relative cursor-pointer group">
        <div
          className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 transition-all duration-200"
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
