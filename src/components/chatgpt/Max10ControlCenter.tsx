import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Users,
  GraduationCap,
  Crown,
  Zap,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  Plus,
  Download,
  Mail,
  Phone,
  School,
  BookOpen,
  Calendar,
  Sparkles,
  ShieldAlert,
  AlertTriangle,
  ArrowUpDown,
  MoreVertical,
  Check,
  X,
  Eye,
  FileText,
  BadgePercent,
  TrendingUp,
  QrCode,
  Copy,
  ExternalLink,
  Globe,
  Bookmark,
  Smartphone,
  Laptop,
  Radio,
  ShieldCheck,
  Share2,
  HelpCircle,
  Send,
  Building2,
  CreditCard,
  Trash2,
  RotateCcw,
  Gift,
  LogOut,
  Pin,
  MessageSquare,
  Pencil,
  Activity,
  KeyRound,
  Clock,
} from 'lucide-react';
import {
  ADMIN_DEFAULT_PIN,
  MASTER_SECURITY_CODE,
  STORAGE_KEY_AUTH_USER,
  loadSavedAccounts,
} from '../../types/auth';
import { calculateLevel } from '../../types/achievements';
import { NAMEPLATE_TEMPLATES, AVATAR_FRAME_TEMPLATES } from '../../data/profileDecorations';

export interface UserAccount {
  id: string;
  name: string;
  emailOrPhone?: string;
  email?: string;
  phone?: string;
  school?: string;
  department?: string;
  subject?: string;
  grade?: string;
  role: 'student' | 'teacher' | 'admin';
  plan: 'free' | 'plus' | 'premium';
  status: 'active' | 'locked';
  xp?: number;
  level?: number;
  isOnline?: boolean;
  lastActiveMs?: number;
  passwordResetAt?: number;
  isSuperAdmin?: boolean;
  avatar?: string;
  joinedAt: string;
  lecturesCount?: number;
  questionsCount?: number;
  videosCount?: number;
  lastActive?: string;
}

interface Max10ControlCenterProps {
  isDark: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  onSelectUserToChat?: (user: UserAccount) => void;
  isOwner?: boolean;
  currentUser?: any;
  onLoginAsAdmin?: (user: any) => void;
}

