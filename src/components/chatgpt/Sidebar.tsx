import React from 'react';
import {
  Plus,
  Image as ImageIcon,
  BookOpen,
  FileCheck2,
  Lightbulb,
  Calendar,
  MessageSquare,
  Sun,
  Moon,
  GraduationCap,
  GitFork,
  Users,
  Sliders,
  Trophy,
  Target,
  Bell,
  Bot,
  LayoutGrid,
  User,
  X,
  RotateCw,
  TrendingUp,
  Crown,
  Home,
  Compass,
  PenTool,
} from 'lucide-react';
import { GradeLevel, ChatSession } from '../../types';
import { BackgroundTheme } from '../../types/theme';
import { UserAccount } from '../../types/auth';
import { getUserInitials } from './UserNameModal';
import { PWAInstallButton } from './PWAInstallButton';
import { HolidayMax10Avatar } from './HolidayMax10Avatar';
import { getActiveMonthHoliday } from './holidayShowcaseData';

export type MainTabId =
  | 'chat'
  | 'group'
  | 'image'
  | 'video'
  | 'exam'
  | 'grade'
  | 'tips'
  | 'plan'
  | 'mindmap'
  | 'teacher'
  | 'control'
  | 'achievements'
  | 'schedule'
  | 'class_management'
  | 'spin'
  | 'tracker'
  | 'minigame'
  | 'svg_studio'
  | 'study_boost';

export type HubSpaceId = 'ai' | 'community' | 'practice' | 'tools';

