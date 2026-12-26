import { loadStudentAchievements, saveStudentAchievements } from './initialAchievements';
import { calculateLevel } from '../types/achievements';
import {
  addVipUnlockedDecorations,
  AvatarFrameId,
  loadLocalDecorations,
  saveLocalDecorations,
} from './profileDecorations';

export type TikTokNavTab = 'feed' | 'home' | 'games' | 'inbox' | 'shop' | 'profile' | 'admin' | 'create';

export type SocialPostType = 'text' | 'image' | 'video' | 'svg';

export interface SocialPostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  createdAt: number;
}

export interface SocialFeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorRole?: string;
  type: SocialPostType;
  content: string;
  gradientBg?: string;
  mediaUrl?: string;
  mediaId?: string;
  mediaStorage?: 'indexeddb' | 'remote';
  mediaSizeBytes?: number;
  mediaFileName?: string;
  mediaFilter?: string;
  overlayText?: string;
  overlayColor?: string;
  svgMarkup?: string;
  tags: string[];
  likes: string[];
  saves: string[];
  comments: SocialPostComment[];
  pinned?: boolean;
  createdAt: number;
}

export interface SocialStoryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  type: 'text' | 'image' | 'svg';
  content: string;
  gradientBg?: string;
  mediaUrl?: string;
  mediaFilter?: string;
  svgMarkup?: string;
  reactions: Array<{ userId: string; userName: string; emoji: string; createdAt: number }>;
  viewerIds: string[];
  createdAt: number;
  expiresAt: number;
}

export interface SocialFollowEdge {
  followerId: string;
  targetId: string;
  createdAt: number;
}

export interface LivestreamComment {
  id: string;
  userId: string;
  userName: string;
  userNameColor?: string;
  userAvatar?: string;
  content: string;
  pinned?: boolean;
  createdAt: number;
}

export interface LivestreamRoom {
  id: string;
  hostId: string;
  hostName: string;
  hostNameColor?: string;
  hostAvatar?: string;
  title: string;
  subjectTag: string;
  thumbnailUrl?: string;
  isLive: boolean;
  viewerIds: string[];
  likeCount: number;
  comments: LivestreamComment[];
  pinnedCommentId?: string;
  startedAt: number;
  endedAt?: number;
}

export interface LiveGiftOption {
  id: string;
  name: string;
  emoji: string;
  xp: number;
  accent: string;
}

export const LIVE_XP_GIFTS: LiveGiftOption[] = [
  { id: 'rose', name: 'Hoa hồng tri thức', emoji: '🌹', xp: 10, accent: 'from-rose-500 to-pink-500' },
  { id: 'golden_pencil', name: 'Bút chì vàng', emoji: '✏️', xp: 30, accent: 'from-amber-400 to-yellow-500' },
  { id: 'cup_10', name: 'Cúp Điểm 10', emoji: '🏆', xp: 100, accent: 'from-emerald-400 to-cyan-500' },
  { id: 'rocket', name: 'Tên lửa Bứt phá', emoji: '🚀', xp: 300, accent: 'from-sky-500 to-violet-600' },
  { id: 'crown_max10', name: 'Vương miện Max10', emoji: '👑', xp: 500, accent: 'from-amber-300 via-orange-500 to-rose-500' },
];

export interface LiveGiftEvent {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  hostId: string;
  hostName: string;
  giftId: string;
  giftName: string;
  giftEmoji: string;
  xp: number;
  message: string;
  createdAt: number;
}

// ---------------------------------------------------------------------------
// Real Inbox, Group Chat & Two-Way Streak Types (Synced via /api/social-hub/inbox)
// ---------------------------------------------------------------------------
export interface InboxFriend {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  grade?: string;
  role?: string;
  isOnline?: boolean;
  addedAt: number;
}

export interface InboxConversation {
  id: string;
  type: 'direct' | 'group';
  name: string;
  avatar?: string;
  memberIds: string[];
  isAi?: boolean;
  pinned?: boolean;
  isOfficial?: boolean;
  locked?: boolean;
  lastMessageText?: string;
  lastMessageAt?: number;
  lastSenderName?: string;
  createdAt: number;
}

export interface InboxMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderNameColor?: string;
  senderAvatar?: string;
  bubbleId?: ChatBubbleStyleId;
  content: string;
  imageUrl?: string;
  isAi?: boolean;
  reactions?: Array<{ userId: string; emoji: string }>;
  createdAt: number;
}

export const ADMIN_FOUNDER_ID = 'admin-mac-khanh-duy';
export const OFFICIAL_COMMUNITY_GROUP_ID = 'conv-official-max10-community';
export const OFFICIAL_COMMUNITY_GROUP_NAME = '👑 Cộng đồng Max10 AI - Admin Mạc Khánh Duy';

export type RealStreakState = 'zero' | 'active' | 'lost';

export interface RealStreakRecord {
  conversationId: string;
  peerName: string;
  days: number;
  lostDaysBackup?: number;
  lostCount: number;
  lastActiveDate: string;
  lastMessageDate: string;
  sentByToday: string[];
  state: RealStreakState;
  frozen?: boolean;
  frozenDate?: string;
  updatedAt: number;
}

