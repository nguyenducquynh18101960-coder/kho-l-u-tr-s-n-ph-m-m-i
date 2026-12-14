import { useSyncExternalStore } from 'react';
import {
  SPIN_MUSIC_CATALOG,
  SpinMusicTrack,
  LyricsLanguage,
  SingerVoiceId,
  SINGER_VOICE_OPTIONS,
  STORAGE_KEY_SELECTED_SPIN_TRACK,
  STORAGE_KEY_SPIN_LYRICS_LANG,
  getActiveMonthMusicInfo,
  getActiveSpinMusicTracks,
  getPresetStepMs,
  getTrackLyrics,
  playPresetSynthTick,
} from '../components/chatgpt/XpSpinMusicCatalog';

const STORAGE_KEY_SINGER_VOICE = 'max10_singer_voice_v1';

export interface GlobalMusicSnapshot {
  musicEnabled: boolean;
  musicMutedByUser: boolean;
  activeTrackId: string;
  singerVoice: SingerVoiceId;
  customMusicUrl: string | null;
  customMusicName: string;
  vocalLyricsEnabled: boolean;
  lyricsLanguage: LyricsLanguage;
  lyricLineIdx: number;
  zingUrlInput: string;
  zingEmbedUrl: string | null;
  zingEmbedMinimized: boolean;
  zingError: string | null;
  zingPortalLoaded: boolean;
  showZingPortalModal: boolean;
  youtubeInput: string;
  youtubeEmbedUrl: string | null;
  youtubeLabel: string;
  youtubeError: string | null;
  youtubeMinimized: boolean;
}

function getInitialTrackId(): string {
  const monthTracks = getActiveSpinMusicTracks();
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SELECTED_SPIN_TRACK);
    if (saved && SPIN_MUSIC_CATALOG.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return monthTracks[0]?.id || SPIN_MUSIC_CATALOG[0].id;
}

function getInitialLyricsLang(): LyricsLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SPIN_LYRICS_LANG);
    return saved === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

function getInitialSingerVoice(): SingerVoiceId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_SINGER_VOICE);
    if (
      saved === 'congb' ||
      saved === 'buitruonglinh' ||
      saved === 'quanghung' ||
      saved === 'rhyder' ||
      saved === 'duongdomic' ||
      saved === 'beat'
    ) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'congb';
}

class GlobalMusicEngine {
  private state: GlobalMusicSnapshot = {
    musicEnabled: false,
    musicMutedByUser: false,
    activeTrackId: getInitialTrackId(),
    singerVoice: getInitialSingerVoice(),
    customMusicUrl: null,
    customMusicName: '',
    vocalLyricsEnabled: false,
    lyricsLanguage: getInitialLyricsLang(),
    lyricLineIdx: 0,
    zingUrlInput: '',
    zingEmbedUrl: null,
    zingEmbedMinimized: false,
    zingError: null,
    zingPortalLoaded: false,
    showZingPortalModal: false,
    youtubeInput: '',
    youtubeEmbedUrl: null,
    youtubeLabel: '',
    youtubeError: null,
    youtubeMinimized: false,
  };

  private listeners = new Set<() => void>();
  private synthCtx: AudioContext | null = null;
  private synthTimer: number | null = null;
  private bgAudio: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private currentStep = 0;

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = (): GlobalMusicSnapshot => this.state;

