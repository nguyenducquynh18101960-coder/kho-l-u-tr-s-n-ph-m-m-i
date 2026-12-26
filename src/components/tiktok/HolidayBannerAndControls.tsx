import React from 'react';
import { Gift, Eye, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  VIETNAM_HOLIDAYS,
  VietnamHolidayConfig,
  VietnamHolidayId,
  detectTodayVietnamHoliday,
  isHolidayGiftClaimed,
  setPreviewHoliday,
  toggleHolidayEffects,
} from '../../utils/vietnamHolidays';

interface HolidayEventBannerProps {
  holiday: VietnamHolidayConfig;
  isPreview: boolean;
  onAction: (holiday: VietnamHolidayConfig) => void;
  onDismiss: () => void;
  onExitPreview?: () => void;
}

export const HolidayEventBanner: React.FC<HolidayEventBannerProps> = ({
  holiday,
  isPreview,
  onAction,
  onDismiss,
  onExitPreview,
}) => {
  const alreadyClaimed =
    holiday.actionType === 'claim_xp' && !isPreview && isHolidayGiftClaimed(holiday.id);

  return (
    <div
      className={`shrink-0 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 bg-gradient-to-r ${holiday.bannerGradient} text-white border-b border-white/15 z-20`}
    >
      <div className="flex-1 min-w-0 flex items-center gap-2 overflow-hidden">
        <span className="text-sm shrink-0" aria-hidden="true">
          {holiday.badgeEmoji}
        </span>
        <div className="flex-1 min-w-0 truncate text-[11px] sm:text-xs font-semibold">
          {isPreview && (
            <strong className="mr-1.5 px-1.5 py-0.5 rounded bg-black/35 text-[10px] font-bold">
              Xem trước
            </strong>
          )}
          <strong className={`${holiday.accentText} mr-1`}>{holiday.name}:</strong>
          <span>{holiday.bannerText}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onAction(holiday)}
          disabled={alreadyClaimed}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold whitespace-nowrap transition-all cursor-pointer ${
            alreadyClaimed
              ? 'bg-white/20 text-white/70 cursor-default'
              : 'bg-white text-slate-900 hover:bg-amber-50 active:scale-95 shadow-xs'
          }`}
        >
          <Gift className="w-3 h-3 shrink-0" />
          <span>{alreadyClaimed ? 'Đã nhận quà' : holiday.actionLabel}</span>
        </button>

        {isPreview && onExitPreview && (
          <button
            type="button"
            onClick={onExitPreview}
            className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/30 hover:bg-black/45 text-white text-[10.5px] font-bold whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Thoát xem trước</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          className="p-1 text-white/75 hover:text-white cursor-pointer"
          aria-label="Ẩn banner lễ hội"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

interface HolidaySettingsCardProps {
  effectsEnabled: boolean;
  previewHolidayId: VietnamHolidayId | null;
  isSupremeAdmin: boolean;
  onNotify: (msg: string) => void;
}

export const HolidaySettingsCard: React.FC<HolidaySettingsCardProps> = ({
  effectsEnabled,
  previewHolidayId,
  isSupremeAdmin,
  onNotify,
}) => {
  const autoHolidayId = detectTodayVietnamHoliday(new Date());

  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-500 shrink-0" />
            <span>Sự kiện &amp; Hiệu ứng Lễ hội Việt Nam</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động nhận diện lịch Dương &amp; Âm Việt Nam. Hạt rơi siêu nhẹ, không cản trở thao tác học tập.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = toggleHolidayEffects();
            onNotify(next ? 'Đã bật hiệu ứng lễ hội.' : 'Đã tắt hiệu ứng lễ hội.');
          }}
          className={`px-3.5 py-2 rounded-full text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            effectsEnabled
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
          }`}
        >
          Hiệu ứng lễ hội: {effectsEnabled ? 'BẬT' : 'TẮT'}
        </button>
      </div>

      {isSupremeAdmin && (
        <div className="pt-3 border-t border-slate-200 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-800 inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>Quyền ADMIN — Xem trước bất kỳ ngày lễ nào</span>
            </span>
            {previewHolidayId && (
              <button
                type="button"
                onClick={() => {
                  setPreviewHoliday(null);
                  onNotify('Đã quay về sự kiện tự động theo lịch thực.');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Về lịch thực</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {VIETNAM_HOLIDAYS.map((h) => {
              const isSelected = previewHolidayId === h.id;
              const isToday = autoHolidayId === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setPreviewHoliday(isSelected ? null : h.id);
                    onNotify(
                      isSelected
                        ? 'Đã tắt xem trước sự kiện.'
                        : `Đang xem trước sự kiện: ${h.name}`
                    );
                  }}
                  className={`text-left rounded-2xl border px-3 py-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold truncate">
                      {h.badgeEmoji} {h.shortName}
                    </span>
                    {isToday && (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          isSelected ? 'bg-amber-400 text-slate-900' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        Hôm nay
                      </span>
                    )}
                  </div>
                  <div className={`text-[10px] mt-0.5 truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {h.dateRangeLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