export function getRealStreakColorClasses(days: number, state: RealStreakState): string {
  if (state === 'lost') return 'text-rose-500';
  if (state === 'zero' || days <= 0) return 'text-slate-400';
  // Stage 3: 12+ days (Chuỗi Siêu Cấp — Neon Purple/Cyan)
  if (days >= 12) {
    return 'text-transparent bg-clip-text bg-gradient-to-r from-[#c084fc] via-[#00f0ff] to-[#f472b6] drop-shadow-[0_0_10px_rgba(192,132,252,0.85)]';
  }
  // Stage 2: 5-11 days (Blazing Bright Flame)
  if (days >= 5) {
    return 'text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.8)]';
  }
  // Stage 1: 1-4 days (Small Igniting Spark, no day count shown)
  return 'text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]';
}

// ---------------------------------------------------------------------------
// Supreme Founder / Admin Identity & System Announcement Types
// ---------------------------------------------------------------------------
export interface SystemAnnouncement {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  severity: 'info' | 'urgent' | 'celebration';
  active: boolean;
  createdAt: number;
}

export interface AdminMemberSummary extends InboxFriend {
  xpDelta: number;
  plan: 'free' | 'plus' | 'premium';
}

export interface AdminOverviewData {
  stats: {
    totalMembers: number;
    totalPosts: number;
    aiQuestionsSolved: number;
    streakBreaksToday: number;
  };
  members: AdminMemberSummary[];
  posts: SocialFeedPost[];
  announcements: SystemAnnouncement[];
}

export function isFounderIdentity(name?: string, role?: string, userId?: string): boolean {
  if (role === 'admin' || role === 'founder') return true;
  if (userId === 'admin-mac-khanh-duy') return true;
  const normalized = (name || '').trim().toLowerCase();
  return normalized === 'mạc khánh duy' || normalized === 'mac khanh duy';
}


// ---------------------------------------------------------------------------
// Visual Presets: Text Card Gradients & Browser-Native Media Filters
// ---------------------------------------------------------------------------
export interface TextCardGradient {
  id: string;
  label: string;
  css: string;
}

export const TEXT_CARD_GRADIENTS: TextCardGradient[] = [
  {
    id: 'neon_emerald',
    label: 'Xanh Neon',
    css: 'linear-gradient(145deg, #041c1b 0%, #053d38 45%, #065f46 100%)',
  },
  {
    id: 'cyber_cyan_pink',
    label: 'Cyber Pink',
    css: 'linear-gradient(145deg, #070b1a 0%, #0e3a5c 45%, #9d174d 100%)',
  },
  {
    id: 'obsidian_gold',
    label: 'Đen Hoàng Kim',
    css: 'linear-gradient(145deg, #09090b 0%, #27272a 55%, #854d0e 100%)',
  },
  {
    id: 'midnight_indigo',
    label: 'Vũ Trụ Tím',
    css: 'linear-gradient(145deg, #09061a 0%, #312e81 52%, #701a75 100%)',
  },
  {
    id: 'christmas_eve',
    label: 'Giáng Sinh 24/12',
    css: 'linear-gradient(145deg, #064e3b 0%, #0f172a 50%, #9f1239 100%)',
  },
  {
    id: 'ocean_focus',
    label: 'Tập Trung Sâu',
    css: 'linear-gradient(145deg, #020617 0%, #0c4a6e 55%, #155e75 100%)',
  },
];

export interface MediaFilterPreset {
  id: string;
  label: string;
  cssFilter: string;
}

export const MEDIA_FILTER_PRESETS: MediaFilterPreset[] = [
  { id: 'original', label: 'Gốc', cssFilter: 'none' },
  { id: 'crisp', label: 'Sáng rõ nét', cssFilter: 'brightness(1.12) contrast(1.14) saturate(1.1)' },
  { id: 'warm_study', label: 'Tông ấm học tập', cssFilter: 'sepia(0.22) brightness(1.06) contrast(1.05) saturate(1.18)' },
  { id: 'bw_classic', label: 'Đen trắng cổ điển', cssFilter: 'grayscale(1) contrast(1.18) brightness(1.04)' },
  { id: 'cyber_neon', label: 'Cyber Neon', cssFilter: 'contrast(1.22) saturate(1.65) hue-rotate(-14deg)' },
  { id: 'christmas', label: 'Mùa Giáng sinh', cssFilter: 'contrast(1.12) saturate(1.38) brightness(1.04) hue-rotate(8deg)' },
];

export const SUBJECT_HASHTAGS = [
  '#Toán9',
  '#HỏiBài',
  '#MẹoHọcTập',
  '#VậtLý',
  '#HóaHọc',
  '#NgữVăn',
  '#TiếngAnh',
  '#SơĐồSVG',
  '#GócThưGiãn',
  '#GiángSinh2412',
];

export function getFilterCssById(filterId?: string): string {
  if (!filterId) return 'none';
  return MEDIA_FILTER_PRESETS.find((f) => f.id === filterId)?.cssFilter || 'none';
}

