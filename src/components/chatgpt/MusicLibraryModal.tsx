import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Search,
  Music,
  Play,
  Volume2,
  Upload,
  Check,
  Sparkles,
  Calendar,
  Flame,
  ExternalLink,
} from 'lucide-react';
import type { SubscriptionPlan } from './PricingUpgradeModal';
import {
  PHONK_FALLBACK_CATALOG,
  FEATURED_CUSTOM_TRACKS,
  SpinMusicTrack,
  LyricsLanguage,
  PhonkSubStyle,
  getActiveMonthMusicInfo,
  getTrackLyrics,
} from './XpSpinMusicCatalog';
import { globalMusicEngine, useGlobalMusic } from '../../utils/globalMusicEngine';

export interface MusicLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  isAdmin?: boolean;
  isPremium?: boolean;
  subscriptionPlan?: SubscriptionPlan;
  activeTrackId: string; // 'custom-file' or SpinMusicTrack.id
  customMusicName?: string;
  isMusicPlaying: boolean;
  lyricsLanguage?: LyricsLanguage;
  onChangeLyricsLanguage?: (lang: LyricsLanguage) => void;
  initialGenreFilter?: string;
  onSelectTrack: (track: SpinMusicTrack) => void;
  onUploadCustomFile: (file: File) => void;
  onOpenPricing?: (plan?: 'plus' | 'premium') => void;
  onOpenZingPortal?: () => void;
}

type LibraryTab = 'month' | 'featured' | 'phonk';
type PhonkFilter = 'all' | PhonkSubStyle;

const PHONK_STYLE_BADGE: Record<PhonkSubStyle, { label: string; className: string }> = {
  aura: {
    label: 'Phonk Aura',
    className: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200',
  },
  brasil: {
    label: 'Phonk Brasil',
    className: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
  },
  vietnam: {
    label: 'Phonk Vietnam',
    className: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
  },
};

const getZingMp3SearchUrl = (keyword = ''): string => {
  const trimmed = keyword.trim();
  return trimmed
    ? `https://zingmp3.vn/tim-kiem/tat-ca?q=${encodeURIComponent(trimmed)}`
    : 'https://zingmp3.vn';
};

