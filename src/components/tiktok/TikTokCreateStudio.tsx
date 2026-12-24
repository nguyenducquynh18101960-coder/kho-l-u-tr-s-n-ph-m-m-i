import React, { useEffect, useRef, useState } from 'react';
import {
  Type,
  Image as ImageIcon,
  Video,
  Radio,
  Sparkles,
  PenTool,
  Compass,
  Camera,
  Upload,
  Check,
  Send,
  X,
  StopCircle,
  Loader2,
  Palette,
  AlertCircle,
  HardDrive,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import {
  MEDIA_FILTER_PRESETS,
  SUBJECT_HASHTAGS,
  SavedSvgDiagram,
  TEXT_CARD_GRADIENTS,
  encodeSvgToDataUrl,
  getFilterCssById,
  loadSavedSvgDiagrams,
} from '../../data/tiktokHubStore';
import {
  MAX_MEDIA_SIZE_MB,
  compressImageBlobIfNeeded,
  formatBytesVi,
  validateMediaFile,
} from '../../utils/mediaIndexedDb';
import { DiagramCodeStudio } from '../DiagramCodeStudio';
import { StudyBoostHub } from '../StudyBoostHub';

export type StudioTopTab = 'post' | 'tutor' | 'svg' | 'boost';
export type PostComposeMode = 'text' | 'image' | 'video' | 'live';

interface TikTokCreateStudioProps {
  initialTopTab?: StudioTopTab;
  initialPostMode?: PostComposeMode;
  currentGrade: GradeLevel;
  currentUserName: string;
  onPublishPost: (payload: {
    type: 'text' | 'image' | 'video' | 'svg';
    content: string;
    gradientBg?: string;
    mediaUrl?: string;
    mediaBlob?: Blob;
    mediaFileName?: string;
    mediaSizeBytes?: number;
    mediaFilter?: string;
    overlayText?: string;
    overlayColor?: string;
    svgMarkup?: string;
    tags: string[];
    onUploadProgress?: (percent: number, stageLabel?: string) => void;
  }) => Promise<boolean>;
  onStartLive: (payload: {
    title: string;
    subjectTag: string;
    localStream: MediaStream | null;
  }) => Promise<void>;
  onOpenFullTutor: () => void;
  onNotify: (msg: string) => void;
  onClose?: () => void;
  renderTutorContent?: () => React.ReactNode;
}

const OVERLAY_COLORS = ['#00f59b', '#00f0ff', '#ff2e93', '#fbbf24', '#ffffff'];

export const TikTokCreateStudio: React.FC<TikTokCreateStudioProps> = ({
  initialTopTab = 'post',
  initialPostMode = 'text',
  currentGrade,
  currentUserName,
  onPublishPost,
  onStartLive,
  onOpenFullTutor,
  onNotify,
  onClose,
  renderTutorContent,
}) => {
  const [topTab, setTopTab] = useState<StudioTopTab>(initialTopTab);
  const [composeMode, setComposeMode] = useState<PostComposeMode>(initialPostMode);

  // Post composition fields
  const [caption, setCaption] = useState('');
  const [selectedGradient, setSelectedGradient] = useState(TEXT_CARD_GRADIENTS[0].css);
  const [selectedTags, setSelectedTags] = useState<string[]>(['#Toán9', '#MẹoHọcTập']);
  const [selectedFilter, setSelectedFilter] = useState('original');
  const [overlayText, setOverlayText] = useState('');
  const [overlayColor, setOverlayColor] = useState('#00f59b');

  // Attached media (stored as binary Blob + preview Blob URL — zero Base64 RAM spike)
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [mediaFileName, setMediaFileName] = useState<string>('');
  const [mediaSizeInfo, setMediaSizeInfo] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStage, setUploadStage] = useState<string>('');
  const [attachedSvg, setAttachedSvg] = useState<SavedSvgDiagram | null>(null);
  const [savedSvgs, setSavedSvgs] = useState<SavedSvgDiagram[]>(() => loadSavedSvgDiagrams());
  const [publishing, setPublishing] = useState(false);
  const previewBlobUrlRef = useRef<string | null>(null);

  const replacePreviewBlob = (blob: Blob | null, fileName = '', info = '') => {
    if (previewBlobUrlRef.current) {
      URL.revokeObjectURL(previewBlobUrlRef.current);
      previewBlobUrlRef.current = null;
    }
    setUploadError(null);
    if (!blob) {
      setMediaBlob(null);
      setMediaUrl('');
      setMediaFileName('');
      setMediaSizeInfo('');
      return;
    }
    const url = URL.createObjectURL(blob);
    previewBlobUrlRef.current = url;
    setMediaBlob(blob);
    setMediaUrl(url);
    setMediaFileName(fileName);
    setMediaSizeInfo(info || formatBytesVi(blob.size));
  };

  // Livestream fields
  const [liveTitle, setLiveTitle] = useState(`Học cùng ${currentUserName} · Ôn thi điểm 10`);
  const [liveTag, setLiveTag] = useState('#Toán9');
  const [startingLive, setStartingLive] = useState(false);

  // Live Camera / Video Recording
  const [cameraActive, setCameraActive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const activeStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncSvgs = () => setSavedSvgs(loadSavedSvgDiagrams());
    window.addEventListener('max10:svgs-updated', syncSvgs);
    return () => window.removeEventListener('max10:svgs-updated', syncSvgs);
  }, []);

  const stopCameraStream = (keepForLive = false) => {
    if (activeStreamRef.current && !keepForLive) {
      activeStreamRef.current.getTracks().forEach((t) => t.stop());
      activeStreamRef.current = null;
    }
    setCameraActive(false);
    setRecording(false);
  };

  useEffect(() => {
    return () => {
      if (activeStreamRef.current) {
        activeStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (previewBlobUrlRef.current) {
        URL.revokeObjectURL(previewBlobUrlRef.current);
        previewBlobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (videoPreviewRef.current && activeStreamRef.current) {
      videoPreviewRef.current.srcObject = activeStreamRef.current;
    }
  }, [cameraActive, composeMode]);

  const startCamera = async (withAudio = false) => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Trình duyệt này chưa hỗ trợ mở Camera trực tiếp. Bạn có thể tải tệp từ máy.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 720 }, height: { ideal: 1280 } },
        audio: withAudio,
      });
      activeStreamRef.current = stream;
      setCameraActive(true);
      replacePreviewBlob(null);
    } catch {
      setCameraError('Chưa được cấp quyền Camera/Micro. Bạn vẫn có thể tải ảnh/video hoặc phát Live audio!');
    }
  };

  const capturePhotoFromCamera = () => {
    const video = videoPreviewRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const vw = video.videoWidth || 720;
    const vh = video.videoHeight || 960;
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.filter = getFilterCssById(selectedFilter);
    ctx.drawImage(video, 0, 0, vw, vh);
    if (overlayText.trim()) {
      ctx.filter = 'none';
      const fontSize = Math.max(24, Math.round(vw * 0.055));
      ctx.font = `800 ${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      const y = Math.round(vh * 0.16);
      ctx.fillRect(vw * 0.08, y - fontSize, vw * 0.84, fontSize * 1.45);
      ctx.fillStyle = overlayColor;
      ctx.fillText(overlayText.trim(), vw / 2, y + fontSize * 0.08, vw * 0.8);
    }
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        replacePreviewBlob(blob, `camera-${Date.now()}.jpg`, formatBytesVi(blob.size));
        stopCameraStream();
        onNotify('Đã chụp ảnh bài tập! Bạn có thể chỉnh bộ lọc và đăng ngay.');
      },
      'image/jpeg',
      0.86
    );
  };

  const toggleVideoRecording = () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }
    if (!activeStreamRef.current) return;
    recordedChunksRef.current = [];
    try {
      const mr = new MediaRecorder(activeStreamRef.current, { mimeType: 'video/webm' });
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        replacePreviewBlob(blob, `quay-video-${Date.now()}.webm`, formatBytesVi(blob.size));
        stopCameraStream();
        onNotify(`Đã quay xong video (${formatBytesVi(blob.size)})! Sẵn sàng lưu vào IndexedDB.`);
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      onNotify('Thiết bị chưa hỗ trợ quay video trực tiếp. Hãy chọn tệp video từ máy.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const targetMode = composeMode === 'video' ? 'video' : 'image';
    const check = validateMediaFile(file, targetMode);
    if ('error' in check) {
      setUploadError(check.error);
      onNotify(check.error);
      return;
    }

    stopCameraStream();
    setAttachedSvg(null);
    setUploadProgress(0);
    setUploadStage('');
    replacePreviewBlob(file, file.name, formatBytesVi(file.size));
    onNotify(`Đã chọn ${file.name} (${formatBytesVi(file.size)}) — hỗ trợ tối đa ${MAX_MEDIA_SIZE_MB}MB.`);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 5)
    );
  };

  const handlePublish = async () => {
    if (publishing) return;
    if (!caption.trim() && !mediaBlob && !mediaUrl && !attachedSvg) {
      onNotify('Hãy nhập nội dung, chọn ảnh/video hoặc đính kèm sơ đồ SVG trước khi đăng.');
      return;
    }

    setPublishing(true);
    setUploadError(null);
    setUploadProgress(0);
    setUploadStage('');
    try {
      if (attachedSvg) {
        const ok = await onPublishPost({
          type: 'svg',
          content: caption.trim() || attachedSvg.title,
          svgMarkup: attachedSvg.svgMarkup,
          tags: selectedTags,
        });
        if (ok) {
          setCaption('');
          setAttachedSvg(null);
          onClose?.();
        }
        return;
      }

      if (composeMode === 'image' && mediaBlob) {
        setUploadProgress(8);
        setUploadStage('Đang tối ưu & nén nhẹ ảnh...');
        const filterCss = selectedFilter !== 'original' ? getFilterCssById(selectedFilter) : undefined;
        const optimized = await compressImageBlobIfNeeded(mediaBlob, {
          fileName: mediaFileName,
          filterCss,
          overlayText: overlayText.trim() || undefined,
          overlayColor,
          maxDimension: 1600,
          quality: 0.84,
        });

        if (optimized.compressed) {
          setMediaSizeInfo(`${formatBytesVi(optimized.originalSize)} → ${formatBytesVi(optimized.finalSize)}`);
        }

        setUploadProgress(22);
        setUploadStage('Đang lưu ảnh vào bộ nhớ IndexedDB...');
        const ok = await onPublishPost({
          type: 'image',
          content: caption.trim(),
          mediaBlob: optimized.blob,
          mediaFileName: mediaFileName || `anh-hoc-tap-${Date.now()}.jpg`,
          mediaSizeBytes: optimized.finalSize,
          mediaFilter: 'original',
          tags: selectedTags,
          onUploadProgress: (pct, stage) => {
            setUploadProgress(Math.max(22, Math.min(100, pct)));
            if (stage) setUploadStage(stage);
          },
        });
        if (ok) {
          setUploadProgress(100);
          setUploadStage('Hoàn tất 100%!');
          setCaption('');
          replacePreviewBlob(null);
          setOverlayText('');
          setSelectedFilter('original');
          onClose?.();
        }
        return;
      }

      if (composeMode === 'video' && mediaBlob) {
        setUploadProgress(5);
        setUploadStage('Đang lưu video vào IndexedDB...');
        const ok = await onPublishPost({
          type: 'video',
          content: caption.trim(),
          mediaBlob,
          mediaFileName: mediaFileName || `video-hoc-tap-${Date.now()}.mp4`,
          mediaSizeBytes: mediaBlob.size,
          mediaFilter: selectedFilter,
          overlayText: overlayText.trim() || undefined,
          overlayColor,
          tags: selectedTags,
          onUploadProgress: (pct, stage) => {
            setUploadProgress(Math.max(5, Math.min(100, pct)));
            if (stage) setUploadStage(stage);
          },
        });
        if (ok) {
          setUploadProgress(100);
          setUploadStage('Hoàn tất 100%!');
          setCaption('');
          replacePreviewBlob(null);
          setOverlayText('');
          onClose?.();
        }
        return;
      }

      const ok = await onPublishPost({
        type: 'text',
        content: caption.trim(),
        gradientBg: selectedGradient,
        tags: selectedTags,
      });
      if (ok) {
        setCaption('');
        onClose?.();
      }
    } finally {
      setPublishing(false);
    }
  };

  const handleGoLive = async () => {
    if (startingLive) return;
    setStartingLive(true);
    try {
      const stream = activeStreamRef.current;
      activeStreamRef.current = null;
      setCameraActive(false);
      await onStartLive({
        title: liveTitle.trim() || `Học trực tiếp cùng ${currentUserName}`,
        subjectTag: liveTag,
        localStream: stream,
      });
    } finally {
      setStartingLive(false);
    }
  };

  const activeFilterCss = getFilterCssById(selectedFilter);

  return (
    <div className="w-full h-full flex flex-col bg-[#f8fafc] text-slate-900 overflow-hidden pb-[64px] md:pb-0">
      {/* Top Studio Mode Navigation (Light Mode) */}
      <div className="shrink-0 px-3 sm:px-6 py-3 border-b border-slate-200 bg-white/95 backdrop-blur-xl flex items-center justify-between gap-2 overflow-x-auto tt-no-scrollbar shadow-2xs">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'post' as const, label: 'Đăng bài mới', icon: Video },
            { id: 'svg' as const, label: 'Vẽ Sơ đồ SVG', icon: PenTool },
            { id: 'tutor' as const, label: 'Gia sư AI', icon: Sparkles },
            { id: 'boost' as const, label: 'Đề nhanh', icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = topTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id !== 'post') stopCameraStream();
                  setTopTab(tab.id);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onClose();
            }}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {topTab === 'tutor' && (
          <div className="w-full h-full">
            {renderTutorContent ? (
              renderTutorContent()
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-4">
                <Sparkles className="w-12 h-12 text-[#00f59b]" />
                <p className="text-sm text-slate-300">Mở không gian Gia sư AI đa phương tiện để tải ảnh đề bài.</p>
                <button
                  type="button"
                  onClick={onOpenFullTutor}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00f59b] to-[#00f0ff] text-[#050814] text-sm font-bold cursor-pointer"
                >
                  Mở Gia sư AI
                </button>
              </div>
            )}
          </div>
        )}

        {topTab === 'svg' && (
          <div className="w-full h-full overflow-y-auto px-3 sm:px-6 pt-4 pb-24">
            <div className="max-w-5xl mx-auto space-y-4">
              <div className="rounded-2xl p-4 bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Vẽ Sơ đồ &amp; Hình minh họa SVG Thông minh
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sơ đồ tạo bằng Gemini SVG tiếng Việt sẽ tự động lưu vào Thư viện để gắn lên bài đăng hoặc Hồ sơ.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const latest = loadSavedSvgDiagrams()[0];
                    if (latest) {
                      setSavedSvgs(loadSavedSvgDiagrams());
                      setAttachedSvg(latest);
                      setComposeMode('image');
                      setTopTab('post');
                      onNotify('Đã đính kèm sơ đồ SVG mới nhất vào khung đăng bài!');
                    } else {
                      onNotify('Hãy tạo một sơ đồ trước rồi quay lại gắn vào bài đăng nhé.');
                    }
                  }}
                  className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  Gắn sơ đồ mới nhất vào bài đăng
                </button>
              </div>
              <DiagramCodeStudio currentGrade={currentGrade} isDark={false} />
            </div>
          </div>
        )}

        {topTab === 'boost' && (
          <div className="w-full h-full overflow-y-auto pb-20">
            <StudyBoostHub
              currentGrade={currentGrade}
              isDark={false}
              onOpenSvgStudio={() => setTopTab('svg')}
              onOpenClassicExam={onOpenFullTutor}
            />
          </div>
        )}

        {topTab === 'post' && (
          <div className="w-full h-full overflow-y-auto px-3 sm:px-6 pt-4 pb-24">
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left Column: Live Visual Preview / Camera Stage */}
              <div className="space-y-3">
                {/* 4 Creation Modes (Image & Video prioritized) */}
                <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  {[
                    { id: 'image' as const, label: 'Hình ảnh', icon: ImageIcon },
                    { id: 'video' as const, label: 'Video ngắn', icon: Video },
                    { id: 'text' as const, label: 'Văn bản', icon: Type },
                    { id: 'live' as const, label: 'LIVE', icon: Radio },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = composeMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          stopCameraStream();
                          setComposeMode(m.id);
                          setAttachedSvg(null);
                        }}
                        className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold cursor-pointer transition-all ${
                          active
                            ? m.id === 'live'
                              ? 'bg-[#FE2C55] text-white shadow-xs'
                              : 'bg-slate-900 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Responsive Preview Canvas (Light White Card) */}
                <div className="relative w-full aspect-[4/5] sm:aspect-[9/12] max-h-[540px] rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-sm flex items-center justify-center">
                  {attachedSvg ? (
                    <div className="w-full h-full p-4 flex flex-col items-center justify-center bg-white">
                      <img
                        src={encodeSvgToDataUrl(attachedSvg.svgMarkup)}
                        alt={attachedSvg.title}
                        className="w-full max-h-full object-contain rounded-2xl"
                      />
                      <button
                        type="button"
                        onClick={() => setAttachedSvg(null)}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold cursor-pointer"
                      >
                        Bỏ sơ đồ
                      </button>
                    </div>
                  ) : composeMode === 'text' ? (
                    <div
                      className="w-full h-full p-8 flex items-center justify-center text-center"
                      style={{ background: selectedGradient }}
                    >
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug break-words">
                        {caption.trim() || 'Nhập mẹo học tập, hỏi bài khó hoặc tâm sự tuổi học trò của bạn...'}
                      </p>
                    </div>
                  ) : cameraActive ? (
                    <>
                      <video
                        ref={videoPreviewRef}
                        autoPlay
                        playsInline
                        muted
                        style={{ filter: activeFilterCss }}
                        className="w-full h-full object-cover"
                      />
                      {overlayText.trim() && (
                        <div className="pointer-events-none absolute top-14 inset-x-4 flex justify-center">
                          <span
                            className="px-4 py-1.5 rounded-xl bg-black/55 text-lg font-extrabold text-center"
                            style={{ color: overlayColor }}
                          >
                            {overlayText}
                          </span>
                        </div>
                      )}
                      <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-3">
                        {composeMode === 'image' && (
                          <button
                            type="button"
                            onClick={capturePhotoFromCamera}
                            className="px-5 py-2.5 rounded-full bg-white text-[#050814] font-bold text-xs inline-flex items-center gap-2 cursor-pointer shadow-lg active:scale-95"
                          >
                            <Camera className="w-4 h-4" />
                            <span>Chụp ảnh bài tập</span>
                          </button>
                        )}
                        {composeMode === 'video' && (
                          <button
                            type="button"
                            onClick={toggleVideoRecording}
                            className={`px-5 py-2.5 rounded-full font-bold text-xs inline-flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 ${
                              recording ? 'bg-rose-600 text-white' : 'bg-[#00f59b] text-[#050814]'
                            }`}
                          >
                            {recording ? <StopCircle className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                            <span>{recording ? 'Dừng quay' : 'Bắt đầu quay'}</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : composeMode === 'image' && mediaUrl ? (
                    <>
                      <img
                        src={mediaUrl}
                        alt="Xem trước bài đăng"
                        style={{ filter: activeFilterCss }}
                        className="w-full h-full object-cover"
                      />
                      {overlayText.trim() && (
                        <div className="pointer-events-none absolute top-14 inset-x-4 flex justify-center">
                          <span
                            className="px-4 py-1.5 rounded-xl bg-black/55 text-lg font-extrabold text-center"
                            style={{ color: overlayColor }}
                          >
                            {overlayText}
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => replacePreviewBlob(null)}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold cursor-pointer"
                      >
                        Đổi ảnh
                      </button>
                      {mediaSizeInfo && (
                        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold backdrop-blur-xs">
                          <HardDrive className="w-3 h-3 text-emerald-400" />
                          <span>{mediaSizeInfo} · IndexedDB</span>
                        </div>
                      )}
                    </>
                  ) : composeMode === 'video' && mediaUrl ? (
                    <>
                      <video
                        src={mediaUrl}
                        controls
                        loop
                        playsInline
                        preload="metadata"
                        style={{ filter: activeFilterCss }}
                        className="w-full h-full object-cover bg-black"
                      />
                      {overlayText.trim() && (
                        <div className="pointer-events-none absolute top-14 inset-x-4 flex justify-center">
                          <span
                            className="px-4 py-1.5 rounded-xl bg-black/55 text-lg font-extrabold text-center"
                            style={{ color: overlayColor }}
                          >
                            {overlayText}
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => replacePreviewBlob(null)}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/70 text-white text-xs font-bold cursor-pointer"
                      >
                        Đổi video
                      </button>
                      {mediaSizeInfo && (
                        <div className="absolute bottom-12 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold backdrop-blur-xs">
                          <HardDrive className="w-3 h-3 text-sky-400" />
                          <span>{mediaSizeInfo} · Blob URL</span>
                        </div>
                      )}
                    </>
                  ) : composeMode === 'live' ? (
                    <div className="w-full h-full p-6 flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#071826] via-[#090d16] to-[#260b24] space-y-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#ff2e93]/20 border border-[#ff2e93]/45 flex items-center justify-center">
                        <Radio className="w-8 h-8 text-[#ff2e93]" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-white">Sẵn sàng Phát trực tiếp (LIVE)</h3>
                        <p className="text-xs text-slate-300 max-w-xs">
                          Mở camera/micro để dạy học &amp; giải đề trực tiếp, hoặc phát ngay ở chế độ Bảng học audio!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => startCamera(true)}
                        className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Camera className="w-4 h-4 text-cyan-300" />
                        <span>Bật Camera xem trước</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 text-center space-y-4">
                      <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                        {composeMode === 'image' ? (
                          <ImageIcon className="w-8 h-8 text-[#FE2C55]" />
                        ) : (
                          <Video className="w-8 h-8 text-sky-600" />
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-700 max-w-xs mx-auto">
                        {composeMode === 'image'
                          ? `Hỗ trợ JPG, PNG, WEBP, GIF — tối đa ${MAX_MEDIA_SIZE_MB}MB (lưu IndexedDB).`
                          : `Hỗ trợ MP4, MOV, WEBM — tối đa ${MAX_MEDIA_SIZE_MB}MB (phát mượt Blob URL).`}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FE2C55] hover:bg-[#e12449] text-white text-xs font-bold cursor-pointer shadow-sm"
                        >
                          <Upload className="w-4 h-4" />
                          <span>{composeMode === 'image' ? 'Tải ảnh từ máy' : 'Tải video từ máy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startCamera(composeMode === 'video')}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                        >
                          <Camera className="w-4 h-4 text-sky-600" />
                          <span>{composeMode === 'image' ? 'Mở Camera' : 'Quay trực tiếp'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={
                      composeMode === 'image'
                        ? 'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif'
                        : 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm'
                    }
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {uploadError && (
                  <div className="flex items-start gap-2 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 font-medium">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {cameraError && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    {cameraError}
                  </p>
                )}
              </div>

              {/* Right Column: Controls, Filters, Stickers, Tags & Publish */}
              <div className="space-y-4">
                {composeMode === 'live' ? (
                  <div className="rounded-3xl bg-white border border-slate-200 shadow-xs p-5 space-y-4">
                    <h2 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                      <Radio className="w-5 h-5 text-[#FE2C55]" />
                      <span>Thiết lập phòng Livestream</span>
                    </h2>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">Tiêu đề buổi LIVE</label>
                      <input
                        type="text"
                        value={liveTitle}
                        onChange={(e) => setLiveTitle(e.target.value)}
                        placeholder="Ví dụ: Chữa nhanh đề thi thử Toán 9"
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#FE2C55] focus:bg-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-700">Chủ đề môn học</label>
                      <div className="flex flex-wrap gap-1.5">
                        {SUBJECT_HASHTAGS.slice(0, 6).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setLiveTag(tag)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                              liveTag === tag
                                ? 'bg-[#FE2C55] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleGoLive}
                      disabled={startingLive}
                      className="w-full py-3.5 rounded-2xl bg-[#FE2C55] hover:bg-[#e12449] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {startingLive ? <Loader2 className="w-4 h-4 animate-spin" /> : <Radio className="w-4 h-4" />}
                      <span>Phát trực tiếp ngay</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-3xl bg-white border border-slate-200 shadow-xs p-5 space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-800">
                        {composeMode === 'text' ? 'Nội dung thẻ kiến thức / trạng thái' : 'Dòng mô tả (Caption)'}
                      </label>
                      <textarea
                        rows={4}
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Viết mô tả, mẹo học tập hoặc lời nhắn gửi đến bạn bè..."
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-900 focus:bg-white resize-none"
                      />
                    </div>

                    {/* Text Gradient Picker */}
                    {composeMode === 'text' && !attachedSvg && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Chọn phông nền gradient</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {TEXT_CARD_GRADIENTS.map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => setSelectedGradient(g.css)}
                              className={`h-11 rounded-xl border text-[11px] font-bold text-white cursor-pointer transition-transform active:scale-95 ${
                                selectedGradient === g.css
                                  ? 'border-slate-900 ring-2 ring-slate-900/20'
                                  : 'border-slate-200 opacity-85 hover:opacity-100'
                              }`}
                              style={{ background: g.css }}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Filter Bar & Overlay Sticker for Image / Video */}
                    {(composeMode === 'image' || composeMode === 'video') && !attachedSvg && (
                      <>
                        <div className="space-y-2">
                          <div className="text-xs font-semibold text-slate-700">
                            Bộ lọc màu (Filter trực tiếp)
                          </div>
                          <div className="flex gap-2 overflow-x-auto pb-1 tt-no-scrollbar">
                            {MEDIA_FILTER_PRESETS.map((f) => (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => setSelectedFilter(f.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors ${
                                  selectedFilter === f.id
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {f.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-slate-700">
                            Chèn chữ / nhãn dán lên ảnh hoặc video
                          </label>
                          <input
                            type="text"
                            value={overlayText}
                            onChange={(e) => setOverlayText(e.target.value)}
                            placeholder="Ví dụ: Mẹo giải Toán 15 giây!"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:bg-white"
                          />
                          <div className="flex items-center gap-2">
                            {OVERLAY_COLORS.map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setOverlayColor(c)}
                                className={`w-6 h-6 rounded-full border-2 cursor-pointer shadow-2xs ${
                                  overlayColor === c ? 'border-slate-900 scale-110' : 'border-slate-300'
                                }`}
                                style={{ backgroundColor: c }}
                                aria-label={`Chọn màu ${c}`}
                              />
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {/* Attach SVG Diagram from Library */}
                    {savedSvgs.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-slate-700">
                          Đính kèm Sơ đồ SVG đã tạo
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1 tt-no-scrollbar">
                          {savedSvgs.slice(0, 6).map((s) => {
                            const selected = attachedSvg?.id === s.id;
                            return (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                  setAttachedSvg(selected ? null : s);
                                  if (!selected) setMediaUrl('');
                                }}
                                className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer flex items-center gap-1.5 ${
                                  selected
                                    ? 'bg-sky-50 border-sky-400 text-sky-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <PenTool className="w-3.5 h-3.5" />
                                <span className="max-w-[140px] truncate">{s.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Subject Hashtags */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-slate-800">Gắn thẻ môn học / chủ đề</div>
                      <div className="flex flex-wrap gap-1.5">
                        {SUBJECT_HASHTAGS.map((tag) => {
                          const active = selectedTags.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleTag(tag)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                                active
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" />}
                              <span>{tag}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Upload Progress Bar (0% -> 100%) */}
                    {publishing && uploadProgress > 0 && (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-700 truncate">{uploadStage || 'Đang tải lên...'}</span>
                          <span className="text-[#FE2C55] tabular-nums shrink-0">{uploadProgress}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#25F4EE] via-sky-500 to-[#FE2C55] transition-all duration-150"
                            style={{ width: `${Math.min(100, Math.max(0, uploadProgress))}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={publishing}
                      className="w-full py-3.5 rounded-2xl bg-[#FE2C55] hover:bg-[#e12449] text-white font-black text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all disabled:opacity-60"
                    >
                      {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>
                        {publishing && uploadProgress > 0
                          ? `Đang đăng bài (${uploadProgress}%)`
                          : 'Đăng lên bảng tin cộng đồng'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