// ---------------------------------------------------------------------------
// 16 Chat Bubble Styles Collection (XP Store + Exclusive Pro / Premium Tiers)
// ---------------------------------------------------------------------------
export type ChatBubbleStyleId =
  | 'rounded'
  | 'cotton_cloud'
  | 'ocean_wave'
  | 'cyber_neon'
  | 'sweet_heart'
  | 'starry_sky'
  | 'vintage_scroll'
  | 'knowledge_flame'
  | 'lightning_bolt'
  | 'christmas'
  | 'birthday_firework'
  | 'glassmorphism'
  | 'cosmic_nebula'
  | 'aurora_prism'
  | 'corgi_red'
  | 'royal_crown'
  | 'diamond_premium';

export type BubbleTier = 'xp' | 'pro' | 'premium';

export interface ChatBubbleStyleOption {
  id: ChatBubbleStyleId;
  name: string;
  description: string;
  priceXp: number;
  tier: BubbleTier;
  free?: boolean;
  previewClass: string;
}

export const CHAT_BUBBLE_STYLES: ChatBubbleStyleOption[] = [
  // --- Bong bóng thường: Mở khóa bằng điểm XP (0 XP → 300 XP) ---
  {
    id: 'rounded',
    name: 'Mặc định',
    description: 'Bong bóng xanh dương bo tròn cơ bản, gọn gàng và dễ đọc.',
    priceXp: 0,
    tier: 'xp',
    free: true,
    previewClass: 'rounded-2xl bg-blue-600 border border-blue-500 text-white shadow-xs',
  },
  {
    id: 'cotton_cloud',
    name: 'Vịt Vàng',
    description: 'Bồn tắm vàng pastel đáng yêu kèm vịt con và ếch nhỏ.',
    priceXp: 100,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-yellow-200 border-2 border-yellow-400 text-yellow-950 shadow-xs',
  },
  {
    id: 'ocean_wave',
    name: 'Mèo Trắng',
    description: 'Khung trắng tối giản viền nét vẽ mèo con dễ thương.',
    priceXp: 120,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-white border-2 border-slate-800 text-slate-900 shadow-xs',
  },
  {
    id: 'cyber_neon',
    name: 'Ếch Xanh',
    description: 'Chú ếch xanh tươi vui mắt tròn với viền cam năng động.',
    priceXp: 150,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-emerald-600 border-2 border-orange-500 text-white shadow-xs',
  },
  {
    id: 'sweet_heart',
    name: 'Ôm Mặt',
    description: 'Bong bóng trắng xinh xắn với đôi tay vẫy chào thân thiện.',
    priceXp: 160,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-white border-2 border-slate-900 text-slate-900 shadow-xs',
  },
  {
    id: 'starry_sky',
    name: 'Gấu Nâu',
    description: 'Gấu nâu ló mặt dễ thương trên nền hồng phấn dịu mắt.',
    priceXp: 180,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-rose-100 border-2 border-rose-700 text-rose-950 shadow-xs',
  },
  {
    id: 'vintage_scroll',
    name: 'Đôi Bạn Mèo Cún',
    description: 'Gối kem ấm áp với mèo vàng và cún trắng siêu thân thiết.',
    priceXp: 200,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-amber-100 border-2 border-amber-500 text-amber-950 shadow-xs',
  },
  {
    id: 'knowledge_flame',
    name: 'Cá Mập Tím Nhạt',
    description: 'Bong bóng tím pastel kèm cá hồng và cá mập mini ngủ ngoan.',
    priceXp: 220,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-violet-100 border-2 border-violet-400 text-violet-950 shadow-xs',
  },
  {
    id: 'lightning_bolt',
    name: 'Mèo Vàng Like',
    description: 'Chú mèo vàng giơ ngón cái cổ vũ tinh thần học tập.',
    priceXp: 250,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-amber-200 border-2 border-amber-700 text-amber-950 shadow-xs',
  },
  {
    id: 'christmas',
    name: 'Bồn Tắm Xanh',
    description: 'Bồn tắm bọt xà phòng xanh mát có vịt vàng và ếch xanh.',
    priceXp: 280,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-cyan-100 border-2 border-cyan-500 text-cyan-950 shadow-xs',
  },
  {
    id: 'birthday_firework',
    name: 'Ếch Bắt Ong',
    description: 'Nền xanh cốm dịu nhẹ cùng chú ếch tinh nghịch bắt ong vàng.',
    priceXp: 300,
    tier: 'xp',
    previewClass: 'rounded-2xl bg-lime-100 border-2 border-lime-600 text-lime-950 shadow-xs',
  },

  // --- Bong bóng PRO (Bắt buộc gói PRO 100.000đ tiền thật VNĐ — KHÔNG dùng XP) ---
  {
    id: 'glassmorphism',
    name: 'Capybara',
    description: 'Đặc quyền PRO: Chú Capybara nâu thư giãn siêu cấp dễ thương.',
    priceXp: 0,
    tier: 'pro',
    previewClass: 'rounded-2xl bg-[#c29563] border-2 border-[#784f26] text-white shadow-sm',
  },
  {
    id: 'cosmic_nebula',
    name: 'Khủng Long Xanh',
    description: 'Đặc quyền PRO: Khủng long xanh pastel cá tính siêu nổi bật.',
    priceXp: 0,
    tier: 'pro',
    previewClass: 'rounded-2xl bg-sky-200 border-2 border-sky-600 text-sky-950 shadow-sm',
  },
  {
    id: 'aurora_prism',
    name: 'Cún Lạp Xưởng',
    description: 'Đặc quyền PRO: Bé cún lạp xưởng nâu socola dáng dài đáng yêu.',
    priceXp: 0,
    tier: 'pro',
    previewClass: 'rounded-2xl bg-[#6b3e26] border-2 border-[#3b1d0a] text-amber-50 shadow-sm',
  },
  {
    id: 'corgi_red',
    name: 'Cún Đỏ Năng Động',
    description: 'Đặc quyền PRO: Chú cún đỏ cam tràn đầy năng lượng học tập.',
    priceXp: 0,
    tier: 'pro',
    previewClass: 'rounded-2xl bg-red-600 border-2 border-red-900 text-white shadow-sm',
  },

  // --- Bong bóng PREMIUM (Bắt buộc gói PREMIUM 500.000đ tiền thật VNĐ — KHÔNG dùng XP) ---
  {
    id: 'royal_crown',
    name: 'Cá Hồng La Hét',
    description: 'Đặc quyền PREMIUM: Bé cá hồng biểu cảm siêu lầy lội độc quyền.',
    priceXp: 0,
    tier: 'premium',
    previewClass: 'rounded-2xl bg-rose-300 border-2 border-rose-800 text-rose-950 shadow-md',
  },
  {
    id: 'diamond_premium',
    name: 'Ếch Hồng Thả Tim',
    description: 'Đặc quyền PREMIUM: Bong bóng hồng pastel với chú ếch thả tim.',
    priceXp: 0,
    tier: 'premium',
    previewClass: 'rounded-2xl bg-pink-100 border-2 border-pink-500 text-pink-950 shadow-md',
  },
];

