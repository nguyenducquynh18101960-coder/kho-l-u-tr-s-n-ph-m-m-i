import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  Monitor,
  SwitchCamera,
  PenTool,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  Trash2,
  Smile,
  Eraser,
} from 'lucide-react';
import {
  LIVE_XP_GIFTS,
  LiveGiftEvent,
  LiveGiftOption,
  LivestreamComment,
  LivestreamRoom,
  formatRelativeTimeVi,
} from '../../data/tiktokHubStore';
import {
  APPEARANCE_UPDATED_EVENT,
  loadUserAppearance,
} from '../../utils/appearanceSync';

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
  onPinComment?: (roomId: string, commentId: string) => void;
  onDeleteComment?: (roomId: string, commentId: string) => void;
  onAskAi?: (prompt: string) => void;
  onNotify?: (msg: string) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  color: string;
}

type HostSourceMode = 'none' | 'screen' | 'camera' | 'whiteboard';

const REWARD_INTERVAL_SEC = 300; // 5 minutes
const QUICK_EMOJIS = ['🔥', '❤️', '👏', '🎉', '😍', '💯', '🧠', '✨', '👍', '😂'];
const BOARD_COLORS = ['#0f172a', '#2563eb', '#e11d48', '#059669', '#d97706', '#7c3aed'];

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
  currentUserName,
  currentUserXp,
  localStream,
  latestGiftEvent,
  onClose,
  onEndLive,
  onSendComment,
  onSendLike,
  onSendGift,
  onClaimLiveReward,
  onPinComment,
  onDeleteComment,
  onAskAi,
  onNotify,
}) => {
  const isHost = room.hostId === currentUserId;
  const rootModalRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const boardDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const overlayChatEndRef = useRef<HTMLDivElement | null>(null);
  const sideCommentsEndRef = useRef<HTMLDivElement | null>(null);
  const lastRewardBucketRef = useRef(0);

  // Sync latest Display Name & Name Color globally in real time (NO chat bubbles in LIVE)
  const [appearance, setAppearance] = useState(() => loadUserAppearance());
  useEffect(() => {
    const sync = () => setAppearance(loadUserAppearance());
    sync();
    window.addEventListener(APPEARANCE_UPDATED_EVENT, sync);
    return () => window.removeEventListener(APPEARANCE_UPDATED_EVENT, sync);
  }, []);

  // Multi-device host media state
  const [activeStream, setActiveStream] = useState<MediaStream | null>(localStream || null);
  const [ownedStream, setOwnedStream] = useState<MediaStream | null>(null);
  const [sourceMode, setSourceMode] = useState<HostSourceMode>(localStream ? 'camera' : 'none');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [camEnabled, setCamEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [viewerMuted, setViewerMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sourceError, setSourceError] = useState<string>('');

  // Whiteboard drawing state
  const [boardColor, setBoardColor] = useState('#2563eb');
  const [boardEraser, setBoardEraser] = useState(false);

  // Chat, emoji, hearts
  const [commentText, setCommentText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);

  // Live broadcast timer & +10 XP every 5 minutes progress
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - (room.startedAt || Date.now())) / 1000))
  );
  const [rewardFlash, setRewardFlash] = useState(false);

  // Gift Picker & FIFO Gift Animation Queue (3.5s each, pointer-events-none)
  const [showGiftPicker, setShowGiftPicker] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [sendingGiftId, setSendingGiftId] = useState<string | null>(null);
  const [giftQueue, setGiftQueue] = useState<LiveGiftEvent[]>([]);
  const [activeGiftBanner, setActiveGiftBanner] = useState<LiveGiftEvent | null>(null);
  const giftTimerRef = useRef<number | null>(null);
  const lastEnqueuedGiftIdRef = useRef<string | null>(null);

  const canDisplayScreenShare =
    typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getDisplayMedia === 'function';
  const canUseCamera =
    typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';

  // Clean up any stream we started inside the LIVE room on unmount
  useEffect(() => {
    return () => {
      if (ownedStream) {
        ownedStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [ownedStream]);

  // Attach incoming prop stream if host hasn't switched source manually
  useEffect(() => {
    if (localStream && !ownedStream) {
      setActiveStream(localStream);
      const trackLabel = localStream.getVideoTracks()[0]?.label?.toLowerCase() || '';
      const isScreen =
        trackLabel.includes('screen') ||
        trackLabel.includes('window') ||
        trackLabel.includes('tab') ||
        localStream.getVideoTracks()[0]?.contentHint === 'detail';
      setSourceMode(isScreen ? 'screen' : 'camera');
    }
  }, [localStream, ownedStream]);

  // Cross-device safe video playback (iOS Safari playsInline + muted fallback)
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !activeStream || sourceMode === 'whiteboard') return;
    videoEl.srcObject = activeStream;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise
        .then(() => setAutoplayBlocked(false))
        .catch(() => {
          if (!isHost) {
            videoEl.muted = true;
            setViewerMuted(true);
            setAutoplayBlocked(true);
            videoEl.play().catch(() => {});
          }
        });
    }
  }, [activeStream, sourceMode, isHost]);

  // Initialize crisp white board canvas whenever whiteboard mode opens
  useEffect(() => {
    if (sourceMode !== 'whiteboard') return;
    const canvas = boardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Subtle notebook grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 40; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }, [sourceMode]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Escape closes dialogs / exits fullscreen / closes room
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showEndConfirm) setShowEndConfirm(false);
      else if (showGiftPicker) setShowGiftPicker(false);
      else if (showEmojiPicker) setShowEmojiPicker(false);
      else onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showEndConfirm, showGiftPicker, showEmojiPicker, onClose]);

  useEffect(() => {
    overlayChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    sideCommentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room.comments.length]);

  // Timer tick every second
  useEffect(() => {
    const startMs = room.startedAt || Date.now();
    lastRewardBucketRef.current = Math.floor(
      Math.max(0, (Date.now() - startMs) / 1000) / REWARD_INTERVAL_SEC
    );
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

  const spawnHeart = useCallback(() => {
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
  }, []);

  const spawnHeartBurst = useCallback(
    (count: number) => {
      for (let i = 0; i < count; i++) {
        window.setTimeout(spawnHeart, i * 90);
      }
    },
    [spawnHeart]
  );

  // Enqueue incoming gift events cleanly (FIFO queue)
  useEffect(() => {
    if (!latestGiftEvent || latestGiftEvent.roomId !== room.id) return;
    if (lastEnqueuedGiftIdRef.current === latestGiftEvent.id) return;
    lastEnqueuedGiftIdRef.current = latestGiftEvent.id;
    setGiftQueue((prev) => [...prev.slice(-10), latestGiftEvent]);
  }, [latestGiftEvent, room.id]);

  // Drain FIFO gift queue sequentially (3.5s per banner)
  useEffect(() => {
    if (activeGiftBanner || giftQueue.length === 0) return;
    const [nextGift, ...rest] = giftQueue;
    setActiveGiftBanner(nextGift);
    setGiftQueue(rest);
    spawnHeartBurst(nextGift.xp >= 100 ? 10 : 6);
    if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
    giftTimerRef.current = window.setTimeout(() => {
      setActiveGiftBanner(null);
    }, 3500);
  }, [activeGiftBanner, giftQueue, spawnHeartBurst]);

  useEffect(() => {
    return () => {
      if (giftTimerRef.current) window.clearTimeout(giftTimerRef.current);
    };
  }, []);

  // Host Source Switchers
  const stopOwnedStream = () => {
    if (ownedStream) {
      ownedStream.getTracks().forEach((t) => t.stop());
      setOwnedStream(null);
    }
  };

  const handleStartScreenShare = async () => {
    setSourceError('');
    if (!canDisplayScreenShare) {
      setSourceError('Trình duyệt này không hỗ trợ chia sẻ màn hình. Bạn hãy chuyển sang Camera hoặc Bảng trắng nhé!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      stopOwnedStream();
      setOwnedStream(stream);
      setActiveStream(stream);
      setSourceMode('screen');
      setCamEnabled(true);
      onNotify?.('Đã bật Chia sẻ màn hình trực tiếp!');
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setSourceMode('whiteboard');
      });
    } catch {
      setSourceError('Bạn đã hủy chia sẻ màn hình hoặc thiết bị chưa cấp quyền.');
    }
  };

  const handleStartCamera = async (targetFacing: 'user' | 'environment' = facingMode) => {
    setSourceError('');
    if (!canUseCamera) {
      setSourceError('Thiết bị không hỗ trợ camera. Hãy bật Bảng trắng tương tác!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: targetFacing },
        audio: true,
      });
      stopOwnedStream();
      setOwnedStream(stream);
      setActiveStream(stream);
      setFacingMode(targetFacing);
      setSourceMode('camera');
      setCamEnabled(true);
      setMicEnabled(true);
      onNotify?.(
        targetFacing === 'environment'
          ? 'Đã bật Camera sau (soi vở bài tập)!'
          : 'Đã bật Camera trước!'
      );
    } catch {
      setSourceError('Không mở được camera/mic. Bạn có thể chuyển sang Bảng trắng tương tác để giảng bài!');
    }
  };

  const handleStartWhiteboard = async () => {
    setSourceError('');
    stopOwnedStream();
    setSourceMode('whiteboard');
    setCamEnabled(true);
    try {
      if (canUseCamera) {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setOwnedStream(audioStream);
        setActiveStream(audioStream);
        setMicEnabled(true);
      }
    } catch {
      // Whiteboard works cleanly even without mic permission
    }
    onNotify?.('Đã mở Bảng trắng tương tác!');
  };

  const handleFlipCamera = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    handleStartCamera(next);
  };

  const handleToggleCam = () => {
    if (!activeStream) return;
    activeStream.getVideoTracks().forEach((t) => {
      t.enabled = !camEnabled;
    });
    setCamEnabled((prev) => !prev);
  };

  const handleToggleMic = () => {
    if (!activeStream) return;
    activeStream.getAudioTracks().forEach((t) => {
      t.enabled = !micEnabled;
    });
    setMicEnabled((prev) => !prev);
  };

  const handleToggleMuteViewer = () => {
    const videoEl = videoRef.current;
    const next = !viewerMuted;
    setViewerMuted(next);
    setAutoplayBlocked(false);
    if (videoEl) {
      videoEl.muted = next;
      if (!next) videoEl.play().catch(() => {});
    }
  };

  const handleToggleFullscreen = () => {
    const el = rootModalRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Whiteboard Pointer Handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = boardCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onBoardDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isHost) return;
    boardDrawingRef.current = true;
    lastPointRef.current = getCanvasPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onBoardMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!boardDrawingRef.current || !isHost) return;
    const canvas = boardCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);
    const prev = lastPointRef.current || pt;
    ctx.strokeStyle = boardEraser ? '#ffffff' : boardColor;
    ctx.lineWidth = boardEraser ? 22 : 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const onBoardUp = () => {
    boardDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const clearWhiteboard = () => {
    const canvas = boardCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = 40; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 40; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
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
    setShowEmojiPicker(false);
  };

  const handleSendGiftClick = async (gift: LiveGiftOption) => {
    if (sendingGiftId) return;
    setSendingGiftId(gift.id);
    const ok = await onSendGift(room.id, gift);
    setSendingGiftId(null);
    if (ok) setShowGiftPicker(false);
  };

  const resolveDisplayName = (userId: string, fallbackName: string) =>
    userId === currentUserId ? appearance.displayNameOverride || currentUserName || fallbackName : fallbackName;

  const resolveNameColor = (userId: string, storedColor?: string) =>
    userId === currentUserId ? appearance.nameColor : storedColor || '#22d3ee';

  const hostColor = resolveNameColor(room.hostId, room.hostNameColor);
  const hostDisplayName = resolveDisplayName(room.hostId, room.hostName);

  const pinnedComment: LivestreamComment | undefined = room.comments.find(
    (c) => c.id === room.pinnedCommentId || c.pinned
  );

  const progressSec = elapsedSec % REWARD_INTERVAL_SEC;
  const progressPct = Math.min(100, Math.round((progressSec / REWARD_INTERVAL_SEC) * 100));
  const remainingSec = REWARD_INTERVAL_SEC - progressSec;
  const recentOverlayComments = room.comments.slice(-7);

  return (
    <div
      ref={rootModalRef}
      className="fixed inset-0 z-[10060] bg-[#04060d] flex items-center justify-center p-0 md:p-3"
    >
      <div className="relative w-full h-dvh md:h-[94dvh] md:max-w-6xl md:rounded-3xl overflow-hidden bg-gradient-to-b from-[#07101f] via-[#05070e] to-[#0a0616] md:border border-white/10 shadow-2xl flex flex-col md:flex-row">
        {/* Stage / Video / Whiteboard Surface */}
        <div className="relative flex-1 min-h-0 bg-[#05070e] overflow-hidden flex items-center justify-center">
          {sourceMode === 'whiteboard' ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-2 pt-20 pb-28 sm:pb-24">
              <div className="relative w-full h-full max-w-4xl rounded-2xl overflow-hidden bg-white shadow-2xl border border-slate-200 flex items-center justify-center">
                <canvas
                  ref={boardCanvasRef}
                  width={1280}
                  height={720}
                  onPointerDown={onBoardDown}
                  onPointerMove={onBoardMove}
                  onPointerUp={onBoardUp}
                  onPointerCancel={onBoardUp}
                  className="w-full h-full object-contain touch-none cursor-crosshair"
                />
                {isHost && (
                  <div className="absolute top-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-900/90 backdrop-blur-md border border-white/15 shadow-lg">
                    {BOARD_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          setBoardColor(hex);
                          setBoardEraser(false);
                        }}
                        className={`w-5 h-5 rounded-full cursor-pointer border-2 transition-transform ${
                          !boardEraser && boardColor === hex ? 'border-white scale-115' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label="Chọn màu bút"
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setBoardEraser((v) => !v)}
                      className={`p-1 rounded-full cursor-pointer ${
                        boardEraser ? 'bg-white text-slate-900' : 'text-white/80 hover:text-white'
                      }`}
                      title="Tẩy"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={clearWhiteboard}
                      className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                    >
                      Xóa bảng
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : activeStream && activeStream.getVideoTracks().length > 0 && camEnabled ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted={isHost ? true : viewerMuted}
              className={`w-full h-full object-contain bg-black ${
                sourceMode === 'camera' && facingMode === 'user' && isHost ? 'scale-x-[-1]' : ''
              }`}
            />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#071826] via-[#050814] to-[#1a0924]">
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
                      alt={hostDisplayName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-3xl font-black text-white">
                      {hostDisplayName.trim().slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <div className="relative z-10 inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 mb-2">
                <Radio className="w-4 h-4 text-pink-500 animate-pulse" />
                <span>{isHost ? 'Chọn nguồn phát bên dưới để bắt đầu giảng bài' : 'Đang xem phiên học trực tiếp'}</span>
              </div>
              <h2 className="relative z-10 font-display text-xl sm:text-2xl font-bold text-white max-w-md">
                {room.title}
              </h2>
              <p className="relative z-10 text-xs sm:text-sm text-slate-300 mt-1.5">
                Chủ phòng:{' '}
                <strong style={{ color: hostColor }}>{hostDisplayName}</strong> · {room.subjectTag}
              </p>

              {/* Host Quick Launch Sources (Desktop & Mobile/iPad friendly) */}
              {isHost && (
                <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 max-w-md">
                  {canDisplayScreenShare && (
                    <button
                      type="button"
                      onClick={handleStartScreenShare}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer shadow-lg"
                    >
                      <Monitor className="w-4 h-4" />
                      <span>Chia sẻ màn hình</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleStartCamera('environment')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shadow-lg"
                  >
                    <Video className="w-4 h-4" />
                    <span>Camera sau (soi vở)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartCamera('user')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer shadow-lg"
                  >
                    <SwitchCamera className="w-4 h-4" />
                    <span>Camera trước</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleStartWhiteboard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer shadow-lg"
                  >
                    <PenTool className="w-4 h-4" />
                    <span>Bảng trắng tương tác</span>
                  </button>
                </div>
              )}
              {sourceError && (
                <p className="relative z-10 mt-3 text-xs font-semibold text-amber-300 bg-black/50 px-3 py-1.5 rounded-xl max-w-sm">
                  {sourceError}
                </p>
              )}
            </div>
          )}

          {/* Top Scrim: Host Avatar + Live Color Name + LIVE badge | Viewer Count + Audio + Fullscreen + Close */}
          <div className="absolute top-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-b from-black/85 via-black/45 to-transparent flex flex-col gap-2 z-20 pointer-events-none">
            <div className="flex items-center justify-between gap-2 pointer-events-auto">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-[#ff2e93] to-[#00f0ff] shrink-0">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                    {room.hostAvatar ? (
                      <img
                        src={room.hostAvatar}
                        alt={hostDisplayName}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      hostDisplayName.trim().slice(0, 1).toUpperCase()
                    )}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-sm font-extrabold truncate drop-shadow"
                      style={{ color: hostColor }}
                    >
                      {hostDisplayName}
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#ff2e93] text-white text-[9.5px] font-bold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-200 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-mono text-amber-200">
                      <Clock className="w-3 h-3" />
                      {formatDuration(elapsedSec)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-bold text-white tabular-nums">
                  <Users className="w-3.5 h-3.5 text-cyan-300" />
                  {room.viewerIds.length}
                </span>

                {!isHost && (
                  <button
                    type="button"
                    onClick={handleToggleMuteViewer}
                    className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      viewerMuted || autoplayBlocked
                        ? 'bg-amber-500 text-slate-950 border-amber-200 animate-pulse'
                        : 'bg-black/60 text-white border-white/20 hover:bg-black/80'
                    }`}
                    title={viewerMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                    aria-label={viewerMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                  >
                    {viewerMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                  title={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
                  aria-label={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                {isHost && onEndLive && (
                  <button
                    type="button"
                    onClick={() => setShowEndConfirm(true)}
                    className="w-9 h-9 rounded-full bg-rose-600 hover:bg-rose-500 border border-rose-300/60 text-white shadow-[0_0_18px_rgba(244,63,94,0.55)] flex items-center justify-center cursor-pointer transition-all active:scale-90"
                    title="Tắt phòng LIVE"
                    aria-label="Tắt phòng LIVE"
                  >
                    <Power className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-950 border border-white shadow-lg flex items-center justify-center cursor-pointer transition-all active:scale-90"
                  title="Thoát LIVE"
                  aria-label="Thoát LIVE"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Viewer Autoplay Blocked Prominent Unmute Pill */}
            {!isHost && autoplayBlocked && (
              <button
                type="button"
                onClick={handleToggleMuteViewer}
                className="pointer-events-auto self-center inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer animate-bounce"
              >
                <Volume2 className="w-4 h-4" />
                <span>Chạm để Bật âm thanh LIVE</span>
              </button>
            )}

            {/* Compact 5-Minute (+10 XP) Host Reward Bar */}
            <div className="pointer-events-auto self-start max-w-[230px] w-full rounded-xl bg-black/50 backdrop-blur-md border border-amber-400/30 px-2.5 py-1 space-y-0.5">
              <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold">
                <span className="text-amber-200 flex items-center gap-1 truncate">
                  <Sparkles className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                  {isHost ? '+10 XP / 5 phút' : 'Thưởng chủ phòng'}
                </span>
                <span className="font-mono text-emerald-300 tabular-nums shrink-0">
                  -{formatDuration(remainingSec)}
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00f59b] via-[#00f0ff] to-amber-300 transition-all duration-700"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {rewardFlash && (
                <div className="text-[10px] font-extrabold text-[#00f59b] animate-pulse">
                  +10 XP đã cộng vào tài khoản!
                </div>
              )}
            </div>
          </div>

          {/* CENTER FIFO GIFT ANIMATION BANNER (3.5s each, pointer-events-none) */}
          {activeGiftBanner && (
            <div className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center justify-center animate-bounce">
              <div className="px-5 py-3.5 rounded-3xl bg-gradient-to-r from-amber-500/95 via-pink-600/95 to-violet-600/95 border-2 border-yellow-200 shadow-[0_0_45px_rgba(251,191,36,0.7)] text-center space-y-1 max-w-sm backdrop-blur-xl">
                <div className="text-4xl leading-none drop-shadow-md">{activeGiftBanner.giftEmoji}</div>
                <div className="text-xs font-extrabold text-amber-100">
                  {activeGiftBanner.senderName} vừa tặng {activeGiftBanner.giftName} (+{activeGiftBanner.xp} XP)
                </div>
                <p className="text-[11px] font-bold text-white/95 drop-shadow leading-snug">
                  {activeGiftBanner.message}
                </p>
                {giftQueue.length > 0 && (
                  <div className="text-[9.5px] font-bold text-yellow-200">
                    +{giftQueue.length} quà đang chờ hiển thị
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom-Left: Translucent Scrolling Chat Overlay (NO chat bubbles — live Display Name & Name Color!) */}
          <div className="absolute bottom-3 left-3 right-20 sm:right-24 z-20 flex flex-col gap-1.5 max-w-[380px]">
            {pinnedComment && (
              <div className="rounded-xl px-2.5 py-1.5 bg-amber-500/25 backdrop-blur-md border border-amber-300/60 text-[11px] text-amber-50 flex items-center justify-between gap-2">
                <div className="min-w-0 truncate">
                  <Pin className="w-3 h-3 inline mr-1 text-amber-300" />
                  <strong
                    style={{ color: resolveNameColor(pinnedComment.userId, pinnedComment.userNameColor) }}
                    className="mr-1"
                  >
                    {resolveDisplayName(pinnedComment.userId, pinnedComment.userName)}:
                  </strong>
                  <span>{pinnedComment.content}</span>
                </div>
                {isHost && onPinComment && (
                  <button
                    type="button"
                    onClick={() => onPinComment(room.id, pinnedComment.id)}
                    className="text-amber-200 hover:text-white cursor-pointer shrink-0"
                    title="Bỏ ghim"
                  >
                    <PinOff className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            <div className="max-h-36 overflow-y-auto space-y-1 pr-1 tt-no-scrollbar [mask-image:linear-gradient(to_bottom,transparent,black_20%,black)]">
              {recentOverlayComments.map((c) => {
                const isGiftMsg = c.content.startsWith('🎁');
                const cName = resolveDisplayName(c.userId, c.userName);
                const cColor = resolveNameColor(c.userId, c.userNameColor);
                return (
                  <div
                    key={c.id}
                    className={`group flex items-center gap-1.5 text-[11.5px] leading-snug w-fit max-w-full px-2.5 py-1 rounded-xl backdrop-blur-md ${
                      isGiftMsg
                        ? 'bg-gradient-to-r from-amber-500/40 to-pink-500/40 text-amber-50 font-bold'
                        : 'bg-black/45 text-white'
                    }`}
                  >
                    <div className="min-w-0 break-words">
                      {!isGiftMsg && (
                        <strong className="font-extrabold mr-1.5" style={{ color: cColor }}>
                          {cName}:
                        </strong>
                      )}
                      <span>{c.content}</span>
                    </div>
                    {isHost && (
                      <div className="flex items-center gap-1 shrink-0 opacity-80 hover:opacity-100">
                        {onPinComment && (
                          <button
                            type="button"
                            onClick={() => onPinComment(room.id, c.id)}
                            className="p-0.5 text-amber-300 hover:text-white cursor-pointer"
                            title="Ghim bình luận"
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                        )}
                        {onDeleteComment && (
                          <button
                            type="button"
                            onClick={() => onDeleteComment(room.id, c.id)}
                            className="p-0.5 text-rose-300 hover:text-white cursor-pointer"
                            title="Xóa bình luận"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={overlayChatEndRef} />
            </div>

            {/* Emoji Quick Bar */}
            {showEmojiPicker && (
              <div className="flex items-center gap-1 flex-wrap px-2 py-1.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/15">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setCommentText((t) => `${t}${em}`)}
                    className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center text-base cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            {/* Bottom Input Bar: Chat + Emoji + Gift (compact) */}
            <form
              onSubmit={handleCommentSubmit}
              className="flex items-center gap-1.5 p-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15"
            >
              <button
                type="button"
                onClick={() => setShowEmojiPicker((v) => !v)}
                className="w-7 h-7 rounded-full text-amber-300 hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Chọn emoji"
              >
                <Smile className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Bình luận trực tiếp..."
                className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder-slate-300 px-1 focus:outline-none"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center cursor-pointer shrink-0 active:scale-90 transition-transform"
                aria-label="Gửi bình luận"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Host Live Media Source Switcher Bar */}
            {isHost && (
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                {canDisplayScreenShare && (
                  <button
                    type="button"
                    onClick={handleStartScreenShare}
                    className={`h-8 px-2.5 rounded-full border text-[10.5px] font-bold flex items-center gap-1 cursor-pointer ${
                      sourceMode === 'screen'
                        ? 'bg-sky-600 border-sky-300 text-white'
                        : 'bg-black/60 border-white/20 text-white'
                    }`}
                    title="Chia sẻ màn hình"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Màn hình</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleStartCamera(facingMode)}
                  className={`h-8 px-2.5 rounded-full border text-[10.5px] font-bold flex items-center gap-1 cursor-pointer ${
                    sourceMode === 'camera'
                      ? 'bg-emerald-600 border-emerald-300 text-white'
                      : 'bg-black/60 border-white/20 text-white'
                  }`}
                  title="Bật camera"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Camera</span>
                </button>
                {sourceMode === 'camera' && (
                  <button
                    type="button"
                    onClick={handleFlipCamera}
                    className="h-8 w-8 rounded-full bg-black/60 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                    title="Đổi camera trước/sau"
                  >
                    <SwitchCamera className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStartWhiteboard}
                  className={`h-8 px-2.5 rounded-full border text-[10.5px] font-bold flex items-center gap-1 cursor-pointer ${
                    sourceMode === 'whiteboard'
                      ? 'bg-amber-500 border-amber-200 text-slate-950'
                      : 'bg-black/60 border-white/20 text-white'
                  }`}
                  title="Bảng trắng"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Bảng trắng</span>
                </button>
                {activeStream && sourceMode !== 'whiteboard' && (
                  <button
                    type="button"
                    onClick={handleToggleCam}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer ${
                      camEnabled
                        ? 'bg-black/60 border-white/20 text-white'
                        : 'bg-rose-600 border-rose-400 text-white'
                    }`}
                    aria-label="Bật/tắt hình ảnh"
                  >
                    {camEnabled ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                  </button>
                )}
                {activeStream && (
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer ${
                      micEnabled
                        ? 'bg-black/60 border-white/20 text-white'
                        : 'bg-rose-600 border-rose-400 text-white'
                    }`}
                    aria-label="Bật/tắt mic"
                  >
                    {micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                  </button>
                )}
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

          {/* Right Edge: Gift Box + Heart Button */}
          <div className="absolute bottom-3 right-3 z-20 flex flex-col items-end gap-2">
            {!isHost && (
              <button
                type="button"
                onClick={() => setShowGiftPicker((v) => !v)}
                className="inline-flex flex-col items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-rose-600 text-white border border-yellow-200/80 shadow-[0_0_20px_rgba(244,114,182,0.55)] cursor-pointer hover:scale-105 active:scale-90 transition-transform"
                title="Tặng quà quy đổi bằng XP"
                aria-label="Tặng quà XP"
              >
                <Gift className="w-5 h-5" />
                <span className="text-[8.5px] font-extrabold leading-tight">Quà XP</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLikeClick}
              className="inline-flex flex-col items-center justify-center w-12 h-12 rounded-full bg-black/60 hover:bg-pink-600/85 border border-white/25 text-white backdrop-blur-md cursor-pointer transition-all active:scale-90"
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
                    <span>Tặng quà cho {hostDisplayName}</span>
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    Số dư: <strong className="text-[#00f59b] font-mono tabular-nums">{currentUserXp.toLocaleString('vi-VN')} XP</strong>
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

        {/* Desktop Side Live Transcript (NO bubbles — crisp name color + host moderation) */}
        <div className="hidden md:flex w-[300px] h-full bg-[#090d16] border-l border-white/10 flex-col">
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
                  onAskAi(
                    `Mình đang xem livestream chủ đề "${room.title}" (${room.subjectTag}). Hãy tóm tắt nhanh kiến thức cốt lõi cần nhớ để học tốt buổi live này nhé!`
                  );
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
                const cName = resolveDisplayName(c.userId, c.userName);
                const cColor = resolveNameColor(c.userId, c.userNameColor);
                return (
                  <div
                    key={c.id}
                    className={`flex items-start justify-between gap-2 text-xs leading-relaxed ${
                      isGiftMsg
                        ? 'p-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-pink-500/20 border border-amber-300/40 text-amber-100 font-bold'
                        : c.id === room.pinnedCommentId || c.pinned
                        ? 'p-2 rounded-xl bg-amber-500/10 border border-amber-400/30'
                        : ''
                    }`}
                  >
                    <div className="min-w-0 break-words">
                      {!isGiftMsg && (
                        <strong className="font-extrabold mr-1.5" style={{ color: cColor }}>
                          {cName}
                        </strong>
                      )}
                      <span className="text-slate-100">{c.content}</span>
                    </div>
                    {isHost && (
                      <div className="flex items-center gap-1 shrink-0">
                        {onPinComment && (
                          <button
                            type="button"
                            onClick={() => onPinComment(room.id, c.id)}
                            className={`p-1 rounded hover:bg-white/10 cursor-pointer ${
                              c.id === room.pinnedCommentId || c.pinned ? 'text-amber-300' : 'text-slate-500 hover:text-amber-300'
                            }`}
                            title="Ghim bình luận"
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                        )}
                        {onDeleteComment && (
                          <button
                            type="button"
                            onClick={() => onDeleteComment(room.id, c.id)}
                            className="p-1 rounded hover:bg-white/10 text-slate-500 hover:text-rose-400 cursor-pointer"
                            title="Xóa bình luận"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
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
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#00f59b] to-[#00f0ff] text-[#050814] flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition-transform"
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
