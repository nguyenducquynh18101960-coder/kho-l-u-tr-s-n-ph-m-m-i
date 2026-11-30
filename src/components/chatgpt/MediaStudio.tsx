import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Video, Sparkles } from 'lucide-react';
import { GradeLevel, SubjectInfo } from '../../types';
import { UserAccount } from '../../types/auth';
import { ImageGenerator } from '../ImageGenerator';
import { VideoStudio } from './VideoStudio';
import { SubscriptionPlan } from './PricingUpgradeModal';

interface MediaStudioProps {
  initialTab?: 'image' | 'video';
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
  currentGrade,
  currentSubject,
  isDark = false,
  currentUser,
  subscriptionPlan,
  onUpdateAvatar,
  onOpenPricing,
  onSendToChat,
}) => {
  const [studioTab, setStudioTab] = useState<'image' | 'video'>(initialTab);

  useEffect(() => {
    setStudioTab(initialTab);
  }, [initialTab]);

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
              Studio Ảnh &amp; Video AI
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Tạo ảnh minh họa, poster học tập &amp; video bài giảng AI chuyên nghiệp
            </p>
          </div>
        </div>

        {/* Segmented Control Switcher */}
        <div
          className={`inline-flex items-center p-1 rounded-xl border ${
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
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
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
            <span>Tạo Ảnh &amp; Poster AI</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioTab === 'video'}
            onClick={() => setStudioTab('video')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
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
      <div className="flex-1 min-h-0 overflow-y-auto">
        {studioTab === 'image' ? (
          <ImageGenerator
            currentGrade={currentGrade}
            isDark={isDark}
            currentUser={currentUser}
            subscriptionPlan={subscriptionPlan}
            onUpdateAvatar={onUpdateAvatar}
            onOpenPricing={onOpenPricing}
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
      </div>
    </div>
  );
};