export function hasBubbleAccess(
  style: ChatBubbleStyleOption,
  inventory: UserShopInventory,
  userPlan?: 'free' | 'plus' | 'premium',
  isSupremeAdmin?: boolean
): boolean {
  if (isSupremeAdmin) return true;
  const hasPremium = userPlan === 'premium' || inventory.ownedPlans.includes('premium');
  const hasPro = hasPremium || userPlan === 'plus' || inventory.ownedPlans.includes('plus');
  if (style.tier === 'premium') {
    return hasPremium || inventory.ownedBubbles.includes(style.id);
  }
  if (style.tier === 'pro') {
    return hasPro || inventory.ownedBubbles.includes(style.id);
  }
  return style.free || inventory.ownedBubbles.includes(style.id);
}

// ---------------------------------------------------------------------------
// TikTok Shop Inventory & Purchases (Backed by real Student XP!)
// ---------------------------------------------------------------------------
export interface ShopItem {
  id: string;
  category: 'plan' | 'bubble' | 'streak' | 'frame' | 'badge';
  name: string;
  description: string;
  priceXp: number;
  priceVnd?: number;
  accent: 'emerald' | 'cyan' | 'pink' | 'amber' | 'rose';
  badgeText?: string;
  bubbleStyleId?: ChatBubbleStyleId;
  bubbleTier?: BubbleTier;
  frameId?: AvatarFrameId;
  planId?: 'plus' | 'premium';
  consumableKey?: 'recoveryCards' | 'freezeCards';
}