export const Max10ControlCenter: React.FC<Max10ControlCenterProps> = ({
  isDark,
  isOpen = true,
  onClose,
  isOwner = true,
  currentUser,
  onLoginAsAdmin,
}) => {
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'teacher' | 'student' | 'upgraded'>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'locked'>('all');
  const [selectedAccount, setSelectedAccount] = useState<UserAccount | null>(null);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit Account Modal state
  const [editingAccount, setEditingAccount] = useState<UserAccount | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editPhone, setEditPhone] = useState<string>('');
  const [editEmail, setEditEmail] = useState<string>('');
  const [editSchool, setEditSchool] = useState<string>('');
  const [editGradeOrSubject, setEditGradeOrSubject] = useState<string>('');
  const [editRole, setEditRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [editPlan, setEditPlan] = useState<'free' | 'plus' | 'premium'>('free');
  const [editXp, setEditXp] = useState<number>(0);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  // Activity Details Modal state
  const [activityAccount, setActivityAccount] = useState<UserAccount | null>(null);
  const [activityData, setActivityData] = useState<any | null>(null);
  const [loadingActivity, setLoadingActivity] = useState<boolean>(false);

  // In-app Safety Confirmation Modal state
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    tone: 'danger' | 'warning' | 'primary';
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState<boolean>(false);

  // User requested: "mã QR để chuyển tài khoản là cái QR mà bạn vừa làm thanh điều khiển để điều khiển Max10 và xem tất cả tài khoản là quyền của bạn mở duy gmail đómackhanhduy992012@gmail.comchỉ có bạn mới xem được tất cả và làm quản trị viên của Max10 với hướng dẫn tôi tìm thấy Max10 trên google"
  const [activeCenterTab, setActiveCenterTab] = useState<'control_qr' | 'accounts' | 'godmode' | 'google_guide' | 'security'>('control_qr');
  const [bannedAccounts, setBannedAccounts] = useState<any[]>([]);
  const [securityLogs, setSecurityLogs] = useState<any[]>([]);
  const [banTargetInput, setBanTargetInput] = useState<string>('');
  const [banReasonInput, setBanReasonInput] = useState<string>('');
  const [loadingSecurity, setLoadingSecurity] = useState<boolean>(false);
  const [selectedBankId, setSelectedBankId] = useState<string>('MB');
  const [transferAmount, setTransferAmount] = useState<number>(100000);
  const [holidayDiscount, setHolidayDiscount] = useState<boolean>(true); // -20% ngày lễ 20/10, 20/11, 8/3
  const [aiSpeedMode, setAiSpeedMode] = useState<'ultra_01s' | 'standard'>('ultra_01s');
  const [grade10SecretMode, setGrade10SecretMode] = useState<boolean>(true);
  const [autoReceiptScan, setAutoReceiptScan] = useState<boolean>(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // God-Mode State
  const [godModeLoading, setGodModeLoading] = useState<boolean>(false);
  const [godModeAccounts, setGodModeAccounts] = useState<any[]>([]);
  const [godModeOnlineCount, setGodModeOnlineCount] = useState<number>(1);
  const [godModeLoginLogs, setGodModeLoginLogs] = useState<any[]>([]);
  const [godModeModMessages, setGodModeModMessages] = useState<any[]>([]);
  const [godModePinnedBanner, setGodModePinnedBanner] = useState<any>(null);
  const [pinTitleInput, setPinTitleInput] = useState<string>('Thông báo từ Ban Quản Trị Max10 AI');
  const [pinContentInput, setPinContentInput] = useState<string>('');
  const [pinSeverityInput, setPinSeverityInput] = useState<'info' | 'warning' | 'celebrate'>('celebrate');
  const [vipGiftTarget, setVipGiftTarget] = useState<{ id: string; name: string } | null>(null);
  const [vipXpAmount, setVipXpAmount] = useState<number>(500);
  const [vipNameplateId, setVipNameplateId] = useState<string>('golden_victory');
  const [vipFrameId, setVipFrameId] = useState<string>('royal_gold');
  const [vipNote, setVipNote] = useState<string>('Quà tặng VIP từ Quản trị viên Mạc Khánh Duy!');

  const fetchGodModeOverview = async () => {
    setGodModeLoading(true);
    try {
      const res = await fetch('/api/admin/godmode/overview', {
        headers: {
          'x-max10-master-code': MASTER_SECURITY_CODE,
          'x-max10-user-id': currentUser?.id || 'admin-mac-khanh-duy',
        },
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) return;
      const data = await res.json();
      if (data.success) {
        setGodModeAccounts(Array.isArray(data.accounts) ? data.accounts : []);
        setGodModeOnlineCount(Number(data.onlineCount || 1));
        setGodModeLoginLogs(Array.isArray(data.loginLogs) ? data.loginLogs : []);
        setGodModeModMessages(Array.isArray(data.moderationMessages) ? data.moderationMessages : []);
        setGodModePinnedBanner(data.pinnedBanner || null);
      }
    } catch (e) {
      console.warn('God-mode overview error:', e);
    } finally {
      setGodModeLoading(false);
    }
  };

  const handleForceLogoutUser = async (accountId: string, accountName: string) => {
    try {
      const res = await fetch('/api/admin/accounts/force-logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-max10-master-code': MASTER_SECURITY_CODE,
          'x-max10-user-id': currentUser?.id || 'admin-mac-khanh-duy',
        },
        body: JSON.stringify({ accountId }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`🚪 Đã gửi lệnh đá đăng xuất tới ${accountName}!`);
        fetchGodModeOverview();
      } else {
        showToast(data.error || 'Không thể đá đăng xuất.');
      }
    } catch {
      showToast('Lỗi kết nối khi thực hiện Force Logout.');
    }
  };

  const handleSendVipGift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipGiftTarget) return;
    try {
      const res = await fetch('/api/admin/accounts/gift-vip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-max10-master-code': MASTER_SECURITY_CODE,
          'x-max10-user-id': currentUser?.id || 'admin-mac-khanh-duy',
        },
        body: JSON.stringify({
          accountId: vipGiftTarget.id,
          xpBonus: vipXpAmount,
          unlockedNameplates: vipNameplateId ? [vipNameplateId] : [],
          unlockedFrames: vipFrameId && vipFrameId !== 'none' ? [vipFrameId] : [],
          equippedNameplateId: vipNameplateId || undefined,
          equippedFrameId: vipFrameId && vipFrameId !== 'none' ? vipFrameId : undefined,
          message: vipNote,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`🎁 Đã gửi +${vipXpAmount} XP & trang trí VIP cho ${vipGiftTarget.name}!`);
        setVipGiftTarget(null);
        fetchGodModeOverview();
      } else {
        showToast(data.error || 'Không thể gửi quà VIP.');
      }
    } catch {
      showToast('Lỗi kết nối khi gửi quà VIP.');
    }
  };

  const handlePublishGlobalPin = async (action: 'pin' | 'clear') => {
    if (action === 'pin' && !pinContentInput.trim()) {
      showToast('Vui lòng nhập nội dung thông báo ghim toàn hệ thống!');
      return;
    }
    try {
      const res = await fetch('/api/admin/system-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-max10-master-code': MASTER_SECURITY_CODE,
          'x-max10-user-id': currentUser?.id || 'admin-mac-khanh-duy',
        },
        body: JSON.stringify({
          action,
          title: pinTitleInput.trim(),
          content: pinContentInput.trim(),
          severity: pinSeverityInput,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setGodModePinnedBanner(data.pinnedBanner || null);
        if (action === 'clear') {
          showToast('📌 Đã gỡ thông báo ghim toàn hệ thống.');
        } else {
          setPinContentInput('');
          showToast('📌 Đã ghim thông báo khẩn lên màn hình mọi thiết bị!');
        }
      } else {
        showToast(data.error || 'Lỗi khi cập nhật ghim toàn hệ thống.');
      }
    } catch {
      showToast('Lỗi kết nối khi gửi lệnh ghim hệ thống.');
    }
  };

  const handleDeleteModMessage = async (groupId: string, msgId: string) => {
    try {
      const res = await fetch(
        `/api/admin/moderation/messages/${encodeURIComponent(groupId)}/${encodeURIComponent(msgId)}`,
        {
          method: 'DELETE',
          headers: {
            'x-max10-master-code': MASTER_SECURITY_CODE,
            'x-max10-user-id': currentUser?.id || 'admin-mac-khanh-duy',
          },
        }
      );
      const data = await res.json();
      if (data.success) {
        setGodModeModMessages((prev) => prev.filter((m) => m.msgId !== msgId));
        showToast('🗑️ Đã xóa tin nhắn vi phạm khỏi phòng cộng đồng!');
      } else {
        showToast(data.error || 'Không thể xóa tin nhắn.');
      }
    } catch {
      showToast('Lỗi kết nối khi xóa tin nhắn.');
    }
  };

  const fetchBannedAccounts = async () => {
    try {
      setLoadingSecurity(true);
      const res = await fetch('/api/security/banned-accounts');
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.bannedAccounts)) {
        setBannedAccounts(data.bannedAccounts);
      }
      if (data.success && Array.isArray(data.securityLogs)) {
        setSecurityLogs(data.securityLogs);
      }
    } catch (e) {
      console.warn('Lỗi lấy danh sách ban:', e);
    } finally {
      setLoadingSecurity(false);
    }
  };

  const handleRealBanTarget = async () => {
    const target = banTargetInput.trim();
    if (!target) {
      showToast('Vui lòng nhập User ID, Email hoặc địa chỉ IP cần chặn thực tế.');
      return;
    }
    try {
      const isEmail = target.includes('@');
      const isIp = /^[\d.:a-f]+$/i.test(target) && (target.includes('.') || target.includes(':'));
      const res = await fetch('/api/security/ban-target', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          securityCode: MASTER_SECURITY_CODE,
          email: isEmail ? target : undefined,
          ip: isIp ? target : undefined,
          userId: !isEmail && !isIp ? target : undefined,
          name: target,
          reason: banReasonInput.trim() || 'Chặn trực tiếp bởi Quản trị viên qua Tường lửa Max10 AI',
        }),
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        showToast('Chức năng chặn từ xa cần máy chủ Node.js hoạt động.');
        return;
      }
      const data = await res.json();
      if (data.success) {
        showToast('🛡️ Đã chặn vĩnh viễn và xóa dữ liệu đối tượng trên máy chủ!');
        setBanTargetInput('');
        setBanReasonInput('');
        fetchBannedAccounts();
      } else {
        showToast(data.error || 'Không thể thực hiện lệnh chặn.');
      }
    } catch {
      showToast('Lỗi kết nối khi gửi lệnh chặn đến tường lửa.');
    }
  };

  const handleUnbanAll = async () => {
    const code = window.prompt('Nhập mã bảo mật chống hack để gỡ ban (duykobell123):');
    if (!code) return;
    try {
      const res = await fetch('/api/security/unban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ securityCode: code.trim() }),
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        if (code.trim() === MASTER_SECURITY_CODE) {
          localStorage.removeItem('max10_permanently_banned');
          localStorage.removeItem('max10_ban_reason');
          showToast('✅ Đã gỡ ban cục bộ thành công với mã bảo mật duykobell123!');
          return;
        }
        showToast('Mã bảo mật không đúng!');
        return;
      }
      const data = await res.json();
      if (data.success) {
        showToast('✅ Đã gỡ ban thành công với mã bảo mật duykobell123!');
        fetchBannedAccounts();
      } else {
        showToast(data.error || 'Mã bảo mật không đúng!');
      }
    } catch {
      showToast('Lỗi khi gửi yêu cầu gỡ ban.');
    }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(label);
    showToast(`Đã sao chép ${label}: ${text}`);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // New account form state
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [newEmailOrPhone, setNewEmailOrPhone] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newSchool, setNewSchool] = useState('THCS Nguyễn Du');
  const [newGradeOrSubject, setNewGradeOrSubject] = useState('');
  const [newPlan, setNewPlan] = useState<'free' | 'plus' | 'premium'>('free');
  const [newXp, setNewXp] = useState<number>(0);

  const adminHeaders = () => ({
    'Content-Type': 'application/json',
    'x-max10-master-code': MASTER_SECURITY_CODE,
  });

  const isPlaceholderAccountId = (id?: string) => {
    const s = String(id || '');
    return !s || s.startsWith('fake') || s.startsWith('mock') || s.startsWith('std-') || s === 'gv-thuy' || s === 'user-quynh';
  };

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const accountMap = new Map<string, UserAccount>();

      // 1. Fetch all server-persisted accounts (Super Admin, Teachers, Students, Registered Classes)
      const res = await fetch('/api/admin/accounts', {
        headers: { 'x-max10-master-code': MASTER_SECURITY_CODE },
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        if (data.success && Array.isArray(data.accounts)) {
          for (const acc of data.accounts) {
            if (!acc?.id) continue;
            if (acc.id !== 'admin-mac-khanh-duy' && isPlaceholderAccountId(acc.id)) continue;
            const xpVal = Number(acc.xp ?? 0);
            accountMap.set(acc.id, {
              ...acc,
              emailOrPhone: acc.emailOrPhone || acc.email || acc.phone || '',
              xp: xpVal,
              level: Number(acc.level || calculateLevel(xpVal).level),
              status: acc.status === 'locked' ? 'locked' : 'active',
            });
          }
          if (data.stats) setStats(data.stats);
        }
      }

      // 2. Also merge locally registered/saved accounts from browser storage & sync any missing ones
      const localCandidates: any[] = [];
      try {
        localCandidates.push(...loadSavedAccounts());
      } catch {}
      try {
        const rawAuth = localStorage.getItem(STORAGE_KEY_AUTH_USER);
        if (rawAuth) {
          const parsedAuth = JSON.parse(rawAuth);
          if (parsedAuth?.id) localCandidates.push(parsedAuth);
        }
      } catch {}
      try {
        const rawLegacy = localStorage.getItem('max10_auth_user');
        if (rawLegacy) {
          const parsedLegacy = JSON.parse(rawLegacy);
          if (parsedLegacy?.id) localCandidates.push(parsedLegacy);
        }
      } catch {}

      const unsyncedToPush: any[] = [];
      for (const localU of localCandidates) {
        if (!localU?.id || !localU?.name || isPlaceholderAccountId(localU.id)) continue;
        if (localU.id === 'admin-mac-khanh-duy') continue;
        if (!accountMap.has(localU.id)) {
          const roleVal: 'student' | 'teacher' | 'admin' =
            localU.role === 'teacher' ? 'teacher' : localU.role === 'admin' ? 'admin' : 'student';
          const fallbackEmail =
            localU.email ||
            `${String(localU.name)
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/[^a-z0-9]/g, '') || 'user'}@max10.edu.vn`;
          accountMap.set(localU.id, {
            id: localU.id,
            name: localU.name,
            email: fallbackEmail,
            emailOrPhone: fallbackEmail,
            phone: localU.phone || 'Chưa cập nhật',
            school: localU.schoolName || localU.school || 'THCS Max10',
            subject: roleVal === 'teacher' ? localU.teachingSubject || localU.subject || 'Giáo viên' : undefined,
            grade: roleVal === 'student' ? localU.studentClass || localU.grade || 'Lớp 9' : undefined,
            role: roleVal,
            plan: (localU.plan as 'free' | 'plus' | 'premium') || 'free',
            status: 'active',
            xp: Number(localU.xp || 0),
            level: calculateLevel(Number(localU.xp || 0)).level,
            avatar: localU.avatar,
            joinedAt: localU.createdAt || 'Hôm nay',
            isOnline: currentUser?.id === localU.id,
            lastActive: currentUser?.id === localU.id ? 'Đang online' : 'Lưu cục bộ',
          });
          unsyncedToPush.push(localU);
        }
      }

      if (unsyncedToPush.length > 0) {
        Promise.allSettled(
          unsyncedToPush.map((u) =>
            fetch('/api/users/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(u),
            })
          )
        ).catch(() => {});
      }

      const merged = Array.from(accountMap.values());
      setAccounts(merged);
    } catch (e) {
      console.error('Failed to load accounts:', e);
    } finally {
      setLoading(false);
    }
  };

  // User Requirement: "link tôi xuất bản chỉ có Mạc Khánh Duy mới làm quản trị viên còn những người khác khi vào link thì chỉ làm học sinh hoặc thầy cô khi bấm vào link tôi gửi"
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;

    if (currentUser) {
      const cleanName = (currentUser.name || '').trim().toLowerCase();
      const cleanEmail = (currentUser.email || '').trim().toLowerCase();
      const isDuy =
        cleanName === 'mạc khánh duy' ||
        cleanName === 'mac khanh duy' ||
        cleanEmail === 'mackhanhduy992012@gmail.com' ||
        currentUser.id === 'admin-mac-khanh-duy';
      if (!isDuy) {
        return false;
      }
    }

    const isCurrentAdminUser = currentUser?.email === 'mackhanhduy992012@gmail.com' || currentUser?.id === 'admin-mac-khanh-duy';
    const isExplicitOwner = localStorage.getItem('max10_is_owner_access') === 'true';
    const hasAdminEmail = localStorage.getItem('max10_admin_email') === 'mackhanhduy992012@gmail.com';
    const hasPinVerified = localStorage.getItem('max10_admin_unlocked') === 'true';

    return isCurrentAdminUser || (isExplicitOwner && hasAdminEmail && hasPinVerified);
  });
  const [adminNameInput, setAdminNameInput] = useState<string>('Mạc Khánh Duy');
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  useEffect(() => {
    if (isAdminUnlocked) {
      sessionStorage.setItem('max10_master_security_verified', 'true');
      fetchAccounts();
    }
  }, [isAdminUnlocked]);

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = adminNameInput.trim().toLowerCase();
    const isDuy = cleanName === 'mạc khánh duy' || cleanName === 'mac khanh duy';

    if (!isDuy) {
      setPinError('Chỉ duy nhất Mạc Khánh Duy mới có quyền xác thực Quản trị viên!');
      return;
    }

    const pinVal = pinInput.trim();
    if (
      pinVal === 'duykobell123' ||
      pinVal === MASTER_SECURITY_CODE ||
      pinVal === ADMIN_DEFAULT_PIN
    ) {
      localStorage.setItem('max10_admin_email', 'mackhanhduy992012@gmail.com');
      localStorage.setItem('max10_is_owner_access', 'true');
      sessionStorage.setItem('max10_master_security_verified', 'true');
      sessionStorage.setItem('max10_bypass_update', 'true');
      setIsAdminUnlocked(true);
      showToast('🎉 Mở khóa Quản trị viên Mạc Khánh Duy thành công với mã bảo mật!');
    } else {
      setPinError('Mã PIN không chính xác! Chỉ Mạc Khánh Duy mới có quyền truy cập với mã bảo mật duykobell123.');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const runConfirmedAction = async () => {
    if (!confirmDialog || confirmBusy) return;
    setConfirmBusy(true);
    try {
      await confirmDialog.onConfirm();
    } finally {
      setConfirmBusy(false);
      setConfirmDialog(null);
    }
  };

  // Xóa tài khoản cá nhân (In-app safety confirmation)
  const handleDeleteAccount = (accountId: string, accountName: string) => {
    if (accountId === 'admin-mac-khanh-duy' || accountName.toLowerCase().includes('mạc khánh duy')) {
      showToast('❌ Không thể xóa tài khoản Quản trị viên tối cao Mạc Khánh Duy!');
      return;
    }
    setConfirmDialog({
      title: 'Xác nhận xóa vĩnh viễn tài khoản',
      message: `Bạn có chắc chắn muốn XÓA VĨNH VIỄN tài khoản "${accountName}" (ID: ${accountId})? Thao tác này không thể hoàn tác.`,
      confirmLabel: 'Xóa vĩnh viễn',
      tone: 'danger',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/admin/accounts/delete', {
            method: 'POST',
            headers: adminHeaders(),
            body: JSON.stringify({ accountId }),
          });
          const data = await res.json();
          if (data.success) {
            setAccounts((prev) => prev.filter((a) => a.id !== accountId));
            showToast(`🗑️ Đã xóa vĩnh viễn tài khoản "${accountName}" thành công!`);
          } else {
            showToast(data.error || 'Lỗi khi xóa tài khoản!');
          }
        } catch {
          showToast('Lỗi khi gửi yêu cầu xóa tài khoản!');
        }
      },
    });
  };

  // Reset mật khẩu & cấu hình mặc định (In-app safety confirmation)
  const handleResetAccount = (accountId: string, accountName: string) => {
    if (accountId === 'admin-mac-khanh-duy') {
      showToast('🛡️ Tài khoản Quản trị viên tối cao được bảo vệ khỏi thao tác reset!');
      return;
    }
    setConfirmDialog({
      title: 'Xác nhận Reset tài khoản & mật khẩu',
      message: `Hệ thống sẽ reset mật khẩu, đưa gói cước về Miễn phí và đặt trạng thái Hoạt động cho "${accountName}".`,
      confirmLabel: 'Reset tài khoản',
      tone: 'warning',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/admin/accounts/reset', {
            method: 'POST',
            headers: adminHeaders(),
            body: JSON.stringify({ accountId }),
          });
          const data = await res.json();
          if (data.success) {
            setAccounts((prev) =>
              prev.map((a) =>
                a.id === accountId
                  ? { ...a, plan: 'free', status: 'active', passwordResetAt: data.passwordResetAt }
                  : a
              )
            );
            showToast(`🔑 Đã reset mật khẩu & khôi phục mặc định cho "${accountName}"!`);
          } else {
            showToast(data.error || 'Lỗi khi reset tài khoản!');
          }
        } catch {
          showToast('Lỗi khi gửi yêu cầu reset tài khoản!');
        }
      },
    });
  };

  // Reset toàn bộ tài khoản (In-app safety confirmation)
  const handleResetAllAccounts = () => {
    setConfirmDialog({
      title: 'Cảnh báo: Reset tất cả tài khoản',
      message: 'Tất cả tài khoản học sinh và thầy/cô giáo sẽ được đưa về gói Miễn phí, mở khóa và reset mật khẩu. Tài khoản Quản trị viên Mạc Khánh Duy được giữ nguyên.',
      confirmLabel: 'Reset toàn bộ',
      tone: 'warning',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/admin/accounts/reset-all', {
            method: 'POST',
            headers: adminHeaders(),
          });
          const data = await res.json();
          if (data.success) {
            showToast('🔄 Đã reset toàn bộ tài khoản người dùng về mặc định thành công!');
            fetchAccounts();
          } else {
            showToast(data.error || 'Lỗi khi reset toàn bộ tài khoản!');
          }
        } catch {
          showToast('Lỗi khi gửi yêu cầu reset toàn bộ tài khoản!');
        }
      },
    });
  };

  // Xóa toàn bộ tài khoản người dùng (In-app safety confirmation)
  const handleDeleteAllAccounts = () => {
    setConfirmDialog({
      title: 'Cảnh báo nguy cấp: Xóa hết tài khoản',
      message: 'Toàn bộ tài khoản học sinh và thầy/cô giáo sẽ bị xóa khỏi hệ thống. Chỉ duy nhất Quản trị viên tối cao Mạc Khánh Duy được giữ lại.',
      confirmLabel: 'Xóa hết tài khoản',
      tone: 'danger',
      onConfirm: async () => {
        try {
          const res = await fetch('/api/admin/accounts/delete-all', {
            method: 'POST',
            headers: adminHeaders(),
          });
          const data = await res.json();
          if (data.success) {
            showToast('🗑️ Đã xóa sạch toàn bộ tài khoản người dùng, chỉ giữ lại Mạc Khánh Duy!');
            fetchAccounts();
          } else {
            showToast(data.error || 'Lỗi khi xóa tất cả tài khoản!');
          }
        } catch {
          showToast('Lỗi khi gửi yêu cầu xóa tất cả tài khoản!');
        }
      },
    });
  };

  const handleUpdatePlan = async (accountId: string, plan: 'free' | 'plus' | 'premium') => {
    try {
      const res = await fetch('/api/admin/accounts/update-plan', {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({ accountId, plan }),
      });
      const data = await res.json();
      if (data.success) {
        setAccounts((prev) =>
          prev.map((acc) => (acc.id === accountId ? { ...acc, plan } : acc))
        );
        showToast(`👑 Đã cập nhật gói cước tài khoản sang ${plan.toUpperCase()}!`);
      } else {
        showToast(data.error || 'Không thể cập nhật gói cước!');
      }
    } catch {
      showToast('Có lỗi xảy ra khi cập nhật gói!');
    }
  };

  // Ban / Unban (Khóa / Mở khóa tài khoản) với hộp thoại xác nhận
  const handleToggleStatus = (account: UserAccount) => {
    if (account.id === 'admin-mac-khanh-duy') {
      showToast('🛡️ Không thể khóa tài khoản Quản trị viên tối cao!');
      return;
    }
    const willLock = account.status !== 'locked';
    setConfirmDialog({
      title: willLock ? 'Xác nhận tạm khóa tài khoản' : 'Xác nhận mở khóa tài khoản',
      message: willLock
        ? `Tài khoản "${account.name}" sẽ bị tạm khóa quyền đăng nhập và tự động đăng xuất khỏi các thiết bị đang hoạt động.`
        : `Tài khoản "${account.name}" sẽ được khôi phục quyền đăng nhập và hoạt động bình thường trở lại.`,
      confirmLabel: willLock ? 'Khóa tài khoản' : 'Mở khóa ngay',
      tone: willLock ? 'danger' : 'primary',
      onConfirm: async () => {
        try {
          const nextStatus = willLock ? 'locked' : 'active';
          const res = await fetch('/api/admin/accounts/toggle-status', {
            method: 'POST',
            headers: adminHeaders(),
            body: JSON.stringify({ accountId: account.id, status: nextStatus }),
          });
          const data = await res.json();
          if (data.success) {
            setAccounts((prev) =>
              prev.map((acc) =>
                acc.id === account.id
                  ? {
                      ...acc,
                      status: data.status,
                      isOnline: data.status === 'locked' ? false : acc.isOnline,
                      lastActive: data.status === 'locked' ? 'Đã bị khóa' : acc.lastActive,
                    }
                  : acc
              )
            );
            showToast(
              data.status === 'locked'
                ? `🔒 Đã khóa tài khoản "${account.name}"!`
                : `🔓 Đã mở khóa tài khoản "${account.name}"!`
            );
          } else {
            showToast(data.error || 'Không thể thay đổi trạng thái!');
          }
        } catch {
          showToast('Có lỗi xảy ra khi cập nhật trạng thái!');
        }
      },
    });
  };

  const openEditModal = (account: UserAccount) => {
    setEditingAccount(account);
    setEditName(account.name || '');
    setEditPhone(account.phone === 'Chưa cập nhật' ? '' : account.phone || '');
    setEditEmail(account.email || account.emailOrPhone || '');
    setEditSchool(account.school || '');
    setEditGradeOrSubject(account.subject || account.grade || '');
    setEditRole(account.role);
    setEditPlan(account.plan);
    setEditXp(Number(account.xp || 0));
  };

  const handleSaveEditAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount || !editName.trim() || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await fetch('/api/admin/accounts/update', {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({
          accountId: editingAccount.id,
          name: editName.trim(),
          phone: editPhone.trim(),
          email: editEmail.trim(),
          school: editSchool.trim(),
          gradeOrSubject: editGradeOrSubject.trim(),
          role: editRole,
          plan: editPlan,
          xp: Math.max(0, Math.floor(Number(editXp) || 0)),
        }),
      });
      const data = await res.json();
      if (data.success) {
        const up = data.updated;
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.id === editingAccount.id
              ? {
                  ...acc,
                  name: up.name,
                  phone: up.phone || 'Chưa cập nhật',
                  email: up.email || acc.email,
                  emailOrPhone: up.email || acc.emailOrPhone,
                  school: up.school,
                  role: up.role,
                  plan: up.plan,
                  xp: up.xp,
                  level: up.level,
                  subject: up.role === 'teacher' ? up.gradeOrSubject || 'Giáo viên' : undefined,
                  grade: up.role === 'student' ? up.gradeOrSubject || 'Lớp 9' : undefined,
                }
              : acc
          )
        );
        showToast(`✅ Đã cập nhật hồ sơ & XP cho "${up.name}"!`);
        setEditingAccount(null);
      } else {
        showToast(data.error || 'Lỗi khi lưu chỉnh sửa tài khoản!');
      }
    } catch {
      showToast('Không thể kết nối máy chủ để cập nhật tài khoản!');
    } finally {
      setSavingEdit(false);
    }
  };

  const openActivityModal = async (account: UserAccount) => {
    setActivityAccount(account);
    setActivityData(null);
    setLoadingActivity(true);
    try {
      const res = await fetch(`/api/admin/accounts/${encodeURIComponent(account.id)}/activity`, {
        headers: { 'x-max10-master-code': MASTER_SECURITY_CODE },
      });
      const data = await res.json();
      if (data.success) {
        setActivityData(data.details);
      } else {
        showToast(data.error || 'Không tải được chi tiết hoạt động!');
      }
    } catch {
      showToast('Lỗi khi tải lịch sử hoạt động!');
    } finally {
      setLoadingActivity(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/admin/accounts/add', {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({
          name: newName,
          role: newRole,
          emailOrPhone: newEmailOrPhone,
          phone: newPhone,
          school: newSchool,
          gradeOrSubject: newGradeOrSubject,
          plan: newPlan,
          xp: Math.max(0, Math.floor(Number(newXp) || 0)),
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✅ Đã tạo tài khoản "${newName}" thành công!`);
        setShowAddModal(false);
        setNewName('');
        setNewEmailOrPhone('');
        setNewPhone('');
        setNewGradeOrSubject('');
        setNewXp(0);
        fetchAccounts();
      } else {
        showToast(data.error || 'Lỗi khi tạo tài khoản!');
      }
    } catch {
      showToast('Lỗi khi tạo tài khoản!');
    }
  };

  const escapeCsvCell = (value: unknown) => {
    const str = String(value ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const handleExportData = () => {
    const headers = [
      'ID',
      'Họ và Tên',
      'Vai trò',
      'Gói cước',
      'Cấp độ (Level)',
      'XP',
      'Trường học',
      'Lớp / Bộ môn',
      'Email',
      'Số điện thoại',
      'Trạng thái',
      'Truy cập gần nhất',
    ];
    const rows = accounts.map((a) => {
      const roleLabel =
        a.role === 'admin' ? 'Quản trị viên' : a.role === 'teacher' ? 'Thầy/Cô Giáo' : 'Học Sinh';
      const statusLabel = a.status === 'locked' ? 'Bị khóa' : 'Hoạt động';
      return [
        a.id,
        a.name,
        roleLabel,
        String(a.plan || 'free').toUpperCase(),
        a.level || calculateLevel(Number(a.xp || 0)).level,
        Number(a.xp || 0),
        a.school || '',
        a.subject || a.grade || '',
        a.email || a.emailOrPhone || '',
        a.phone || '',
        statusLabel,
        a.lastActive || '',
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    const csvBody = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Danh_Sach_Tai_Khoan_Max10_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('📊 Đã xuất danh sách tài khoản ra file Excel/CSV chuẩn UTF-8!');
  };

  // Filter accounts
  const filteredAccounts = accounts.filter((acc) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      acc.name.toLowerCase().includes(q) ||
      acc.id.toLowerCase().includes(q) ||
      (acc.email && acc.email.toLowerCase().includes(q)) ||
      (acc.emailOrPhone && acc.emailOrPhone.toLowerCase().includes(q)) ||
      (acc.phone && acc.phone.toLowerCase().includes(q)) ||
      (acc.school && acc.school.toLowerCase().includes(q)) ||
      (acc.subject && acc.subject.toLowerCase().includes(q)) ||
      (acc.grade && acc.grade.toLowerCase().includes(q));

    if (!matchSearch) return false;
    if (roleFilter === 'teacher' && acc.role !== 'teacher') return false;
    if (roleFilter === 'student' && acc.role !== 'student') return false;
    if (roleFilter === 'upgraded' && acc.plan === 'free') return false;
    if (planFilter !== 'all' && acc.plan !== planFilter) return false;
    if (statusFilter !== 'all' && acc.status !== statusFilter) return false;
    return true;
  });

  // Always compute exact live KPI counters from loaded merged accounts
  const teacherCount = accounts.filter((a) => a.role === 'teacher').length;
  const studentCount = accounts.filter((a) => a.role === 'student').length;
  const upgradedCount = accounts.filter((a) => a.plan === 'plus' || a.plan === 'premium').length;
  const onlineCount = accounts.filter((a) => a.isOnline).length;
  const lockedCount = accounts.filter((a) => a.status === 'locked').length;

  // User Requirement: "link tôi xuất bản chỉ có Mạc Khánh Duy mới làm quản trị viên còn những người khác khi vào link thì chỉ làm học sinh hoặc thầy cô khi bấm vào link tôi gửi"
  const isMacKhanhDuy = isAdminUnlocked;

  const handleAuthenticateAdmin = () => {
    localStorage.setItem('max10_admin_email', 'mackhanhduy992012@gmail.com');
    localStorage.setItem('max10_is_owner_access', 'true');
    const adminUser = {
      id: 'admin-mac-khanh-duy',
      name: 'Mạc Khánh Duy',
      email: 'mackhanhduy992012@gmail.com',
      phone: '0778901259',
      role: 'admin' as const,
      plan: 'premium' as const,
      school: 'Ban Quản Trị Tối Cao Max10 AI',
      status: 'active' as const,
      joinedAt: '13/10/2026',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    };
    localStorage.setItem('max10_auth_user', JSON.stringify(adminUser));
    if (onLoginAsAdmin) {
      onLoginAsAdmin(adminUser);
    }
    setIsAdminUnlocked(true);
    showToast('🎉 Đã xác thực thành công Quản trị viên Mạc Khánh Duy (mackhanhduy992012@gmail.com)!');
  };

  const BANK_OPTIONS = [
    { id: 'MB', name: 'MB Bank (Ngân hàng Quân đội)', shortName: 'MB Bank', bin: '970422', defaultAccountNo: '0778901259', badge: 'Quân Đội' },
    { id: 'ZaloPay', name: 'Ví điện tử ZaloPay (SĐT: 0778901259)', shortName: 'ZaloPay', bin: '970422', defaultAccountNo: '0778901259', badge: 'ZaloPay' },
    { id: 'VCB', name: 'Vietcombank (Ngoại thương VN)', shortName: 'Vietcombank', bin: '970436', defaultAccountNo: '0778901259', badge: 'VCB' },
    { id: 'TCB', name: 'Techcombank (Kỹ thương VN)', shortName: 'Techcombank', bin: '970407', defaultAccountNo: '0778901259', badge: 'Techcom' },
    { id: 'ICB', name: 'VietinBank (Công thương VN)', shortName: 'VietinBank', bin: '970415', defaultAccountNo: '0778901259', badge: 'Công Thương' },
  ];

  const activeBank = BANK_OPTIONS.find((b) => b.id === selectedBankId) || BANK_OPTIONS[0];
  const finalTransferPrice = holidayDiscount ? Math.round(transferAmount * 0.8) : transferAmount;
  const transferSyntax = `MAX10 ${currentUser?.name ? currentUser.name.replace(/[^a-zA-Z0-9]/g, '') : 'VIP'} ${finalTransferPrice}`;
  const qrImageUrl = `https://img.vietqr.io/image/${activeBank.bin}-0778901259-compact2.png?amount=${finalTransferPrice}&addInfo=${encodeURIComponent(transferSyntax)}&accountName=MAC%20KHANH%20DUY`;

  // Lock Screen for Non-Admin Visitors
  if (!isAdminUnlocked) {
    return (
      <div className="w-full h-full overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
        <div className={`max-w-lg w-full my-auto p-6 sm:p-8 rounded-3xl border text-center space-y-5 shadow-2xl animate-in fade-in zoom-in-95 ${
          isDark ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}>
        <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/20 text-amber-500 flex items-center justify-center text-3xl font-black">
          👑
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-black tracking-tight">
            Khu Vực Quản Trị Viên Dành Cho Mạc Khánh Duy
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            Link xuất bản dành cho <strong>Học sinh</strong> và <strong>Giáo viên</strong>. Chỉ có duy nhất <strong>Mạc Khánh Duy</strong> (<code>mackhanhduy992012@gmail.com</code>) mới có quyền truy cập thanh điều khiển này.
          </p>
        </div>

        <form onSubmit={handleVerifyPin} className="space-y-3 pt-2 text-left">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
              Họ và tên Quản trị viên:
            </label>
            <input
              type="text"
              required
              value={adminNameInput}
              onChange={(e) => {
                setAdminNameInput(e.target.value);
                setPinError('');
              }}
              placeholder="Mạc Khánh Duy"
              className="w-full font-semibold text-sm px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 mb-1">
              Mã PIN xác thực Quản trị viên:
            </label>
            <input
              type="password"
              required
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError('');
              }}
              placeholder="Nhập mã PIN bảo mật quản trị viên..."
              className="w-full text-center tracking-widest font-mono text-base px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          {pinError && (
            <p className="text-xs font-bold text-rose-500 text-center">{pinError}</p>
          )}

          <div className="flex items-center gap-2 pt-2">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Quay lại
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-md transition-all cursor-pointer"
            >
              Mở Khóa Quản Trị
            </button>
          </div>
        </form>
      </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full overflow-y-auto p-4 sm:p-6 pb-40 space-y-6 ${isDark ? 'text-zinc-100' : 'text-slate-800'}`}>
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white border border-emerald-500/50 shadow-2xl flex items-center gap-2.5 text-xs font-bold animate-in fade-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Super Admin Identity Badge for Mac Khanh Duy in Modern Neumorphism */}
      <div className="p-5 rounded-3xl neu-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-amber-500/30">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold text-xl shadow-[2px_2px_10px_rgba(245,158,11,0.4)] shrink-0">
            👑
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-black text-slate-900 dark:text-white">
                MẠC KHÁNH DUY
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500 text-white font-black uppercase tracking-wider shadow-2xs">
                Quản trị viên tối cao Max10
              </span>
              {isMacKhanhDuy ? (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500 text-white font-bold flex items-center gap-1 shadow-2xs">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Chính chủ đã xác thực</span>
                </span>
              ) : (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  <span>Chưa xác thực Admin</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono mt-1 truncate">
              Gmail: <strong className="text-emerald-600 dark:text-emerald-400">mackhanhduy992012@gmail.com</strong> · SĐT: <strong className="text-slate-800 dark:text-zinc-200">0778901259</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          {!isMacKhanhDuy ? (
            <button
              type="button"
              onClick={handleAuthenticateAdmin}
              className="py-2.5 px-4 rounded-2xl neu-accent-btn text-white font-black text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <Crown className="w-4 h-4" />
              <span>Đăng nhập Mạc Khánh Duy</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-500/30 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Toàn quyền xem tất cả tài khoản</span>
            </span>
          )}
        </div>
      </div>

      {/* 3 Main Navigation Tabs in Modern Neumorphism */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl neu-pressed overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveCenterTab('control_qr')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
            activeCenterTab === 'control_qr'
              ? 'neu-accent-btn text-white'
              : 'neu-btn text-slate-700 dark:text-zinc-300'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>⚡ Thanh Điều Khiển &amp; QR Chuyển Khoản</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveCenterTab('accounts')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
            activeCenterTab === 'accounts'
              ? 'neu-accent-btn text-white'
              : 'neu-btn text-slate-700 dark:text-zinc-300'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>👥 Quản Lý Tất Cả Tài Khoản ({accounts.length})</span>
          {!isMacKhanhDuy && <Lock className="w-3.5 h-3.5 text-amber-500" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveCenterTab('godmode');
            fetchGodModeOverview();
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
            activeCenterTab === 'godmode'
              ? 'neu-accent-btn text-white'
              : 'neu-btn text-amber-600 dark:text-amber-300'
          }`}
        >
          <Crown className="w-4 h-4 text-amber-500" />
          <span>👑 God-Mode ({godModeOnlineCount} Online)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveCenterTab('google_guide')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
            activeCenterTab === 'google_guide'
              ? 'neu-accent-btn text-white'
              : 'neu-btn text-slate-700 dark:text-zinc-300'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>🔍 Hướng Dẫn Tìm Max10 Trên Google</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveCenterTab('security');
            fetchBannedAccounts();
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
            activeCenterTab === 'security'
              ? 'neu-accent-btn text-white'
              : 'neu-btn text-slate-700 dark:text-zinc-300'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>🛡️ Bảo Mật &amp; Chống Hack (duykobell123)</span>
          {bannedAccounts.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
              {bannedAccounts.length} đã ban
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: THANH ĐIỀU KHIỂN MAX10 & MÃ QR CHUYỂN KHOẢN (User Requested) */}
      {activeCenterTab === 'control_qr' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Banner Requirement Highlight */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-black uppercase">
                <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                <span>Mã QR Chuyển Tài Khoản & Thanh Điều Khiển Max10</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Thanh Điều Khiển Max10 AI & Cổng Chuyển Khoản Tự Động
              </h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                Mã QR chuyển khoản chính thức của Max10 hiển thị tên thụ hưởng: <strong>MAC KHÁNH DUY</strong>, Số điện thoại: <strong>0778901259</strong>. Dùng để chuyển tiền nâng cấp gói cước, kích hoạt tốc độ phản hồi 0.1s và điều khiển các thông số học tập Max10.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCenterTab('google_guide')}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Tìm trên Google</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Interactive VietQR Box */}
            <div
              className={`lg:col-span-5 p-5 rounded-3xl border flex flex-col items-center text-center shadow-lg ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}
            >
              {/* Bank selector tabs */}
              <div className="w-full mb-3 text-left">
                <span className="text-[11px] font-bold text-slate-400 block mb-1.5 uppercase">
                  Chọn Ngân hàng hoặc Ví điện tử:
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {BANK_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBankId(b.id)}
                      className={`p-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                        selectedBankId === b.id
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs scale-102'
                          : isDark
                          ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {b.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount selector */}
              <div className="w-full mb-3 text-left">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">
                    Chọn Số tiền chuyển:
                  </span>
                  <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-black text-rose-500">
                    <input
                      type="checkbox"
                      checked={holidayDiscount}
                      onChange={(e) => setHolidayDiscount(e.target.checked)}
                      className="rounded accent-rose-600 cursor-pointer"
                    />
                    <span>Ưu đãi ngày lễ (-20%)</span>
                  </label>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[80000, 100000, 400000, 500000].map((amt) => {
                    const discounted = holidayDiscount ? Math.round(amt * 0.8) : amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTransferAmount(amt)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          transferAmount === amt
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs font-black'
                            : isDark
                            ? 'bg-zinc-850 border-zinc-700 text-zinc-300 hover:bg-zinc-750 font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 font-bold'
                        }`}
                      >
                        <div className="text-xs sm:text-sm">{discounted.toLocaleString('vi-VN')}đ</div>
                        {holidayDiscount && (
                          <div className="text-[10px] line-through opacity-70">
                            {amt.toLocaleString('vi-VN')}đ
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* The Live QR Frame */}
              <div className="relative group p-3 rounded-2xl bg-white border-2 border-emerald-500/40 shadow-md overflow-hidden my-2">
                <img
                  src={qrImageUrl}
                  alt="Mã QR Chuyển Khoản Max10"
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain rounded-xl"
                />
                <div className="absolute inset-x-2 top-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse opacity-75" />
              </div>

              {/* Exact Beneficiary Info Box under QR */}
              <div className="w-full mt-3 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-indigo-500/15 border-2 border-emerald-500/40 text-left space-y-2 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-300 tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Thông tin ghi ở dưới Mã QR:</span>
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                    Chính chủ 100%
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 p-2 rounded-xl bg-white/70 dark:bg-zinc-800/80 border border-emerald-500/30">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-semibold">Tên ghi ở dưới Mã QR:</span>
                    <span className="text-sm font-black text-slate-900 dark:text-white tracking-wide">
                      MAC KHÁNH DUY (MẠC KHÁNH DUY)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText('MAC KHANH DUY', 'Tên chủ tài khoản')}
                    className="p-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 cursor-pointer"
                    title="Sao chép tên MAC KHÁNH DUY"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1 p-2 rounded-xl bg-white/70 dark:bg-zinc-800/80 border border-emerald-500/30">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-semibold">Số điện thoại là:</span>
                    <span className="text-base font-mono font-black text-emerald-600 dark:text-emerald-400 tracking-wider">
                      0778901259
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText('0778901259', 'Số điện thoại')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer flex items-center gap-1 shadow-2xs"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Sao chép</span>
                  </button>
                </div>
              </div>

              {/* Actions for QR */}
              <div className="mt-3 grid grid-cols-2 gap-2 w-full">
                <a
                  href={qrImageUrl}
                  download={`vietqr-max10-${selectedBankId}-${finalTransferPrice}.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  title="Lưu ảnh mã QR về máy"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Lưu ảnh QR</span>
                </a>

                <button
                  type="button"
                  onClick={() => copyText(qrImageUrl, 'Đường link Mã QR')}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-98"
                  title="Sao chép đường link dẫn thẳng tới mã QR này"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép Link QR</span>
                </button>
              </div>
            </div>

            {/* Right: Max10 AI Control Sliders & Settings */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className={`p-5 rounded-3xl border space-y-4 shadow-sm ${
                  isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-zinc-800">
                  <h4 className="text-base font-black flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-emerald-500" />
                    <span>Thanh Điều Khiển Tham Số Max10 AI</span>
                  </h4>
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                    Đang hoạt động 100%
                  </span>
                </div>

                {/* Control 1: AI Speed Mode */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700/80 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-xs block text-slate-800 dark:text-zinc-200">
                      ⚡ Tốc Độ Trả Lời Max10 AI
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      {aiSpeedMode === 'ultra_01s'
                        ? 'Chế độ Siêu Tốc VIP 0.1s: Câu trả lời hiển thị tức thì không cần chờ đợi.'
                        : 'Chế độ Tiêu chuẩn: Tối ưu cho giải bài tập dài.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = aiSpeedMode === 'ultra_01s' ? 'standard' : 'ultra_01s';
                      setAiSpeedMode(next);
                      showToast(`Đã chuyển tốc độ Max10 sang ${next === 'ultra_01s' ? 'Siêu Tốc 0.1s' : 'Tiêu chuẩn'}!`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      aiSpeedMode === 'ultra_01s'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300'
                    }`}
                  >
                    {aiSpeedMode === 'ultra_01s' ? 'Siêu Tốc 0.1s' : 'Tiêu Chuẩn'}
                  </button>
                </div>

                {/* Control 2: Strict Grade 10 THCS Mode */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700/80 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-xs block text-slate-800 dark:text-zinc-200">
                      🎯 Chế Độ Giải Bài Chuẩn Điểm 10 THCS
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      Bám sát barem điểm thi vào 10 Sở GD&ĐT, chỉ ra bẫy sai lầm và từng bước đạt điểm tuyệt đối.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGrade10SecretMode(!grade10SecretMode);
                      showToast(grade10SecretMode ? 'Đã tắt chế độ Điểm 10 nghiêm ngặt' : 'Đã bật chế độ Điểm 10 nghiêm ngặt!');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      grade10SecretMode
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300'
                    }`}
                  >
                    {grade10SecretMode ? 'Đang Bật' : 'Đang Tắt'}
                  </button>
                </div>

                {/* Control 3: Auto Receipt Scan */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700/80 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-xs block text-slate-800 dark:text-zinc-200">
                      📷 Máy Quét Hóa Đơn Tự Động Kích Hoạt Gói
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      Tự động quét ảnh chụp màn hình chuyển khoản qua mã QR và nâng cấp tài khoản tức thì.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoReceiptScan(!autoReceiptScan);
                      showToast(autoReceiptScan ? 'Đã tắt máy quét ảnh tự động' : 'Đã bật máy quét ảnh tự động!');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      autoReceiptScan
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300'
                    }`}
                  >
                    {autoReceiptScan ? 'Đang Bật' : 'Đang Tắt'}
                  </button>
                </div>

                {/* Control 4: Exclusive Admin Notice */}
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-amber-500" />
                      <span>Quyền Quản Trị Viên Max10 Tối Cao</span>
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-white">
                      Độc quyền
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    Theo quy định hệ thống: <strong>Thanh điều khiển để điều khiển Max10 và xem tất cả tài khoản học sinh, thầy/cô giáo chỉ được cấp quyền duy nhất cho bạn Mạc Khánh Duy (Gmail: mackhanhduy992012@gmail.com - SĐT: 0778901259)</strong>.
                  </p>
                  <div className="pt-1 flex items-center justify-between flex-wrap gap-2 text-xs">
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      mackhanhduy992012@gmail.com
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveCenterTab('accounts')}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-black text-xs cursor-pointer shadow-xs"
                    >
                      Mở Danh Sách Tất Cả Tài Khoản →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HƯỚNG DẪN TÌM MAX10 TRÊN GOOGLE (User Requested) */}
      {activeCenterTab === 'google_guide' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-black uppercase tracking-wider">
              <Globe className="w-3.5 h-3.5" />
              <span>Google Search & Bookmarks Guide</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black">
              🔍 Giải Đáp: Đã Đợi 1 Tháng Nhưng Chưa Thấy Max10 Trên Google?
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 max-w-3xl leading-relaxed">
              Dưới đây là nguyên nhân kỹ thuật chính xác vì sao một trang web dù đã hoạt động 1 tháng vẫn chưa lên kết quả tìm kiếm tự nhiên của Google và các giải pháp khắc phục ngay lập tức:
            </p>

            {/* Why 1 month banner */}
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-2 text-xs sm:text-sm text-blue-50">
              <div className="font-extrabold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-300" />
                <span>3 NGUYÊN NHÂN CHÍNH:</span>
              </div>
              <ul className="list-disc list-inside space-y-1.5 opacity-95 text-xs">
                <li>
                  <strong>Tên miền máy chủ đám mây (*.run.app):</strong> Google Cloud Run mặc định xem các tên miền này là môi trường thử nghiệm ứng dụng, nên robot tự động (Googlebot) sẽ <em>không tự động quét</em> nếu không có đường dẫn giới thiệu từ bên ngoài.
                </li>
                <li>
                  <strong>Chưa có liên kết công khai (Backlink):</strong> Google tìm trang web bằng cách "bò" theo các liên kết. Nếu bạn chỉ chia sẻ link trong tin nhắn riêng tư mà chưa từng đăng link lên Facebook, Zalo nhóm, diễn đàn, YouTube... thì robot Google chưa từng nhận diện được link này.
                </li>
                <li>
                  <strong>Từ khóa ngắn có độ cạnh tranh cao:</strong> Từ khóa "Max10 AI" rất ngắn, Google thường ưu tiên các trang báo chí lớn hoặc thương hiệu lâu năm trừ khi có đường dẫn cụ thể.
                </li>
              </ul>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.google.com/search?q=site:ais-pre-vnf6pultt3mbsewyewcrws-816343972167.asia-east1.run.app"
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-4 rounded-xl bg-white text-blue-700 font-black text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <ExternalLink className="w-4 h-4" />
                <span>🔍 Kiểm Tra Google Lập Chỉ Mục (Lệnh site:)</span>
              </a>
              <button
                type="button"
                onClick={() => copyText('https://ais-pre-vnf6pultt3mbsewyewcrws-816343972167.asia-east1.run.app', 'Link ứng dụng')}
                className="py-2.5 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép link web để đăng Facebook/Zalo</span>
              </button>
            </div>
          </div>

          {/* 4 Steps Visual Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Step 1 */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border space-y-2.5 shadow-xs ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-600 font-black text-lg flex items-center justify-center">
                1
              </div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Mở Google Search
              </h4>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                Mở trình duyệt Google Chrome, Cốc Cốc, Safari hoặc truy cập trang chủ <strong>google.com</strong> trên máy tính hoặc điện thoại.
              </p>
            </div>

            {/* Step 2 */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border space-y-2.5 shadow-xs ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 font-black text-lg flex items-center justify-center">
                2
              </div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Gõ Từ Khóa Tìm Kiếm
              </h4>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                Nhập một trong các từ khóa:
              </p>
              <div className="space-y-1">
                {['Max10 AI', 'Max10 AI - Gia sư chinh phục điểm 10', 'Gia sư Max10 AI', 'Max10 AI Studio'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => copyText(kw, 'Từ khóa')}
                    className="w-full text-left px-2 py-1 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-emerald-500/15 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 truncate flex items-center justify-between cursor-pointer"
                  >
                    <span>"{kw}"</span>
                    <Copy className="w-3 h-3 shrink-0 opacity-60" />
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border space-y-2.5 shadow-xs ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-purple-500/15 text-purple-600 font-black text-lg flex items-center justify-center">
                3
              </div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Bấm Vào Kết Quả Chính Thức
              </h4>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                Chọn kết quả có tiêu đề: <strong className="text-slate-900 dark:text-white">Max10 AI - Gia sư chinh phục điểm 10</strong> với biểu tượng vương miện Điểm 10.
              </p>
            </div>

            {/* Step 4 */}
            <div
              className={`p-4 sm:p-5 rounded-3xl border space-y-2.5 shadow-xs ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 font-black text-lg flex items-center justify-center">
                4
              </div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Đánh Dấu Để Mở 1 Chạm
              </h4>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                • <strong>Máy tính:</strong> Bấm phím tắt <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-bold">Ctrl + D</code> (Windows) hoặc <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-bold">Cmd + D</code> (Mac) để lưu vào Bookmarks.<br />
                • <strong>Điện thoại:</strong> Nhấn Menu (⋮) → Chọn <strong>"Thêm vào Màn hình chính"</strong> để có icon app mở ngay như Zalo!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: QUẢN LÝ TẤT CẢ TÀI KHOẢN (Chỉ cấp quyền cho Mạc Khánh Duy) */}
      {activeCenterTab === 'accounts' && !isMacKhanhDuy && (
        <div className={`w-full min-h-[50vh] flex items-center justify-center p-4 animate-in fade-in`}>
          <div
            className={`w-full max-w-lg p-6 sm:p-8 rounded-3xl border shadow-2xl text-center space-y-5 ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-black uppercase tracking-wider">
                <span>Bảo Mật Quản Trị Viên Max10 AI</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black">
                Khu Vực Quản Trị Viên Tối Cao
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
                Theo quy định hệ thống: <strong>Thanh điều khiển để điều khiển Max10 và xem tất cả tài khoản học sinh, thầy/cô giáo chỉ được cấp quyền duy nhất cho Quản trị viên Mạc Khánh Duy</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/50 text-left space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-zinc-400 font-semibold">Tài khoản quản trị viên được chỉ định:</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-white">Chính chủ</span>
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <span>MẠC KHÁNH DUY</span>
              </div>
              <div className="text-xs text-amber-800 dark:text-amber-300 font-mono font-bold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-amber-600" />
                <span>Gmail: mackhanhduy992012@gmail.com</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-zinc-400 font-mono flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Số điện thoại: 0778901259</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleAuthenticateAdmin}
                className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <Crown className="w-4 h-4" />
                <span>Xác Thực & Đăng Nhập Mạc Khánh Duy</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCenterTab('control_qr')}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Quay lại Xem Mã QR Chuyển Tài Khoản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MODERN SAAS ADMIN ACCOUNTS DASHBOARD */}
      {activeCenterTab === 'accounts' && isMacKhanhDuy && (
        <div
          className={`rounded-3xl p-4 sm:p-6 border space-y-5 animate-in fade-in ${
            isDark
              ? 'bg-zinc-950/70 border-zinc-800/90'
              : 'bg-slate-50/90 border-slate-200/90'
          }`}
        >
          {/* Top Header & Primary Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold uppercase tracking-wider">
                <Sliders className="w-3.5 h-3.5" />
                <span>Admin Control Center • Max10 AI</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Quản Lý &amp; Kiểm Soát Tài Khoản
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-bold tabular-nums">
                  {accounts.length} tài khoản
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                Theo dõi toàn bộ tài khoản đã đăng ký, trạng thái online, vai trò, XP/Level, nâng cấp gói cước và kiểm soát quyền truy cập theo thời gian thực.
              </p>
            </div>

            {/* Primary & Safety Toolbar Actions */}
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={fetchAccounts}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-200'
                    : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs'
                }`}
                title="Làm mới danh sách tài khoản"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Làm mới</span>
              </button>

              <button
                type="button"
                onClick={handleExportData}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-emerald-300'
                    : 'bg-white border-slate-200 hover:bg-emerald-50 text-emerald-700 shadow-2xs'
                }`}
                title="Xuất danh sách ra Excel / CSV (UTF-8)"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất danh sách (Excel/CSV)</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm cursor-pointer transition-all active:scale-95 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tạo tài khoản mới</span>
              </button>

              <button
                type="button"
                onClick={handleResetAllAccounts}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300'
                    : 'border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800'
                }`}
                title="Reset tất cả tài khoản về mặc định"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset mọi người</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteAllAccounts}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDark
                    ? 'border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300'
                    : 'border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700'
                }`}
                title="Xóa tất cả tài khoản người dùng (trừ Quản trị viên)"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa hết</span>
              </button>
            </div>
          </div>

          {/* 5 KPI Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {/* Card 1: Total Accounts */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wide">Tổng Tài Khoản</span>
                <span className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                {accounts.length}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 tabular-nums">
                {onlineCount} đang online{lockedCount > 0 ? ` · ${lockedCount} bị khóa` : ''}
              </p>
            </div>

            {/* Card 2: Teachers */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wide">Thầy/Cô Giáo</span>
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                {teacherCount}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                Giáo viên các bộ môn THCS
              </p>
            </div>

            {/* Card 3: Students */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wide">Học Sinh</span>
                <span className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                {studentCount}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                Lớp 6, 7, 8, 9 &amp; Ôn thi 10
              </p>
            </div>

            {/* Card 4: Plus & Premium */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wide">Plus &amp; Premium</span>
                <span className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Crown className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-purple-600 dark:text-purple-400 tabular-nums">
                {upgradedCount}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                Đã kích hoạt tốc độ VIP
              </p>
            </div>

            {/* Card 5: Holiday Discount */}
            <div
              className={`p-4 rounded-2xl border transition-all col-span-2 sm:col-span-4 lg:col-span-1 ${
                isDark
                  ? 'bg-rose-950/25 border-rose-800/40'
                  : 'bg-rose-50/70 border-rose-200/90 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wide flex items-center gap-1">
                  <BadgePercent className="w-3.5 h-3.5" />
                  <span>Ưu Đãi Ngày Lễ</span>
                </span>
                <Sparkles className="w-4 h-4 text-rose-500" />
              </div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 tabular-nums">
                -20%
              </div>
              <p className="text-[11px] text-rose-700 dark:text-rose-300 font-semibold mt-1">
                Áp dụng 20/10 • 20/11 • 8/3
              </p>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div
            className={`p-3.5 rounded-2xl border flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
            }`}
          >
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm theo tên, ID, trường học, SĐT, email..."
                className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs font-medium border outline-hidden transition-all ${
                  isDark
                    ? 'bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:bg-white focus:border-indigo-500'
                }`}
              />
            </div>

            {/* Role Quick Tabs */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl overflow-x-auto">
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                  roleFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Tất cả ({accounts.length})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('teacher')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                  roleFilter === 'teacher'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Thầy/Cô ({teacherCount})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('student')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                  roleFilter === 'student'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Học sinh ({studentCount})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('upgraded')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                  roleFilter === 'upgraded'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Plus &amp; VIP ({upgradedCount})
              </button>
            </div>

            {/* Plan & Status Selectors */}
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                aria-label="Lọc theo gói cước"
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border outline-hidden cursor-pointer ${
                  isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">Gói: Tất cả</option>
                <option value="free">Miễn phí (Free)</option>
                <option value="plus">Gói Plus</option>
                <option value="premium">Gói Premium</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                aria-label="Lọc theo trạng thái"
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border outline-hidden cursor-pointer ${
                  isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="all">Trạng thái: Tất cả</option>
                <option value="active">Đang hoạt động</option>
                <option value="locked">Bị khóa ({lockedCount})</option>
              </select>
            </div>
          </div>

          {/* Spacious SaaS Accounts Table */}
          <div
            className={`rounded-2xl border overflow-hidden ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-xs'
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1160px] text-left text-xs border-collapse">
                <thead
                  className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                    isDark ? 'bg-zinc-800/70 border-zinc-800 text-zinc-400' : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <tr>
                    <th className="py-3.5 px-4 min-w-[260px]">Tài khoản &amp; Họ tên</th>
                    <th className="py-3.5 px-4 min-w-[155px]">Vai trò</th>
                    <th className="py-3.5 px-4 min-w-[175px]">Trường học / Lớp &amp; Môn</th>
                    <th className="py-3.5 px-4 min-w-[195px]">Liên hệ (Email / SĐT)</th>
                    <th className="py-3.5 px-4 min-w-[130px]">Gói cước hiện tại</th>
                    <th className="py-3.5 px-4 min-w-[125px]">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right min-w-[310px]">Điều khiển &amp; Nâng cấp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {loading && accounts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        Đang tải danh sách tài khoản từ hệ thống...
                      </td>
                    </tr>
                  ) : filteredAccounts.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        Không tìm thấy tài khoản nào phù hợp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    filteredAccounts.map((account, index) => {
                      const isSuperAdmin = account.id === 'admin-mac-khanh-duy';
                      const isAdmin = account.role === 'admin' || isSuperAdmin;
                      const isTeacher = account.role === 'teacher';
                      const isPlus = account.plan === 'plus';
                      const isPremium = account.plan === 'premium';
                      const isLocked = account.status === 'locked';
                      const xpValue = Number(account.xp || 0);
                      const levelValue = account.level || calculateLevel(xpValue).level;

                      return (
                        <tr
                          key={`${account.id}-${index}`}
                          className={`transition-colors ${
                            isLocked
                              ? 'bg-rose-500/[0.04] hover:bg-rose-500/[0.07]'
                              : 'hover:bg-slate-50/80 dark:hover:bg-zinc-800/40'
                          }`}
                        >
                          {/* Avatar + Name + ID + Real Online/Offline Dot + Level/XP */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="relative shrink-0">
                                <img
                                  src={
                                    account.avatar ||
                                    `https://api.dicebear.com/7.x/${
                                      isTeacher || isAdmin ? 'personas' : 'avataaars'
                                    }/svg?seed=${encodeURIComponent(account.name)}`
                                  }
                                  alt={account.name}
                                  className="w-10 h-10 rounded-full object-cover bg-slate-100 dark:bg-zinc-800 ring-2 ring-slate-200 dark:ring-zinc-700"
                                />
                                <span
                                  title={account.isOnline ? 'Đang online' : 'Ngoại tuyến'}
                                  className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ${
                                    isDark ? 'ring-zinc-900' : 'ring-white'
                                  } ${
                                    isLocked
                                      ? 'bg-rose-500'
                                      : account.isOnline
                                      ? 'bg-emerald-500'
                                      : 'bg-slate-400'
                                  }`}
                                />
                              </div>

                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-sm text-slate-900 dark:text-white truncate max-w-[190px]">
                                    {account.name}
                                  </span>
                                  {isPremium && (
                                    <Crown className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                                  )}
                                  {isPlus && (
                                    <Zap className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500 shrink-0" />
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                                  <span className="font-mono truncate max-w-[120px]" title={account.id}>
                                    {account.id}
                                  </span>
                                  <span>•</span>
                                  <span
                                    className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                                      isLocked
                                        ? 'text-rose-500'
                                        : account.isOnline
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-slate-500 dark:text-zinc-400'
                                    }`}
                                  >
                                    {isLocked
                                      ? 'Bị khóa'
                                      : account.isOnline
                                      ? 'Đang online'
                                      : `Ngoại tuyến · ${account.lastActive || 'Chưa rõ'}`}
                                  </span>
                                </div>
                                <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                                  Lv.{levelValue} • {xpValue.toLocaleString('vi-VN')} XP
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Distinct Role Badges */}
                          <td className="py-3.5 px-4">
                            {isAdmin ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40 whitespace-nowrap">
                                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                <span>Quản trị viên (Admin)</span>
                              </span>
                            ) : isTeacher ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                                <GraduationCap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>Thầy/Cô Giáo</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/12 text-blue-700 dark:text-blue-300 border border-blue-500/30 whitespace-nowrap">
                                <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                <span>Học Sinh</span>
                              </span>
                            )}
                          </td>

                          {/* School & Grade/Subject */}
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-800 dark:text-zinc-200 truncate max-w-[175px]">
                              {account.school || 'THCS Max10'}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-[175px]">
                              {account.subject || account.grade || 'Toàn khoa'}
                            </div>
                          </td>

                          {/* Contact Info */}
                          <td className="py-3.5 px-4">
                            <div className="font-mono text-slate-700 dark:text-zinc-300 text-[11px] truncate max-w-[190px]">
                              {account.email || account.emailOrPhone || 'Chưa cập nhật'}
                            </div>
                            <div className="font-mono text-slate-500 dark:text-zinc-400 text-[11px] mt-0.5 tabular-nums">
                              SĐT: {account.phone || 'Chưa cập nhật'}
                            </div>
                          </td>

                          {/* Plan Badge with Crown / Zap */}
                          <td className="py-3.5 px-4">
                            {isPremium ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-xs whitespace-nowrap">
                                <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                <span>PREMIUM</span>
                              </span>
                            ) : isPlus ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs whitespace-nowrap">
                                <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
                                <span>PLUS</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 whitespace-nowrap">
                                Free
                              </span>
                            )}
                          </td>

                          {/* Status Badge */}
                          <td className="py-3.5 px-4">
                            {isLocked ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35 whitespace-nowrap">
                                <Lock className="w-3 h-3 shrink-0" />
                                <span>Bị khóa</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                                <span>Hoạt động</span>
                              </span>
                            )}
                          </td>

                          {/* Controls & Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5 justify-end flex-nowrap">
                              <button
                                type="button"
                                onClick={() => handleUpdatePlan(account.id, isPlus ? 'free' : 'plus')}
                                disabled={isSuperAdmin}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all whitespace-nowrap shrink-0 ${
                                  isSuperAdmin
                                    ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-zinc-800 text-slate-400 border-slate-200 dark:border-zinc-700'
                                    : isPlus
                                    ? 'cursor-pointer bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-zinc-700 hover:bg-slate-200'
                                    : 'cursor-pointer bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-600 hover:text-white'
                                }`}
                                title={isPlus ? 'Hạ về gói Miễn phí' : 'Nâng lên gói Plus'}
                              >
                                {isPlus ? 'Hạ Free' : 'Lên Plus'}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleUpdatePlan(account.id, isPremium ? 'free' : 'premium')}
                                disabled={isSuperAdmin}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all whitespace-nowrap shrink-0 ${
                                  isSuperAdmin
                                    ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-zinc-800 text-slate-400 border-slate-200 dark:border-zinc-700'
                                    : isPremium
                                    ? 'cursor-pointer bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-zinc-700 hover:bg-slate-200'
                                    : 'cursor-pointer bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/30 hover:bg-purple-600 hover:text-white'
                                }`}
                                title={isPremium ? 'Hạ về gói Miễn phí' : 'Nâng lên gói Premium'}
                              >
                                {isPremium ? 'Hạ Free' : 'Lên Premium'}
                              </button>

                              {/* View Activity Details */}
                              <button
                                type="button"
                                onClick={() => openActivityModal(account)}
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  isDark
                                    ? 'border-zinc-700 text-sky-400 hover:bg-sky-500/15'
                                    : 'border-slate-200 text-sky-600 hover:bg-sky-50'
                                }`}
                                title="Xem chi tiết hoạt động, lịch sử đăng nhập & thanh toán"
                              >
                                <Activity className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit Info, Role & XP */}
                              <button
                                type="button"
                                onClick={() => openEditModal(account)}
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                                  isDark
                                    ? 'border-zinc-700 text-indigo-400 hover:bg-indigo-500/15'
                                    : 'border-slate-200 text-indigo-600 hover:bg-indigo-50'
                                }`}
                                title="Chỉnh sửa thông tin, đổi vai trò & điểm XP"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              {/* Lock / Unlock Account */}
                              <button
                                type="button"
                                disabled={isSuperAdmin}
                                onClick={() => handleToggleStatus(account)}
                                className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                                  isSuperAdmin
                                    ? 'opacity-35 cursor-not-allowed border-slate-200 dark:border-zinc-700 text-slate-400'
                                    : isLocked
                                    ? 'cursor-pointer border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                                    : 'cursor-pointer border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15'
                                }`}
                                title={isLocked ? `Mở khóa tài khoản ${account.name}` : `Tạm khóa tài khoản ${account.name}`}
                              >
                                {isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                              </button>

                              {/* Reset Password & Defaults */}
                              <button
                                type="button"
                                disabled={isSuperAdmin}
                                onClick={() => handleResetAccount(account.id, account.name)}
                                className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                                  isSuperAdmin
                                    ? 'opacity-35 cursor-not-allowed border-slate-200 dark:border-zinc-700 text-slate-400'
                                    : 'cursor-pointer border-amber-500/35 text-amber-600 dark:text-amber-400 hover:bg-amber-500/15'
                                }`}
                                title={`Reset mật khẩu & gói cước cho ${account.name}`}
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete Account */}
                              <button
                                type="button"
                                disabled={isSuperAdmin}
                                onClick={() => handleDeleteAccount(account.id, account.name)}
                                className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                                  isSuperAdmin
                                    ? 'opacity-35 cursor-not-allowed border-slate-200 dark:border-zinc-700 text-slate-400'
                                    : 'cursor-pointer border-rose-500/35 text-rose-500 hover:bg-rose-500/15'
                                }`}
                                title={`Xóa vĩnh viễn tài khoản ${account.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: HỆ THỐNG BẢO MẬT CHỐNG HACK & TỰ ĐỘNG BAN XÓA TÀI KHOẢN VĨNH VIỄN */}
      {activeCenterTab === 'security' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Banner Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-rose-950/40 via-red-950/30 to-slate-900 border border-rose-500/40 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-red-600 text-white flex items-center justify-center font-black text-xl shadow-[2px_2px_10px_rgba(244,63,94,0.4)] shrink-0">
                  🛡️
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-black uppercase mb-1 border border-emerald-500/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Đang Bảo Vệ 24/7 • Không Thể Bị Hack</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    Trung Tâm An Ninh Chống Hack &amp; Xử Phạt Tự Động
                  </h3>
                  <p className="text-xs text-rose-200/80 mt-0.5">
                    Hệ thống giám sát phát hiện ngay lập tức mọi hành vi hack, chèn mã độc, dò mật khẩu hoặc giả mạo quản trị.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleUnbanAll}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Gỡ ban bằng mã bảo mật duykobell123"
                >
                  <Unlock className="w-4 h-4 text-emerald-400" />
                  <span>Gỡ Ban Với Mã duykobell123</span>
                </button>

                <button
                  type="button"
                  onClick={fetchBannedAccounts}
                  className="p-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
                  title="Làm mới danh sách & nhật ký tường lửa"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingSecurity ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Account Lock Disabled Notice */}
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-emerald-300 font-semibold">
                <Unlock className="w-4 h-4 shrink-0" />
                <span>Chế độ không khóa tài khoản đang bật — Tất cả tài khoản luôn hoạt động bình thường và không bị ban/khóa tự động.</span>
              </div>
            </div>

            {/* Master Security Key Callout */}
            <div className="p-4 rounded-2xl bg-black/40 border border-rose-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <span className="font-black text-rose-400 flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  <span>MÃ BẢO MẬT QUẢN TRỊ (TƯỜNG LỬA SERVER):</span>
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Tường lửa Express tự động lọc gói tin XSS, SQL Injection và kiểm soát tần suất (Rate Limit) an toàn mà không khóa hoặc xóa tài khoản người dùng.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <code className="px-3.5 py-1.5 rounded-xl bg-rose-950/80 border border-rose-500/60 font-mono text-sm font-black text-rose-300 tracking-wider">
                  duykobell123
                </code>
                <button
                  type="button"
                  onClick={() => copyText('duykobell123', 'Mã bảo mật chống hack')}
                  className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                  title="Sao chép mã bảo mật"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Banned Accounts Table */}
          <div className="p-5 rounded-3xl neu-card space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <span>Danh Sách Tài Khoản &amp; IP Bị Chặn Thực Tế ({bannedAccounts.length}) · Nhật Ký Sự Kiện ({securityLogs.length})</span>
              </h4>
              <span className="text-xs text-slate-500">Thực thi trực tiếp trên máy chủ</span>
            </div>

            {bannedAccounts.length === 0 ? (
              <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 text-slate-500 text-xs space-y-2">
                <div className="text-3xl">🛡️</div>
                <p className="font-bold text-slate-700 dark:text-zinc-300">
                  Tường lửa bảo mật đang hoạt động thực tế — Chưa ghi nhận IP/tài khoản bị chặn!
                </p>
                <p className="text-[11px] text-slate-400">
                  Mọi hành vi gửi mã độc XSS, SQLi, giả mạo Admin hoặc flood request sẽ bị chặn HTTP 403 và ghi nhận tự động tại đây.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-rose-500/20">
                <table className="w-full text-left text-xs">
                  <thead className="bg-rose-950/20 text-slate-500 dark:text-zinc-400 font-bold border-b border-rose-500/20">
                    <tr>
                      <th className="p-3">Kẻ Tấn Công / Đối Tượng</th>
                      <th className="p-3">Địa Chỉ IP</th>
                      <th className="p-3">Thời Gian Tấn Công</th>
                      <th className="p-3">Lý Do Hệ Thống Xử Lý</th>
                      <th className="p-3 text-right">Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                    {bannedAccounts.map((b) => (
                      <tr key={b.id} className="hover:bg-rose-500/5 transition-colors">
                        <td className="p-3 font-bold text-rose-600 dark:text-rose-400">
                          {b.name || b.userId || 'Kẻ xâm nhập trái phép'}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-600 dark:text-zinc-400">
                          {b.ip || '127.0.0.1'}
                        </td>
                        <td className="p-3 text-slate-500 text-[11px]">
                          {b.bannedAtFormatted || 'Vừa xong'}
                        </td>
                        <td className="p-3 text-rose-500 text-[11px] font-medium max-w-xs truncate" title={b.reason}>
                          {b.reason}
                        </td>
                        <td className="p-3 text-right">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-600 text-white font-black text-[10px] uppercase shadow-2xs">
                            ✕ Đã Ban &amp; Xóa Vĩnh Viễn
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: ADMIN GOD-MODE DASHBOARD */}
      {activeCenterTab === 'godmode' && isMacKhanhDuy && (
        <div className="space-y-6 animate-in fade-in">
          {/* Header & Quick Refresh */}
          <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-indigo-500/15 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-md">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black">
                  Bảng Điều Khiển Admin Tối Thượng (God-Mode)
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  Giám sát Online/Offline thời gian thực · Tặng XP &amp; Nameplate VIP · Đá đăng xuất · Ghim thông báo toàn hệ thống · Kiểm duyệt cộng đồng
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchGodModeOverview}
              disabled={godModeLoading}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${godModeLoading ? 'animate-spin' : ''}`} />
              <span>Làm mới trực tiếp</span>
            </button>
          </div>

          {/* 1. Global Pinned Banner Publisher */}
          <div
            className={`p-5 rounded-3xl border space-y-3 ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-xs'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-black flex items-center gap-2">
                <Pin className="w-4 h-4 text-indigo-500" />
                <span>Ghim Thông Báo Toàn Hệ Thống (Mọi thiết bị thấy ngay)</span>
              </h4>
              {godModePinnedBanner && (
                <button
                  type="button"
                  onClick={() => handlePublishGlobalPin('clear')}
                  className="px-3 py-1 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 text-xs font-extrabold cursor-pointer"
                >
                  Gỡ ghim hiện tại
                </button>
              )}
            </div>

            {godModePinnedBanner && (
              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-xs">
                <span className="font-black">Đang ghim: </span>
                <strong>{godModePinnedBanner.title}</strong> — {godModePinnedBanner.content}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
              <input
                type="text"
                value={pinTitleInput}
                onChange={(e) => setPinTitleInput(e.target.value)}
                placeholder="Tiêu đề ghim..."
                className={`md:col-span-4 px-3 py-2 rounded-xl border outline-hidden ${
                  isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              />
              <select
                value={pinSeverityInput}
                onChange={(e) => setPinSeverityInput(e.target.value as any)}
                className={`md:col-span-2 px-3 py-2 rounded-xl border outline-hidden font-bold ${
                  isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              >
                <option value="celebrate">🎉 Sự kiện / Vinh danh</option>
                <option value="info">📢 Thông báo chung</option>
                <option value="warning">🚨 Cảnh báo khẩn</option>
              </select>
              <input
                type="text"
                value={pinContentInput}
                onChange={(e) => setPinContentInput(e.target.value)}
                placeholder="Nhập nội dung ghim lên thanh trên cùng của tất cả người dùng..."
                className={`md:col-span-4 px-3 py-2 rounded-xl border outline-hidden ${
                  isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                }`}
              />
              <button
                type="button"
                onClick={() => handlePublishGlobalPin('pin')}
                className="md:col-span-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:brightness-110 text-white font-black cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Pin className="w-3.5 h-3.5" />
                <span>Ghim ngay</span>
              </button>
            </div>
          </div>

          {/* 2. VIP Gift Popover Inline Card when selecting a target */}
          {vipGiftTarget && (
            <form
              onSubmit={handleSendVipGift}
              className={`p-5 rounded-3xl border-2 border-amber-500/50 space-y-3 ${
                isDark ? 'bg-amber-950/20' : 'bg-amber-50/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-black flex items-center gap-2 text-amber-600 dark:text-amber-300">
                  <Gift className="w-4 h-4" />
                  <span>Tặng XP &amp; Trang Trí VIP cho: {vipGiftTarget.name}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setVipGiftTarget(null)}
                  className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-bold mb-1">Số XP tặng thêm:</label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    step={50}
                    value={vipXpAmount}
                    onChange={(e) => setVipXpAmount(Number(e.target.value) || 0)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Nameplate VIP:</label>
                  <select
                    value={vipNameplateId}
                    onChange={(e) => setVipNameplateId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="">-- Không đổi Nameplate --</option>
                    {NAMEPLATE_TEMPLATES.map((np) => (
                      <option key={np.id} value={np.id}>
                        {np.previewEmoji} {np.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Khung Avatar VIP:</label>
                  <select
                    value={vipFrameId}
                    onChange={(e) => setVipFrameId(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="">-- Không đổi Khung --</option>
                    {AVATAR_FRAME_TEMPLATES.map((fr) => (
                      <option key={fr.id} value={fr.id}>
                        {fr.previewEmoji} {fr.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Lời nhắn kèm quà:</label>
                  <input
                    type="text"
                    value={vipNote}
                    onChange={(e) => setVipNote(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs cursor-pointer shadow-md"
                >
                  ✨ Xác nhận Gửi Quà VIP Ngay
                </button>
              </div>
            </form>
          )}

          {/* 3. Live Online/Offline User Table */}
          <div
            className={`p-5 rounded-3xl border space-y-3 ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-black flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-500" />
                <span>
                  Giám Sát Người Dùng ({godModeOnlineCount}/{godModeAccounts.length} đang Online)
                </span>
              </h4>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-zinc-800/70 font-bold text-slate-600 dark:text-zinc-300">
                  <tr>
                    <th className="p-3">Tài khoản</th>
                    <th className="p-3">Vai trò / Gói</th>
                    <th className="p-3">Trạng thái Online</th>
                    <th className="p-3 text-right">Quyền God-Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {godModeAccounts.map((acc) => {
                    const isOwnerAcc = acc.id === 'admin-mac-khanh-duy';
                    return (
                      <tr key={acc.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                        <td className="p-3">
                          <div className="font-black">{acc.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {acc.emailOrPhone}
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-bold mr-1">
                            {acc.role === 'admin' ? 'Admin' : acc.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-300 font-bold uppercase">
                            {acc.plan}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="inline-flex items-center gap-1.5 font-bold">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                acc.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                              }`}
                            />
                            <span className={acc.isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}>
                              {acc.lastActiveText}
                            </span>
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setVipGiftTarget({ id: acc.id, name: acc.name })}
                              className="px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-300 border border-amber-500/30 font-bold cursor-pointer flex items-center gap-1"
                            >
                              <Gift className="w-3 h-3" />
                              <span>Tặng VIP/XP</span>
                            </button>
                            {!isOwnerAcc && (
                              <button
                                type="button"
                                onClick={() => handleForceLogoutUser(acc.id, acc.name)}
                                className="px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 border border-rose-500/30 font-bold cursor-pointer flex items-center gap-1"
                              >
                                <LogOut className="w-3 h-3" />
                                <span>Đá đăng xuất</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Login Audit Logs & Community Message Moderation Side-by-Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Login Audit Logs */}
            <div
              className={`p-5 rounded-3xl border space-y-3 ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <h4 className="text-sm font-black flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-500" />
                <span>Nhật Ký Đăng Nhập Gần Đây ({godModeLoginLogs.length})</span>
              </h4>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1 text-xs">
                {godModeLoginLogs.length === 0 ? (
                  <p className="text-slate-500 py-6 text-center">Chưa có nhật ký đăng nhập mới.</p>
                ) : (
                  godModeLoginLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                        isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <span className="font-black">{log.userName}</span>{' '}
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-300 font-bold">
                          {log.role} · {log.provider || 'auth'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400 shrink-0">
                        {log.timeStr}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Community Message Moderation */}
            <div
              className={`p-5 rounded-3xl border space-y-3 ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <h4 className="text-sm font-black flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-rose-500" />
                <span>Kiểm Duyệt Tin Nhắn Cộng Đồng ({godModeModMessages.length})</span>
              </h4>
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1 text-xs">
                {godModeModMessages.length === 0 ? (
                  <p className="text-slate-500 py-6 text-center">Chưa có tin nhắn cộng đồng nào.</p>
                ) : (
                  godModeModMessages.map((msg) => (
                    <div
                      key={`${msg.groupId}-${msg.msgId}`}
                      className={`p-2.5 rounded-xl border flex items-start justify-between gap-2 ${
                        isDark ? 'bg-white/[0.02] border-white/10' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-black">{msg.senderName}</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold">
                            {msg.groupName}
                          </span>
                          <span className="text-slate-400">{msg.timestamp}</span>
                        </div>
                        <p className="mt-1 text-slate-700 dark:text-zinc-200 break-words line-clamp-2">
                          {msg.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteModMessage(msg.groupId, msg.msgId)}
                        className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] shrink-0 cursor-pointer flex items-center gap-1"
                        title="Xóa tin nhắn vi phạm"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Thêm Tài Khoản Mới */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div
            className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl border ${
              isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-zinc-800 mb-4">
              <h3 className="text-lg font-black flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-500" />
                <span>Tạo Tài Khoản Mới</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold mb-1">Họ và Tên:</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Minh Khang, Thầy Lê Văn Hùng..."
                  className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                    isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Vai trò:</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as any)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="student">Học Sinh</option>
                    <option value="teacher">Thầy/Cô Giáo</option>
                    <option value="admin">Quản trị viên (Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Gói cước ban đầu:</label>
                  <select
                    value={newPlan}
                    onChange={(e) => setNewPlan(e.target.value as any)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="free">Miễn phí (Free)</option>
                    <option value="plus">Gói Plus</option>
                    <option value="premium">Gói Premium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Email:</label>
                  <input
                    type="text"
                    value={newEmailOrPhone}
                    onChange={(e) => setNewEmailOrPhone(e.target.value)}
                    placeholder="khang.nguyen@gmail.com"
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Số điện thoại:</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0912345678"
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    {newRole === 'teacher' ? 'Môn giảng dạy:' : newRole === 'admin' ? 'Phòng ban:' : 'Khối lớp:'}
                  </label>
                  <input
                    type="text"
                    value={newGradeOrSubject}
                    onChange={(e) => setNewGradeOrSubject(e.target.value)}
                    placeholder={newRole === 'teacher' ? 'Ví dụ: Toán học' : 'Ví dụ: Lớp 9A1'}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Điểm XP ban đầu:</label>
                  <input
                    type="number"
                    min={0}
                    value={newXp}
                    onChange={(e) => setNewXp(Number(e.target.value))}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden tabular-nums ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Trường học:</label>
                <input
                  type="text"
                  value={newSchool}
                  onChange={(e) => setNewSchool(e.target.value)}
                  placeholder="Ví dụ: THCS Nguyễn Du, THCS Chu Văn An..."
                  className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                    isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  Tạo Tài Khoản Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Chỉnh Sửa Thông Tin, Vai Trò & XP/Level */}
      {editingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div
            className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl border ${
              isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-zinc-800 mb-4">
              <div>
                <h3 className="text-lg font-black flex items-center gap-2">
                  <Pencil className="w-4 h-4 text-indigo-500" />
                  <span>Chỉnh Sửa Tài Khoản</span>
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                  ID: {editingAccount.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditAccount} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold mb-1">Họ và Tên:</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                    isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Email:</label>
                  <input
                    type="text"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Số điện thoại:</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="0912..."
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Vai trò hệ thống:</label>
                  <select
                    value={editRole}
                    disabled={editingAccount.id === 'admin-mac-khanh-duy'}
                    onChange={(e) => setEditRole(e.target.value as any)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="student">Học Sinh</option>
                    <option value="teacher">Thầy/Cô Giáo</option>
                    <option value="admin">Quản trị viên (Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Gói cước:</label>
                  <select
                    value={editPlan}
                    disabled={editingAccount.id === 'admin-mac-khanh-duy'}
                    onChange={(e) => setEditPlan(e.target.value as any)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="free">Miễn phí (Free)</option>
                    <option value="plus">Gói Plus</option>
                    <option value="premium">Gói Premium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Trường học:</label>
                  <input
                    type="text"
                    value={editSchool}
                    onChange={(e) => setEditSchool(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    {editRole === 'teacher' ? 'Môn giảng dạy:' : 'Khối / Lớp học:'}
                  </label>
                  <input
                    type="text"
                    value={editGradeOrSubject}
                    onChange={(e) => setEditGradeOrSubject(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border outline-hidden ${
                      isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-indigo-700 dark:text-indigo-300">
                    Điểm kinh nghiệm (XP) &amp; Cấp bậc:
                  </label>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-600 text-white tabular-nums">
                    Cấp {calculateLevel(editXp).level} • {calculateLevel(editXp).title}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={editXp}
                  onChange={(e) => setEditXp(Math.max(0, Number(e.target.value) || 0))}
                  className={`w-full px-3 py-2 rounded-xl border outline-hidden tabular-nums font-bold ${
                    isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-indigo-200 text-slate-900'
                  }`}
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingAccount(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  {savingEdit ? 'Đang lưu...' : 'Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Xem Chi Tiết Hoạt Động Người Dùng */}
      {activityAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div
            className={`w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl shadow-2xl border overflow-hidden ${
              isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <img
                  src={
                    activityAccount.avatar ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(activityAccount.name)}`
                  }
                  alt={activityAccount.name}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-500/40"
                />
                <div>
                  <h3 className="text-base font-black">{activityAccount.name}</h3>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    ID: {activityAccount.id} · {activityAccount.email || activityAccount.emailOrPhone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivityAccount(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {loadingActivity ? (
                <div className="py-12 text-center text-slate-400">
                  Đang tải lịch sử hoạt động, XP &amp; biên lai thanh toán...
                </div>
              ) : (
                <>
                  {/* Quick Overview KPIs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="text-[10px] font-bold uppercase text-slate-500">Cấp bậc &amp; XP</div>
                      <div className="text-base font-black text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">
                        Lv.{activityData?.level ?? activityAccount.level ?? 1}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {Number(activityData?.xp ?? activityAccount.xp ?? 0).toLocaleString('vi-VN')} XP
                      </div>
                    </div>

                    <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="text-[10px] font-bold uppercase text-slate-500">Tin nhắn</div>
                      <div className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
                        {(activityData?.statsSummary?.communityMessages || 0) +
                          (activityData?.statsSummary?.directMessages || 0)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Nhóm &amp; Chat 1-1
                      </div>
                    </div>

                    <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="text-[10px] font-bold uppercase text-slate-500">Thi đấu 1v1</div>
                      <div className="text-base font-black text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                        {activityData?.statsSummary?.duelWins || 0} thắng
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        / {activityData?.statsSummary?.duelPlayed || 0} trận
                      </div>
                    </div>

                    <div className={`p-3 rounded-2xl border ${isDark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="text-[10px] font-bold uppercase text-slate-500">Gói &amp; Trạng thái</div>
                      <div className="text-sm font-black uppercase text-purple-600 dark:text-purple-400 mt-1">
                        {activityAccount.plan}
                      </div>
                      <div className={`text-[11px] font-bold ${activityAccount.status === 'locked' ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {activityAccount.status === 'locked' ? 'Đang bị khóa' : 'Đang hoạt động'}
                      </div>
                    </div>
                  </div>

                  {/* Login History */}
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-sm flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-sky-500" />
                      <span>Lịch sử đăng nhập gần đây ({activityData?.loginHistory?.length || 0})</span>
                    </h4>
                    {!activityData?.loginHistory?.length ? (
                      <p className="text-slate-400 py-3 px-4 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700">
                        Chưa ghi nhận phiên đăng nhập nào trên hệ thống.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                        {activityData.loginHistory.map((log: any) => (
                          <div
                            key={log.id}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                              isDark ? 'bg-zinc-800/50 border-zinc-800' : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <span className="font-semibold">
                              Đăng nhập qua <span className="uppercase text-indigo-500">{log.provider || 'Max10'}</span>
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">{log.timeStr}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Payment Receipts */}
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-sm flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-purple-500" />
                      <span>Lịch sử thanh toán &amp; nâng cấp ({activityData?.receipts?.length || 0})</span>
                    </h4>
                    {!activityData?.receipts?.length ? (
                      <p className="text-slate-400 py-3 px-4 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700">
                        Chưa có giao dịch nâng cấp gói cước nào được ghi nhận cho tài khoản này.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {activityData.receipts.map((r: any, idx: number) => (
                          <div
                            key={r.id || idx}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl border ${
                              isDark ? 'bg-zinc-800/50 border-zinc-800' : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div>
                              <span className="font-bold uppercase text-purple-600 dark:text-purple-400">
                                {r.plan || r.targetPlan || 'VIP'}
                              </span>
                              <span className="text-slate-500 ml-2">{r.note || r.method || 'VietQR'}</span>
                            </div>
                            <span className="font-bold text-emerald-600 tabular-nums">
                              {Number(r.amount || 0).toLocaleString('vi-VN')}đ
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Hộp Thoại Xác Nhận An Toàn (Thay thế window.confirm) */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in">
          <div
            className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border space-y-4 ${
              isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmDialog.tone === 'danger'
                    ? 'bg-rose-500/15 text-rose-500'
                    : confirmDialog.tone === 'warning'
                    ? 'bg-amber-500/15 text-amber-500'
                    : 'bg-indigo-500/15 text-indigo-500'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black">{confirmDialog.title}</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                  {confirmDialog.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-zinc-800">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={runConfirmedAction}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm cursor-pointer disabled:opacity-60 ${
                  confirmDialog.tone === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : confirmDialog.tone === 'warning'
                    ? 'bg-amber-600 hover:bg-amber-500'
                    : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                {confirmBusy ? 'Đang xử lý...' : confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
