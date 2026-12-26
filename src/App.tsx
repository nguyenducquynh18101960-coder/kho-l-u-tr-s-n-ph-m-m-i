import React, { Suspense, lazy, useState, useEffect, useMemo } from 'react';
import { GradeLevel, ChatSession, ChatMessage, SubjectInfo, UserPresenceStatus } from './types';
import { BackgroundTheme, PRESET_THEMES, STORAGE_KEY_BG_THEME, STORAGE_KEY_VOICE_CALL } from './types/theme';
import { UserAccount, STORAGE_KEY_AUTH_USER, isUserAdmin, STORAGE_KEY_USER_GENDER, saveAccountToHistory, MASTER_SECURITY_CODE } from './types/auth';
import { GenderType, STORAGE_KEY_USER_AVATAR } from './data/presetAvatars';
import { SUBJECTS } from './data/subjects';
import { useAutoUpdate } from './hooks/useAutoUpdate';
import { applyPhotoEditToDataUrl } from './utils/photoEditor';
import { extractCleanMaxScript, isMaxScriptCode } from './utils/maxScriptParser';
import { CountryCode, QuizRole, QuizTopicId, getCountryCulture } from './data/countryCultures';
import {
  GlobalStudyProfile,
  VirtualStudyBuddy,
  StudyPresenceStatus,
  StudyLanguageMode,
  CURRICULUM_STANDARDS,
  VIRTUAL_STUDY_BUDDIES,
  SLASH_COMMANDS,
  loadGlobalStudyProfile,
  saveGlobalStudyProfile,
  getLanguageLabelForConfig,
  resolveCountryInput,
  resolveLanguageInput,
  resolveSubjectInput,
  findRandomBuddies,
  findBuddyByNameOrId,
  parseSlashCommand,
} from './data/globalStudySystem';

// Study Hub UI Components
import { Header } from './components/chatgpt/Header';
import { Sidebar, MobileBottomNav, HubSpaceId, MainTabId, getSpaceFromTab } from './components/chatgpt/Sidebar';
import { ContextPanel } from './components/chatgpt/ContextPanel';
import { HistoryDrawer } from './components/chatgpt/HistoryDrawer';
import { ChatView } from './components/chatgpt/ChatView';
import { AdminUpdateBar } from './components/chatgpt/AdminUpdateBar';
import { UpdatingScreen } from './components/chatgpt/UpdatingScreen';
import { OfflineIndicator } from './components/chatgpt/OfflineIndicator';
import { AIVoicePlayerBar } from './components/chatgpt/AIVoicePlayerBar';
import { MessageNotificationBanner } from './components/chatgpt/MessageNotificationBanner';
import { LevelUpCelebrationOverlay } from './components/chatgpt/LevelUpCelebrationOverlay';
import { IncomingCallModal } from './components/chatgpt/IncomingCallModal';
import { GlobalMusicPlayerHost } from './components/chatgpt/GlobalMusicPlayerHost';
import { ChristmasSnowfall } from './components/chatgpt/ChristmasSnowAndGift';
import { TikTokAppShell } from './components/tiktok/TikTokAppShell';
import { WelcomeLandingPage } from './components/WelcomeLandingPage';
import {
  VIP_UPDATED_EVENT,
  buildStudyMemoryDirective,
  loadStudyMemory,
  restoreVipFromStorage,
} from './utils/vipLicenseStore';

// Modals & Device Helper
import { getOrCreateDeviceId } from './components/chatgpt/Max10SecurityVerification';
import { Max10IntroSplash } from './components/chatgpt/Max10IntroSplash';
import type { SubscriptionPlan } from './components/chatgpt/PricingUpgradeModal';