export const TIKTOK_SHOP_ITEMS: ShopItem[] = [
  {
    id: 'plan-vip',
    category: 'plan',
    name: 'Gói Max10 PRO',
    description: 'Mở khóa 3 bong bóng độc quyền PRO, tốc độ AI ưu tiên và khung Avatar Neon (thanh toán ZaloPay VNĐ).',
    priceXp: 0,
    priceVnd: 100000,
    accent: 'cyan',
    badgeText: 'PRO',
    planId: 'plus',
  },
  {
    id: 'plan-premium',
    category: 'plan',
    name: 'Gói Max10 PREMIUM',
    description: 'Trọn bộ đặc quyền tối thượng: mở cả 5 bong bóng PRO/PREMIUM, vương miện hoàng kim và ưu tiên tối đa (thanh toán ZaloPay VNĐ).',
    priceXp: 0,
    priceVnd: 500000,
    accent: 'amber',
    badgeText: 'PREMIUM',
    planId: 'premium',
  },
  {
    id: 'streak-recovery-card',
    category: 'streak',
    name: 'Thẻ Khôi Phục Chuỗi',
    description: 'Hồi sinh ngay lập tức chuỗi lửa đã mất cùng hiệu ứng lửa bùng cháy (thay cho 200 XP mỗi lần).',
    priceXp: 180,
    accent: 'rose',
    badgeText: 'Hot',
    consumableKey: 'recoveryCards',
  },
  {
    id: 'streak-freeze-card',
    category: 'streak',
    name: 'Thẻ Đóng Băng Chuỗi',
    description: 'Bảo vệ chuỗi lửa tự động qua 1 ngày bận thi không kịp nhắn tin hoặc học chung.',
    priceXp: 250,
    accent: 'cyan',
    consumableKey: 'freezeCards',
  },
  {
    id: 'bubble-default',
    category: 'bubble',
    name: 'Mặc định',
    description: 'Kiểu bong bóng cơ bản sạch sẽ, tối ưu hiển thị chữ và công thức.',
    priceXp: 0,
    accent: 'emerald',
    badgeText: 'Miễn phí',
    bubbleStyleId: 'rounded',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-cotton-cloud',
    category: 'bubble',
    name: 'Đám mây Kẹo Bông',
    description: 'Dáng mây bồng bềnh hồng - xanh pastel dịu mắt khi trò chuyện.',
    priceXp: 100,
    accent: 'pink',
    bubbleStyleId: 'cotton_cloud',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-ocean-wave',
    category: 'bubble',
    name: 'Sóng Nước Đại Dương',
    description: 'Sắc xanh biển sâu mát mắt với viền gợn sóng thanh khiết.',
    priceXp: 150,
    accent: 'cyan',
    bubbleStyleId: 'ocean_wave',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-cyber',
    category: 'bubble',
    name: 'Khung Cyber Neon',
    description: 'Khung tin nhắn vát góc viền xanh cyan phát sáng hiện đại.',
    priceXp: 250,
    accent: 'cyan',
    bubbleStyleId: 'cyber_neon',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-sweet-heart',
    category: 'bubble',
    name: 'Trái Tim Ngọt Ngào',
    description: 'Bong bóng sắc hồng đào bo kép ngọt ngào và nổi bật.',
    priceXp: 300,
    accent: 'rose',
    bubbleStyleId: 'sweet_heart',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-starry-sky',
    category: 'bubble',
    name: 'Bầu Trời Sao',
    description: 'Nền đêm chàm sâu thẳm lấp lánh ánh sao bạc và viền xanh tím.',
    priceXp: 350,
    accent: 'cyan',
    bubbleStyleId: 'starry_sky',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-vintage-scroll',
    category: 'bubble',
    name: 'Cuộn Giấy Cổ Điển',
    description: 'Phong cách giấy da cổ điển sang trọng như bức thư tay.',
    priceXp: 400,
    accent: 'amber',
    bubbleStyleId: 'vintage_scroll',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-knowledge-flame',
    category: 'bubble',
    name: 'Ngọn Lửa Tri Thức',
    description: 'Sắc lửa đỏ cam rực cháy truyền cảm hứng học tập mỗi ngày.',
    priceXp: 450,
    accent: 'rose',
    badgeText: 'Hot',
    bubbleStyleId: 'knowledge_flame',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-lightning',
    category: 'bubble',
    name: 'Tia Sét Năng Lượng',
    description: 'Dáng nghiêng tốc độ kèm viền điện tích vàng rực rỡ.',
    priceXp: 500,
    accent: 'cyan',
    badgeText: 'Nổi bật',
    bubbleStyleId: 'lightning_bolt',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-christmas',
    category: 'bubble',
    name: 'Băng Tuyết Giáng Sinh 24/12',
    description: 'Phiên bản giới hạn đỏ - xanh Noel mừng sinh nhật tác giả Mạc Khánh Duy.',
    priceXp: 600,
    accent: 'rose',
    badgeText: '24/12',
    bubbleStyleId: 'christmas',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-birthday-firework',
    category: 'bubble',
    name: 'Pháo Hoa Sinh Nhật',
    description: 'Sắc tím hồng pháo hoa rực rỡ đánh dấu ngày đặc biệt 24/12.',
    priceXp: 650,
    accent: 'pink',
    badgeText: 'Sự kiện',
    bubbleStyleId: 'birthday_firework',
    bubbleTier: 'xp',
  },
  {
    id: 'bubble-glassmorphism',
    category: 'bubble',
    name: 'Kính Mờ Glassmorphism',
    description: 'Hiệu ứng kính mờ pha lê trong suốt sang trọng dành riêng cho gói Pro.',
    priceXp: 0,
    accent: 'cyan',
    badgeText: 'Chỉ Pro',
    bubbleStyleId: 'glassmorphism',
    bubbleTier: 'pro',
  },
  {
    id: 'bubble-cosmic-nebula',
    category: 'bubble',
    name: 'Tinh Vân Vũ Trụ',
    description: 'Dải ngân hà tím hồng huyền ảo dành riêng cho thành viên Pro.',
    priceXp: 0,
    accent: 'pink',
    badgeText: 'Chỉ Pro',
    bubbleStyleId: 'cosmic_nebula',
    bubbleTier: 'pro',
  },
  {
    id: 'bubble-aurora-prism',
    category: 'bubble',
    name: 'Cực Quang Lăng Kính',
    description: 'Dải màu cực quang chuyển sắc mượt mà dành riêng cho gói Pro.',
    priceXp: 0,
    accent: 'emerald',
    badgeText: 'Chỉ Pro',
    bubbleStyleId: 'aurora_prism',
    bubbleTier: 'pro',
  },
  {
    id: 'bubble-royal-crown',
    category: 'bubble',
    name: 'Vương Miện Hoàng Gia VIP',
    description: 'Khung hoàng kim đen huyền bí tỏa hào quang tối thượng cho gói Premium.',
    priceXp: 0,
    accent: 'amber',
    badgeText: 'Chỉ Premium',
    bubbleStyleId: 'royal_crown',
    bubbleTier: 'premium',
  },
  {
    id: 'bubble-diamond-premium',
    category: 'bubble',
    name: 'Kim Cương Premium',
    description: 'Ánh kim cương bạch kim lấp lánh đẳng cấp nhất dành riêng cho gói Premium.',
    priceXp: 0,
    accent: 'cyan',
    badgeText: 'Chỉ Premium',
    bubbleStyleId: 'diamond_premium',
    bubbleTier: 'premium',
  },
  {
    id: 'frame-neon-cyber',
    category: 'frame',
    name: 'Khung Avatar Neon Cyber',
    description: 'Vòng ánh sáng xanh cyan - tím xoay chuyển quanh ảnh đại diện Hồ sơ.',
    priceXp: 320,
    accent: 'cyan',
    frameId: 'neon_cyber',
  },
  {
    id: 'frame-royal-gold',
    category: 'frame',
    name: 'Khung Avatar Hoàng Kim',
    description: 'Hào quang vàng ánh kim tỏa sáng ở trang cá nhân và bảng tin.',
    priceXp: 550,
    accent: 'amber',
    frameId: 'royal_gold',
  },
  {
    id: 'badge-crown',
    category: 'badge',
    name: 'Huy hiệu Vương miện',
    description: 'Hiển thị biểu tượng vương miện danh giá ngay cạnh tên của bạn.',
    priceXp: 480,
    accent: 'pink',
    badgeText: 'Giới hạn',
  },
];

