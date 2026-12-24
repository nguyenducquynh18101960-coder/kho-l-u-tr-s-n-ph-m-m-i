import React from 'react';
import {
  X,
  Layers,
  Cpu,
  ShieldCheck,
  Cloud,
  Smartphone,
  ArrowDown,
  Award,
  Globe,
  Sparkles,
} from 'lucide-react';

interface SystemArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ARCH_LAYERS = [
  {
    step: '01',
    title: 'Frontend Web & PWA 4.0',
    subtitle: 'Trải nghiệm học tập đa thiết bị chuẩn ứng dụng gốc',
    icon: Smartphone,
    accent: 'bg-sky-50 border-sky-200 text-sky-700',
    badge: 'React 19 · TypeScript · Tailwind · PWA',
    points: [
      'Cài đặt trực tiếp thành app độc lập (manifest.json + Service Worker + Offline cache)',
      'Giao diện Light Mode tối ưu mắt, hỗ trợ Web Speech API (Giọng nói & Đọc thành tiếng)',
      'Tích hợp Mini Game cày XP offline, Canvas chia đôi & xuất sơ đồ Vector SVG sang PNG',
    ],
  },
  {
    step: '02',
    title: 'AI Multimodal Engine (Max10 Ultra 4.0)',
    subtitle: 'Gia sư AI đa phương tiện bám sát chương trình GDPT 2018',
    icon: Cpu,
    accent: 'bg-indigo-50 border-indigo-200 text-indigo-700',
    badge: 'Vision AI · 3 Chế độ suy luận · SVG Generator',
    points: [
      'Xử lý đồng thời văn bản, ảnh chụp đề bài & sơ đồ minh họa từng bước chuẩn điểm 10',
      '3 chế độ: Max10 Fast (nhanh gọn), DeepThink (suy luận sâu) và Max10 Văn Chương',
      'Tự động kiểm duyệt hóa đơn chuyển khoản VietQR ZaloPay với độ chính xác cao',
    ],
  },
  {
    step: '03',
    title: 'Bảo mật & Mã hóa SHA-256',
    subtitle: 'Kiến trúc an toàn thông tin & chống gian lận bản quyền',
    icon: ShieldCheck,
    accent: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    badge: 'Web Crypto SHA-256 · Anti-Replay · Checksum Key',
    points: [
      'Cổng quản trị ADMIN xác thực bằng hàm băm SHA-256 (không lưu mật khẩu thô trong mã nguồn)',
      'Chống tái sử dụng ảnh biên lai cũ nhờ mã băm SHA-256 ảnh & lưu vết mã giao dịch',
      'Hệ thống Mã kích hoạt bản quyền cá nhân (MAX10-PRO / MAX10-VIP) có số kiểm tra checksum',
    ],
  },
  {
    step: '04',
    title: 'Hạ tầng & Lưu trữ Đám mây Vercel',
    subtitle: 'Phân phối toàn cầu tốc độ cao & tối ưu SEO chuẩn Google',
    icon: Cloud,
    accent: 'bg-amber-50 border-amber-200 text-amber-700',
    badge: 'Vercel Edge · WebSocket · SEO Sitemap',
    points: [
      'Triển khai đám mây tại https://max10-ai.vercel.app/ với độ trễ thấp toàn quốc',
      'Kết nối WebSocket thời gian thực cho Hộp thư, Chuỗi lửa, Bảng tin & Phòng học nhóm LIVE',
      'Tối ưu chỉ mục tìm kiếm với sitemap.xml (daily), robots.txt, Open Graph & Schema.org JSON-LD',
    ],
  },
];

export const SystemArchitectureModal: React.FC<SystemArchitectureModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10120] bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="shrink-0 px-5 sm:px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-sky-50 via-white to-emerald-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 truncate">
                Kiến trúc Hệ thống 4.0 · Max10 AI
              </h2>
              <p className="text-xs text-slate-600 truncate">
                Tài liệu tóm tắt kỹ thuật phục vụ báo cáo học thuật &amp; thuyết trình
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Đóng sơ đồ kiến trúc"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Presentation Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#f6f8fc]">
          {/* Author & Release Identity */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-amber-500 shrink-0" />
              <div className="text-xs">
                <div className="font-extrabold text-slate-900">
                  Max10 AI - Gia sư điểm 10 THCS (Phiên bản 4.0 Official)
                </div>
                <div className="text-slate-600">
                  Tác giả sáng lập &amp; phát triển: <strong className="text-slate-900">Mạc Khánh Duy</strong>
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
              <Globe className="w-3.5 h-3.5" />
              <span>max10-ai.vercel.app</span>
            </div>
          </div>

          {/* 4-Layer Technology Flow Diagram */}
          <div className="space-y-2">
            {ARCH_LAYERS.map((layer, index) => {
              const Icon = layer.icon;
              return (
                <React.Fragment key={layer.step}>
                  <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${layer.accent}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10.5px] font-black text-slate-400">
                              TẦNG {layer.step}
                            </span>
                            <h3 className="font-display text-sm sm:text-base font-extrabold text-slate-900">
                              {layer.title}
                            </h3>
                          </div>
                          <p className="text-xs text-slate-500">{layer.subtitle}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[10.5px] font-bold text-slate-700">
                        {layer.badge}
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 pl-1">
                      {layer.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {index < ARCH_LAYERS.length - 1 && (
                    <div className="flex justify-center">
                      <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-2xs">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <footer className="shrink-0 px-5 sm:px-6 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold text-slate-500">
            Sẵn sàng trình chiếu cho báo cáo khoa học &amp; lớp học
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
          >
            Đóng lại
          </button>
        </footer>
      </div>
    </div>
  );
};
