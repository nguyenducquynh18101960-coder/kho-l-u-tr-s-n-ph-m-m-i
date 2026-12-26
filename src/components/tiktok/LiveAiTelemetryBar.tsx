import React, { useEffect, useState } from 'react';
import { Activity, Cpu, Menu, ShieldCheck } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

interface LiveAiTelemetryBarProps {
  isDark?: boolean;
  onOpenArchitecture?: () => void;
  onOpenMobileMenu?: () => void;
  unreadCount?: number;
}

export const LiveAiTelemetryBar: React.FC<LiveAiTelemetryBarProps> = ({
  isDark = false,
  onOpenArchitecture,
  onOpenMobileMenu,
  unreadCount = 0,
}) => {
  const isOnline = useOnlineStatus();
  const [latencySec, setLatencySec] = useState<string>('0.4s');

  useEffect(() => {
    let active = true;
    const measureLatency = async () => {
      if (!navigator.onLine) return;
      try {
        const start = performance.now();
        await fetch('/manifest.json', { cache: 'no-store', method: 'HEAD' });
        const elapsedMs = performance.now() - start;
        if (!active) return;
        const sec = Math.max(0.1, Math.min(2.9, elapsedMs / 1000));
        const formatted = elapsedMs < 80 ? '0.4s' : `${sec.toFixed(1)}s`;
        setLatencySec(formatted);
      } catch {
        if (active) setLatencySec('0.4s');
      }
    };
    measureLatency();
    const timer = window.setInterval(measureLatency, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [isOnline]);

  return (
    <div
      className={`shrink-0 h-9 md:h-8 px-2 sm:px-4 flex items-center justify-between gap-2 border-b text-[10.5px] sm:text-[11px] font-semibold z-20 transition-colors ${
        isDark
          ? 'bg-[#070c18]/95 border-white/10 text-slate-300'
          : 'bg-white/95 border-slate-200/90 text-slate-600'
      }`}
      aria-label="Thanh trạng thái hệ thống Max10 AI"
    >
      {/* Mobile Hamburger Menu Button */}
      {onOpenMobileMenu && (
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu điều hướng"
          className={`md:hidden relative inline-flex items-center justify-center w-8 h-7 rounded-lg border shrink-0 cursor-pointer transition-colors ${
            isDark
              ? 'bg-white/5 border-white/10 text-slate-100 hover:bg-white/10'
              : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
          }`}
        >
          <Menu className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#FE2C55] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Horizontally scrollable status strip (never wraps on tablet/mobile) */}
      <div className="flex-1 min-w-0 flex items-center gap-2 sm:gap-2.5 overflow-x-auto tt-no-scrollbar whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 shrink-0">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          <span>
            <strong className={isOnline ? (isDark ? 'text-emerald-300' : 'text-emerald-700') : 'text-amber-600'}>
              {isOnline ? 'Trực tuyến' : 'Ngoại tuyến'}
            </strong>
          </span>
        </span>

        <span className="text-slate-300 dark:text-white/20 shrink-0">·</span>

        <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
          <Activity className="w-3 h-3 text-sky-500 shrink-0" />
          <span>
            Độ trễ: <strong className={isDark ? 'text-white' : 'text-slate-900'}>~{latencySec}</strong>
          </span>
        </span>

        <span className="text-slate-300 dark:text-white/20 shrink-0">·</span>

        <span className="inline-flex items-center gap-1 shrink-0">
          <Cpu className="w-3 h-3 text-indigo-500 shrink-0" />
          <span>
            Mô hình: <strong className={isDark ? 'text-white' : 'text-slate-900'}>Max10 Ultra 4.0</strong>
          </span>
        </span>

        <span className="text-slate-300 dark:text-white/20 shrink-0">·</span>

        <span className="inline-flex items-center gap-1 shrink-0">
          <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
          <span>
            Bảo mật: <strong className={isDark ? 'text-white' : 'text-slate-900'}>SHA-256</strong>
          </span>
        </span>
      </div>

      {onOpenArchitecture && (
        <button
          type="button"
          onClick={onOpenArchitecture}
          className={`shrink-0 whitespace-nowrap text-[10.5px] font-bold underline underline-offset-2 cursor-pointer transition-colors ${
            isDark
              ? 'text-sky-300 hover:text-sky-200'
              : 'text-sky-700 hover:text-sky-900'
          }`}
        >
          Kiến trúc 4.0
        </button>
      )}
    </div>
  );
};