export interface UserShopInventory {
  ownedBubbles: ChatBubbleStyleId[];
  ownedFrames: AvatarFrameId[];
  ownedBadges: string[];
  ownedPlans: Array<'plus' | 'premium'>;
  recoveryCards: number;
  freezeCards: number;
  activeBubbleStyle: ChatBubbleStyleId;
  chatBubbleOverrides: Record<string, ChatBubbleStyleId>;
}

const STORAGE_KEY_INVENTORY = 'max10_tiktok_shop_inventory_v1';

function normalizeBubbleId(id: string): ChatBubbleStyleId {
  if (id === 'cloud') return 'cotton_cloud';
  if (id === 'vip_glow') return 'royal_crown';
  const valid: ChatBubbleStyleId[] = [
    'rounded',
    'cotton_cloud',
    'ocean_wave',
    'cyber_neon',
    'sweet_heart',
    'starry_sky',
    'vintage_scroll',
    'knowledge_flame',
    'lightning_bolt',
    'christmas',
    'birthday_firework',
    'glassmorphism',
    'cosmic_nebula',
    'aurora_prism',
    'royal_crown',
    'diamond_premium',
  ];
  return valid.includes(id as ChatBubbleStyleId) ? (id as ChatBubbleStyleId) : 'rounded';
}

export function loadShopInventory(): UserShopInventory {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_INVENTORY);
    if (raw) {
      const p = JSON.parse(raw);
      const mappedOwned = Array.isArray(p.ownedBubbles)
        ? p.ownedBubbles.map((x: string) => normalizeBubbleId(String(x)))
        : [];
      const mappedOverrides: Record<string, ChatBubbleStyleId> = {};
      if (p.chatBubbleOverrides && typeof p.chatBubbleOverrides === 'object') {
        Object.entries(p.chatBubbleOverrides).forEach(([k, v]) => {
          mappedOverrides[k] = normalizeBubbleId(String(v));
        });
      }
      return {
        ownedBubbles: Array.from(new Set<ChatBubbleStyleId>(['rounded', ...mappedOwned])),
        ownedFrames: Array.isArray(p.ownedFrames) ? p.ownedFrames : [],
        ownedBadges: Array.isArray(p.ownedBadges) ? p.ownedBadges : [],
        ownedPlans: Array.isArray(p.ownedPlans) ? p.ownedPlans : [],
        recoveryCards: Math.max(0, Number(p.recoveryCards || 0)),
        freezeCards: Math.max(0, Number(p.freezeCards || 0)),
        activeBubbleStyle: normalizeBubbleId(String(p.activeBubbleStyle || 'rounded')),
        chatBubbleOverrides: mappedOverrides,
      };
    }
  } catch {}
  return {
    ownedBubbles: ['rounded'],
    ownedFrames: [],
    ownedBadges: [],
    ownedPlans: [],
    recoveryCards: 1,
    freezeCards: 1,
    activeBubbleStyle: 'rounded',
    chatBubbleOverrides: {},
  };
}

export function saveShopInventory(inv: UserShopInventory): void {
  try {
    localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(inv));
    window.dispatchEvent(new CustomEvent('max10:inventory-updated', { detail: inv }));
  } catch {}
}

export function spendXp(amount: number): { ok: boolean; remainingXp: number } {
  const stats = loadStudentAchievements();
  if (stats.totalXp < amount) {
    return { ok: false, remainingXp: stats.totalXp };
  }
  const nextXp = Math.max(0, stats.totalXp - amount);
  const lv = calculateLevel(nextXp);
  saveStudentAchievements({
    ...stats,
    totalXp: nextXp,
    level: lv.level,
    levelTitle: lv.title,
    nextLevelXp: lv.nextLevelXp,
  });
  return { ok: true, remainingXp: nextXp };
}