export function getSpaceFromTab(tab: MainTabId): HubSpaceId {
  if (tab === 'group') return 'community';
  if (
    tab === 'exam' ||
    tab === 'grade' ||
    tab === 'spin' ||
    tab === 'tracker' ||
    tab === 'minigame' ||
    tab === 'study_boost'
  ) {
    return 'practice';
  }
  if (
    tab === 'schedule' ||
    tab === 'mindmap' ||
    tab === 'tips' ||
    tab === 'image' ||
    tab === 'video' ||
    tab === 'plan' ||
    tab === 'teacher' ||
    tab === 'achievements' ||
    tab === 'class_management' ||
    tab === 'control' ||
    tab === 'svg_studio'
  ) {
    return 'tools';
  }
  return 'ai';
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions?: ChatSession[];
  currentSessionId?: string;
  onSelectSession?: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession?: (id: string, e: React.MouseEvent) => void;
  selectedGrade?: GradeLevel;
  onSelectGrade?: (grade: GradeLevel) => void;
  activeTab: MainTabId;
  setActiveTab: (tab: MainTabId) => void;
  activeSpace?: HubSpaceId;
  onSelectSpace?: (space: HubSpaceId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenIntroModal?: () => void;
  activeTheme?: BackgroundTheme;
  onOpenThemeModal?: () => void;
  onOpenVoiceModal?: () => void;
  userName?: string;
  onOpenNameModal?: () => void;
  currentUser?: UserAccount | null;
  onOpenAuthModal?: () => void;
  onOpenAdminLogin?: () => void;
  userAvatar?: string;
  onOpenAvatarModal?: () => void;
  onOpenStoreModal?: () => void;
  subscriptionPlan?: 'free' | 'plus' | 'premium';
  onOpenPricingModal?: (initialPlan?: 'plus' | 'premium', initialStep?: 'plans' | 'checkout') => void;
  isAdmin?: boolean;
  isFullscreen?: boolean;
  unreadGroupMessagesCount?: number;
  onOpenAchievementsModal?: () => void;
  onOpenAdminNotifications?: () => void;
  hasAdminNotificationDot?: boolean;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  onNewChat,
  activeTab,
  setActiveTab,
  activeSpace,
  onSelectSpace,
  isDark,
  onToggleTheme,
  userName = 'Bạn học',
  onOpenNameModal,
  currentUser,
  onOpenAuthModal,
  onOpenAdminLogin,
  userAvatar,
  onOpenStoreModal,
  isAdmin = false,
  isFullscreen = false,
  unreadGroupMessagesCount = 0,
  onOpenAdminNotifications,
  hasAdminNotificationDot = false,
}) => {
  if (isFullscreen) {
    return null;
  }

  const currentSpace: HubSpaceId = activeSpace || getSpaceFromTab(activeTab);
  const displayName =
    currentUser?.name || (userName && userName !== 'Bạn học' ? userName : 'Bạn học');
  const avatarSrc = currentUser?.avatar || userAvatar;
  const showNotifDot = Boolean(hasAdminNotificationDot);

  const railItems: Array<{
    key: string;
    label: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    badgeCount?: number;
    isActive: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'home',
      label: 'Trang chủ Học tập',
      subtitle: 'Bảng điều khiển Bento & Tiến độ XP',
      icon: Home,
      isActive: activeTab === 'chat',
      onClick: () => {
        if (onSelectSpace) onSelectSpace('ai');
        setActiveTab('chat');
        onNewChat();
        onClose();
      },
    },
    {
      key: 'ai',
      label: 'Gia sư AI',
      subtitle: 'Hỏi bài qua chữ & ảnh chụp đề',
      icon: Bot,
      isActive: activeTab === 'chat',
      onClick: () => {
        if (onSelectSpace) onSelectSpace('ai');
        setActiveTab('chat');
        onClose();
      },
    },
    {
      key: 'svg',
      label: 'Vẽ Sơ đồ SVG',
      subtitle: 'Hình học, khoa học & sơ đồ tiếng Việt',
      icon: PenTool,
      isActive: activeTab === 'svg_studio',
      onClick: () => {
        setActiveTab('svg_studio');
        onClose();
      },
    },
    {
      key: 'practice',
      label: 'Luyện đề & Dự án',
      subtitle: 'Khám phá, dự án nhóm, đề nhanh, Quay XP',
      icon: Compass,
      isActive: currentSpace === 'practice' && activeTab !== 'svg_studio',
      onClick: () => {
        setActiveTab('study_boost');
        onClose();
      },
    },
    {
      key: 'community',
      label: 'Cộng đồng & Chat',
      subtitle: 'Nhóm học tập & Nhắn tin 1-1',
      icon: Users,
      badgeCount: unreadGroupMessagesCount,
      isActive: currentSpace === 'community',
      onClick: () => {
        if (onSelectSpace) onSelectSpace('community');
        else setActiveTab('group');
        onClose();
      },
    },
  ];

  const mobileSpaceGroups: Array<{
    id: HubSpaceId;
    heading: string;
    tools: Array<{
      id: MainTabId;
      label: string;
      icon: React.FC<{ className?: string }>;
      accent: string;
    }>;
  }> = [
    {
      id: 'ai',
      heading: 'Gia sư AI',
      tools: [
        { id: 'chat', label: 'Gia sư AI', icon: MessageSquare, accent: 'text-emerald-500' },
      ],
    },
    {
      id: 'community',
      heading: 'Cộng đồng & Chat',
      tools: [
        { id: 'group', label: 'Cộng đồng & Nhắn tin', icon: Users, accent: 'text-teal-500' },
      ],
    },
    {
      id: 'practice',
      heading: 'Luyện đề & Dự án',
      tools: [
        { id: 'study_boost', label: 'Khám phá · Dự án · Đề nhanh', icon: Compass, accent: 'text-sky-500' },
        { id: 'exam', label: 'Luyện đề thi', icon: BookOpen, accent: 'text-emerald-500' },
        { id: 'grade', label: 'Chấm bài AI', icon: FileCheck2, accent: 'text-sky-500' },
        { id: 'tracker', label: 'Phân tích Lỗ hổng AI', icon: TrendingUp, accent: 'text-emerald-500' },
        { id: 'minigame', label: 'Mini game thuộc bài', icon: Trophy, accent: 'text-amber-500' },
        { id: 'spin', label: 'Quay XP Lên Cấp', icon: RotateCw, accent: 'text-emerald-500' },
      ],
    },
    {
      id: 'tools',
      heading: 'Vẽ Sơ đồ SVG & Công cụ AI',
      tools: [
        { id: 'svg_studio', label: 'Vẽ Sơ đồ SVG', icon: PenTool, accent: 'text-sky-500' },
        { id: 'schedule', label: 'Lịch học cá nhân', icon: Calendar, accent: 'text-emerald-500' },
        { id: 'mindmap', label: 'Sơ đồ tư duy', icon: GitFork, accent: 'text-teal-500' },
        { id: 'tips', label: 'Cảnh báo bẫy đề', icon: Lightbulb, accent: 'text-amber-500' },
        { id: 'image', label: 'Studio Ảnh & Video AI', icon: ImageIcon, accent: 'text-sky-500' },
        { id: 'plan', label: 'Lộ trình ôn thi', icon: Target, accent: 'text-indigo-500' },
        { id: 'teacher', label: 'Hỏi bài Thầy Cô', icon: GraduationCap, accent: 'text-emerald-500' },
        { id: 'achievements', label: 'Thành tích & Huy hiệu', icon: Trophy, accent: 'text-amber-500' },
        ...((currentUser?.role === 'teacher' && currentUser?.isVerifiedTeacher !== false) || isAdmin
          ? [{ id: 'class_management' as const, label: 'Quản lý Lớp học', icon: Users, accent: 'text-violet-500' }]
          : []),
        ...(isAdmin
          ? [{ id: 'control' as const, label: 'Điều khiển Max10 AI', icon: Sliders, accent: 'text-amber-500' }]
          : []),
      ],
    },
  ];

  return (
    <>
      {/* DESKTOP 72px GLASSMORPHISM / MINIMALIST NAVIGATION RAIL */}
      <aside
        className={`hidden md:flex flex-col items-center w-[72px] shrink-0 h-full border-r py-4 justify-between select-none z-30 transition-all backdrop-blur-xl ${
          isDark
            ? 'bg-slate-950/90 border-white/[0.07] text-slate-100 shadow-[4px_0_24px_-8px_rgba(0,0,0,0.6)]'
            : 'bg-white/95 border-slate-200/60 text-slate-700 shadow-[4px_0_24px_-12px_rgba(15,23,42,0.06)]'
        }`}
        aria-label="Thanh điều hướng chính"
      >
        {/* Top Brand + 4 Study Hub Spaces */}
        <div className="flex flex-col items-center gap-3 w-full">
          {/* Brand Emblem */}
          <div className="relative group flex justify-center w-full">
            <button
              type="button"
              onClick={() => {
                if (onSelectSpace) onSelectSpace('ai');
                setActiveTab('chat');
                onNewChat();
              }}
              className="hover:scale-105 active:scale-95 transition-transform cursor-pointer rounded-2xl"
              aria-label="Max10 AI - Gia sư điểm 10 THCS"
            >
              <HolidayMax10Avatar
                size="md"
                blinking={true}
                clickable={false}
              />
            </button>
            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold whitespace-nowrap shadow-xl z-50 border border-emerald-400/20">
              Max10 AI · {getActiveMonthHoliday().emoji} {getActiveMonthHoliday().shortName} · Tác giả: Mạc Khánh Duy
            </div>
          </div>

          <div
            className={`w-8 h-px my-0.5 ${
              isDark ? 'bg-white/[0.08]' : 'bg-slate-200/70'
            }`}
          />

          {/* 5 Core Spaces */}
          <nav className="flex flex-col items-center gap-2.5 w-full px-2.5">
            {railItems.map((space, idx) => {
              const Icon = space.icon;
              // Avoid highlighting both Home and Gia sư AI simultaneously when on chat
              const isActive = idx === 0 ? false : space.isActive;

              return (
                <div key={space.key} className="relative group flex justify-center w-full">
                  {/* Active Left Glow Marker */}
                  {isActive && (
                    <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-emerald-400 to-sky-400 shadow-[0_0_10px_rgba(14,165,233,0.65)]" />
                  )}

                  <button
                    type="button"
                    onClick={space.onClick}
                    className={`relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-br from-emerald-500 to-sky-600 text-white btn-3d-emerald'
                        : isDark
                        ? 'text-slate-400 hover:bg-white/[0.07] hover:text-emerald-300 btn-3d-surface'
                        : 'text-slate-500 hover:bg-sky-50/90 hover:text-sky-700 btn-3d-surface'
                    }`}
                    aria-label={space.label}
                  >
                    <Icon className="w-5 h-5" />
                    {typeof space.badgeCount === 'number' && space.badgeCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shadow-sm tabular-nums ring-2 ring-white dark:ring-slate-950">
                        {space.badgeCount > 9 ? '9+' : space.badgeCount}
                      </span>
                    )}
                  </button>

                  {/* Hover Tooltip */}
                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-2 rounded-xl bg-slate-900/95 backdrop-blur-md text-white shadow-xl z-50 border border-sky-400/20 whitespace-nowrap">
                    <div className="text-xs font-extrabold">{space.label}</div>
                    <div className="text-[10px] text-slate-300 font-medium">{space.subtitle}</div>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Bottom Rail Actions: Notification Bell (Red Dot) + Light/Dark Toggle + Student Avatar */}
        <div className="flex flex-col items-center gap-2.5 w-full px-2.5">
          {/* Notification Bell with Red Dot */}
          <div className="relative group flex justify-center w-full">
            <button
              type="button"
              onClick={onOpenAdminNotifications}
              className={`relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer btn-3d-surface ${
                isDark
                  ? 'bg-slate-900/70 border border-white/[0.07] text-slate-300 hover:bg-white/[0.08] hover:text-emerald-300 hover:border-emerald-400/30'
                  : 'bg-slate-50/90 border border-slate-200/60 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
              aria-label="Thông báo từ Admin và Hệ thống"
            >
              <Bell className="w-5 h-5" />
              {showNotifDot && (
                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-950" />
              )}
            </button>
            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold whitespace-nowrap shadow-xl z-50 border border-emerald-400/20">
              Thông báo từ Admin &amp; Quà lễ
            </div>
          </div>

          {/* Admin Login / Control Center Shortcut */}
          {(onOpenAdminLogin || isAdmin) && (
            <div className="relative group flex justify-center w-full">
              <button
                type="button"
                onClick={() => {
                  if (isAdmin) {
                    setActiveTab('control');
                  } else {
                    onOpenAdminLogin?.();
                  }
                }}
                className={`relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer btn-3d-surface ${
                  isAdmin && activeTab === 'control'
                    ? 'bg-amber-500 text-slate-950 border border-amber-400 shadow-md shadow-amber-500/25'
                    : isDark
                    ? 'bg-slate-900/70 border border-amber-400/25 text-amber-400 hover:bg-amber-500/15 hover:border-amber-400/45'
                    : 'bg-amber-50/90 border border-amber-200/80 text-amber-600 hover:bg-amber-100'
                }`}
                aria-label={isAdmin ? 'Trung tâm Điều khiển Admin' : 'Đăng nhập Quản trị viên'}
              >
                <Crown className="w-5 h-5" />
              </button>
              <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900/95 backdrop-blur-md text-amber-300 text-xs font-bold whitespace-nowrap shadow-xl z-50 border border-amber-400/30">
                {isAdmin ? 'Trung tâm Điều khiển Admin' : 'Đăng nhập Quản trị viên'}
              </div>
            </div>
          )}

          {/* Theme Toggle */}
          <div className="relative group flex justify-center w-full">
            <button
              type="button"
              onClick={onToggleTheme}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer btn-3d-surface ${
                isDark
                  ? 'bg-slate-900/70 border border-white/[0.07] text-amber-400 hover:bg-white/[0.08] hover:border-amber-400/30'
                  : 'bg-slate-50/90 border border-slate-200/60 text-indigo-600 hover:bg-indigo-50'
              }`}
              aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold whitespace-nowrap shadow-xl z-50 border border-emerald-400/20">
              {isDark ? 'Chế độ Sáng tối giản' : 'Chế độ Tối kính mờ'}
            </div>
          </div>

          {/* Student Avatar */}
          <div className="relative group flex justify-center w-full pt-1">
            <button
              type="button"
              onClick={onOpenNameModal || onOpenAuthModal}
              className="relative w-10 h-10 rounded-2xl overflow-hidden border-2 border-emerald-500/70 hover:border-emerald-400 shadow-md shadow-emerald-500/15 transition-transform hover:scale-105 cursor-pointer bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center font-extrabold text-xs"
              aria-label={`Hồ sơ ${displayName}`}
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span>{displayName ? getUserInitials(displayName) : <User className="w-4 h-4" />}</span>
              )}
            </button>
            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold whitespace-nowrap shadow-xl z-50 border border-emerald-400/20">
              {displayName} · Hồ sơ học sinh
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE DRAWER (< md) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden select-none">
          <div
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <aside
            className={`relative z-10 w-[280px] h-full flex flex-col border-r p-4 justify-between overflow-y-auto backdrop-blur-2xl ${
              isDark
                ? 'bg-slate-950/95 border-white/[0.08] text-slate-100'
                : 'bg-[#f8fafc]/98 border-slate-200/70 text-slate-800'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <HolidayMax10Avatar size="md" blinking={true} clickable={true} />
                  <div>
                    <div className="font-display text-sm font-black tracking-tight">Max10 AI</div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                      {displayName}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      Tác giả: Mạc Khánh Duy
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('chat');
                  onNewChat();
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-xs btn-3d-emerald cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Đặt câu hỏi mới</span>
              </button>

              <div className="space-y-4">
                {mobileSpaceGroups.map((group) => (
                  <div key={group.id} className="space-y-1">
                    <div
                      className={`px-2 text-[10px] font-extrabold uppercase tracking-wider ${
                        currentSpace === group.id
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {group.heading}
                    </div>
                    {group.tools.map((tool) => {
                      const Icon = tool.icon;
                      const active = activeTab === tool.id || (tool.id === 'image' && activeTab === 'video');
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            if (onSelectSpace) onSelectSpace(group.id);
                            setActiveTab(tool.id);
                            onClose();
                          }}
                          className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-extrabold border border-emerald-400/30 shadow-xs'
                              : isDark
                              ? 'hover:bg-white/[0.06] text-slate-200 border border-transparent'
                              : 'hover:bg-white hover:shadow-xs text-slate-700 border border-transparent'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${tool.accent}`} />
                          <span className="truncate">{tool.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {(onOpenAdminLogin || isAdmin) && (
                <button
                  type="button"
                  onClick={() => {
                    if (isAdmin) {
                      setActiveTab('control');
                    } else {
                      onOpenAdminLogin?.();
                    }
                    onClose();
                  }}
                  className={`w-full px-3 py-2.5 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-300 hover:bg-amber-500/25'
                      : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{isAdmin ? 'Trung tâm Điều khiển Admin' : 'Đăng nhập Quản trị viên'}</span>
                </button>
              )}
              <PWAInstallButton
                variant="sidebar"
                onOpenStoreModal={
                  onOpenStoreModal
                    ? () => {
                        onOpenStoreModal();
                        onClose();
                      }
                    : undefined
                }
              />
              <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onOpenAdminNotifications?.();
                    onClose();
                  }}
                  className="relative flex-1 px-3 py-2.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Thông báo</span>
                  {showNotifDot && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`px-3 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 btn-3d-surface cursor-pointer ${
                    isDark
                      ? 'bg-slate-900 border-white/10 text-slate-100'
                      : 'bg-white border-slate-200/70 text-slate-700'
                  }`}
                >
                  {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-500" />}
                  <span>{isDark ? 'Sáng' : 'Tối'}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export interface MobileBottomNavProps {
  activeTab: MainTabId;
  activeSpace?: HubSpaceId;
  onSelectSpace: (space: HubSpaceId) => void;
  onOpenDrawer: () => void;
  isDark: boolean;
  unreadGroupMessagesCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  activeSpace,
  onSelectSpace,
  onOpenDrawer,
  isDark,
  unreadGroupMessagesCount = 0,
}) => {
  const currentSpace: HubSpaceId = activeSpace || getSpaceFromTab(activeTab);

  const items: Array<{
    id: HubSpaceId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badgeCount?: number;
  }> = [
    { id: 'ai', label: 'Gia sư', icon: Bot },
    { id: 'community', label: 'Cộng đồng', icon: Users, badgeCount: unreadGroupMessagesCount },
    { id: 'practice', label: 'Luyện tập', icon: BookOpen },
    { id: 'tools', label: 'Công cụ', icon: LayoutGrid },
  ];

  return (
    <nav
      aria-label="Điều hướng nhanh trên điện thoại"
      className={`md:hidden shrink-0 border-t px-1.5 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] grid grid-cols-4 gap-1 select-none backdrop-blur-xl z-20 ${
        isDark
          ? 'bg-slate-950/92 border-white/[0.08] text-slate-400'
          : 'bg-white/95 border-slate-200/75 text-slate-500 shadow-[0_-4px_18px_-8px_rgba(15,23,42,0.08)]'
      }`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = currentSpace === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'tools' || (item.id === 'practice' && isActive)) {
                onSelectSpace(item.id);
                onOpenDrawer();
              } else {
                onSelectSpace(item.id);
              }
            }}
            className={`relative min-h-[44px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              isActive
                ? isDark
                  ? 'text-emerald-400 bg-emerald-500/12'
                  : 'text-emerald-700 bg-emerald-50'
                : isDark
                ? 'hover:bg-white/[0.05] text-slate-400'
                : 'hover:bg-slate-100 text-slate-500'
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            <span>{item.label}</span>
            {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
              <span className="absolute top-1 right-[20%] min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                {item.badgeCount > 9 ? '9+' : item.badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

