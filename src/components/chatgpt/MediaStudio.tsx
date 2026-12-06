import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Image as ImageIcon, Video, Sparkles, Brush, Box, Loader2 } from 'lucide-react';
import { GradeLevel, SubjectInfo } from '../../types';
import { UserAccount } from '../../types/auth';
import { SubscriptionPlan } from './PricingUpgradeModal';

const ImageGenerator = lazy(() =>
  import('../ImageGenerator').then((m) => ({ default: m.ImageGenerator }))
);
const VideoStudio = lazy(() =>
  import('./VideoStudio').then((m) => ({ default: m.VideoStudio }))
);
const ProcreateCanvasStudio = lazy(() =>
  import('./ProcreateCanvasStudio').then((m) => ({ default: m.ProcreateCanvasStudio }))
);
const ThreeDMaxScriptStudio = lazy(() =>
  import('./ThreeDMaxScriptStudio').then((m) => ({ default: m.ThreeDMaxScriptStudio }))
);

export type MediaStudioTab = 'image' | 'procreate' | '3d' | 'video';

interface MediaStudioProps {
  initialTab?: MediaStudioTab;
  initialMaxScript?: string | null;
  onConsumeInitialMaxScript?: () => void;
  currentGrade: GradeLevel;
  currentSubject: SubjectInfo;
  isDark?: boolean;
  currentUser?: UserAccount | null;
  subscriptionPlan?: SubscriptionPlan;
  onUpdateAvatar?: (avatarUrl: string) => void;
  onOpenPricing?: () => void;
  onSendToChat?: (text: string, imageUrl?: string) => void;
}

export const MediaStudio: React.FC<MediaStudioProps> = ({
  initialTab = 'image',
  initialMaxScript = null,
  onConsumeInitialMaxScript,
  currentGrade,
  currentSubject,
  isDark = false,
  currentUser,
  subscriptionPlan,
  onUpdateAvatar,
  onOpenPricing,
  onSendToChat,
}) => {
  const [studioTab, setStudioTab] = useState<MediaStudioTab>(initialTab);
  const [procreateImageUrl, setProcreateImageUrl] = useState<string | null>(null);

  useEffect(() => {
    setStudioTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialMaxScript && initialMaxScript.trim()) {
      setStudioTab('3d');
    }
  }, [initialMaxScript]);

  const handleOpenInProcreate = (imageUrl?: string) => {
    setProcreateImageUrl(imageUrl || null);
    setStudioTab('procreate');
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      {/* Unified Studio Header & Tab Switcher */}
      <div
        className={`shrink-0 px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 backdrop-blur-xl ${
          isDark
            ? 'bg-slate-950/85 border-white/[0.08] text-slate-100'
            : 'bg-white/95 border-slate-200/70 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-base font-extrabold tracking-tight truncate">
              Studio Ảnh, Procreate, 3D MAXScript &amp; Video AI
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Tạo ảnh AI, vẽ tay Procreate, dựng 3D từ MAXScript &amp; dựng video bài giảng
            </p>
          </div>
        </div>

        {/* Segmented Control Switcher */}
        <div
          className={`inline-flex items-center p-1 rounded-xl border overflow-x-auto max-w-full ${
            isDark
              ? 'bg-slate-900/90 border-white/[0.08]'
              : 'bg-slate-100 border-slate-200/80'
          }`}
          role="tablist"
          aria-label="Chọn chế độ Studio Ảnh & Video AI"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'image'}
            onClick={() => setStudioTab('image')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              studioTab === 'image'
                ? isDark
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-emerald-700 shadow-sm'
                : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 shrink-0" />
            <span>Chat Tạo Ảnh AI</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'procreate'}
            onClick={() => setStudioTab('procreate')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              studioTab === 'procreate'
                ? isDark
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white text-sky-700 shadow-sm'
                : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Brush className="w-3.5 h-3.5 shrink-0" />
            <span>Bảng Vẽ Procreate</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === '3d'}
            onClick={() => setStudioTab('3d')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              studioTab === '3d'
                ? isDark
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-indigo-700 shadow-sm'
                : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Box className="w-3.5 h-3.5 shrink-0" />
            <span>3D MAXScript</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'video'}
            onClick={() => setStudioTab('video')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              studioTab === 'video'
                ? isDark
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-emerald-700 shadow-sm'
                : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Video className="w-3.5 h-3.5 shrink-0" />
            <span>Tạo Video AI</span>
          </button>
        </div>
      </div>

      {/* Studio Content Viewport */}
      <div
        className={`flex-1 min-h-0 ${
          studioTab === 'procreate' || studioTab === '3d' ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
      >
        <Suspense
          fallback={
            <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <span>Đang tải không gian Studio...</span>
            </div>
          }
        >
          {studioTab === 'image' ? (
            <ImageGenerator
              currentGrade={currentGrade}
              isDark={isDark}
              currentUser={currentUser}
              subscriptionPlan={subscriptionPlan}
              onUpdateAvatar={onUpdateAvatar}
              onOpenPricing={onOpenPricing}
              onSendToChat={onSendToChat}
              onOpenInProcreate={handleOpenInProcreate}
            />
          ) : studioTab === 'procreate' ? (
            <ProcreateCanvasStudio
              currentGrade={currentGrade}
              userName={currentUser?.name || 'bạn'}
              isDark={isDark}
              initialImageUrl={procreateImageUrl}
              onConsumeInitialImage={() => setProcreateImageUrl(null)}
              onSendToChat={onSendToChat}
              onUpdateAvatar={onUpdateAvatar}
            />
          ) : studioTab === '3d' ? (
            <ThreeDMaxScriptStudio
              initialScript={initialMaxScript}
              onConsumeInitialScript={onConsumeInitialMaxScript}
              onSendToChat={onSendToChat}
            />
          ) : (
            <VideoStudio
              currentGrade={currentGrade}
              currentSubject={currentSubject}
              isDark={isDark}
              onSendToChat={onSendToChat}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
};