export function awardBonusXp(amount: number): number {
  const stats = loadStudentAchievements();
  const nextXp = stats.totalXp + amount;
  const lv = calculateLevel(nextXp);
  saveStudentAchievements({
    ...stats,
    totalXp: nextXp,
    level: lv.level,
    levelTitle: lv.title,
    nextLevelXp: lv.nextLevelXp,
  });
  return nextXp;
}

export function purchaseShopItem(item: ShopItem): {
  ok: boolean;
  message: string;
  inventory: UserShopInventory;
  remainingXp: number;
} {
  const inv = loadShopInventory();
  const isConsumable = Boolean(item.consumableKey);

  if (!isConsumable) {
    if (item.bubbleStyleId && inv.ownedBubbles.includes(item.bubbleStyleId)) {
      inv.activeBubbleStyle = item.bubbleStyleId;
      saveShopInventory(inv);
      return {
        ok: true,
        message: `Đã trang bị ${item.name}!`,
        inventory: inv,
        remainingXp: loadStudentAchievements().totalXp,
      };
    }
    if (item.frameId && inv.ownedFrames.includes(item.frameId)) {
      const dec = loadLocalDecorations(false);
      saveLocalDecorations({ ...dec, frameId: item.frameId });
      return {
        ok: true,
        message: `Đã trang bị ${item.name} lên Hồ sơ!`,
        inventory: inv,
        remainingXp: loadStudentAchievements().totalXp,
      };
    }
    if (item.category === 'badge' && inv.ownedBadges.includes(item.id)) {
      return {
        ok: true,
        message: `Bạn đã sở hữu ${item.name}.`,
        inventory: inv,
        remainingXp: loadStudentAchievements().totalXp,
      };
    }
    if (item.planId && inv.ownedPlans.includes(item.planId)) {
      return {
        ok: true,
        message: `Gói ${item.name} đã được kích hoạt sẵn.`,
        inventory: inv,
        remainingXp: loadStudentAchievements().totalXp,
      };
    }
  }

  const debit = spendXp(item.priceXp);
  if (!debit.ok) {
    return {
      ok: false,
      message: `Cần ${item.priceXp.toLocaleString('vi-VN')} XP (hiện có ${debit.remainingXp.toLocaleString('vi-VN')} XP). Hãy học bài hoặc Quay XP thêm nhé!`,
      inventory: inv,
      remainingXp: debit.remainingXp,
    };
  }

  if (item.consumableKey === 'recoveryCards') {
    inv.recoveryCards += 1;
  } else if (item.consumableKey === 'freezeCards') {
    inv.freezeCards += 1;
  } else if (item.bubbleStyleId) {
    inv.ownedBubbles = Array.from(new Set([...inv.ownedBubbles, item.bubbleStyleId]));
    inv.activeBubbleStyle = item.bubbleStyleId;
  } else if (item.frameId) {
    inv.ownedFrames = Array.from(new Set([...inv.ownedFrames, item.frameId]));
    addVipUnlockedDecorations([], [item.frameId]);
    const dec = loadLocalDecorations(false);
    saveLocalDecorations({ ...dec, frameId: item.frameId });
  } else if (item.category === 'badge') {
    inv.ownedBadges = Array.from(new Set([...inv.ownedBadges, item.id]));
  } else if (item.planId) {
    inv.ownedPlans = Array.from(new Set([...inv.ownedPlans, item.planId]));
    if (item.planId === 'premium') {
      inv.ownedBubbles = Array.from(
        new Set([
          ...inv.ownedBubbles,
          'glassmorphism',
          'cosmic_nebula',
          'aurora_prism',
          'royal_crown',
          'diamond_premium',
        ])
      );
      inv.ownedBadges = Array.from(new Set([...inv.ownedBadges, 'badge-crown']));
      addVipUnlockedDecorations(['golden_victory'], ['royal_gold']);
      const dec = loadLocalDecorations(false);
      saveLocalDecorations({ ...dec, frameId: 'royal_gold' });
    } else {
      inv.ownedBubbles = Array.from(
        new Set([...inv.ownedBubbles, 'glassmorphism', 'cosmic_nebula', 'aurora_prism'])
      );
      addVipUnlockedDecorations(['cyberpunk_bolt'], ['neon_cyber']);
      const dec = loadLocalDecorations(false);
      saveLocalDecorations({ ...dec, frameId: 'neon_cyber' });
    }
  }

  saveShopInventory(inv);
  return {
    ok: true,
    message: `Đổi thành công ${item.name}!`,
    inventory: inv,
    remainingXp: debit.remainingXp,
  };
}

// ---------------------------------------------------------------------------
// Streak Engine (🔥 Nd, ⏳ Sắp mất chuỗi!, 🩶 Mất chuỗi, Recovery 200 XP / Card)
// ---------------------------------------------------------------------------
export type StreakState = 'active' | 'at_risk' | 'lost';