const ThemeBackgroundModal = lazy(() =>
  import('./components/chatgpt/ThemeBackgroundModal').then((m) => ({ default: m.ThemeBackgroundModal }))
);
const AIVoiceModal = lazy(() =>
  import('./components/chatgpt/AIVoiceModal').then((m) => ({ default: m.AIVoiceModal }))
);
const UserNameModal = lazy(() =>
  import('./components/chatgpt/UserNameModal').then((m) => ({ default: m.UserNameModal }))
);
const AvatarModal = lazy(() =>
  import('./components/chatgpt/AvatarModal').then((m) => ({ default: m.AvatarModal }))
);
const AuthModal = lazy(() =>
  import('./components/chatgpt/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const StorePublishModal = lazy(() =>
  import('./components/chatgpt/StorePublishModal').then((m) => ({ default: m.StorePublishModal }))
);
const PricingUpgradeModal = lazy(() =>
  import('./components/chatgpt/PricingUpgradeModal').then((m) => ({ default: m.PricingUpgradeModal }))
);

// Lazy-loaded Heavy Feature Tabs
const GroupChatStudio = lazy(() =>
  import('./components/chatgpt/GroupChatStudio').then((m) => ({ default: m.GroupChatStudio }))
);
const TeacherLounge = lazy(() =>
  import('./components/chatgpt/TeacherLounge').then((m) => ({ default: m.TeacherLounge }))
);
const MediaStudio = lazy(() =>
  import('./components/chatgpt/MediaStudio').then((m) => ({ default: m.MediaStudio }))
);
const Max10ControlCenter = lazy(() =>
  import('./components/chatgpt/Max10ControlCenter').then((m) => ({ default: m.Max10ControlCenter }))
);
const MemorizeMinigameHub = lazy(() =>
  import('./components/chatgpt/MemorizeMinigameHub').then((m) => ({ default: m.MemorizeMinigameHub }))
);
const ExamPractice = lazy(() =>
  import('./components/ExamPractice').then((m) => ({ default: m.ExamPractice }))
);
const EssayGrader = lazy(() =>
  import('./components/EssayGrader').then((m) => ({ default: m.EssayGrader }))
);
const FormulaGuide = lazy(() =>
  import('./components/FormulaGuide').then((m) => ({ default: m.FormulaGuide }))
);
const DiagramCodeStudio = lazy(() =>
  import('./components/DiagramCodeStudio').then((m) => ({ default: m.DiagramCodeStudio }))
);
const StudyBoostHub = lazy(() =>
  import('./components/StudyBoostHub').then((m) => ({ default: m.StudyBoostHub }))
);
const AuthorBirthdayModal = lazy(() =>
  import('./components/chatgpt/ChristmasSnowAndGift').then((m) => ({ default: m.AuthorBirthdayModal }))
);
const StudyPlan = lazy(() =>
  import('./components/StudyPlan').then((m) => ({ default: m.StudyPlan }))
);
const MindMapStudio = lazy(() =>
  import('./components/MindMapStudio').then((m) => ({ default: m.MindMapStudio }))
);
const Achievements = lazy(() =>
  import('./components/Achievements').then((m) => ({ default: m.Achievements }))
);
const PersonalSchedule = lazy(() =>
  import('./components/PersonalSchedule').then((m) => ({ default: m.PersonalSchedule }))
);
const ClassManagement = lazy(() =>
  import('./components/chatgpt/ClassManagement').then((m) => ({ default: m.ClassManagement }))
);
const XpSpinScreen = lazy(() =>
  import('./components/chatgpt/XpSpinScreen').then((m) => ({ default: m.XpSpinScreen }))
);
const KnowledgeGapTracker = lazy(() =>
  import('./components/chatgpt/KnowledgeGapTracker').then((m) => ({ default: m.KnowledgeGapTracker }))
);

import { HolidayGiftAnimationModal, detectActiveHoliday, getVisibleHolidays, HolidayId } from './components/chatgpt/HolidayGiftAnimationModal';
const AchievementsModal = lazy(() =>
  import('./components/chatgpt/AchievementsModal').then((m) => ({ default: m.AchievementsModal }))
);
const BirthdaySurpriseModal = lazy(() =>
  import('./components/chatgpt/BirthdaySurpriseModal').then((m) => ({ default: m.BirthdaySurpriseModal }))
);
const HolidayShowcaseModal = lazy(() =>
  import('./components/chatgpt/HolidayShowcaseModal').then((m) => ({ default: m.HolidayShowcaseModal }))
);
const XpSpinModal = lazy(() =>
  import('./components/chatgpt/XpSpinModal').then((m) => ({ default: m.XpSpinModal }))
);
import { STORAGE_KEY_USER_DOB } from './types/auth';
import { loadStudentAchievements, saveStudentAchievements } from './data/initialAchievements';
import { calculateLevel } from './types/achievements';
import { celebrateMilestone } from './utils/confettiFireworks';
import { soundEffects } from './utils/soundEffects';
import { getDailyQuestionQuota, MAX_DAILY_QUESTIONS } from './data/questionQuota';
import { purgeUnrelatedLegacyClassGroups } from './data/classSystemData';
import { isSearchEngineBot, syncHomepageSeoMeta } from './utils/seoBot';
import {
  addVipUnlockedDecorations,
  AvatarFrameId,
  loadLocalDecorations,
  NameplateId,
  saveLocalDecorations,
} from './data/profileDecorations';

const STORAGE_KEY_SESSIONS = 'max10_chat_sessions_v3';
const STORAGE_KEY_SELECTED_GRADE = 'max10_selected_grade_v1';
const STORAGE_KEY_USER_NAME = 'max10_user_name_v1';
const STORAGE_KEY_THEME_MODE = 'max10_theme_mode_v2';
const STORAGE_KEY_COUNTRY_CODE = 'max10_country_culture_v1';
const STORAGE_KEY_BILINGUAL_MODE = 'max10_bilingual_mode_v1';
const STORAGE_KEY_QUIZ_SUBJECT = 'max10_quiz_subject_v1';
const STORAGE_KEY_QUIZ_ROLE = 'max10_quiz_role_v1';
const STORAGE_KEY_WELCOME_SEEN = 'max10_welcome_seen_v1';

export function App() {
  // Theme & Light Mode default (clean white/soft-slate with crisp dark text)
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_THEME_MODE);
      if (saved) return saved === 'dark';
      return false;
    }
    return false;
  });

  // Background Theme
  const [activeTheme, setActiveTheme] = useState<BackgroundTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BG_THEME);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return PRESET_THEMES[0];
  });

  const [voiceThemeEnabled, setVoiceThemeEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VOICE_CALL);
      return saved !== 'false';
    } catch (e) {}
    return true;
  });

  // User & Profile
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AUTH_USER);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  const [userName, setUserName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER_NAME);
      if (saved && saved.trim()) return saved;
      if (currentUser?.name) return currentUser.name;
    } catch (e) {}
    return 'Bạn học';
  });

  const [userAvatar, setUserAvatar] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER_AVATAR);
      if (saved) return saved;
      if (currentUser?.avatar) return currentUser.avatar;
    } catch (e) {}
    return '';
  });

  const [userGender, setUserGender] = useState<GenderType>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER_GENDER);
      if (saved === 'male' || saved === 'female' || saved === 'other') return saved as GenderType;
      if (currentUser?.gender) return currentUser.gender as GenderType;
    } catch (e) {}
    return 'male';
  });

  const [userDob, setUserDob] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER_DOB);
      if (saved) return saved;
      if (currentUser?.dob) return currentUser.dob;
    } catch (e) {}
    return '2010-09-15';
  });

  const [showBirthdayModal, setShowBirthdayModal] = useState<boolean>(false);

  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan>(() => {
    const persisted = restoreVipFromStorage();
    if (persisted?.appPlan) return persisted.appPlan;
    return (currentUser?.plan as SubscriptionPlan) || 'free';
  });

  useEffect(() => {
    const persisted = restoreVipFromStorage();
    if (persisted?.appPlan) {
      setSubscriptionPlan(persisted.appPlan);
    }
    const handleVipUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent).detail;
      if (detail?.appPlan) {
        setSubscriptionPlan(detail.appPlan);
      }
    };
    window.addEventListener(VIP_UPDATED_EVENT, handleVipUpdate);
    return () => window.removeEventListener(VIP_UPDATED_EVENT, handleVipUpdate);
  }, []);

  // Grade level
  const [grade, setGrade] = useState<GradeLevel>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SELECTED_GRADE);
      if (saved) return saved as GradeLevel;
    } catch (e) {}
    return 'Lớp 9';
  });

  // Selected Subject for Exam & Tool views
  const [currentSubjectIndex, setCurrentSubjectIndex] = useState<number>(0);
  const currentSubject: SubjectInfo = SUBJECTS[currentSubjectIndex] || SUBJECTS[0];

  // Country & Language Culture + Interactive Quiz & Voice Tutor Mode
  const [countryCode, setCountryCode] = useState<CountryCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COUNTRY_CODE);
      if (saved && ['VN', 'US', 'GB', 'JP', 'KR', 'CN', 'DE', 'FR'].includes(saved)) {
        return saved as CountryCode;
      }
    } catch {}
    return 'VN';
  });

  const [bilingualMode, setBilingualMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BILINGUAL_MODE);
      return saved !== 'false';
    } catch {}
    return true;
  });

  const [quizVoiceMode, setQuizVoiceMode] = useState<boolean>(false);

  const [quizSubject, setQuizSubject] = useState<QuizTopicId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUIZ_SUBJECT);
      if (saved && ['Toán', 'Văn', 'Anh', 'Lịch sử', 'Giao tiếp', 'KHTN', 'Địa lý'].includes(saved)) {
        return saved as QuizTopicId;
      }
    } catch {}
    return 'Toán';
  });

  const [quizRole, setQuizRole] = useState<QuizRole>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUIZ_ROLE);
      if (saved === 'deskmate') return 'deskmate';
    } catch {}
    return 'tutor';
  });

  const [globalStudyProfile, setGlobalStudyProfile] = useState<GlobalStudyProfile>(() =>
    loadGlobalStudyProfile(
      localStorage.getItem(STORAGE_KEY_USER_NAME) || 'Bạn học',
      localStorage.getItem(STORAGE_KEY_SELECTED_GRADE) || 'Lớp 9',
      'VN'
    )
  );
  const [activeStudyBuddy, setActiveStudyBuddy] = useState<VirtualStudyBuddy | null>(null);

  const updateGlobalStudyProfile = (
    updater: (prev: GlobalStudyProfile) => GlobalStudyProfile
  ) => {
    setGlobalStudyProfile((prev) => {
      const next = updater(prev);
      saveGlobalStudyProfile(next);
      return next;
    });
  };

  const appendSessionMessages = (newMsgs: ChatMessage[]) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSessionId) {
          return { ...s, messages: [...s.messages, ...newMsgs] };
        }
        return s;
      })
    );
  };

  const handleSelectCountry = (code: CountryCode) => {
    setCountryCode(code);
    try {
      localStorage.setItem(STORAGE_KEY_COUNTRY_CODE, code);
    } catch {}
    const culture = getCountryCulture(code);
    const nextLangMode: StudyLanguageMode =
      code === 'VN' ? 'vi' : bilingualMode ? 'bilingual' : 'native';
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      countryCode: culture.code,
      countryName: culture.name,
      flag: culture.flag,
      languageMode: nextLangMode,
      activeLanguageLabel: getLanguageLabelForConfig(code, nextLangMode),
    }));

    // Prompt user which country curriculum, grade level, and subject they want to study when switching country
    const std = CURRICULUM_STANDARDS[code];
    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const promptMsg: ChatMessage = {
      id: 'msg-country-prompt-' + Date.now(),
      role: 'assistant',
      content: `Đã chuyển sang khu vực **${culture.flag} ${culture.name}** (${std.standardName}). Bạn muốn học chương trình của nước nào, cấp học nào và môn gì? Hãy chọn nhanh trong thẻ bên dưới hoặc gõ \`/hoibai ${culture.shortName} Toán\` nhé!`,
      timestamp: nowTime,
      discordEmbed: {
        kind: 'curriculum_prompt',
        title: `Chuyển đổi sang chương trình ${culture.flag} ${culture.name}`,
        subtitle: `Bạn muốn học chương trình của nước nào, cấp học nào và môn gì? Hệ thống sẽ hiệu chỉnh 100% kiến thức, đơn vị đo lường (${std.unitSystem}) và chuẩn bài tập theo quốc gia bạn chọn.`,
        currentCountryCode: code,
        currentGrade: globalStudyProfile.gradeLabel || grade,
        currentSubject: quizSubject,
        currentLanguageMode: nextLangMode,
      },
    };
    appendSessionMessages([promptMsg]);
  };

  const handleToggleBilingualMode = () => {
    setBilingualMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY_BILINGUAL_MODE, next ? 'true' : 'false');
      } catch {}
      const nextLangMode: StudyLanguageMode =
        countryCode === 'VN' ? 'vi' : next ? 'bilingual' : 'native';
      updateGlobalStudyProfile((p) => ({
        ...p,
        languageMode: nextLangMode,
        activeLanguageLabel: getLanguageLabelForConfig(countryCode, nextLangMode),
      }));
      return next;
    });
  };

  const handleSelectQuizSubject = (topic: QuizTopicId) => {
    setQuizSubject(topic);
    try {
      localStorage.setItem(STORAGE_KEY_QUIZ_SUBJECT, topic);
    } catch {}
    updateGlobalStudyProfile((p) => ({
      ...p,
      subjectLabel: topic,
    }));
  };

  const handleSelectQuizRole = (role: QuizRole) => {
    setQuizRole(role);
    try {
      localStorage.setItem(STORAGE_KEY_QUIZ_ROLE, role);
    } catch {}
  };

  const handleToggleQuizVoiceMode = () => {
    setQuizVoiceMode((prev) => {
      const next = !prev;
      if (next) {
        setActiveTabState('chat');
        setActiveSpace('ai');
      }
      return next;
    });
  };

  // Navigation tab & Study Hub 4 spaces
  const [activeTab, setActiveTabState] = useState<MainTabId>('chat');
  const [activeSpace, setActiveSpace] = useState<HubSpaceId>('ai');
  const [contextPanelOpen, setContextPanelOpen] = useState<boolean>(true);
  const [mediaStudioSubTab, setMediaStudioSubTab] = useState<'image' | 'procreate' | '3d' | 'video'>('image');
  const [pendingMaxScript, setPendingMaxScript] = useState<string | null>(null);
  const [showAuthorBirthdayModal, setShowAuthorBirthdayModal] = useState<boolean>(false);

  const setActiveTab = (tab: MainTabId) => {
    setActiveTabState(tab);
    setActiveSpace(getSpaceFromTab(tab));
    if (tab === 'video') setMediaStudioSubTab('video');
    else if (tab === 'image' && mediaStudioSubTab === 'video') setMediaStudioSubTab('image');
  };

  const handleSelectSpace = (space: HubSpaceId) => {
    setActiveSpace(space);
    setContextPanelOpen(true);
    if (getSpaceFromTab(activeTab) !== space) {
      if (space === 'ai') setActiveTabState('chat');
      else if (space === 'community') setActiveTabState('group');
      else if (space === 'practice') setActiveTabState('exam');
      else setActiveTabState('schedule');
    }
  };

  // Mobile nav drawer & History drawer toggles
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState<boolean>(false);

  // Chat Sessions
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    const defaultSession: ChatSession = {
      id: 'session-default',
      title: 'Chinh phục Điểm 10 Lớp 9',
      createdAt: Date.now(),
      grade: 'Lớp 9',
      messages: [],
    };
    return [defaultSession];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    return sessions[0]?.id || 'session-default';
  });

  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // Auto-Update hook
  const { status: autoUpdateStatus, autoUpdateNotice, secondsUntilRefresh } = useAutoUpdate();

  // Search engine crawler detection (Googlebot / Bingbot / Social scrapers)
  const isBotCrawler = useMemo(() => isSearchEngineBot(), []);

  // Modals
  // Land directly on the TikTok-style home feed without arrival popup
  const [showIntroSplash, setShowIntroSplash] = useState<boolean>(false);
  const [showWelcomePage, setShowWelcomePage] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined') return false;
      return localStorage.getItem(STORAGE_KEY_WELCOME_SEEN) !== 'true';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    syncHomepageSeoMeta();
  }, []);

  // User Requirement: "với lại khi phóng to thì ẩn cả chỗ đặt câu hỏi mới từ chô Max10 AI-Gia Sư điểm 10 THCS ấn luôn"
  const [isChatFullscreen, setIsChatFullscreen] = useState<boolean>(false);
  const [unreadGroupMessagesCount, setUnreadGroupMessagesCount] = useState<number>(0);
  const [latestIncomingNotifId, setLatestIncomingNotifId] = useState<string>('');
  const [seenNotificationSignature, setSeenNotificationSignature] = useState<string>(() => {
    try {
      return localStorage.getItem('max10_seen_notification_signature_v1') || '';
    } catch {
      return '';
    }
  });

  const currentNotificationSignature = useMemo(() => {
    const monthKey = new Date().getMonth() + 1;
    const holidayIds = getVisibleHolidays()
      .map((h) => h.id)
      .join(',');
    const statusVersion = autoUpdateStatus?.version || 'init';
    const publishedAt = autoUpdateStatus?.lastPublishedAt || 0;
    const noticeFlag = autoUpdateNotice ? '1' : '0';
    return `${statusVersion}|${publishedAt}|m${monthKey}:${holidayIds}|n${noticeFlag}|${latestIncomingNotifId}`;
  }, [
    autoUpdateStatus?.version,
    autoUpdateStatus?.lastPublishedAt,
    autoUpdateNotice,
    latestIncomingNotifId,
  ]);

  const hasUnreadAdminNotifications = useMemo(() => {
    if (unreadGroupMessagesCount > 0) return true;
    return Boolean(
      currentNotificationSignature &&
        currentNotificationSignature !== seenNotificationSignature
    );
  }, [
    unreadGroupMessagesCount,
    currentNotificationSignature,
    seenNotificationSignature,
  ]);

  const markNotificationsAsSeen = () => {
    setSeenNotificationSignature(currentNotificationSignature);
    setUnreadGroupMessagesCount(0);
    try {
      localStorage.setItem(
        'max10_seen_notification_signature_v1',
        currentNotificationSignature
      );
    } catch {}
  };

  useEffect(() => {
    const onNewAdminMsg = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (detail?.id) {
        setLatestIncomingNotifId(detail.id);
      }
    };
    const onNotifViewed = () => {
      markNotificationsAsSeen();
    };
    const onOpenHolidayEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ holidayId?: HolidayId }>).detail;
      if (detail?.holidayId) setHolidayGiftInitialId(detail.holidayId);
      setIsExactHolidayToday(false);
      setShowHolidayGiftModal(true);
    };
    window.addEventListener('max10:admin-message', onNewAdminMsg);
    window.addEventListener('max10_notifications_viewed', onNotifViewed);
    window.addEventListener('max10_open_notifications_in_chat', onNotifViewed);
    window.addEventListener('max10_open_holiday_gift', onOpenHolidayEvent);
    return () => {
      window.removeEventListener('max10:admin-message', onNewAdminMsg);
      window.removeEventListener('max10_notifications_viewed', onNotifViewed);
      window.removeEventListener('max10_open_notifications_in_chat', onNotifViewed);
      window.removeEventListener('max10_open_holiday_gift', onOpenHolidayEvent);
    };
  }, [currentNotificationSignature]);

  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [showNameModal, setShowNameModal] = useState<boolean>(false);
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authInitialTab, setAuthInitialTab] = useState<'guest' | 'admin'>('guest');
  const [showStoreModal, setShowStoreModal] = useState<boolean>(false);
  const [showPricingModal, setShowPricingModal] = useState<boolean>(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState<boolean>(false);
  const [showHolidayGiftModal, setShowHolidayGiftModal] = useState<boolean>(false);
  const [holidayGiftInitialId, setHolidayGiftInitialId] = useState<HolidayId | undefined>(undefined);
  const [showHolidayShowcaseModal, setShowHolidayShowcaseModal] = useState<boolean>(false);
  const [holidayShowcaseInitialId, setHolidayShowcaseInitialId] = useState<HolidayId | undefined>(undefined);
  const [isExactHolidayToday, setIsExactHolidayToday] = useState<boolean>(false);
  const [showXpSpinModal, setShowXpSpinModal] = useState<boolean>(false);
  const [pricingInitialState, setPricingInitialState] = useState<{
    initialPlan?: 'plus' | 'premium';
    initialStep?: 'plans' | 'checkout';
  }>({});

  // Sync dark class on document html
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_KEY_THEME_MODE, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_KEY_THEME_MODE, 'light');
    }
  }, [isDark]);

  // Purge legacy auto-created class groups ("Nhóm Học Tập Chính Thức") & sync registered teacher classes from backend
  useEffect(() => {
    purgeUnrelatedLegacyClassGroups();
    fetch('/api/classes/registered')
      .then((r) =>
        r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null
      )
      .then((data) => {
        if (data?.success && Array.isArray(data.classes) && data.classes.length > 0) {
          try {
            const raw = localStorage.getItem('max10_registered_classes_v2');
            const existing = raw ? JSON.parse(raw) : [];
            const map = new Map<string, any>();
            [...data.classes, ...(Array.isArray(existing) ? existing : [])].forEach((c: any) => {
              if (c && c.id) map.set(c.id, c);
            });
            localStorage.setItem('max10_registered_classes_v2', JSON.stringify(Array.from(map.values())));
            window.dispatchEvent(new CustomEvent('max10_classes_updated'));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  // Save Sessions (never wipe valid URLs to "" inside a truthy generatedImage object!)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    } catch {
      try {
        const compacted = sessions.slice(0, 12).map((s) => ({
          ...s,
          messages: s.messages.slice(-24).map((m) => {
            const keepImage =
              m.generatedImage &&
              m.generatedImage.url &&
              m.generatedImage.url.length <= 250000
                ? {
                    ...m.generatedImage,
                    fallbackUrl:
                      m.generatedImage.fallbackUrl && m.generatedImage.fallbackUrl.length <= 250000
                        ? m.generatedImage.fallbackUrl
                        : m.generatedImage.url,
                    svgMarkup: undefined,
                  }
                : undefined;
            return {
              ...m,
              generatedImage: keepImage,
              generatedImages: undefined,
            };
          }),
        }));
        localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(compacted));
      } catch {}
    }
  }, [sessions]);

  // Active chat session
  const activeSession = useMemo(() => {
    return sessions.find((s) => s.id === currentSessionId) || sessions[0];
  }, [sessions, currentSessionId]);

  // Update messages in active session
  const updateActiveSessionMessages = (newMessages: ChatMessage[]) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSessionId) {
          let updatedTitle = s.title;
          if (s.messages.length === 0 && newMessages.length > 0) {
            const firstUser = newMessages.find((m) => m.role === 'user');
            if (firstUser) {
              const rawTitleSource =
                firstUser.content?.trim() ||
                firstUser.attachment?.name ||
                'Đoạn chat mới';
              updatedTitle =
                rawTitleSource.slice(0, 32).trim() + (rawTitleSource.length > 32 ? '...' : '');
            }
          }
          return { ...s, messages: newMessages, title: updatedTitle };
        }
        return s;
      })
    );
  };

  // Create new chat
  const handleNewChat = () => {
    const newId = 'session-' + Date.now();
    const newSession: ChatSession = {
      id: newId,
      title: 'Cuộc trò chuyện mới',
      createdAt: Date.now(),
      grade,
      messages: [],
    };
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newId);
    setActiveTab('chat');
  };

  // Delete chat session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length === 0) {
        const fallback: ChatSession = {
          id: 'session-' + Date.now(),
          title: 'Cuộc trò chuyện mới',
          createdAt: Date.now(),
          grade,
          messages: [],
        };
        setCurrentSessionId(fallback.id);
        return [fallback];
      }
      if (currentSessionId === id) {
        setCurrentSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  // Rename chat session
  const handleRenameSession = (id: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: trimmed } : s))
    );
  };

  const sendToAiBackend = async (
    text: string,
    image: {
      data: string;
      mimeType: string;
      previewUrl?: string;
      name?: string;
      isImage?: boolean;
      size?: number;
    } | null | undefined,
    isThinking: boolean | undefined,
    mode: 'tutor' | 'grade_10_secret' | 'mindmap' | 'trap_detector' | 'all_in_one' | undefined,
    quizOverrides:
      | {
          interactiveQuizMode?: boolean;
          quizSubject?: QuizTopicId;
          quizRole?: QuizRole;
          isImageMode?: boolean;
          isVideoMode?: boolean;
          isDiagramMode?: boolean;
        }
      | undefined,
    overrideBuddy?: VirtualStudyBuddy | null,
    overrideCountryCode?: CountryCode,
    overrideLanguageMode?: StudyLanguageMode,
    overrideGradeLabel?: string,
    overrideSubjectLabel?: QuizTopicId
  ) => {
    const isImgAttachment = image
      ? image.isImage !== undefined
        ? image.isImage
        : Boolean(image.mimeType?.startsWith('image/'))
      : false;
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      imagePreview: isImgAttachment ? image?.previewUrl : undefined,
      attachment: image
        ? {
            name: image.name || (isImgAttachment ? 'hinh-anh.jpg' : 'tep-dinh-kem'),
            mimeType: image.mimeType,
            isImage: isImgAttachment,
            previewUrl: isImgAttachment ? image.previewUrl : null,
            size: image.size,
          }
        : undefined,
    };

    const currentMsgs = activeSession ? [...activeSession.messages, userMsg] : [userMsg];
    updateActiveSessionMessages(currentMsgs);
    setChatLoading(true);

    const effectiveQuizMode =
      quizOverrides?.interactiveQuizMode !== undefined ? quizOverrides.interactiveQuizMode : quizVoiceMode;
    const effectiveQuizSubject = overrideSubjectLabel || quizOverrides?.quizSubject || quizSubject;
    const effectiveQuizRole = quizOverrides?.quizRole || quizRole;
    const effectiveCountry = overrideCountryCode || countryCode;
    const effectiveLanguageMode = overrideLanguageMode || globalStudyProfile.languageMode;
    const effectiveGradeLabel = overrideGradeLabel || globalStudyProfile.gradeLabel || grade;
    const buddyInUse = overrideBuddy !== undefined ? overrideBuddy : activeStudyBuddy;
    const std = CURRICULUM_STANDARDS[effectiveCountry];

    let effectiveImage = image;
    if (!effectiveImage) {
      const prevPhotoEditMsg = [...currentMsgs]
        .reverse()
        .find((m) => m.role === 'assistant' && m.generatedImage?.style === 'photo_edit' && m.generatedImage?.url);
      const looksLikeFollowupPhotoEdit =
        Boolean(prevPhotoEditMsg) &&
        /^(thêm|đổi|bỏ|xóa|sửa|chỉnh|làm|biến|chuyển|tô|xoay|lật|cắt|viết)/i.test(text.trim());
      const prevUrl = prevPhotoEditMsg?.generatedImage?.url || '';
      if (looksLikeFollowupPhotoEdit && prevUrl.startsWith('data:image/') && !prevUrl.startsWith('data:image/svg+xml')) {
        const commaIdx = prevUrl.indexOf(',');
        if (commaIdx > 0) {
          const header = prevUrl.slice(5, commaIdx);
          effectiveImage = {
            name: 'edited-photo.png',
            mimeType: header.split(';')[0] || 'image/png',
            data: prevUrl.slice(commaIdx + 1),
            previewUrl: prevUrl,
            isImage: true,
          };
        }
      }
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: effectiveGradeLabel,
          subject: effectiveQuizMode ? effectiveQuizSubject : currentSubject.name,
          mode: mode || (isThinking ? 'grade_10_secret' : 'tutor'),
          isImageMode: Boolean(quizOverrides?.isImageMode),
          isVideoMode: effectiveImage?.data ? false : Boolean(quizOverrides?.isVideoMode),
          isDiagramMode: effectiveImage?.data ? false : Boolean(quizOverrides?.isDiagramMode),
          messages: currentMsgs.map((m) => ({
            role: m.role,
            content: m.content,
            type: m.generatedVideo
              ? 'video'
              : m.generatedImage || m.generatedImages?.length
              ? 'image'
              : 'text',
            revisedPrompt:
              m.generatedImage?.enhancedPrompt ||
              m.generatedImage?.prompt ||
              m.generatedImages?.[0]?.enhancedPrompt ||
              m.generatedImages?.[0]?.prompt,
            svgMarkup: m.generatedImage?.svgMarkup || m.generatedImages?.[0]?.svgMarkup,
            videoMeta: m.generatedVideo
              ? {
                  title: m.generatedVideo.title,
                  topic: m.generatedVideo.topic,
                  script: m.generatedVideo.script,
                  khungHinh: m.generatedVideo.khungHinh,
                  visualPrompt: m.generatedVideo.visualPrompt,
                  motionSpeed: m.generatedVideo.motionSpeed,
                  accentColor: m.generatedVideo.accentColor,
                }
              : undefined,
          })),
          message: `${buildStudyMemoryDirective(loadStudyMemory())}\n${text}`,
          image: effectiveImage ? { mimeType: effectiveImage.mimeType, data: effectiveImage.data, name: effectiveImage.name } : null,
          attachment: effectiveImage ? { mimeType: effectiveImage.mimeType, data: effectiveImage.data, name: effectiveImage.name } : null,
          userName,
          isThinking: Boolean(isThinking || loadStudyMemory().aiMode === 'deepthink'),
          countryCode: effectiveCountry,
          bilingualMode: effectiveLanguageMode === 'bilingual' || bilingualMode,
          interactiveQuizMode: effectiveQuizMode,
          quizSubject: effectiveQuizSubject,
          quizRole: effectiveQuizRole,
          studyContext: {
            curriculumCountryName: std.countryName,
            curriculumStandard: std.standardName,
            curriculumUnits: std.unitSystem,
            curriculumCalibration: std.calibrationPrompt,
            studyGrade: effectiveGradeLabel,
            studySubject: effectiveQuizSubject,
            languageMode: effectiveLanguageMode,
            activeBuddy: buddyInUse
              ? {
                  id: buddyInUse.id,
                  name: buddyInUse.name,
                  tag: buddyInUse.tag,
                  countryCode: buddyInUse.countryCode,
                  countryName: buddyInUse.countryName,
                  flag: buddyInUse.flag,
                  nativeLanguage: buddyInUse.nativeLanguage,
                  grade: buddyInUse.grade,
                  strongSubject: buddyInUse.strongSubject,
                  personality: buddyInUse.personality,
                }
              : null,
          },
        }),
      });

      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        throw new Error('Gia sư AI đang xử lý nhiều yêu cầu, bạn vui lòng thử lại sau vài giây nhé.');
      }
      const data = await res.json();
      if (data.friendlyError) {
        const busyReply: ChatMessage = {
          id: 'msg-busy-' + Date.now(),
          role: 'assistant',
          content: `⏳ ${data.friendlyError}`,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        };
        updateActiveSessionMessages([...currentMsgs, busyReply]);
        return;
      }
      if (data.reply || data.success) {
        let resolvedGeneratedImage = data.generatedImage;
        if (resolvedGeneratedImage?.photoEditRecipe) {
          const sourceDataUrl =
            effectiveImage?.previewUrl ||
            (effectiveImage?.data && effectiveImage?.mimeType
              ? `data:${effectiveImage.mimeType};base64,${effectiveImage.data}`
              : '');
          if (sourceDataUrl) {
            try {
              const renderedUrl = await applyPhotoEditToDataUrl(
                sourceDataUrl,
                resolvedGeneratedImage.photoEditRecipe
              );
              resolvedGeneratedImage = {
                ...resolvedGeneratedImage,
                url: renderedUrl,
                fallbackUrl: renderedUrl,
              };
            } catch (canvasErr) {
              console.warn('Client canvas photo edit fallback:', canvasErr);
            }
          }
        }
        const aiMsg: ChatMessage = {
          id: 'msg-ai-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          role: 'assistant',
          content: data.reply || data.message || 'Max10 AI đã hoàn tất bài giảng cho bạn!',
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          generatedImage: resolvedGeneratedImage,
          generatedImages: Array.isArray(data.generatedImages) ? data.generatedImages : undefined,
          generatedVideo: data.generatedVideo,
          deepThinkingContent: data.thinking || data.deepThinkingContent,
          buddyMeta: buddyInUse
            ? {
                id: buddyInUse.id,
                name: buddyInUse.name,
                tag: buddyInUse.tag,
                flag: buddyInUse.flag,
                countryName: buddyInUse.countryName,
                nativeLanguage: buddyInUse.nativeLanguage,
                avatarEmoji: buddyInUse.avatarEmoji,
              }
            : undefined,
        };
        updateActiveSessionMessages([...currentMsgs, aiMsg]);

        const currentQuota = getDailyQuestionQuota(isAdmin);
        if (!isAdmin && currentQuota.used >= MAX_DAILY_QUESTIONS) {
          celebrateMilestone();
          soundEffects.playMissionComplete();
        }
      } else {
        throw new Error(data.error || 'Gia sư AI đang xử lý nhiều yêu cầu, bạn vui lòng thử lại sau vài giây nhé.');
      }
    } catch {
      const errReply: ChatMessage = {
        id: 'msg-err-' + Date.now(),
        role: 'assistant',
        content: '⏳ Gia sư AI đang xử lý nhiều yêu cầu, bạn vui lòng thử lại sau vài giây nhé!',
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      updateActiveSessionMessages([...currentMsgs, errReply]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleAddStudyFriend = (buddy: VirtualStudyBuddy) => {
    const already = globalStudyProfile.friendIds.includes(buddy.id);
    const nextFriendIds = already
      ? globalStudyProfile.friendIds
      : [...globalStudyProfile.friendIds, buddy.id];
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      friendIds: nextFriendIds,
    }));
    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const addedMsg: ChatMessage = {
      id: 'msg-friend-' + Date.now(),
      role: 'assistant',
      content: already
        ? `**${buddy.flag} ${buddy.name}#${buddy.tag}** đã có sẵn trong danh sách bạn bè của bạn.`
        : `Đã kết bạn thành công với **${buddy.flag} ${buddy.name}#${buddy.tag}** (${buddy.nativeLanguage})!`,
      timestamp: nowTime,
      discordEmbed: {
        kind: 'buddy_added',
        buddy,
        alreadyFriend: already,
        totalFriends: nextFriendIds.length,
      },
    };
    appendSessionMessages([addedMsg]);
  };

  const handleStartBuddyChat = async (buddy: VirtualStudyBuddy) => {
    setActiveStudyBuddy(buddy);
    setQuizVoiceMode(false);
    setCountryCode(buddy.countryCode);
    try {
      localStorage.setItem(STORAGE_KEY_COUNTRY_CODE, buddy.countryCode);
    } catch {}
    const culture = getCountryCulture(buddy.countryCode);
    const nextLangMode: StudyLanguageMode = buddy.countryCode === 'VN' ? 'vi' : 'bilingual';
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      countryCode: culture.code,
      countryName: culture.name,
      flag: culture.flag,
      languageMode: nextLangMode,
      activeLanguageLabel: getLanguageLabelForConfig(buddy.countryCode, nextLangMode),
    }));

    const starterPrompt =
      buddy.countryCode === 'VN'
        ? `Chào ${buddy.name}! Mình muốn trò chuyện và cùng bạn ôn môn ${buddy.strongSubject} nhé!`
        : `Xin chào ${buddy.name}! Mình muốn trò chuyện và học cùng bạn bằng ${buddy.nativeLanguage} (có dịch tiếng Việt bên dưới nhé)!`;

    await sendToAiBackend(
      starterPrompt,
      null,
      false,
      'tutor',
      { interactiveQuizMode: false, quizSubject: buddy.strongSubject },
      buddy,
      buddy.countryCode,
      nextLangMode,
      globalStudyProfile.gradeLabel,
      buddy.strongSubject
    );
  };

  const handleExitBuddyChat = () => {
    const oldBuddy = activeStudyBuddy;
    setActiveStudyBuddy(null);
    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    appendSessionMessages([
      {
        id: 'msg-exit-buddy-' + Date.now(),
        role: 'assistant',
        content: oldBuddy
          ? `👋 Đã kết thúc trò chuyện cùng **${oldBuddy.flag} ${oldBuddy.name}#${oldBuddy.tag}** và quay lại chế độ **Gia sư Max10 AI**!`
          : '👋 Đã quay lại chế độ **Gia sư Max10 AI**!',
        timestamp: nowTime,
      },
    ]);
  };

  const handleCycleStudyStatus = (nextStatus: StudyPresenceStatus) => {
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      status: nextStatus,
    }));
  };

  const handleApplyCurriculumSetup = async (config: {
    countryCode: CountryCode;
    gradeLabel: string;
    subject: QuizTopicId;
    languageMode: StudyLanguageMode;
    startQuiz: boolean;
  }) => {
    const culture = getCountryCulture(config.countryCode);
    const std = CURRICULUM_STANDARDS[config.countryCode];
    setCountryCode(config.countryCode);
    setQuizSubject(config.subject);
    setBilingualMode(config.languageMode !== 'native');
    try {
      localStorage.setItem(STORAGE_KEY_COUNTRY_CODE, config.countryCode);
      localStorage.setItem(STORAGE_KEY_QUIZ_SUBJECT, config.subject);
      localStorage.setItem(STORAGE_KEY_BILINGUAL_MODE, config.languageMode !== 'native' ? 'true' : 'false');
    } catch {}

    const langLabel = getLanguageLabelForConfig(config.countryCode, config.languageMode);
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      countryCode: culture.code,
      countryName: culture.name,
      flag: culture.flag,
      gradeLabel: config.gradeLabel,
      subjectLabel: config.subject,
      languageMode: config.languageMode,
      activeLanguageLabel: langLabel,
    }));

    if (config.startQuiz) {
      setActiveStudyBuddy(null);
      setQuizVoiceMode(true);
      const quizPrompt = `Bắt đầu dò bài từng câu một (từ dễ đến khó) môn ${config.subject} theo chuẩn ${std.standardName} (${culture.name}), cấp học ${config.gradeLabel}, hệ đơn vị ${std.unitSystem}. Hãy hỏi ngay câu đầu tiên và đợi mình trả lời!`;
      await sendToAiBackend(
        quizPrompt,
        null,
        false,
        'tutor',
        { interactiveQuizMode: true, quizSubject: config.subject, quizRole },
        null,
        config.countryCode,
        config.languageMode,
        config.gradeLabel,
        config.subject
      );
    } else {
      const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      appendSessionMessages([
        {
          id: 'msg-curriculum-saved-' + Date.now(),
          role: 'assistant',
          content: `✅ Đã lưu chương trình học: **${culture.flag} ${culture.name}** · **${config.gradeLabel}** · Môn **${config.subject}** · Ngôn ngữ **${langLabel}**.`,
          timestamp: nowTime,
          discordEmbed: {
            kind: 'language_updated',
            countryCode: config.countryCode,
            countryName: culture.name,
            flag: culture.flag,
            languageMode: config.languageMode,
            languageLabel: langLabel,
          },
        },
      ]);
    }
  };

  const executeSlashCommand = async (rawCmd: string): Promise<boolean> => {
    const parsed = parseSlashCommand(rawCmd);
    if (!parsed) return false;

    const { command, args } = parsed;
    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const userCmdMsg: ChatMessage = {
      id: 'msg-cmd-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      role: 'user',
      content: rawCmd.trim(),
      timestamp: nowTime,
    };

    if (command === '/help' || command === '/lenh') {
      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-help-' + Date.now(),
          role: 'assistant',
          content: 'Dưới đây là toàn bộ các lệnh điều khiển (Slash Commands) của hệ thống Gia sư & Kết bạn Quốc tế:',
          timestamp: nowTime,
          discordEmbed: {
            kind: 'help',
            commands: SLASH_COMMANDS,
          },
        },
      ]);
      return true;
    }

    if (command === '/ngonngu') {
      const resolved = resolveLanguageInput(args, countryCode);
      const culture = getCountryCulture(resolved.countryCode);
      setCountryCode(resolved.countryCode);
      setBilingualMode(resolved.languageMode !== 'native');
      try {
        localStorage.setItem(STORAGE_KEY_COUNTRY_CODE, resolved.countryCode);
        localStorage.setItem(STORAGE_KEY_BILINGUAL_MODE, resolved.languageMode !== 'native' ? 'true' : 'false');
      } catch {}

      updateGlobalStudyProfile((prev) => ({
        ...prev,
        countryCode: culture.code,
        countryName: culture.name,
        flag: culture.flag,
        languageMode: resolved.languageMode,
        activeLanguageLabel: resolved.languageLabel,
      }));

      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-lang-' + Date.now(),
          role: 'assistant',
          content: `🌐 Đã chuyển đổi ngôn ngữ giao tiếp sang **${resolved.languageLabel}** (${culture.flag} ${culture.name}).`,
          timestamp: nowTime,
          discordEmbed: {
            kind: 'language_updated',
            countryCode: culture.code,
            countryName: culture.name,
            flag: culture.flag,
            languageMode: resolved.languageMode,
            languageLabel: resolved.languageLabel,
          },
        },
      ]);
      return true;
    }

    if (command === '/caidat') {
      if (!args) {
        appendSessionMessages([
          userCmdMsg,
          {
            id: 'msg-caidat-ui-' + Date.now(),
            role: 'assistant',
            content: 'Bạn muốn học chương trình của nước nào, cấp học nào và môn gì? Hãy chọn cấu hình ngay bên dưới hoặc gõ `/caidat Mỹ | Song ngữ | Lớp 9 | Toán`!',
            timestamp: nowTime,
            discordEmbed: {
              kind: 'curriculum_prompt',
              title: 'Cài đặt Chương trình Học tập theo Quốc gia',
              subtitle: 'Chọn Quốc gia, Cấp học, Môn học và Chế độ Ngôn ngữ để AI chuẩn hóa 100% kiến thức & đơn vị đo lường.',
              currentCountryCode: countryCode,
              currentGrade: globalStudyProfile.gradeLabel || grade,
              currentSubject: quizSubject,
              currentLanguageMode: globalStudyProfile.languageMode,
            },
          },
        ]);
        return true;
      }

      const parts = args.split(/[|,]/).map((p) => p.trim()).filter(Boolean);
      const targetCountry = (parts[0] ? resolveCountryInput(parts[0]) : null) || resolveCountryInput(args) || countryCode;
      const langRes = resolveLanguageInput(parts[1] || args, targetCountry);
      const gradePart = parts[2] || globalStudyProfile.gradeLabel || grade;
      const subjPart = resolveSubjectInput(parts[3] || args);
      const culture = getCountryCulture(targetCountry);
      const std = CURRICULUM_STANDARDS[targetCountry];
      const finalLangMode: StudyLanguageMode =
        parts[1] && parts[1].toLowerCase().includes('việt')
          ? 'vi'
          : targetCountry === 'VN'
          ? 'vi'
          : langRes.languageMode;
      const finalLangLabel = getLanguageLabelForConfig(targetCountry, finalLangMode);

      setCountryCode(targetCountry);
      setQuizSubject(subjPart);
      setBilingualMode(finalLangMode !== 'native');
      try {
        localStorage.setItem(STORAGE_KEY_COUNTRY_CODE, targetCountry);
        localStorage.setItem(STORAGE_KEY_QUIZ_SUBJECT, subjPart);
      } catch {}

      updateGlobalStudyProfile((prev) => ({
        ...prev,
        countryCode: culture.code,
        countryName: culture.name,
        flag: culture.flag,
        gradeLabel: gradePart,
        subjectLabel: subjPart,
        languageMode: finalLangMode,
        activeLanguageLabel: finalLangLabel,
      }));

      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-caidat-done-' + Date.now(),
          role: 'assistant',
          content: `⚙️ Đã thiết lập chuẩn **${culture.flag} ${culture.name}** (${std.standardName}) · Cấp học: **${gradePart}** · Môn: **${subjPart}** · Ngôn ngữ: **${finalLangLabel}**.`,
          timestamp: nowTime,
          discordEmbed: {
            kind: 'language_updated',
            countryCode: targetCountry,
            countryName: culture.name,
            flag: culture.flag,
            languageMode: finalLangMode,
            languageLabel: finalLangLabel,
          },
        },
      ]);
      return true;
    }

    if (command === '/profile' || command === '/xem') {
      if (command === '/xem' && args) {
        const buddy = findBuddyByNameOrId(args);
        if (!buddy) {
          appendSessionMessages([
            userCmdMsg,
            {
              id: 'msg-xem-notfound-' + Date.now(),
              role: 'assistant',
              content: `🔍 Không tìm thấy bạn học nào tên/ID **"${args}"**. Hãy thử \`/timban\` để khám phá 3 bạn học quốc tế mới nhé!`,
              timestamp: nowTime,
            },
          ]);
          return true;
        }
        const buddyCulture = getCountryCulture(buddy.countryCode);
        const buddyProfile: GlobalStudyProfile = {
          displayName: buddy.name,
          tag: buddy.tag,
          countryCode: buddy.countryCode,
          countryName: buddy.countryName,
          flag: buddy.flag,
          languageMode: buddy.countryCode === 'VN' ? 'vi' : 'bilingual',
          activeLanguageLabel: buddy.nativeLanguage,
          gradeLabel: buddy.grade,
          subjectLabel: buddy.strongSubject,
          status: buddy.status,
          badges: buddy.badges,
          friendIds: [],
        };
        appendSessionMessages([
          userCmdMsg,
          {
            id: 'msg-xem-' + Date.now(),
            role: 'assistant',
            content: `🪪 Hồ sơ Discord chi tiết của **${buddyCulture.flag} ${buddy.name}#${buddy.tag}**:`,
            timestamp: nowTime,
            discordEmbed: {
              kind: 'profile',
              profile: buddyProfile,
              isSelf: false,
              buddy,
              isFriend: globalStudyProfile.friendIds.includes(buddy.id),
            },
          },
        ]);
        return true;
      }

      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-profile-self-' + Date.now(),
          role: 'assistant',
          content: `🪪 Thẻ Hồ sơ Discord của **${globalStudyProfile.displayName}#${globalStudyProfile.tag}**:`,
          timestamp: nowTime,
          discordEmbed: {
            kind: 'profile',
            profile: globalStudyProfile,
            isSelf: true,
          },
        },
      ]);
      return true;
    }

    if (command === '/timban') {
      const suggestions = findRandomBuddies(args, 3);
      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-timban-' + Date.now(),
          role: 'assistant',
          content: args
            ? `🌍 Max10 AI đã tìm thấy 3 bạn học quốc tế phù hợp với **"${args}"**:`
            : '🌍 Max10 AI đã chọn ngẫu nhiên 3 bạn học quốc tế đang hoạt động cho bạn:',
          timestamp: nowTime,
          discordEmbed: {
            kind: 'buddy_search',
            queryLabel: args || 'Toàn cầu',
            buddies: suggestions,
            friendIds: globalStudyProfile.friendIds,
          },
        },
      ]);
      return true;
    }

    if (command === '/ketban') {
      if (!args) {
        const suggestions = findRandomBuddies('', 3);
        appendSessionMessages([
          userCmdMsg,
          {
            id: 'msg-ketban-hint-' + Date.now(),
            role: 'assistant',
            content: 'Hãy nhập tên hoặc #ID (ví dụ: `/ketban Min-ji`), hoặc chọn nhanh một trong 3 bạn học dưới đây:',
            timestamp: nowTime,
            discordEmbed: {
              kind: 'buddy_search',
              queryLabel: 'Gợi ý kết bạn',
              buddies: suggestions,
              friendIds: globalStudyProfile.friendIds,
            },
          },
        ]);
        return true;
      }
      const buddy = findBuddyByNameOrId(args);
      if (!buddy) {
        appendSessionMessages([
          userCmdMsg,
          {
            id: 'msg-ketban-notfound-' + Date.now(),
            role: 'assistant',
            content: `🔍 Chưa tìm thấy bạn học nào khớp với **"${args}"**. Dùng \`/timban\` để xem danh sách gợi ý nhé!`,
            timestamp: nowTime,
          },
        ]);
        return true;
      }
      const already = globalStudyProfile.friendIds.includes(buddy.id);
      const nextIds = already
        ? globalStudyProfile.friendIds
        : [...globalStudyProfile.friendIds, buddy.id];
      updateGlobalStudyProfile((prev) => ({ ...prev, friendIds: nextIds }));
      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-ketban-ok-' + Date.now(),
          role: 'assistant',
          content: already
            ? `**${buddy.flag} ${buddy.name}#${buddy.tag}** đã là bạn bè của bạn.`
            : `🤝 Đã thêm **${buddy.flag} ${buddy.name}#${buddy.tag}** vào danh sách bạn bè!`,
          timestamp: nowTime,
          discordEmbed: {
            kind: 'buddy_added',
            buddy,
            alreadyFriend: already,
            totalFriends: nextIds.length,
          },
        },
      ]);
      return true;
    }

    if (command === '/listban') {
      const friendBuddies = VIRTUAL_STUDY_BUDDIES.filter((b) =>
        globalStudyProfile.friendIds.includes(b.id)
      );
      appendSessionMessages([
        userCmdMsg,
        {
          id: 'msg-listban-' + Date.now(),
          role: 'assistant',
          content: `👥 Danh sách bạn bè hiện tại của bạn (${friendBuddies.length} bạn học):`,
          timestamp: nowTime,
          discordEmbed: {
            kind: 'friends_list',
            friends: friendBuddies,
          },
        },
      ]);
      return true;
    }

    if (command === '/chat') {
      if (!args || args.toLowerCase() === 'off' || args.toLowerCase() === 'tat' || args.toLowerCase() === 'exit') {
        handleExitBuddyChat();
        return true;
      }
      const buddy = findBuddyByNameOrId(args);
      if (!buddy) {
        appendSessionMessages([
          userCmdMsg,
          {
            id: 'msg-chat-notfound-' + Date.now(),
            role: 'assistant',
            content: `🔍 Không tìm thấy bạn học tên **"${args}"**. Hãy thử \`/timban\` hoặc \`/listban\` để chọn bạn trò chuyện nhé!`,
            timestamp: nowTime,
          },
        ]);
        return true;
      }
      await handleStartBuddyChat(buddy);
      return true;
    }

    if (command === '/hoibai') {
      const detectedCountry = (args ? resolveCountryInput(args) : null) || countryCode;
      const detectedSubject = args ? resolveSubjectInput(args) : quizSubject;
      const culture = getCountryCulture(detectedCountry);
      const std = CURRICULUM_STANDARDS[detectedCountry];
      const nextLangMode: StudyLanguageMode =
        detectedCountry === 'VN' ? 'vi' : globalStudyProfile.languageMode === 'native' ? 'native' : 'bilingual';

      setActiveStudyBuddy(null);
      setCountryCode(detectedCountry);
      setQuizSubject(detectedSubject);
      setQuizVoiceMode(true);
      try {
        localStorage.setItem(STORAGE_KEY_COUNTRY_CODE, detectedCountry);
        localStorage.setItem(STORAGE_KEY_QUIZ_SUBJECT, detectedSubject);
      } catch {}

      updateGlobalStudyProfile((prev) => ({
        ...prev,
        countryCode: culture.code,
        countryName: culture.name,
        flag: culture.flag,
        subjectLabel: detectedSubject,
        languageMode: nextLangMode,
        activeLanguageLabel: getLanguageLabelForConfig(detectedCountry, nextLangMode),
      }));

      const quizPrompt = `Bắt đầu chế độ Dò bài từng câu một (từ dễ đến khó) môn ${detectedSubject} theo chuẩn ${std.standardName} (${culture.name}), cấp học ${globalStudyProfile.gradeLabel || grade}, hệ đơn vị ${std.unitSystem}. Không giảng dài dòng và không đưa đáp án trước; hãy hỏi ngay câu hỏi đầu tiên ở mức dễ và đợi mình trả lời!`;
      await sendToAiBackend(
        quizPrompt,
        null,
        false,
        'tutor',
        { interactiveQuizMode: true, quizSubject: detectedSubject, quizRole },
        null,
        detectedCountry,
        nextLangMode,
        globalStudyProfile.gradeLabel || grade,
        detectedSubject
      );
      return true;
    }

    return false;
  };

  // Send message directly to Max10 AI or execute Slash Commands
  const handleSendMessage = async (
    text: string,
    image?: {
      data: string;
      mimeType: string;
      previewUrl?: string;
      name?: string;
      isImage?: boolean;
      size?: number;
    } | null,
    isThinking?: boolean,
    mode?: 'tutor' | 'grade_10_secret' | 'mindmap' | 'trap_detector' | 'all_in_one',
    quizOverrides?: {
      interactiveQuizMode?: boolean;
      quizSubject?: QuizTopicId;
      quizRole?: QuizRole;
      isImageMode?: boolean;
      isVideoMode?: boolean;
      isDiagramMode?: boolean;
    }
  ) => {
    if ((!text || !text.trim()) && !image) return;

    if (text && text.trim().startsWith('/') && !image) {
      const handled = await executeSlashCommand(text.trim());
      if (handled) return;
    }

    if (text && !image && isMaxScriptCode(text)) {
      const cleanMs = extractCleanMaxScript(text);
      setPendingMaxScript(cleanMs);
      setMediaStudioSubTab('3d');
      setActiveTabState('image');
      setActiveSpace('ai');
      return;
    }

    await sendToAiBackend(text, image, isThinking, mode, quizOverrides);
  };

  // Regenerate last message
  const handleRegenerate = () => {
    if (!activeSession || activeSession.messages.length === 0) return;
    const lastUser = [...activeSession.messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      handleSendMessage(lastUser.content);
    }
  };

  // Save selected grade
  const handleSelectGrade = (newGrade: GradeLevel) => {
    setGrade(newGrade);
    localStorage.setItem(STORAGE_KEY_SELECTED_GRADE, newGrade);
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      gradeLabel: newGrade,
    }));
  };

  // Save user name
  const handleSaveUserName = (newName: string) => {
    setUserName(newName);
    localStorage.setItem(STORAGE_KEY_USER_NAME, newName);
    updateGlobalStudyProfile((prev) => ({
      ...prev,
      displayName: newName.trim() || prev.displayName,
    }));
    if (currentUser) {
      const updated = { ...currentUser, name: newName };
      setCurrentUser(updated);
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updated));
    }
  };

  // Save avatar
  const handleSaveAvatar = (newAvatarUrl: string) => {
    setUserAvatar(newAvatarUrl);
    localStorage.setItem(STORAGE_KEY_USER_AVATAR, newAvatarUrl);
    if (currentUser) {
      const updated = { ...currentUser, avatar: newAvatarUrl };
      setCurrentUser(updated);
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updated));
    }
  };

  // Save gender
  const handleSaveGender = (newGender: GenderType) => {
    setUserGender(newGender);
    localStorage.setItem(STORAGE_KEY_USER_GENDER, newGender);
    if (currentUser) {
      const updated = { ...currentUser, gender: newGender };
      setCurrentUser(updated);
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updated));
    }
  };

  // Save Date of Birth (ngày tháng năm sinh)
  const handleSaveDob = (newDob: string) => {
    setUserDob(newDob);
    localStorage.setItem(STORAGE_KEY_USER_DOB, newDob);
    if (currentUser) {
      const updated = { ...currentUser, dob: newDob };
      setCurrentUser(updated);
      localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updated));
    }
  };

  // Claim birthday surprise reward (+500 XP)
  const handleClaimBirthdayReward = () => {
    try {
      const currentStats = loadStudentAchievements();
      const newTotal = currentStats.totalXp + 500;
      const levelData = calculateLevel(newTotal);
      const updated = {
        ...currentStats,
        totalXp: newTotal,
        level: levelData.level,
        levelTitle: levelData.title,
        nextLevelXp: levelData.nextLevelXp,
      };
      saveStudentAchievements(updated);
      window.dispatchEvent(new CustomEvent('max10_achievements_updated', { detail: updated }));
    } catch (e) {}
  };

  // Check if today matches user birthday to trigger surprise
  useEffect(() => {
    if (!userDob) return;
    try {
      const today = new Date();
      const currMonth = String(today.getMonth() + 1).padStart(2, '0');
      const currDay = String(today.getDate()).padStart(2, '0');
      const parts = userDob.split('-');
      if (parts.length === 3) {
        const birthMonth = parts[1];
        const birthDay = parts[2];
        if (currMonth === birthMonth && currDay === birthDay) {
          const sessionKey = `max10_birthday_shown_${today.getFullYear()}_${currMonth}_${currDay}`;
          if (!sessionStorage.getItem(sessionKey)) {
            sessionStorage.setItem(sessionKey, 'true');
            setShowBirthdayModal(true);
          }
        }
      }
    } catch (e) {}
  }, [userDob]);

  // Auto-detect seasonal holidays (Tết, 8/3, 20/10, Halloween, 20/11, Noel) & hide after they pass
  useEffect(() => {
    const checkHoliday = () => {
      const today = new Date();
      const visible = getVisibleHolidays(today);
      if (visible.length === 0) {
        setShowHolidayGiftModal(false);
        return;
      }
      const activeHoliday = detectActiveHoliday(today);
      if (activeHoliday) {
        setIsExactHolidayToday(true);
        setHolidayGiftInitialId(activeHoliday.id);
        const key = `max10_holiday_gift_shown_${today.getFullYear()}_${activeHoliday.id}`;
        try {
          if (!localStorage.getItem(key)) {
            localStorage.setItem(key, 'true');
            setShowHolidayGiftModal(true);
          }
        } catch {}
      }
    };
    checkHoliday();
    const timer = setInterval(checkHoliday, 60000);

    const handleOpenHolidayEvent = (e: Event) => {
      const today = new Date();
      const visible = getVisibleHolidays(today);
      if (visible.length === 0) return;
      const custom = e as CustomEvent<{ holidayId?: HolidayId }>;
      if (custom.detail?.holidayId) {
        setHolidayGiftInitialId(custom.detail.holidayId);
      } else {
        setHolidayGiftInitialId(visible[0].id);
      }
      setIsExactHolidayToday(Boolean(detectActiveHoliday(today)));
      setShowHolidayGiftModal(true);
    };
    const handleOpenHolidayShowcase = (e: Event) => {
      const custom = e as CustomEvent<{ holidayId?: HolidayId }>;
      setHolidayShowcaseInitialId(custom.detail?.holidayId);
      setShowHolidayShowcaseModal(true);
    };
    const handleOpenXpSpin = () => {
      setShowXpSpinModal(true);
    };
    const handleOpenMinigame = () => {
      setActiveTab('minigame');
    };
    window.addEventListener('max10_open_holiday_gift', handleOpenHolidayEvent);
    window.addEventListener('max10_open_holiday_showcase', handleOpenHolidayShowcase);
    window.addEventListener('max10_open_xp_spin', handleOpenXpSpin);
    window.addEventListener('max10_open_minigame', handleOpenMinigame);
    return () => {
      clearInterval(timer);
      window.removeEventListener('max10_open_holiday_gift', handleOpenHolidayEvent);
      window.removeEventListener('max10_open_holiday_showcase', handleOpenHolidayShowcase);
      window.removeEventListener('max10_open_xp_spin', handleOpenXpSpin);
      window.removeEventListener('max10_open_minigame', handleOpenMinigame);
    };
  }, []);

  // Select background theme
  const handleSelectTheme = (theme: BackgroundTheme) => {
    setActiveTheme(theme);
    localStorage.setItem(STORAGE_KEY_BG_THEME, JSON.stringify(theme));
  };

  const handleToggleVoiceTheme = () => {
    const next = !voiceThemeEnabled;
    setVoiceThemeEnabled(next);
    localStorage.setItem(STORAGE_KEY_VOICE_CALL, next ? 'true' : 'false');
  };

  // Auth & Roles
  // User requirement: "khi đăng xuất thì phải hiện ra chỗ đăng nhập khách thành học sinh và thầy cô"
  const handleLogout = () => {
    if (currentUser) {
      saveAccountToHistory(currentUser);
    }
    localStorage.removeItem(STORAGE_KEY_AUTH_USER);
    setCurrentUser(null);
    setActiveTab('chat');
    setShowAuthModal(true);
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(user));
    saveAccountToHistory(user);
    if (user.name) {
      setUserName(user.name);
      localStorage.setItem(STORAGE_KEY_USER_NAME, user.name);
    }
    if (user.avatar) {
      setUserAvatar(user.avatar);
      localStorage.setItem(STORAGE_KEY_USER_AVATAR, user.avatar);
    }
    if (user.gender) {
      setUserGender(user.gender);
      localStorage.setItem(STORAGE_KEY_USER_GENDER, user.gender);
    }
    if (user.dob) {
      setUserDob(user.dob);
      localStorage.setItem(STORAGE_KEY_USER_DOB, user.dob);
    }
    if (user.studentClass) {
      const m = user.studentClass.match(/^([6-9])/);
      if (m) {
        const g = `Lớp ${m[1]}` as GradeLevel;
        setGrade(g);
        localStorage.setItem(STORAGE_KEY_SELECTED_GRADE, g);
      }
    }
    setSubscriptionPlan((user.plan as SubscriptionPlan) || 'free');
    if (user.role === 'admin' || isUserAdmin(user)) {
      sessionStorage.setItem('max10_master_security_verified', 'true');
      setActiveTab('control');
    }
    sessionStartedAtRef.current = Date.now();
    setShowAuthModal(false);
  };

  const sessionStartedAtRef = React.useRef<number>(Date.now());
  const [pinnedSystemBanner, setPinnedSystemBanner] = useState<{
    id: string;
    title: string;
    content: string;
    severity: 'info' | 'warning' | 'celebrate';
    updatedAt: number;
    author: string;
  } | null>(null);
  const [dismissedPinId, setDismissedPinId] = useState<string | null>(null);
  const [godModeNotice, setGodModeNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isUserAdmin(currentUser)) {
      sessionStorage.setItem('max10_master_security_verified', 'true');
    }
  }, [currentUser]);

  useEffect(() => {
    if (isBotCrawler) return;
    let active = true;

    const runSessionCheck = async () => {
      try {
        const uid = currentUser?.id || '';
        const url = `/api/users/session-check?userId=${encodeURIComponent(
          uid
        )}&sessionStartedAt=${sessionStartedAtRef.current}`;
        const res = await fetch(url);
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !ct.includes('application/json')) return;
        const data = await res.json();
        if (!active || !data?.success) return;

        if ('pinnedBanner' in data) {
          setPinnedSystemBanner(data.pinnedBanner || null);
        }

        const isCurrentAdmin = isUserAdmin(currentUser);
        if (data.locked && uid && !isCurrentAdmin) {
          setGodModeNotice('🔒 Tài khoản của bạn đang bị Quản trị viên tạm khóa quyền truy cập.');
          setTimeout(() => setGodModeNotice(null), 6000);
          handleLogout();
          return;
        }
        if (data.forceLogout && uid && !isCurrentAdmin) {
          setGodModeNotice('🚪 Quản trị viên đã yêu cầu đăng xuất phiên làm việc này.');
          setTimeout(() => setGodModeNotice(null), 5000);
          handleLogout();
          return;
        }

        if (data.latestUser && currentUser && !isCurrentAdmin) {
          const lu = data.latestUser;
          const nextPlan = (lu.plan as SubscriptionPlan) || currentUser.plan || 'free';
          const nextRole = lu.role || currentUser.role;
          const nextName = lu.name || currentUser.name;
          if (
            nextPlan !== currentUser.plan ||
            nextRole !== currentUser.role ||
            nextName !== currentUser.name
          ) {
            const patchedUser: UserAccount = {
              ...currentUser,
              plan: nextPlan,
              role: nextRole,
              name: nextName,
              schoolName: lu.schoolName || currentUser.schoolName,
              phone: lu.phone || currentUser.phone,
            };
            setCurrentUser(patchedUser);
            setSubscriptionPlan(nextPlan);
            localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(patchedUser));
          }
          if (typeof lu.xp === 'number' && Number.isFinite(lu.xp)) {
            const st = loadStudentAchievements();
            if (Math.abs(st.totalXp - lu.xp) > 0 && lu.xp >= 0) {
              const lv = calculateLevel(lu.xp);
              saveStudentAchievements({
                ...st,
                totalXp: lu.xp,
                level: lv.level,
                levelTitle: lv.title,
                nextLevelXp: lv.nextLevelXp,
              });
            }
          }
        }

        if (data.vipGift && uid) {
          const gift = data.vipGift;
          if (Number(gift.xpBonus) > 0) {
            const st = loadStudentAchievements();
            const nextXp = st.totalXp + Number(gift.xpBonus);
            const lv = calculateLevel(nextXp);
            saveStudentAchievements({
              ...st,
              totalXp: nextXp,
              level: lv.level,
              levelTitle: lv.title,
              nextLevelXp: lv.nextLevelXp,
            });
          }

          const nps = Array.isArray(gift.unlockedNameplates) ? gift.unlockedNameplates : [];
          const frs = Array.isArray(gift.unlockedFrames) ? gift.unlockedFrames : [];
          if (nps.length > 0 || frs.length > 0) {
            addVipUnlockedDecorations(nps, frs);
          }
          if (gift.equippedNameplateId || gift.equippedFrameId) {
            const curDec = loadLocalDecorations(isCurrentAdmin);
            saveLocalDecorations({
              ...curDec,
              ...(gift.equippedNameplateId
                ? { nameplateId: gift.equippedNameplateId as NameplateId }
                : {}),
              ...(gift.equippedFrameId ? { frameId: gift.equippedFrameId as AvatarFrameId } : {}),
            });
          }

          soundEffects.playBadgeUnlocked();
          celebrateMilestone();
          setGodModeNotice(
            `🎁 Quà tặng VIP từ Quản trị viên: +${Number(gift.xpBonus || 0)} XP${
              gift.equippedNameplateId ? ' & Nameplate VIP' : ''
            }!`
          );
          setTimeout(() => setGodModeNotice(null), 6000);

          fetch('/api/users/vip-gifts/ack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: uid, giftId: gift.id }),
          }).catch(() => {});
        }
      } catch {}
    };

    runSessionCheck();
    const timer = window.setInterval(runSessionCheck, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [currentUser?.id, currentUser?.email]);

  const handleOpenPricingModal = (initialPlan?: 'plus' | 'premium', initialStep?: 'plans' | 'checkout') => {
    setPricingInitialState({ initialPlan, initialStep });
    setShowPricingModal(true);
  };

  // Clear any legacy local ban flags and attach device/user headers to /api requests
  useEffect(() => {
    try {
      localStorage.removeItem('max10_permanently_banned');
      localStorage.removeItem('max10_ban_reason');
    } catch {}

    getOrCreateDeviceId();

    const w = window as any;
    if (!w.__max10SecurityFetchPatched && typeof window.fetch === 'function') {
      const origFetch = window.fetch.bind(window);
      const patchedFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        let nextInit = init;
        if (typeof urlStr === 'string' && urlStr.startsWith('/api')) {
          const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
          headers.set('x-max10-device-id', getOrCreateDeviceId());
          try {
            const authRaw = localStorage.getItem(STORAGE_KEY_AUTH_USER);
            if (authRaw) {
              const parsed = JSON.parse(authRaw);
              if (parsed?.id) headers.set('x-max10-user-id', parsed.id);
            }
            if (sessionStorage.getItem('max10_master_security_verified') === 'true') {
              headers.set('x-max10-master-code', MASTER_SECURITY_CODE);
            }
          } catch {}
          nextInit = { ...init, headers };
        }
        return origFetch(input, nextInit);
      };

      try {
        const ownDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
        if (!ownDesc || ownDesc.configurable) {
          Object.defineProperty(window, 'fetch', {
            value: patchedFetch,
            writable: true,
            enumerable: true,
            configurable: true,
          });
          w.__max10SecurityFetchPatched = true;
        } else if (ownDesc.writable) {
          window.fetch = patchedFetch;
          w.__max10SecurityFetchPatched = true;
        }
      } catch {
        // Ignore if environment enforces a non-configurable getter-only window.fetch
      }
    }
  }, [currentUser?.id, currentUser?.email]);

  // Check admin rights & master security bypass
  const isAdmin = isUserAdmin(currentUser);
  const isMasterBypass =
    typeof window !== 'undefined' &&
    (sessionStorage.getItem('max10_bypass_update') === 'true' ||
      sessionStorage.getItem('max10_master_security_verified') === 'true' ||
      localStorage.getItem('max10_is_owner_access') === 'true');

  const canBypassMaintenance = isAdmin || isMasterBypass;

  // If system is currently updating via /api/system/maintenance:
  // User Requirement: "admin không bị chờ khi bật bảo trì" -> Admin enters directly without waiting!
  if (autoUpdateStatus.isUpdating && !canBypassMaintenance) {
    return (
      <UpdatingScreen
        message={autoUpdateStatus.message}
        publishedUrl={autoUpdateStatus.publishedUrl}
        isDark={isDark}
        onAdminBypass={() => window.location.reload()}
      />
    );
  }

  return (
    <div
      className={`relative flex h-dvh w-screen overflow-hidden select-none transition-colors duration-200 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-[#f4f6f9] text-slate-800'
      }`}
      style={{
        background:
          activeTheme.type === 'color'
            ? activeTheme.value
            : activeTheme.type === 'gradient'
            ? activeTheme.value
            : undefined,
        backgroundImage: activeTheme.type === 'image' ? `url(${activeTheme.value})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Ambient Emerald Glow in Deep Slate-950 Dark Mode */}
      {isDark && activeTheme.id === 'default' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 50% at 50% -10%, rgba(16, 185, 129, 0.14) 0%, rgba(15, 23, 42, 0) 70%)',
          }}
        />
      )}

      {/* Background Soft Overlay for contrast */}
      {activeTheme.overlayOpacity && activeTheme.overlayOpacity > 0 ? (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundColor: isDark ? 'rgba(2,6,23,0.52)' : 'rgba(248,250,252,0.45)',
            backdropFilter: activeTheme.blur ? `blur(${activeTheme.blur}px)` : undefined,
          }}
        />
      ) : null}

      {/* Offline Alert Indicator */}
      <OfflineIndicator />

      {/* AIVoice Floating Player Bar */}
      <AIVoicePlayerBar onOpenVoiceModal={() => setShowVoiceModal(true)} isDark={isDark} />

      {/* Real-time Message Notification Banner for groups, community, friends */}
      <MessageNotificationBanner
        currentUserId={
          currentUser?.id ||
          'user-local-' + (userName || 'Bạn học').toLowerCase().replace(/\s+/g, '-')
        }
        currentUserName={currentUser?.name || userName || 'Bạn học'}
        activeTab={activeTab}
        onOpenConversation={(type, targetId) => {
          setActiveTab('group');
          try {
            localStorage.setItem('max10_target_chat_open', JSON.stringify({ type, targetId, timestamp: Date.now() }));
          } catch (e) {}
        }}
        onUnreadCountChange={setUnreadGroupMessagesCount}
        isDark={isDark}
      />

      {/* New 5-Tab TikTok-Style Max10 AI Platform Shell */}
      <div className="relative z-10 flex-1 w-full h-full min-w-0 min-h-0 overflow-hidden">
        <TikTokAppShell
          currentUser={currentUser}
          userName={userName}
          userAvatar={userAvatar}
          isAdmin={isAdmin}
          currentGrade={grade}
          unreadCount={unreadGroupMessagesCount}
          onAskAiPrompt={(prompt) => {
            handleSendMessage(prompt);
          }}
          onOpenSpin={() => setShowXpSpinModal(true)}
          onOpenEditProfile={() => setShowNameModal(true)}
          onOpenAuthModal={() => {
            setAuthInitialTab("guest");
            setShowAuthModal(true);
          }}
          onLoginSuccess={handleLoginSuccess}
          onLogout={() => {
            if (currentUser) saveAccountToHistory(currentUser);
            localStorage.removeItem(STORAGE_KEY_AUTH_USER);
            setCurrentUser(null);
          }}
          onOpenAvatarModal={() => setShowAvatarModal(true)}
          onOpenAchievements={() => setShowAchievementsModal(true)}
          onOpenBirthdayGift={() => setShowAuthorBirthdayModal(true)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenWelcomePage={() => setShowWelcomePage(true)}
          subscriptionPlan={subscriptionPlan}
          latestAssistantMessage={
            activeSession
              ? [...activeSession.messages].reverse().find((m) => m.role === 'assistant')?.content || ''
              : ''
          }
          latestAssistantSvg={
            activeSession
              ? [...activeSession.messages].reverse().find((m) => m.role === 'assistant' && m.generatedImage?.svgMarkup)?.generatedImage?.svgMarkup
              : undefined
          }
          onSelectGradeMemory={(g) => handleSelectGrade(g)}
          onPlanUpgraded={(newPlan) => {
            setSubscriptionPlan(newPlan);
            if (currentUser) {
              const updated = { ...currentUser, plan: newPlan };
              setCurrentUser(updated);
              try {
                localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updated));
              } catch {}
            }
          }}
          renderTutorChat={() => (
            <ChatView
              grade={grade}
              messages={activeSession ? activeSession.messages : []}
              loading={chatLoading}
              onSendMessage={handleSendMessage}
              onRegenerate={handleRegenerate}
              isDark={isDark}
              onOpenImageStudio={() => setActiveTab("image")}
              onOpenMindMap={() => setActiveTab("mindmap")}
              onOpenVideoStudio={() => setActiveTab("video")}
              onOpenControlCenter={isAdmin ? () => setActiveTab("control") : undefined}
              onSelectTab={setActiveTab}
              onOpenAchievementsModal={() => setShowAchievementsModal(true)}
              activeTheme={activeTheme}
              onSelectTheme={handleSelectTheme}
              onOpenThemeModal={() => setShowThemeModal(true)}
              voiceThemeEnabled={voiceThemeEnabled}
              onOpenVoiceModal={() => setShowVoiceModal(true)}
              userName={userName}
              userAvatar={userAvatar}
              currentUser={currentUser}
              onOpenNameModal={() => setShowNameModal(true)}
              onOpenIntroModal={() => setShowIntroSplash(true)}
              onOpenStoreModal={() => setShowStoreModal(true)}
              subscriptionPlan={subscriptionPlan}
              onOpenPricingModal={handleOpenPricingModal}
              isAdmin={isAdmin}
              isFullscreen={false}
              onToggleFullscreen={() => {}}
              countryCode={countryCode}
              bilingualMode={bilingualMode}
              quizVoiceMode={quizVoiceMode}
              onToggleQuizVoiceMode={handleToggleQuizVoiceMode}
              quizSubject={quizSubject}
              onSelectQuizSubject={handleSelectQuizSubject}
              quizRole={quizRole}
              onSelectQuizRole={handleSelectQuizRole}
              globalStudyProfile={globalStudyProfile}
              activeStudyBuddy={activeStudyBuddy}
              onExecuteSlashCommand={executeSlashCommand}
              onAddStudyFriend={handleAddStudyFriend}
              onStartBuddyChat={handleStartBuddyChat}
              onExitBuddyChat={handleExitBuddyChat}
              onCycleStudyStatus={handleCycleStudyStatus}
              onApplyCurriculumSetup={handleApplyCurriculumSetup}
            />
          )}
        />
      </div>

      {/* Modals & Dialogs */}
      {/* 1. Max10 Intro Splash (hidden for search engine crawlers so homepage indexes directly) */}
      <Max10IntroSplash
        isOpen={!isBotCrawler && showIntroSplash}
        onClose={() => setShowIntroSplash(false)}
        isDark={isDark}
        userName={userName}
        onSelectPrompt={(prompt) => {
          setShowIntroSplash(false);
          setActiveTab('chat');
          handleSendMessage(prompt);
        }}
      />

      <Suspense fallback={null}>
        {showAuthorBirthdayModal && (
          <AuthorBirthdayModal
            isOpen={showAuthorBirthdayModal}
            onClose={() => setShowAuthorBirthdayModal(false)}
            isDark={isDark}
          />
        )}

        {/* 2. Theme Background Modal */}
        {showThemeModal && (
          <ThemeBackgroundModal
            isOpen={showThemeModal}
            onClose={() => setShowThemeModal(false)}
            activeTheme={activeTheme}
            onSelectTheme={handleSelectTheme}
            voiceEnabled={voiceThemeEnabled}
            onToggleVoice={handleToggleVoiceTheme}
            isDark={isDark}
          />
        )}

        {/* 4. AI Voice Modal */}
        {showVoiceModal && (
          <AIVoiceModal
            isOpen={showVoiceModal}
            onClose={() => setShowVoiceModal(false)}
            isDark={isDark}
          />
        )}

        {/* 5. User Name & Grade Modal */}
        {showNameModal && (
          <UserNameModal
            isOpen={showNameModal}
            onClose={() => setShowNameModal(false)}
            currentName={userName}
            onSaveName={handleSaveUserName}
            currentGrade={grade}
            onSelectGrade={handleSelectGrade}
            currentGender={userGender}
            onSaveGender={handleSaveGender}
            currentAvatar={userAvatar}
            onSaveAvatar={handleSaveAvatar}
            currentDob={userDob}
            onSaveDob={handleSaveDob}
            onOpenBirthdaySurprise={() => setShowBirthdayModal(true)}
            onOpenAchievements={() => setShowAchievementsModal(true)}
            isDark={isDark}
          />
        )}

        {/* 6. Avatar Modal */}
        {showAvatarModal && (
          <AvatarModal
            isOpen={showAvatarModal}
            onClose={() => setShowAvatarModal(false)}
            currentAvatar={userAvatar}
            onSaveAvatar={handleSaveAvatar}
            currentGender={userGender}
            onSaveGender={handleSaveGender}
            userName={userName}
            isDark={isDark}
          />
        )}

        {/* 7. Auth Modal: Student vs Teacher Guest Login or Admin Portal */}
        {showAuthModal && (
          <AuthModal
            isOpen={showAuthModal}
            onClose={() => setShowAuthModal(false)}
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            isDark={isDark}
            onOpenAvatarModal={() => setShowAvatarModal(true)}
            initialTab={authInitialTab}
          />
        )}

        {/* 8. Store & PWA Install Modal */}
        {showStoreModal && (
          <StorePublishModal
            isOpen={showStoreModal}
            onClose={() => setShowStoreModal(false)}
            isDark={isDark}
            isOwner={isAdmin}
          />
        )}

        {/* 9. Pricing Modal (100% Free Access Guaranteed) */}
        {showPricingModal && (
          <PricingUpgradeModal
            isOpen={showPricingModal}
            onClose={() => setShowPricingModal(false)}
            isDark={isDark}
            currentPlan={subscriptionPlan}
            onSelectPlan={(newPlan) => {
              setSubscriptionPlan(newPlan);
              if (currentUser) {
                const updated = { ...currentUser, plan: newPlan };
                setCurrentUser(updated);
                localStorage.setItem(STORAGE_KEY_AUTH_USER, JSON.stringify(updated));
              }
            }}
            userName={userName}
            initialPlan={pricingInitialState.initialPlan}
            initialStep={pricingInitialState.initialStep}
          />
        )}

        {/* 10. Student Achievements & Badges Modal */}
        {showAchievementsModal && (
          <AchievementsModal
            isOpen={showAchievementsModal}
            onClose={() => setShowAchievementsModal(false)}
            isDark={isDark}
            userName={userName}
            userAvatar={userAvatar}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {/* 11. Birthday Surprise Modal (Bất ngờ sinh nhật cho bạn học & giáo viên) */}
        {showBirthdayModal && (
          <BirthdaySurpriseModal
            isOpen={showBirthdayModal}
            onClose={() => setShowBirthdayModal(false)}
            userName={userName}
            userAvatar={userAvatar}
            userDob={userDob}
            isTeacher={currentUser?.role === 'teacher'}
            isDark={isDark}
            onClaimBirthdayReward={handleClaimBirthdayReward}
          />
        )}

        {/* 12. Holiday Flower & Random Gift Spin Modal (8/3, 20/10, 20/11) */}
        <HolidayGiftAnimationModal
          isOpen={!isBotCrawler && showHolidayGiftModal}
          onClose={() => setShowHolidayGiftModal(false)}
          userName={currentUser?.name || userName}
          isTeacher={currentUser?.role === 'teacher'}
          userGender={userGender}
          teacherTitle={currentUser?.teacherTitle}
          isDark={isDark}
          initialHolidayId={holidayGiftInitialId}
          isExactHolidayToday={isExactHolidayToday}
        />

        {/* 12a. Dedicated Holiday Showcase & Cultural Intro Page */}
        {!isBotCrawler && showHolidayShowcaseModal && (
          <HolidayShowcaseModal
            isOpen={showHolidayShowcaseModal}
            onClose={() => setShowHolidayShowcaseModal(false)}
            initialHolidayId={holidayShowcaseInitialId}
            userName={currentUser?.name || userName}
            isTeacher={currentUser?.role === 'teacher'}
            teacherTitle={currentUser?.teacherTitle}
            isDark={isDark}
            onGoToHolidaySpin={(holidayId) => {
              setActiveTab('spin');
              window.setTimeout(() => {
                window.dispatchEvent(
                  new CustomEvent('max10_set_spin_holiday', { detail: { holidayId } })
                );
              }, 80);
            }}
          />
        )}

        {/* 12b. Anytime XP Level-Up Spin & Ronaldo SIUUUU Modal */}
        {!isBotCrawler && showXpSpinModal && (
          <XpSpinModal
            isOpen={showXpSpinModal}
            onClose={() => setShowXpSpinModal(false)}
            isDark={isDark}
            userName={currentUser?.name || userName}
            isAdmin={isAdmin}
            subscriptionPlan={subscriptionPlan}
            onOpenPricing={(plan) => {
              setShowXpSpinModal(false);
              setPricingInitialState({ initialPlan: plan || 'plus', initialStep: 'checkout' });
              setShowPricingModal(true);
            }}
          />
        )}
      </Suspense>

      {/* 13. XP Milestone & Level 2412 (MAX) Fireworks + Halo Celebration */}
      <LevelUpCelebrationOverlay
        userName={currentUser?.name || userName}
        isDark={isDark}
        enabled={!isBotCrawler}
      />

      {/* 14. Slide-out Question History Drawer */}
      {!isChatFullscreen && (
        <HistoryDrawer
          isOpen={historyDrawerOpen}
          onClose={() => setHistoryDrawerOpen(false)}
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={(id) => {
            setCurrentSessionId(id);
            setActiveTab('chat');
          }}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
          onRenameSession={handleRenameSession}
          isDark={isDark}
        />
      )}

      {/* 15. Global Real-Time Incoming Call Overlay (Accept / Decline + Camera/Mic) */}
      <IncomingCallModal
        activeUserId={
          currentUser
            ? currentUser.id
            : 'user-local-' + (userName || 'Bạn học').toLowerCase().replace(/\s+/g, '-')
        }
        activeUserName={currentUser ? currentUser.name : userName || 'Bạn học'}
        activeUserAvatar={currentUser?.avatar || userAvatar}
        isDark={isDark}
        disabled={isBotCrawler}
      />

      {/* 16. Separate Full-Screen Welcome Landing Page (first visit + reopenable anytime) */}
      {!isBotCrawler && showWelcomePage && (
        <WelcomeLandingPage
          isDark={isDark}
          onEnterApp={() => {
            try {
              localStorage.setItem(STORAGE_KEY_WELCOME_SEEN, 'true');
            } catch {}
            setShowWelcomePage(false);
          }}
          onOpenBirthdayGift={() => setShowAuthorBirthdayModal(true)}
        />
      )}
    </div>
  );
}

export default App;