export const MusicLibraryModal: React.FC<MusicLibraryModalProps> = ({
  isOpen,
  onClose,
  activeTrackId,
  customMusicName,
  isMusicPlaying,
  lyricsLanguage = 'vi',
  onChangeLyricsLanguage,
  initialGenreFilter = 'month',
  onSelectTrack,
  onUploadCustomFile,
  onOpenZingPortal,
}) => {
  const monthInfo = useMemo(() => getActiveMonthMusicInfo(), [isOpen]);
  const music = useGlobalMusic();

  const [activeTab, setActiveTab] = useState<LibraryTab>('month');
  const [phonkFilter, setPhonkFilter] = useState<PhonkFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [ytStatusNote, setYtStatusNote] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSearchQuery('');
    if (initialGenreFilter === 'featured') {
      setActiveTab('featured');
    } else if (initialGenreFilter === 'phonk' || monthInfo.mode === 'phonk') {
      setActiveTab(initialGenreFilter === 'phonk' ? 'phonk' : 'month');
    } else {
      setActiveTab('month');
    }
    setPhonkFilter('all');
  }, [isOpen, initialGenreFilter, monthInfo.mode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const showPhonkSubFilters = activeTab === 'phonk' || (activeTab === 'month' && monthInfo.mode === 'phonk');

  const combinedPhonkCatalog = useMemo(() => {
    const featuredPhonk = FEATURED_CUSTOM_TRACKS.filter((t) => t.preset === 'phonk');
    return [...featuredPhonk, ...PHONK_FALLBACK_CATALOG];
  }, []);

  const baseTracks = useMemo(() => {
    if (activeTab === 'featured') {
      return FEATURED_CUSTOM_TRACKS;
    }
    if (activeTab === 'phonk') {
      return combinedPhonkCatalog;
    }
    return monthInfo.tracks;
  }, [activeTab, monthInfo, combinedPhonkCatalog]);

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseTracks.filter((track) => {
      if (showPhonkSubFilters && phonkFilter !== 'all') {
        if (track.phonkStyle !== phonkFilter) return false;
      }
      if (!q) return true;
      const lyricsText = getTrackLyrics(track, lyricsLanguage).join(' ').toLowerCase();
      return (
        track.title.toLowerCase().includes(q) ||
        (track.artists && track.artists.toLowerCase().includes(q)) ||
        track.genre.toLowerCase().includes(q) ||
        track.description.toLowerCase().includes(q) ||
        (track.phonkStyleLabel && track.phonkStyleLabel.toLowerCase().includes(q)) ||
        lyricsText.includes(q)
      );
    });
  }, [baseTracks, showPhonkSubFilters, phonkFilter, searchQuery, lyricsLanguage]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg">
              <Music className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-white truncate">
                Nhạc Ngày Lễ Theo Tháng &amp; Phonk
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {monthInfo.mode === 'holiday'
                  ? `Tháng ${monthInfo.month}: Chỉ phát nhạc lễ (${monthInfo.holidayTitles.join(', ')}) · Không có lễ dùng Phonk`
                  : `Tháng ${monthInfo.month} không có ngày lễ · Tự động bật Phonk Aura, Phonk Brasil & Phonk Vietnam`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            {onOpenZingPortal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenZingPortal();
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap shadow"
              >
                🎧 Mở Zing MP3
              </button>
            )}
            <a
              href={getZingMp3SearchUrl(searchQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-purple-600/80 border border-purple-500/50 text-purple-200 hover:text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              title={
                searchQuery.trim()
                  ? `Tìm "${searchQuery.trim()}" trên Zing MP3 (Tab mới)`
                  : 'Mở Zing MP3 ở tab mới'
              }
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>Zing Tab mới</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ chọn nhạc"
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Tabs & Controls */}
        <div className="px-5 py-3.5 bg-slate-900/95 border-b border-slate-800 space-y-3">
          {/* Primary Tabs: Active Month vs Phonk Collection */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveTab('month')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  activeTab === 'month'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {monthInfo.mode === 'holiday'
                    ? `Nhạc Lễ Tháng ${monthInfo.month} (${monthInfo.tracks.length} bài)`
                    : `Phonk Tháng ${monthInfo.month} (${monthInfo.tracks.length} bài)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('featured')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  activeTab === 'featured'
                    ? 'bg-sky-400 text-slate-950 border-sky-300 shadow'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Say Hi · Phonk · Vũ Trụ ({FEATURED_CUSTOM_TRACKS.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('phonk')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  activeTab === 'phonk'
                    ? 'bg-fuchsia-500 text-white border-fuchsia-400 shadow'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>Kho Phonk ({combinedPhonkCatalog.length})</span>
              </button>
            </div>

            {/* Bilingual Lyrics Toggle + Custom MP3 */}
            <div className="flex items-center gap-2">
              {onChangeLyricsLanguage && (
                <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-800 border border-slate-700">
                  <button
                    type="button"
                    onClick={() => onChangeLyricsLanguage('vi')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      lyricsLanguage === 'vi'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Tiếng Việt
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLyricsLanguage('en')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      lyricsLanguage === 'en'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    English
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onUploadCustomFile(file);
                    onClose();
                  }
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Tải tệp nhạc MP3/WAV từ thiết bị"
              >
                <Upload className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Tải MP3</span>
              </button>
            </div>
          </div>

          {/* Search & Phonk Sub-style Chips */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm bài hát ngày lễ hoặc Phonk Aura, Brasil, Vietnam..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
              />
            </div>

            {showPhonkSubFilters && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: 'Tất cả Phonk' },
                    { id: 'aura', label: 'Phonk Aura' },
                    { id: 'brasil', label: 'Phonk Brasil' },
                    { id: 'vietnam', label: 'Phonk Vietnam' },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setPhonkFilter(chip.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer border ${
                      phonkFilter === chip.id
                        ? 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-200'
                        : 'bg-slate-800/90 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Month Policy Banner */}
          <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 text-slate-300 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                {activeTab === 'month' && monthInfo.mode === 'holiday'
                  ? `Đang phát nhạc lễ tháng ${monthInfo.month}: ${monthInfo.holidayTitles.join(', ')} cùng Hermosa — Tinh Hà Say Hi.`
                  : 'Bộ Phonk (Phonk Aura, Phonk Brasil, Phonk Vietnam) tự động bật khi tháng không có ngày lễ.'}
              </span>
            </div>
            {activeTrackId === 'custom-file' && customMusicName && (
              <span className="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-200 font-bold shrink-0 max-w-[160px] truncate">
                🔊 File: {customMusicName}
              </span>
            )}
          </div>

          {/* YouTube Search & Paste Link Player */}
          <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-purple-500/35 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-black text-purple-200">
                📺 Tìm trên YouTube &amp; Dán liên kết phát nhạc (chạy xuyên suốt khi chat)
              </span>
              {(ytStatusNote || music.youtubeEmbedUrl) && (
                <span className="text-[10px] font-bold text-emerald-300 truncate max-w-[260px]">
                  {ytStatusNote || `🔊 Đang phát: ${music.youtubeLabel || 'YouTube'}`}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
              <input
                type="text"
                value={music.youtubeInput}
                onChange={(e) => globalMusicEngine.setYoutubeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const res = globalMusicEngine.playYouTubeFromInput();
                    if (res.ok && res.statusText) setYtStatusNote(res.statusText);
                  }
                }}
                placeholder="Dán link YouTube (hoặc gõ tên bài hát để tìm)..."
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-rose-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => {
                  const res = globalMusicEngine.playYouTubeFromInput();
                  if (res.ok && res.statusText) setYtStatusNote(res.statusText);
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer shrink-0"
              >
                Phát YT
              </button>
              <a
                href={globalMusicEngine.getYouTubeSearchUrl(music.youtubeInput)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600/80 border border-rose-400/40 text-rose-100 text-xs font-black inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>Tìm trên YouTube</span>
              </a>
            </div>
            {music.youtubeError && (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold text-rose-300">{music.youtubeError}</p>
                {music.youtubeInput.trim() && !/^https?:\/\//i.test(music.youtubeInput.trim()) && (
                  <a
                    href={globalMusicEngine.getYouTubeSearchUrl(music.youtubeInput)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-200 hover:text-white underline"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span>Tìm &ldquo;{music.youtubeInput.trim()}&rdquo; trên YouTube (Tab mới)</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Track List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {filteredTracks.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Music className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-300">
                Không tìm thấy bài nhạc phù hợp trong kho offline
              </p>
              <p className="text-xs text-slate-500">
                Thử đổi từ khóa tìm kiếm, chuyển tab Phonk hoặc tìm trực tiếp trên Zing MP3.
              </p>
              <div className="pt-1">
                <a
                  href={getZingMp3SearchUrl(searchQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white text-xs font-black shadow"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {searchQuery.trim()
                      ? `Tìm "${searchQuery.trim()}" trên Zing MP3 (Tab mới)`
                      : 'Mở Zing MP3 (Tab mới)'}
                  </span>
                </a>
              </div>
            </div>
          ) : (
            filteredTracks.map((track) => {
              const isSelected = activeTrackId === track.id;
              const phonkBadge = track.phonkStyle ? PHONK_STYLE_BADGE[track.phonkStyle] : null;
              const previewLyric = getTrackLyrics(track, lyricsLanguage)[0] || '';

              return (
                <div
                  key={track.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-400/70 shadow-[0_0_24px_rgba(251,191,36,0.12)]'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-black text-white">{track.title}</h3>
                      {phonkBadge ? (
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-extrabold ${phonkBadge.className}`}
                        >
                          {phonkBadge.label}
                        </span>
                      ) : track.id === 'hermosa' ? (
                        <span className="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/50 text-sky-200 text-[10px] font-extrabold">
                          {track.genre}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 text-amber-200 text-[10px] font-extrabold">
                          {track.genre}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                        Offline 100% · {track.bpm} BPM
                      </span>
                    </div>

                    <p className="text-xs text-slate-400">
                      {track.artists || track.region} — {track.description}
                    </p>

                    {previewLyric && (
                      <p className="text-[11px] italic text-sky-300/90 line-clamp-1">
                        ♪ {previewLyric}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTrack(track);
                      onClose();
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'bg-slate-800 hover:bg-emerald-400 hover:text-slate-950 text-white border border-slate-700'
                    }`}
                  >
                    {isSelected ? (
                      isMusicPlaying ? (
                        <>
                          <Volume2 className="w-4 h-4 shrink-0" />
                          <span>Đang phát</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Đã chọn · Phát</span>
                        </>
                      )
                    ) : (
                      <>
                        <Play className="w-4 h-4 shrink-0" />
                        <span>Chọn &amp; Phát</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