export interface ConversationStreakRecord {
  id: string;
  name: string;
  isGroup: boolean;
  days: number;
  lostDaysBackup?: number;
  lastInteractedAt: number; // ms
  state: StreakState;
  frozen?: boolean;
}

const STORAGE_KEY_CHAT_STREAKS = 'max10_chat_streaks_v2';

function defaultSeedStreaks(): ConversationStreakRecord[] {
  return [];
}

export function loadChatStreaks(): ConversationStreakRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CHAT_STREAKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveChatStreaks(list: ConversationStreakRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CHAT_STREAKS, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('max10:streaks-updated', { detail: list }));
  } catch {}
}

export function getStreakColorClasses(days: number, state: StreakState): string {
  if (state === 'lost') return 'text-slate-400';
  if (state === 'at_risk') return 'text-amber-300';
  if (days >= 30) return 'text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]';
  if (days >= 7) return 'text-orange-400 drop-shadow-[0_0_7px_rgba(251,146,60,0.75)]';
  if (days >= 3) return 'text-amber-400';
  return 'text-emerald-400';
}

export function recoverStreak(
  streakId: string,
  method: 'card' | 'xp'
): { ok: boolean; message: string; streaks: ConversationStreakRecord[] } {
  const list = loadChatStreaks();
  const target = list.find((s) => s.id === streakId);
  if (!target || target.state !== 'lost') {
    return { ok: false, message: 'Chuỗi này hiện không cần khôi phục.', streaks: list };
  }

  if (method === 'card') {
    const inv = loadShopInventory();
    if (inv.recoveryCards <= 0) {
      return {
        ok: false,
        message: 'Bạn chưa có Thẻ Khôi Phục Chuỗi. Hãy đổi ở Cửa hàng hoặc dùng 200 XP!',
        streaks: list,
      };
    }
    inv.recoveryCards -= 1;
    saveShopInventory(inv);
  } else {
    const debit = spendXp(200);
    if (!debit.ok) {
      return {
        ok: false,
        message: `Cần 200 XP để khôi phục chuỗi (hiện có ${debit.remainingXp} XP).`,
        streaks: list,
      };
    }
  }

  const restoredDays = Math.max(1, target.lostDaysBackup || target.days || 1);
  const updated = list.map((s) =>
    s.id === streakId
      ? {
          ...s,
          days: restoredDays,
          lostDaysBackup: undefined,
          state: 'active' as StreakState,
          lastInteractedAt: Date.now(),
        }
      : s
  );
  saveChatStreaks(updated);
  return {
    ok: true,
    message: `🔥 Đã hồi sinh chuỗi ${restoredDays} ngày với ${target.name}!`,
    streaks: updated,
  };
}

export function freezeStreak(streakId: string): {
  ok: boolean;
  message: string;
  streaks: ConversationStreakRecord[];
} {
  const inv = loadShopInventory();
  if (inv.freezeCards <= 0) {
    return {
      ok: false,
      message: 'Bạn chưa có Thẻ Đóng Băng Chuỗi. Hãy ghé Cửa hàng để đổi nhé!',
      streaks: loadChatStreaks(),
    };
  }
  inv.freezeCards -= 1;
  saveShopInventory(inv);
  const list = loadChatStreaks().map((s) =>
    s.id === streakId ? { ...s, frozen: true, state: 'active' as StreakState } : s
  );
  saveChatStreaks(list);
  return {
    ok: true,
    message: '❄️ Đã kích hoạt đóng băng bảo vệ chuỗi lửa hôm nay!',
    streaks: list,
  };
}

export function touchStreakNow(streakId: string): ConversationStreakRecord[] {
  const list = loadChatStreaks().map((s) =>
    s.id === streakId
      ? {
          ...s,
          days: s.state === 'at_risk' ? s.days + 1 : Math.max(1, s.days),
          state: 'active' as StreakState,
          lastInteractedAt: Date.now(),
        }
      : s
  );
  saveChatStreaks(list);
  return list;
}

// ---------------------------------------------------------------------------
// Saved SVG Diagrams (linked between DiagramCodeStudio, Create Studio & Profile)
// ---------------------------------------------------------------------------
export interface SavedSvgDiagram {
  id: string;
  title: string;
  svgMarkup: string;
  createdAt: number;
}

const STORAGE_KEY_SAVED_SVGS = 'max10_saved_svg_diagrams_v1';

export function loadSavedSvgDiagrams(): SavedSvgDiagram[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SAVED_SVGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export function saveSvgDiagramToLibrary(title: string, svgMarkup: string): SavedSvgDiagram[] {
  const next: SavedSvgDiagram[] = [
    {
      id: `svg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim() || 'Sơ đồ AI',
      svgMarkup,
      createdAt: Date.now(),
    },
    ...loadSavedSvgDiagrams(),
  ].slice(0, 30);
  try {
    localStorage.setItem(STORAGE_KEY_SAVED_SVGS, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('max10:svgs-updated', { detail: next }));
  } catch {}
  return next;
}

export function encodeSvgToDataUrl(svg: string): string {
  try {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch {
    return '';
  }
}

export function formatRelativeTimeVi(timestamp: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} ngày trước`;
}