  private setState(patch: Partial<GlobalMusicSnapshot>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  private ensureBgAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgAudio) {
      this.bgAudio = new Audio();
      this.bgAudio.loop = true;
    }
    return this.bgAudio;
  }

  public getActiveCatalogTrack(): SpinMusicTrack {
    const monthInfo = getActiveMonthMusicInfo();
    return (
      SPIN_MUSIC_CATALOG.find((t) => t.id === this.state.activeTrackId) ||
      monthInfo.tracks[0] ||
      SPIN_MUSIC_CATALOG[0]
    );
  }

  private speakLyricLine(line: string, langOverride?: LyricsLanguage) {
    if (
      !this.state.vocalLyricsEnabled ||
      this.state.singerVoice === 'beat' ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    const targetLang = langOverride ?? this.state.lyricsLanguage;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(line);
      utter.lang = targetLang === 'en' ? 'en-US' : 'vi-VN';
      const pitchMap: Record<SingerVoiceId, number> = {
        congb: 1.12,
        buitruonglinh: 0.88,
        quanghung: 1.06,
        rhyder: 0.96,
        duongdomic: 1.08,
        beat: 1.0,
      };
      const rateMap: Record<SingerVoiceId, number> = {
        congb: 1.02,
        buitruonglinh: 0.92,
        quanghung: 0.98,
        rhyder: 1.05,
        duongdomic: 0.96,
        beat: 1.0,
      };
      utter.rate = rateMap[this.state.singerVoice] ?? 0.98;
      utter.pitch = pitchMap[this.state.singerVoice] ?? 1.02;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis failures
    }
  }

  public stopSynthLoop() {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && this.state.vocalLyricsEnabled) {
      window.speechSynthesis.cancel();
    }
  }

  public startSynthLoop(trackOverride?: SpinMusicTrack, preserveStep = false) {
    this.stopSynthLoop();
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.synthCtx || this.synthCtx.state === 'closed') {
      this.synthCtx = new AudioCtx();
    }
    const ctx = this.synthCtx;
    const targetTrack = trackOverride || this.getActiveCatalogTrack();

    let step = preserveStep ? this.currentStep : 0;
    if (!preserveStep) {
      this.currentStep = 0;
      this.setState({ lyricLineIdx: 0 });
    }

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (this.synthCtx && this.synthCtx.state === 'running') {
            playPresetSynthTick(
              this.synthCtx,
              targetTrack.preset,
              step,
              targetTrack,
              this.state.singerVoice
            );
          }
        })
        .catch(() => {});
    }

    const initialLines = getTrackLyrics(targetTrack, this.state.lyricsLanguage);
    const startLineIdx = preserveStep
      ? Math.floor(step / 16) % Math.max(1, initialLines.length)
      : 0;
    if (initialLines[startLineIdx]) {
      this.speakLyricLine(initialLines[startLineIdx], this.state.lyricsLanguage);
    }

    const playStep = () => {
      if (!this.synthCtx || this.synthCtx.state === 'closed') return;
      this.currentStep = step;
      playPresetSynthTick(
        this.synthCtx,
        targetTrack.preset,
        step,
        targetTrack,
        this.state.singerVoice
      );
      const activeLines = getTrackLyrics(targetTrack, this.state.lyricsLanguage);
      if (step > 0 && step % 16 === 0 && activeLines.length > 0) {
        const nextLine = Math.floor(step / 16) % activeLines.length;
        this.setState({ lyricLineIdx: nextLine });
        this.speakLyricLine(activeLines[nextLine], this.state.lyricsLanguage);
      }
      step += 1;
    };

    playStep();
    this.synthTimer = window.setInterval(
      playStep,
      getPresetStepMs(targetTrack.preset, targetTrack.bpm)
    );
  }

  public changeSinger(singerKey: SingerVoiceId): string {
    try {
      localStorage.setItem(STORAGE_KEY_SINGER_VOICE, singerKey);
    } catch {
      // ignore
    }
    const voiceOpt = SINGER_VOICE_OPTIONS.find((v) => v.id === singerKey);
    const voiceLabel = voiceOpt?.label || singerKey;

    if (singerKey === 'beat' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    this.setState({ singerVoice: singerKey });

    const track = this.getActiveCatalogTrack();
    if (!this.state.musicEnabled) {
      this.setState({ musicMutedByUser: false });
      if (this.state.activeTrackId === 'custom-file' && this.state.customMusicUrl) {
        this.startBackgroundMusic();
      } else {
        this.setState({
          zingEmbedUrl: null,
          zingError: null,
          showZingPortalModal: false,
          zingPortalLoaded: false,
          youtubeEmbedUrl: null,
          youtubeError: null,
          musicEnabled: true,
        });
        this.startSynthLoop(track, false);
      }
    } else if (this.state.activeTrackId !== 'custom-file' && this.synthTimer === null) {
      // Resume loop preserving step if synth wasn't running
      this.startSynthLoop(track, true);
    } else if (this.state.vocalLyricsEnabled && singerKey !== 'beat') {
      const lines = getTrackLyrics(track, this.state.lyricsLanguage);
      const currentLine = lines[this.state.lyricLineIdx % Math.max(1, lines.length)];
      if (currentLine) {
        this.speakLyricLine(currentLine, this.state.lyricsLanguage);
      }
    }

    return singerKey === 'beat'
      ? `🥁 Đang phát Nhạc Beat không lời: ${track.title}`
      : `🎤 Đang phát giọng ${voiceLabel}: ${track.title}`;
  }

  public startBackgroundMusic() {
    this.setState({
      zingEmbedUrl: null,
      zingError: null,
      showZingPortalModal: false,
      zingPortalLoaded: false,
      youtubeEmbedUrl: null,
      youtubeError: null,
    });
    const audio = this.ensureBgAudio();
    if (this.state.activeTrackId === 'custom-file' && this.state.customMusicUrl && audio) {
      this.stopSynthLoop();
      if (audio.src !== this.state.customMusicUrl) {
        audio.src = this.state.customMusicUrl;
      }
      audio.play().catch(() => {});
    } else {
      if (audio) {
        audio.pause();
      }
      this.startSynthLoop(this.getActiveCatalogTrack());
    }
    this.setState({ musicEnabled: true });
  }

  public stopBackgroundMusic() {
    this.stopSynthLoop();
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
    this.setState({ musicEnabled: false });
  }

  public toggleMusic(): { enabled: boolean; statusText: string } {
    if (this.state.musicEnabled) {
      this.stopBackgroundMusic();
      this.setState({ musicMutedByUser: true });
      return { enabled: false, statusText: 'Đã tắt nhạc' };
    }
    this.setState({ musicMutedByUser: false });
    this.startBackgroundMusic();
    const track = this.getActiveCatalogTrack();
    return {
      enabled: true,
      statusText:
        this.state.activeTrackId === 'custom-file' && this.state.customMusicName
          ? `Đang phát: ${this.state.customMusicName}`
          : `Đang phát offline: ${track.title}`,
    };
  }

  public selectCatalogTrack(track: SpinMusicTrack): string {
    try {
      localStorage.setItem(STORAGE_KEY_SELECTED_SPIN_TRACK, track.id);
    } catch {
      // ignore
    }
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
    this.setState({
      zingEmbedUrl: null,
      zingError: null,
      showZingPortalModal: false,
      zingPortalLoaded: false,
      youtubeEmbedUrl: null,
      youtubeError: null,
      activeTrackId: track.id,
      lyricLineIdx: 0,
      musicMutedByUser: false,
      musicEnabled: true,
    });
    this.startSynthLoop(track);
    return `Đang phát offline: ${track.title} (${track.bpm} BPM)`;
  }

  public toggleSpaceMusic(): string {
    if (this.state.musicEnabled && this.state.activeTrackId === 'space-cosmic-ambient') {
      this.stopBackgroundMusic();
      this.setState({ musicMutedByUser: true });
      return 'Đã tắt Nhạc Vũ Trụ';
    }
    const spaceTrack = SPIN_MUSIC_CATALOG.find((t) => t.id === 'space-cosmic-ambient');
    if (spaceTrack) {
      return this.selectCatalogTrack(spaceTrack);
    }
    return '';
  }

  public switchNextTrack(): string {
    const playlist = getActiveMonthMusicInfo().tracks;
    if (playlist.length === 0) return '';
    const currentIdx = playlist.findIndex((t) => t.id === this.state.activeTrackId);
    const nextTrack = playlist[(currentIdx + 1) % playlist.length];
    return this.selectCatalogTrack(nextTrack);
  }

  public uploadCustomMusicFile(file: File): string {
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    this.customObjectUrl = nextUrl;
    this.stopSynthLoop();
    const audio = this.ensureBgAudio();
    if (audio) {
      audio.src = nextUrl;
      audio.play().catch(() => {});
    }
    this.setState({
      customMusicUrl: nextUrl,
      customMusicName: file.name,
      activeTrackId: 'custom-file',
      zingEmbedUrl: null,
      zingError: null,
      showZingPortalModal: false,
      zingPortalLoaded: false,
      youtubeEmbedUrl: null,
      youtubeLabel: '',
      youtubeError: null,
      musicMutedByUser: false,
      musicEnabled: true,
    });
    return `🔊 Đang phát file từ máy: ${file.name}`;
  }

  public setLyricsLanguage(lang: LyricsLanguage) {
    try {
      localStorage.setItem(STORAGE_KEY_SPIN_LYRICS_LANG, lang);
    } catch {
      // ignore
    }
    this.setState({ lyricsLanguage: lang });
    if (
      this.state.vocalLyricsEnabled &&
      this.state.musicEnabled &&
      this.state.activeTrackId !== 'custom-file'
    ) {
      const track = this.getActiveCatalogTrack();
      const lines = getTrackLyrics(track, lang);
      const currentLine = lines[this.state.lyricLineIdx % lines.length];
      if (currentLine) {
        this.speakLyricLine(currentLine, lang);
      }
    }
  }

  public setVocalLyricsEnabled(enabled: boolean) {
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setState({ vocalLyricsEnabled: enabled });
  }

  public toggleVocalLyrics() {
    this.setVocalLyricsEnabled(!this.state.vocalLyricsEnabled);
  }

  public getZingMp3Url(keyword = ''): string {
    const trimmed = keyword.trim();
    if (!trimmed || /^https?:\/\//i.test(trimmed)) {
      return 'https://zingmp3.vn';
    }
    return `https://zingmp3.vn/tim-kiem/tat-ca?q=${encodeURIComponent(trimmed)}`;
  }

  public setZingUrlInput(val: string) {
    this.setState({ zingUrlInput: val });
  }

  public setZingError(err: string | null) {
    this.setState({ zingError: err });
  }

  public setZingEmbedMinimized(minimized: boolean) {
    this.setState({ zingEmbedMinimized: minimized });
  }

  public closeZingEmbed() {
    this.setState({ zingEmbedUrl: null, zingEmbedMinimized: false });
  }

  public openZingPortal(): string {
    this.stopBackgroundMusic();
    this.setState({
      musicMutedByUser: true,
      zingEmbedUrl: null,
      zingError: null,
      youtubeEmbedUrl: null,
      youtubeError: null,
      zingPortalLoaded: true,
      showZingPortalModal: true,
    });
    return 'Đang mở cổng nghe nhạc Zing MP3 (vẫn chạy ngầm khi chat hoặc hỏi bài)';
  }

  public setShowZingPortalModal(show: boolean) {
    this.setState({ showZingPortalModal: show });
  }

  public closeStopZingPortal(): string {
    this.setState({ showZingPortalModal: false, zingPortalLoaded: false });
    return 'Đã tắt trình phát Zing MP3';
  }

  public playZingMp3(rawInput?: string): { ok: boolean; statusText?: string } {
    const raw = (rawInput ?? this.state.zingUrlInput).trim();
    if (!raw) {
      this.setState({
        zingError:
          'Vui lòng dán link bài hát hoặc playlist Zing MP3 (VD: https://zingmp3.vn/bai-hat/.../ZWxxxxxx.html)',
      });
      return { ok: false };
    }
    let embedUrl: string | null = null;
    if (/^https:\/\/zingmp3\.vn\/embed\/(song|playlist)\/[A-Z0-9]+/i.test(raw)) {
      embedUrl = raw.includes('?') ? raw : `${raw}?start=true`;
    } else {
      const idMatch =
        raw.match(/\/([A-Z0-9]{6,12})\.html(?:\?.*)?$/i) ||
        raw.match(/(?:bai-hat|album|playlist)\/[^/]+\/([A-Z0-9]{6,12})/i) ||
        raw.match(/\/(Z[A-Z0-9]{6,11})(?:\?.*)?$/i);
      if (idMatch && idMatch[1]) {
        const zingType =
          raw.includes('/album/') || raw.includes('/playlist/') ? 'playlist' : 'song';
        embedUrl = `https://zingmp3.vn/embed/${zingType}/${idMatch[1]}?start=true`;
      }
    }

    if (!embedUrl) {
      this.setState({
        zingError:
          'Link chưa đúng định dạng Zing MP3! Hãy copy link bài hát hoặc playlist trên web Zing MP3 (có đuôi .html).',
      });
      return { ok: false };
    }

    this.stopBackgroundMusic();
    this.setState({
      musicMutedByUser: true,
      showZingPortalModal: false,
      zingPortalLoaded: false,
      youtubeEmbedUrl: null,
      youtubeError: null,
      zingError: null,
      zingEmbedUrl: embedUrl,
      zingEmbedMinimized: false,
    });
    return {
      ok: true,
      statusText: 'Đang mở Trình Phát Zing MP3 (tiếp tục chạy khi sang Chat / Hỏi bài)!',
    };
  }

  public extractYouTubeVideoId(rawInput: string): string | null {
    const raw = rawInput.trim();
    if (!raw) return null;
    if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
    const match = raw.match(
      /(?:(?:m\.|www\.|music\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
    );
    return match ? match[1] : null;
  }

  public getYouTubeSearchUrl(keyword = ''): string {
    const trimmed = keyword.trim();
    if (!trimmed || /^https?:\/\//i.test(trimmed) || this.extractYouTubeVideoId(trimmed)) {
      return 'https://www.youtube.com';
    }
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(trimmed)}`;
  }

  public setYoutubeInput(val: string) {
    this.setState({ youtubeInput: val });
  }

  public setYoutubeMinimized(minimized: boolean) {
    this.setState({ youtubeMinimized: minimized });
  }

  public playYouTubeVoice(
    videoId: string,
    label: string,
    startSec?: number
  ): string {
    this.stopBackgroundMusic();
    const startParam = startSec && startSec > 0 ? `&start=${Math.floor(startSec)}` : '';
    const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1${startParam}`;
    this.setState({
      musicMutedByUser: true,
      zingEmbedUrl: null,
      zingError: null,
      showZingPortalModal: false,
      zingPortalLoaded: false,
      youtubeError: null,
      youtubeEmbedUrl: embedUrl,
      youtubeLabel: label,
      youtubeMinimized: false,
    });
    return `🔊 Đang phát: ${label}`;
  }

  public playYouTubeFromInput(rawInput?: string): { ok: boolean; statusText?: string } {
    const raw = (rawInput ?? this.state.youtubeInput).trim();
    const videoId = this.extractYouTubeVideoId(raw);
    if (!videoId) {
      this.setState({
        youtubeError:
          'Hãy dán liên kết YouTube hợp lệ (VD: https://www.youtube.com/watch?v=...) hoặc bấm "Tìm YouTube" để tìm bài rồi copy link dán vào đây.',
      });
      return { ok: false };
    }
    const status = this.playYouTubeVoice(videoId, `YouTube (${videoId})`, 0);
    return { ok: true, statusText: status };
  }

  public closeYouTube(): string {
    this.setState({
      youtubeEmbedUrl: null,
      youtubeLabel: '',
      youtubeError: null,
      youtubeMinimized: false,
    });
    return 'Đã tắt trình phát YouTube';
  }

  public stopAllMusic() {
    this.stopBackgroundMusic();
    this.setState({
      musicMutedByUser: true,
      zingEmbedUrl: null,
      zingEmbedMinimized: false,
      showZingPortalModal: false,
      zingPortalLoaded: false,
      youtubeEmbedUrl: null,
      youtubeLabel: '',
      youtubeMinimized: false,
    });
  }
}

export const globalMusicEngine = new GlobalMusicEngine();

export function useGlobalMusic(): GlobalMusicSnapshot {
  return useSyncExternalStore(
    globalMusicEngine.subscribe,
    globalMusicEngine.getSnapshot,
    globalMusicEngine.getSnapshot
  );
}
