import React, { useState } from 'react';
import {
  Music,
  Pause,
  Play,
  SkipForward,
  X,
  ExternalLink,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import { globalMusicEngine, useGlobalMusic } from '../../utils/globalMusicEngine';
import { getTrackLyrics, SINGER_VOICE_OPTIONS } from './XpSpinMusicCatalog';
import { MusicLibraryModal } from './MusicLibraryModal';
import type { MainTabId } from './Sidebar';

interface GlobalMusicPlayerHostProps {
  activeTab: MainTabId;
  isChatFullscreen: boolean;
  userName?: string;
  onGoToSpinTab?: () => void;
}

export const GlobalMusicPlayerHost: React.FC<GlobalMusicPlayerHostProps> = ({
  activeTab,
  isChatFullscreen,
  userName,
  onGoToSpinTab,
}) => {
  const music = useGlobalMusic();
  const [showQuickLibrary, setShowQuickLibrary] = useState(false);

  const activeTrack = globalMusicEngine.getActiveCatalogTrack();
  const activeSingers = activeTrack.supportedSingers?.length
    ? SINGER_VOICE_OPTIONS.filter((v) => activeTrack.supportedSingers!.includes(v.id))
    : SINGER_VOICE_OPTIONS;
  const lyrics = getTrackLyrics(activeTrack, music.lyricsLanguage);
  const currentLyric =
    music.activeTrackId === 'custom-file'
      ? music.customMusicName || 'Tệp nhạc tải lên'
      : lyrics[music.lyricLineIdx % Math.max(1, lyrics.length)] || '';

  const hasActiveAudio =
    music.musicEnabled ||
    music.zingPortalLoaded ||
    Boolean(music.zingEmbedUrl) ||
    Boolean(music.youtubeEmbedUrl);

  const trackLabel = music.zingPortalLoaded
    ? 'Zing MP3 (Đang phát)'
    : music.zingEmbedUrl
    ? 'Trình phát Zing MP3'
    : music.youtubeEmbedUrl
    ? music.youtubeLabel || 'Trình phát YouTube'
    : music.activeTrackId === 'custom-file' && music.customMusicName
    ? music.customMusicName
    : activeTrack.title;

  return (
    <>
      {/* Persistent Now-Playing Strip while user is chatting, asking homework, or studying */}
      {hasActiveAudio && activeTab !== 'spin' && !isChatFullscreen && (
        <div className="px-3 sm:px-4 py-1.5 bg-gradient-to-r from-slate-950 via-indigo-950 to-purple-950 border-b border-purple-500/35 text-white flex flex-wrap items-center justify-between gap-2 z-20 shadow-md">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-400 to-pink-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
              <Music className="w-3.5 h-3.5 animate-pulse" />
            </span>
            <div className="min-w-0 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-amber-300 truncate max-w-[180px] sm:max-w-[260px]">
                {trackLabel}
              </span>
              {music.musicEnabled && currentLyric && (
                <span className="hidden md:inline text-[11px] italic text-sky-200/90 truncate max-w-[340px]">
                  ♪ {currentLyric}
                </span>
              )}
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold whitespace-nowrap">
                Chạy xuyên suốt khi chat &amp; hỏi bài
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {music.zingPortalLoaded ? (
              <button
                type="button"
                onClick={() => globalMusicEngine.setShowZingPortalModal(true)}
                className="px-2.5 py-1 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-[11px] font-black cursor-pointer"
              >
                Mở Zing MP3
              </button>
            ) : music.zingEmbedUrl ? (
              <button
                type="button"
                onClick={() =>
                  globalMusicEngine.setZingEmbedMinimized(!music.zingEmbedMinimized)
                }
                className="px-2.5 py-1 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-[11px] font-black cursor-pointer"
              >
                {music.zingEmbedMinimized ? 'Hiện Zing MP3' : 'Thu gọn Zing'}
              </button>
            ) : music.youtubeEmbedUrl ? (
              <button
                type="button"
                onClick={() =>
                  globalMusicEngine.setYoutubeMinimized(!music.youtubeMinimized)
                }
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black cursor-pointer"
              >
                {music.youtubeMinimized ? 'Hiện YouTube' : 'Thu gọn YouTube'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => globalMusicEngine.toggleMusic()}
                  className="px-2.5 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/50 text-sky-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  {music.musicEnabled ? (
                    <>
                      <Pause className="w-3 h-3 shrink-0" />
                      <span>Tạm dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 shrink-0" />
                      <span>Phát</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => globalMusicEngine.switchNextTrack()}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <SkipForward className="w-3 h-3 shrink-0" />
                  <span>Đổi bài</span>
                </button>
                {music.activeTrackId !== 'custom-file' && (
                  <div className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-purple-500/15 border border-purple-400/35">
                    {activeSingers.map((voice) => {
                      const active = music.singerVoice === voice.id;
                      return (
                        <button
                          key={voice.id}
                          type="button"
                          onClick={() => globalMusicEngine.changeSinger(voice.id)}
                          title={`Đổi sang ${voice.label}`}
                          className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer transition-all ${
                            active
                              ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white font-black shadow'
                              : 'text-purple-200 hover:text-white font-semibold'
                          }`}
                        >
                          {voice.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setShowQuickLibrary(true)}
              className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-200 text-[11px] font-bold cursor-pointer"
            >
              Chọn nhạc
            </button>

            {onGoToSpinTab && (
              <button
                type="button"
                onClick={onGoToSpinTab}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600/40 hover:bg-purple-600/60 border border-purple-400/40 text-purple-100 text-[11px] font-bold cursor-pointer"
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Trạm XP</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => globalMusicEngine.stopAllMusic()}
              className="px-2 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 border border-rose-400/50 text-rose-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              title="Tắt hẳn nhạc nền"
            >
              <X className="w-3 h-3 shrink-0" />
              <span className="hidden sm:inline">Tắt</span>
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen floating pill so music remains controllable even in Fullscreen Chat */}
      {hasActiveAudio && activeTab !== 'spin' && isChatFullscreen && (
        <div className="fixed top-3 right-16 z-[95] px-3 py-1.5 rounded-full bg-slate-900/95 border border-purple-400/50 text-white shadow-xl flex items-center gap-2 backdrop-blur-md">
          <Music className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
          <span className="text-[11px] font-bold max-w-[140px] truncate">{trackLabel}</span>
          {!music.zingPortalLoaded && !music.zingEmbedUrl && (
            <button
              type="button"
              onClick={() => globalMusicEngine.switchNextTrack()}
              className="p-1 rounded-full bg-slate-800 hover:bg-slate-700 text-emerald-300 cursor-pointer"
              title="Đổi bài"
            >
              <SkipForward className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => globalMusicEngine.stopAllMusic()}
            className="p-1 rounded-full bg-rose-500/30 hover:bg-rose-500 text-white cursor-pointer"
            title="Tắt nhạc"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Persistent Zing MP3 Embed Player (never unmounts across Chat / Homework / Spin tabs) */}
      {music.zingEmbedUrl && (
        <div
          id="zing-player-box"
          className={
            music.zingEmbedMinimized
              ? 'hidden'
              : 'fixed bottom-20 right-4 z-[92] w-[300px] sm:w-[340px] rounded-2xl overflow-hidden border border-purple-500/60 bg-slate-950 shadow-2xl'
          }
        >
          <div className="px-3 py-1.5 bg-[#120822] border-b border-purple-800/60 flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-purple-200 truncate">
              🎧 Zing MP3 (Phát xuyên suốt)
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => globalMusicEngine.setZingEmbedMinimized(true)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                title="Thu gọn (vẫn phát nhạc ngầm)"
              >
                <Minimize2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => globalMusicEngine.closeZingEmbed()}
                className="p-1 rounded bg-rose-500/80 hover:bg-rose-500 text-white cursor-pointer"
                title="Đóng trình phát Zing MP3"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
          <iframe
            src={music.zingEmbedUrl}
            title="Trình phát nhạc Zing MP3"
            className="w-full h-[110px] border-0 bg-slate-950"
            scrolling="no"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        </div>
      )}

      {/* Persistent YouTube Multi-Voice Player (stays playing across Chat / Homework / Spin tabs) */}
      {music.youtubeEmbedUrl && (
        <div
          id="yt-global-player-box"
          className={
            music.youtubeMinimized
              ? 'hidden'
              : 'fixed bottom-20 right-4 z-[92] w-[300px] sm:w-[340px] rounded-2xl overflow-hidden border border-rose-500/60 bg-slate-950 shadow-2xl'
          }
        >
          <div className="px-3 py-1.5 bg-[#1a0814] border-b border-rose-800/60 flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-rose-200 truncate">
              🔊 Đang phát: {music.youtubeLabel || 'YouTube Đa Giọng'}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => globalMusicEngine.setYoutubeMinimized(true)}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                title="Thu gọn (vẫn phát nhạc ngầm)"
              >
                <Minimize2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => globalMusicEngine.closeYouTube()}
                className="p-1 rounded bg-rose-500/80 hover:bg-rose-500 text-white cursor-pointer"
                title="Đóng trình phát YouTube"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
          <iframe
            id="ytPlayer"
            src={music.youtubeEmbedUrl}
            title="Trình phát nhạc YouTube MAX10"
            className="w-full h-[175px] border-0 bg-black"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {music.youtubeEmbedUrl && music.youtubeMinimized && activeTab === 'spin' && (
        <button
          type="button"
          onClick={() => globalMusicEngine.setYoutubeMinimized(false)}
          className="fixed bottom-5 right-5 z-[92] px-3 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-xl flex items-center gap-1.5 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Hiện YouTube</span>
        </button>
      )}

      {/* Minimized floating button if Zing Embed is collapsed on the spin tab */}
      {music.zingEmbedUrl && music.zingEmbedMinimized && activeTab === 'spin' && (
        <button
          type="button"
          onClick={() => globalMusicEngine.setZingEmbedMinimized(false)}
          className="fixed bottom-5 right-5 z-[92] px-3 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-black shadow-xl flex items-center gap-1.5 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Hiện Zing MP3</span>
        </button>
      )}

      {/* Persistent Lazy-Loaded Zing MP3 Portal Modal (hidden via CSS so audio keeps playing across tabs) */}
      {music.zingPortalLoaded && (
        <div
          id="zing-modal"
          className={
            music.showZingPortalModal
              ? 'fixed inset-0 z-[10020] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5'
              : 'hidden'
          }
          onClick={() => globalMusicEngine.setShowZingPortalModal(false)}
        >
          <div
            className="w-full max-w-5xl h-[85vh] bg-[#170f23] rounded-2xl border border-purple-800/80 overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#120822] px-4 py-2.5 flex items-center justify-between gap-2 border-b border-purple-900/70">
              <span className="text-xs sm:text-sm font-bold text-purple-200 truncate">
                🎧 Trình phát Zing MP3 (Thu nhỏ cửa sổ này nhạc vẫn chạy khi chat &amp; hỏi bài)
              </span>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <a
                  href={globalMusicEngine.getZingMp3Url(music.zingUrlInput)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>Mở Tab mới</span>
                </a>
                <button
                  type="button"
                  onClick={() => globalMusicEngine.setShowZingPortalModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Thu nhỏ / Đóng
                </button>
                <button
                  type="button"
                  onClick={() => globalMusicEngine.closeStopZingPortal()}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition-colors"
                >
                  Tắt hẳn
                </button>
              </div>
            </div>
            <iframe
              id="zing-frame"
              title="Zing MP3 Player Portal"
              src="https://zingmp3.vn"
              className="w-full flex-1 border-0 bg-slate-950"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Quick Music Library Modal accessible directly while chatting or studying */}
      <MusicLibraryModal
        isOpen={showQuickLibrary}
        onClose={() => setShowQuickLibrary(false)}
        userName={userName}
        activeTrackId={music.activeTrackId}
        customMusicName={music.customMusicName}
        isMusicPlaying={music.musicEnabled}
        lyricsLanguage={music.lyricsLanguage}
        onChangeLyricsLanguage={(lang) => globalMusicEngine.setLyricsLanguage(lang)}
        onSelectTrack={(track) => globalMusicEngine.selectCatalogTrack(track)}
        onUploadCustomFile={(file) => globalMusicEngine.uploadCustomMusicFile(file)}
        onOpenZingPortal={() => globalMusicEngine.openZingPortal()}
      />
    </>
  );
};
