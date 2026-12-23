import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Users,
  Heart,
  Send,
  Radio,
  Sparkles,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Power,
  Gift,
  Clock,
} from 'lucide-react';
import {
  LIVE_XP_GIFTS,
  LiveGiftEvent,
  LiveGiftOption,
  LivestreamRoom,
  formatRelativeTimeVi,
} from '../../data/tiktokHubStore';

interface TikTokLivestreamModalProps {
  room: LivestreamRoom;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  currentUserXp: number;
  localStream?: MediaStream | null;
  latestGiftEvent?: LiveGiftEvent | null;
  onClose: () => void;
  onEndLive?: (roomId: string) => void;
  onSendComment: (roomId: string, content: string) => void;
  onSendLike: (roomId: string) => void;
  onSendGift: (roomId: string, gift: LiveGiftOption) => Promise<boolean>;
  onClaimLiveReward: (roomId: string) => void;
  onAskAi?: (prompt: string) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  color: string;
}

const REWARD_INTERVAL_SEC = 300; // 5 minutes

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const TikTokLivestreamModal: React.FC<TikTokLivestreamModalProps> = ({
  room,
  currentUserId,
  currentUserXp,
  localStream,
  latestGiftEvent,
  onClose,
  onEndLive,
  onSendComment,
  onSendLike,
  onSendGift,
  onClaimLiveReward,
  onAskAi,
}) => {
  const isHost = room.hostId === currentUserId;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayChatEndRef = useRef<HTMLDivElement | null>(null);
  const sideCommentsEndRef = useRef<HTMLDivElement | null>(null);
  const lastRewardBucketRef = useRef(0);

  const [commentText, setCommentText] = useState('');
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [camEnabled, setCamEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);

  // Live broadcast timer & +10 XP every 5 minutes progress
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - (room.startedAt || Date.now())) / 1000))
  );
  const [rewardFlash, setRewardFlash] = useState(false);

  // Gift Picker & Animated Gift Banner
  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [sendingGiftId, setSendingGiftId] = useState<string | null>(null);
  const [activeGiftBanner, setActiveGiftBanner] = useState<LiveGiftEvent | null>(null);
  const giftTimerRef = useRef<number | null>(null);

  // Allow Escape key to close gift picker, end-confirm dialog, or exit LIVE back to main screen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showEndConfirm) {
        setShowEndConfirm(false);
      } else if (showGiftPicker) {
        setShowGiftPicker(false);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showEndConfirm, showGiftPicker, onClose]);

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    overlayChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    sideCommentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room.comments.length]);

  // Timer tick every second
  useEffect(() => {
    const startMs = room.startedAt || Date.now();
    lastRewardBucketRef.current = Math.floor(Math.max(0, (Date.now() - startMs) / 1000) / REWARD_INTERVAL_SEC);
    const id = window.setInterval(() => {
      const nextSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      setElapsedSec(nextSec);

      if (isHost) {
        const bucket = Math.floor(nextSec / REWARD_INTERVAL_SEC);
        if (bucket > lastRewardBucketRef.current) {
          lastRewardBucketRef.current = bucket;
          onClaimLiveReward(room.id);
          setRewardFlash(true);
          window.setTimeout(() => setRewardFlash(false), 3200);
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [room.id, room.startedAt, isHost, onClaimLiveReward]);

  // Trigger dramatic center gift animation whenever a gift arrives
  useEffect(() => {
    if (!latestGiftEvent || latestGiftEvent.roomId !== room.id) return;
    setActiveGiftBanner(latestGiftEvent);
    spawnHeartBurst(latestGiftEvent.xp >= 100 ? 10 : 6);
    if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
    giftTimerRef.current = window.setTimeout(() => {
      setActiveGiftBanner(null);
    }, 3800);
    return () => {
      if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
    };
  }, [latestGiftEvent, room.id]);

  const spawnHeart = () => {
    const palette = ['#ff2e93', '#00f59b', '#00f0ff', '#fbbf24', '#c084fc'];
    const h: FloatingHeart = {
      id: Date.now() + Math.random(),
      x: Math.round((Math.random() - 0.5) * 76),
      color: palette[Math.floor(Math.random() * palette.length)],
    };
    setHearts((prev) => [...prev.slice(-20), h]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item.id !== h.id));
    }, 1900);
  };

  const spawnHeartBurst = (count: number) => {
    for (let i = 0; i < count; i++) {
      window.setTimeout(spawnHeart, i * 90);
    }
  };

  const handleToggleCam = () => {
    if (!localStream) return;
    localStream.getVideoTracks().forEach((t) => {
      t.enabled = !camEnabled;
    });
    setCamEnabled((prev) => !prev);
  };

  const handleToggleMic = () => {
    if (!localStream) return;
    localStream.getAudioTracks().forEach((t) => {
      t.enabled = !micEnabled;
    });
    setMicEnabled((prev) => !prev);
  };

  const handleLikeClick = () => {
    spawnHeart();
    onSendLike(room.id);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onSendComment(room.id, trimmed);
    setCommentText('');
  };

  const handleSendGiftClick = async (gift: LiveGiftOption) => {
    if (sendingGiftId) return;
    setSendingGiftId(gift.id);
    const ok = await onSendGift(room.id, gift);
    setSendingGiftId(null);
    if (ok) {
      setShowGiftPicker(false);
    }
  };

  const progressSec = elapsedSec % REWARD_INTERVAL_SEC;
  const progressPct = Math.min(100, Math.round((progressSec / REWARD_INTERVAL_SEC) * 100));
  const remainingSec = REWARD_INTERVAL_SEC - progressSec;
  const isScreenShare = Boolean(
    localStream &&
      (localStream.getVideoTracks()[0]?.label?.toLowerCase().includes('screen') ||
        localStream.getVideoTracks()[0]?.label?.toLowerCase().includes('window') ||
        localStream.getVideoTracks()[0]?.label?.toLowerCase().includes('tab') ||
        localStream.getVideoTracks()[0]?.contentHint === 'detail')
  );

  const recentOverlayComments = room.comments.slice(-6);

  return (
    <div className="fixed inset-0 z-[10060] bg-[#04060d] flex items-center justify-center p-0 md:p-4">
      <div className="relative w-full h-full md:max-w-5xl md:h-[92vh] md:rounded-3xl overflow-hidden bg-gradient-to-b from-[#07101f] via-[#05070e] to-[#0a0616] md:border border-white/10 shadow-2xl flex flex-col md:flex-row">
        {/* Stage / Video Surface */}
        <div className="relative flex-1 min-h-0 bg-[#05070e] overflow-hidden flex items-center justify-center">
          {localStream && camEnabled ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted={isHost}
              className={`w-full h-full object-cover ${isScreenShare ? '' : 'scale-x-[-1]'}`}
            />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#071826] via-[#050814] to-[#1a0924]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-pink-500/20 blur-3xl"
              />
              <div className="relative z-10 w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#ff2e93] via-[#00f0ff] to-[#00f59b] shadow-[0_0_32px_rgba(255,46,147,0.45)] mb-4">
                <div className="w-full h-full rounded-full bg-[#090d16] flex items-center justify-center overflow-hidden">
                  {room.hostAvatar ? (
                    <img
                      src={room.hostAvatar}
                      alt={room.hostName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-3xl font-black text-white">
                      {room.hostName.trim().slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <div className="relative z-10 inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 mb-2">
                <Radio className="w-4 h-4 text-pink-500 animate-pulse" />
                <span>{isHost ? 'Đang phát trực tiếp (Bảng học audio)' : 'Đang xem phiên học trực tiếp'}</span>
              </div>
              <h2 className="relative z-10 font-display text-2xl sm:text-3xl font-bold text-white max-w-md">
                {room.title}
              </h2>
              <p className="relative z-10 text-sm text-slate-300 mt-2">
                Chủ phòng: {room.hostName} · {room.subjectTag}
              </p>
            </div>
          )}

          {/* Top Scrim, Host Info, Timer & +10 XP / 5m Reward Progress */}
          <div className="absolute top-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex flex-col gap-2 z-20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-[#ff2e93] to-[#00f0ff] shrink-0">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                    {room.hostAvatar ? (
                      <img src={room.hostAvatar} alt={room.hostName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      room.hostName.trim().slice(0, 1).toUpperCase()
                    )}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white truncate">{room.hostName}</span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#ff2e93] text-white text-[9.5px] font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-200 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-cyan-300" />
                      {room.viewerIds.length}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-mono text-amber-200">
                      <Clock className="w-3 h-3" />
                      {formatDuration(elapsedSec)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isHost && onEndLive && (
                  <button
                    type="button"
                    onClick={() => setShowEndConfirm(true)}
                    className="w-10 h-10 rounded-full bg-rose-600 hover:bg-rose-500 border border-rose-300/60 text-white shadow-[0_0_18px_rgba(244,63,94,0.55)] flex items-center justify-center cursor-pointer transition-all active:scale-90"
                    title="Tắt phòng LIVE"
                    aria-label="Tắt phòng LIVE"
                  >
                    <Power className="w-5 h-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-950 border border-white shadow-[0_6px_20px_rgba(0,0,0,0.45)] flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  title="Thoát LIVE quay lại màn hình chính"
                  aria-label="Thoát LIVE quay lại màn hình chính"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Host 5-Minute (+10 XP) Progress Bar */}
            <div className="self-start max-w-[260px] w-full rounded-xl bg-black/55 backdrop-blur-md border border-amber-400/35 px-2.5 py-1.5 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                <span className="text-amber-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  {isHost ? 'Thưởng LIVE: +10 XP / 5 phút' : 'Chủ phòng nhận +10 XP / 5 phút'}
                </span>
                <span className="font-mono text-emerald-300 tabular-nums">
                  -{formatDuration(remainingSec)}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00f59b] via-[#00f0ff] to-amber-300 transition-all duration-700"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {rewardFlash && (
                <div className="text-[10.5px] font-extrabold text-[#00f59b] animate-pulse">
                  🎉 Chúc mừng! +10 XP đã cộng vào tài khoản!
                </div>
              )}
            </div>
          </div>

          {/* DRAMATIC CENTER GIFT ANIMATION BANNER */}
          {activeGiftBanner && (
            <div className="pointer-events-none fixed md:absolute inset-x-4 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center animate-bounce">
              <div className="px-5 py-3.5 rounded-3xl bg-gradient-to-r from-amber-500/95 via-pink-600/95 to-violet-600/95 border-2 border-yellow-200 shadow-[0_0_45px_rgba(251,191,36,0.7)] text-center space-y-1 max-w-md backdrop-blur-xl">
                <div className="text-4xl leading-none drop-shadow-md">{activeGiftBanner.giftEmoji}</div>
                <p className="text-xs sm:text-sm font-extrabold text-white drop-shadow leading-snug">
                  {activeGiftBanner.message}
                </p>
              </div>
            </div>
          )}

          {/* Bottom-Left: Translucent Scrolling Live Chat Overlay + Quick Input */}
          <div className="absolute bottom-3 left-3 right-24 sm:right-28 z-20 flex flex-col gap-2 max-w-[360px]">
            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1 tt-no-scrollbar [mask-image:linear-gradient(to_bottom,transparent,black_22%,black)]">
              {recentOverlayComments.map((c) => {
                const isGiftMsg = c.content.startsWith('🎁');
                return (
                  <div
                    key={c.id}
                    className={`rounded-2xl px-2.5 py-1.5 text-[11.5px] leading-snug backdrop-blur-md border w-fit max-w-full ${
                      isGiftMsg
                        ? 'bg-gradient-to-r from-amber-500/35 to-pink-500/35 border-amber-300/60 text-amber-50 font-bold'
                        : 'bg-black/45 border-white/10 text-white'
                    }`}
                  >
                    {!isGiftMsg && (
                      <span className="font-bold text-cyan-300 mr-1.5">{c.userName}:</span>
                    )}
                    <span className="break-words">{c.content}</span>
                  </div>
                );
              })}
              <div ref={overlayChatEndRef} />
            </div>

            <form
              onSubmit={handleCommentSubmit}
              className="flex items-center gap-1.5 p-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Bình luận trực tiếp..."
                className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder-slate-300 px-2.5 focus:outline-none"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center cursor-pointer shrink-0 active:scale-90 transition-transform"
                aria-label="Gửi bình luận"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Host Media Controls on mobile/compact */}
            {isHost && localStream && (
              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleToggleCam}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                    camEnabled
                      ? 'bg-black/55 border-white/20 text-white hover:bg-black/75'
                      : 'bg-rose-600 border-rose-400 text-white'
                  }`}
                  aria-label="Bật/tắt camera"
                >
                  {camEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                    micEnabled
                      ? 'bg-black/55 border-white/20 text-white hover:bg-black/75'
                      : 'bg-rose-600 border-rose-400 text-white'
                  }`}
                  aria-label="Bật/tắt mic"
                >
                  {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>

          {/* Floating Hearts Layer */}
          <div className="pointer-events-none absolute bottom-28 right-4 z-20 w-24 h-56">
            {hearts.map((h) => (
              <Heart
                key={h.id}
                className="w-7 h-7 absolute bottom-0 right-4 animate-tt-heart-float"
                style={{ '--hx': `${h.x}px`, color: h.color, fill: h.color } as React.CSSProperties}
              />
            ))}
          </div>

          {/* Bottom-Right: Gift Box (🎁 Tặng quà) + Heart Button */}
          <div className="absolute bottom-3 right-3 z-20 flex flex-col items-end gap-2">
            {!isHost && (
              <button
                type="button"
                onClick={() => setShowGiftPicker((v) => !v)}
                className="inline-flex flex-col items-center justify-center w-13 h-13 rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-rose-600 text-white border border-yellow-200/80 shadow-[0_0_20px_rgba(244,114,182,0.55)] cursor-pointer hover:scale-105 active:scale-90 transition-transform"
                title="Tặng quà quy đổi bằng XP"
                aria-label="Tặng quà XP"
              >
                <Gift className="w-5 h-5" />
                <span className="text-[9px] font-extrabold leading-tight">Tặng quà</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLikeClick}
              className="inline-flex flex-col items-center justify-center w-13 h-13 rounded-full bg-black/60 hover:bg-pink-600/85 border border-white/25 text-white backdrop-blur-md cursor-pointer transition-all active:scale-90"
              aria-label="Thả tim"
            >
              <Heart className="w-5 h-5 text-pink-400 fill-pink-400" />
              <span className="text-[10px] font-bold tabular-nums leading-tight">{room.likeCount}</span>
            </button>
          </div>

          {/* XP Gift Picker Drawer */}
          {showGiftPicker && !isHost && (
            <div className="absolute inset-x-3 bottom-20 z-30 rounded-3xl bg-[#0a1020]/95 backdrop-blur-xl border border-amber-400/45 p-4 shadow-2xl space-y-3 max-w-md ml-auto">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-amber-200 flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-pink-400" />
                    <span>Tặng quà cho {room.hostName}</span>
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    Số dư của bạn: <strong className="text-[#00f59b] font-mono tabular-nums">{currentUserXp.toLocaleString('vi-VN')} XP</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGiftPicker(false)}
                  className="w-7 h-7 rounded-full hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LIVE_XP_GIFTS.map((gift) => {
                  const canAfford = currentUserXp >= gift.xp;
                  const busy = sendingGiftId === gift.id;
                  return (
                    <button
                      key={gift.id}
                      type="button"
                      disabled={Boolean(sendingGiftId)}
                      onClick={() => handleSendGiftClick(gift)}
                      className={`p-2.5 rounded-2xl border text-center space-y-1 transition-all cursor-pointer active:scale-95 ${
                        canAfford
                          ? 'bg-white/[0.06] hover:bg-white/[0.12] border-white/15 hover:border-amber-300/70'
                          : 'bg-white/[0.02] border-white/10 opacity-55'
                      }`}
                    >
                      <div className="text-2xl leading-none">{gift.emoji}</div>
                      <div className="text-[11px] font-bold text-white leading-tight line-clamp-2">
                        {gift.name}
                      </div>
                      <div className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-mono text-[10px] font-extrabold tabular-nums">
                        {busy ? '...' : `${gift.xp} XP`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Desktop Side Live Chat Panel (optional wider transcript) */}
        <div className="hidden md:flex w-[310px] h-full bg-[#090d16] border-l border-white/10 flex-col">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">{room.title}</h3>
              <p className="text-[11px] text-slate-400">
                {room.subjectTag} · {formatRelativeTimeVi(room.startedAt)}
              </p>
            </div>
            {onAskAi && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAskAi(`Mình đang xem livestream chủ đề "${room.title}" (${room.subjectTag}). Hãy tóm tắt nhanh kiến thức cốt lõi cần nhớ để học tốt buổi live này nhé!`);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/25 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hỏi AI</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
            {room.comments.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400">
                <p>Chưa có bình luận trực tiếp nào.</p>
                <p className="mt-1 text-slate-500">Gửi câu hỏi hoặc tặng quà khích lệ chủ phòng nhé!</p>
              </div>
            ) : (
              room.comments.map((c) => {
                const isGiftMsg = c.content.startsWith('🎁');
                return (
                  <div
                    key={c.id}
                    className={`text-xs leading-relaxed ${
                      isGiftMsg
                        ? 'p-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-pink-500/20 border border-amber-300/40 text-amber-100 font-bold'
                        : ''
                    }`}
                  >
                    {!isGiftMsg && (
                      <span className="font-bold text-cyan-300 mr-1.5">{c.userName}</span>
                    )}
                    <span className="text-slate-100 break-words">{c.content}</span>
                  </div>
                );
              })
            )}
            <div ref={sideCommentsEndRef} />
          </div>

          <form
            onSubmit={handleCommentSubmit}
            className="p-3 border-t border-white/10 flex items-center gap-2 bg-[#060912]"
          >
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Gửi bình luận trực tiếp..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-full bg-white/[0.06] border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/60"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-transform"
              aria-label="Gửi bình luận"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
        {/* Host End-LIVE Confirmation Dialog */}
        {showEndConfirm && isHost && onEndLive && (
          <div
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowEndConfirm(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-[#0e1526] border border-white/15 p-5 text-center shadow-2xl space-y-4"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-400 flex items-center justify-center">
                <Power className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-white">Tắt phòng LIVE?</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Phiên phát trực tiếp này sẽ kết thúc với tất cả người xem.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Tiếp tục LIVE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEndConfirm(false);
                    onEndLive(room.id);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Tắt LIVE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
