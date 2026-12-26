import type { Express, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";

export type SocialPostType = "text" | "image" | "video" | "svg";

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
  type: "text" | "image" | "svg";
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
  type: "direct" | "group";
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
  bubbleId?: string;
  content: string;
  imageUrl?: string;
  isAi?: boolean;
  reactions?: Array<{ userId: string; emoji: string }>;
  createdAt: number;
}

export const ADMIN_FOUNDER_ID = "admin-mac-khanh-duy";
export const ADMIN_FOUNDER_NAME = "Mạc Khánh Duy";
export const ADMIN_FOUNDER_HANDLE = "@mackhanhduy";
export const OFFICIAL_COMMUNITY_GROUP_ID = "conv-official-max10-community";
export const OFFICIAL_COMMUNITY_GROUP_NAME = "👑 Cộng đồng Max10 AI - Admin Mạc Khánh Duy";

export type RealStreakState = "zero" | "active" | "lost";

export interface RealStreakRecord {
  conversationId: string;
  peerName: string;
  days: number;
  lostDaysBackup?: number;
  lostCount: number;
  lastActiveDate: string; // YYYY-MM-DD when streak was last lit (both sides exchanged)
  lastMessageDate: string; // YYYY-MM-DD of sentByToday bucket
  sentByToday: string[]; // unique senderIds who sent messages on lastMessageDate
  state: RealStreakState;
  frozen?: boolean;
  frozenDate?: string;
  updatedAt: number;
}

export interface SystemAnnouncement {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  severity: "info" | "urgent" | "celebration";
  active: boolean;
  createdAt: number;
}

export interface AdminMemberOverride {
  memberId: string;
  name?: string;
  xpDelta: number;
  plan: "free" | "plus" | "premium";
  updatedAt: number;
}

export interface AdminSystemStats {
  aiQuestionsSolved: number;
  streakBreaksToday: number;
  streakBreaksDate: string;
}

export interface HubUser {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
  grade?: string;
  role?: string;
  isOnline?: boolean;
  createdAt: number;
}

interface TiktokSocialHubDb {
  posts: SocialFeedPost[];
  stories: SocialStoryItem[];
  follows: SocialFollowEdge[];
  livestreams: LivestreamRoom[];
  registeredUsers: HubUser[];
  friends: InboxFriend[];
  conversations: InboxConversation[];
  inboxMessages: InboxMessage[];
  streaks: Record<string, RealStreakRecord>;
  announcements: SystemAnnouncement[];
  memberOverrides: Record<string, AdminMemberOverride>;
  adminStats: AdminSystemStats;
}

const HUB_DB_DIR = path.resolve(process.cwd(), "data");
const HUB_DB_PATH = path.join(HUB_DB_DIR, "tiktok_social_hub.json");

const SAMPLE_MATH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#050814"/>
      <stop offset="55%" stop-color="#071826"/>
      <stop offset="100%" stop-color="#140c26"/>
    </linearGradient>
    <linearGradient id="neon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#00f59b"/>
      <stop offset="50%" stop-color="#00f0ff"/>
      <stop offset="100%" stop-color="#ff2e93"/>
    </linearGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg)"/>
  <g stroke="rgba(0,240,255,0.08)" stroke-width="1">
    <line x1="60" y1="160" x2="540" y2="160"/>
    <line x1="60" y1="260" x2="540" y2="260"/>
    <line x1="60" y1="360" x2="540" y2="360"/>
    <line x1="60" y1="460" x2="540" y2="460"/>
    <line x1="60" y1="560" x2="540" y2="560"/>
    <line x1="160" y1="140" x2="160" y2="620"/>
    <line x1="300" y1="140" x2="300" y2="620"/>
    <line x1="440" y1="140" x2="440" y2="620"/>
  </g>
  <text x="300" y="92" text-anchor="middle" fill="url(#neon)" font-family="sans-serif" font-weight="800" font-size="30">HỆ THỨC LƯỢNG TAM GIÁC VUÔNG</text>
  <text x="300" y="128" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="18">Tóm tắt nhanh ăn trọn điểm Toán 9</text>
  <polygon points="120,490 480,490 250,235" fill="rgba(0,245,155,0.08)" stroke="#00f59b" stroke-width="4" stroke-linejoin="round"/>
  <line x1="250" y1="235" x2="250" y2="490" stroke="#00f0ff" stroke-width="3" stroke-dasharray="8 6"/>
  <rect x="250" y="468" width="22" height="22" fill="none" stroke="#00f0ff" stroke-width="2.5"/>
  <path d="M 232 256 L 253 277 L 274 256" fill="none" stroke="#ff2e93" stroke-width="2.5"/>
  <text x="250" y="216" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-weight="700" font-size="24">A (90°)</text>
  <text x="98" y="514" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-weight="700" font-size="24">B</text>
  <text x="502" y="514" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-weight="700" font-size="24">C</text>
  <text x="250" y="522" text-anchor="middle" fill="#00f0ff" font-family="sans-serif" font-weight="700" font-size="22">H</text>
  <text x="165" y="346" text-anchor="middle" fill="#00f59b" font-family="sans-serif" font-weight="700" font-size="22">c</text>
  <text x="385" y="346" text-anchor="middle" fill="#00f59b" font-family="sans-serif" font-weight="700" font-size="22">b</text>
  <text x="272" y="378" fill="#00f0ff" font-family="sans-serif" font-weight="700" font-size="22">h</text>
  <text x="184" y="476" text-anchor="middle" fill="#ff2e93" font-family="sans-serif" font-weight="700" font-size="20">c'</text>
  <text x="366" y="476" text-anchor="middle" fill="#ff2e93" font-family="sans-serif" font-weight="700" font-size="20">b'</text>
  <rect x="70" y="560" width="460" height="175" rx="22" fill="rgba(15,23,42,0.85)" stroke="url(#neon)" stroke-width="2"/>
  <text x="100" y="608" fill="#00f59b" font-family="sans-serif" font-weight="700" font-size="22">1. b² = a · b'   |   c² = a · c'</text>
  <text x="100" y="654" fill="#00f0ff" font-family="sans-serif" font-weight="700" font-size="22">2. h² = b' · c'  |   a · h = b · c</text>
  <text x="100" y="700" fill="#ff2e93" font-family="sans-serif" font-weight="700" font-size="22">3. 1/h² = 1/b² + 1/c² (Rất hay ra thi!)</text>
</svg>`;

// Zero mock student data — only real registered users, mutual friends & Max10 AI tutor
const SEED_POSTS: SocialFeedPost[] = [];
const SEED_STORIES: SocialStoryItem[] = [];
const SEED_FOLLOWS: SocialFollowEdge[] = [];
const SEED_LIVESTREAMS: LivestreamRoom[] = [];
const SEED_FRIENDS: InboxFriend[] = [];

const SEED_CONVERSATIONS: InboxConversation[] = [
  {
    id: "conv-max10-ai",
    type: "direct",
    name: "Trợ lý Max10 AI",
    memberIds: ["max10-ai-tutor"],
    isAi: true,
    lastMessageText: "Sẵn sàng giải đáp Toán - Lý - Hóa 24/7 cùng bạn!",
    lastMessageAt: Date.now(),
    lastSenderName: "Max10 AI",
    createdAt: Date.now(),
  },
];

const SEED_INBOX_MESSAGES: InboxMessage[] = [
  {
    id: "imsg-ai-welcome",
    conversationId: "conv-max10-ai",
    senderId: "max10-ai-tutor",
    senderName: "Max10 AI",
    content: "Xin chào! Mình là Trợ lý Max10 AI. Gửi câu hỏi chữ hoặc ảnh chụp đề bài để mình hướng dẫn từng bước nhé!",
    isAi: true,
    createdAt: Date.now(),
  },
];

function getDateKey(ts: number = Date.now()): string {
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function daysBetweenDateKeys(olderKey: string, newerKey: string): number {
  if (!olderKey || !newerKey) return 0;
  const [y1, m1, d1] = olderKey.split("-").map(Number);
  const [y2, m2, d2] = newerKey.split("-").map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 0;
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.floor((t2 - t1) / 86400000);
}

function createZeroStreak(conversationId: string, peerName: string, seededSenderId?: string): RealStreakRecord {
  const today = getDateKey();
  return {
    conversationId,
    peerName,
    days: 0,
    lostCount: 0,
    lastActiveDate: "",
    lastMessageDate: today,
    sentByToday: seededSenderId ? [seededSenderId] : [],
    state: "zero",
    frozen: false,
    updatedAt: Date.now(),
  };
}

function buildSeedStreaks(): Record<string, RealStreakRecord> {
  return {};
}

function isMutualFriend(db: TiktokSocialHubDb, userA: string, userB: string): boolean {
  if (!userA || !userB || userA === userB) return false;
  const aFollowsB = db.follows.some((f) => f.followerId === userA && f.targetId === userB);
  const bFollowsA = db.follows.some((f) => f.followerId === userB && f.targetId === userA);
  return aFollowsB && bFollowsA;
}

function getMutualFriendIds(db: TiktokSocialHubDb, userId: string): string[] {
  if (!userId) return [];
  const iFollow = new Set(db.follows.filter((f) => f.followerId === userId).map((f) => f.targetId));
  const followMe = new Set(db.follows.filter((f) => f.targetId === userId).map((f) => f.followerId));
  return Array.from(iFollow).filter((id) => followMe.has(id) && id !== userId);
}

function buildDirectConvId(userA: string, userB: string): string {
  const pair = [userA, userB].sort();
  return `dm-${pair[0]}__${pair[1]}`;
}

function ensureMutualDirectConversation(
  db: TiktokSocialHubDb,
  userA: string,
  userB: string
): { conversation: InboxConversation; streak: RealStreakRecord; created: boolean } {
  const convId = buildDirectConvId(userA, userB);
  let conv = db.conversations.find(
    (c) =>
      c.type === "direct" &&
      !c.isAi &&
      (c.id === convId || (c.memberIds.includes(userA) && c.memberIds.includes(userB)))
  );
  let created = false;
  const userBInfo = db.registeredUsers.find((u) => u.id === userB);
  if (!conv) {
    conv = {
      id: convId,
      type: "direct",
      name: userBInfo?.name || userB,
      avatar: userBInfo?.avatar,
      memberIds: [userA, userB].sort(),
      lastMessageText: "Hai bạn đã trở thành Bạn bè! Nhắn qua lại để bật chuỗi 🔥 1d.",
      lastMessageAt: Date.now(),
      lastSenderName: "Hệ thống",
      createdAt: Date.now(),
    };
    db.conversations.unshift(conv);
    created = true;
  }
  if (!db.streaks[conv.id]) {
    db.streaks[conv.id] = createZeroStreak(conv.id, conv.name);
  }
  return { conversation: conv, streak: db.streaks[conv.id], created };
}

function ensureFounderAndOfficialCommunity(db: TiktokSocialHubDb, userId?: string): boolean {
  let changed = false;

  // 1. Ensure Founder / Admin Mạc Khánh Duy exists in the user directory
  let founder = db.registeredUsers.find((u) => u.id === ADMIN_FOUNDER_ID);
  if (!founder) {
    founder = {
      id: ADMIN_FOUNDER_ID,
      name: ADMIN_FOUNDER_NAME,
      handle: ADMIN_FOUNDER_HANDLE,
      grade: "Founder · Admin",
      role: "admin",
      isOnline: true,
      createdAt: Date.now(),
    };
    db.registeredUsers.unshift(founder);
    changed = true;
  } else if (founder.role !== "admin" || !founder.isOnline) {
    founder.role = "admin";
    founder.isOnline = true;
    changed = true;
  }

  // 2. Ensure the Official Community Group exists & is pinned
  let officialGroup = db.conversations.find((c) => c.id === OFFICIAL_COMMUNITY_GROUP_ID);
  if (!officialGroup) {
    officialGroup = {
      id: OFFICIAL_COMMUNITY_GROUP_ID,
      type: "group",
      name: OFFICIAL_COMMUNITY_GROUP_NAME,
      memberIds: [ADMIN_FOUNDER_ID],
      pinned: true,
      isOfficial: true,
      locked: true,
      lastMessageText: "Chào mừng các bạn đến với Cộng đồng Max10 AI Chính Thức! 👑",
      lastMessageAt: Date.now(),
      lastSenderName: ADMIN_FOUNDER_NAME,
      createdAt: Date.now(),
    };
    db.conversations.unshift(officialGroup);
    db.inboxMessages.push({
      id: `imsg-official-welcome-${Date.now()}`,
      conversationId: OFFICIAL_COMMUNITY_GROUP_ID,
      senderId: ADMIN_FOUNDER_ID,
      senderName: ADMIN_FOUNDER_NAME,
      content:
        "👑 Chào mừng toàn thể học sinh gia nhập Cộng đồng Max10 AI Chính Thức! Mọi người có thể trao đổi bài tập, thả cảm xúc và gõ @Max10 AI để được hỗ trợ ngay nhé.",
      reactions: [],
      createdAt: Date.now(),
    });
    changed = true;
  } else {
    if (!officialGroup.pinned || !officialGroup.isOfficial || !officialGroup.locked) {
      officialGroup.pinned = true;
      officialGroup.isOfficial = true;
      officialGroup.locked = true;
      changed = true;
    }
    if (!officialGroup.memberIds.includes(ADMIN_FOUNDER_ID)) {
      officialGroup.memberIds.unshift(ADMIN_FOUNDER_ID);
      changed = true;
    }
  }

  // 3. Auto-connect any regular user with Admin (mandatory mutual follow + pinned DM + Official Group)
  if (userId && userId !== ADMIN_FOUNDER_ID && userId !== "max10-ai-tutor") {
    const userFollowsAdmin = db.follows.some(
      (f) => f.followerId === userId && f.targetId === ADMIN_FOUNDER_ID
    );
    if (!userFollowsAdmin) {
      db.follows.push({ followerId: userId, targetId: ADMIN_FOUNDER_ID, createdAt: Date.now() });
      changed = true;
    }
    const adminFollowsUser = db.follows.some(
      (f) => f.followerId === ADMIN_FOUNDER_ID && f.targetId === userId
    );
    if (!adminFollowsUser) {
      db.follows.push({ followerId: ADMIN_FOUNDER_ID, targetId: userId, createdAt: Date.now() });
      changed = true;
    }

    const ensuredDm = ensureMutualDirectConversation(db, userId, ADMIN_FOUNDER_ID);
    if (!ensuredDm.conversation.pinned || !ensuredDm.conversation.locked) {
      ensuredDm.conversation.pinned = true;
      ensuredDm.conversation.locked = true;
      changed = true;
    }
    if (ensuredDm.created) {
      ensuredDm.conversation.name = ADMIN_FOUNDER_NAME;
      ensuredDm.conversation.lastMessageText =
        "👑 Bạn đã được kết nối mặc định với Founder / Admin Mạc Khánh Duy!";
      ensuredDm.conversation.lastSenderName = ADMIN_FOUNDER_NAME;
      db.inboxMessages.push({
        id: safeId("imsg-admin-hi"),
        conversationId: ensuredDm.conversation.id,
        senderId: ADMIN_FOUNDER_ID,
        senderName: ADMIN_FOUNDER_NAME,
        content:
          "👑 Chào mừng bạn đến với Max10 AI! Đây là kênh kết nối trực tiếp với Founder / Admin Mạc Khánh Duy. Cần góp ý hay hỗ trợ cứ nhắn mình tại đây nhé!",
        reactions: [],
        createdAt: Date.now(),
      });
      changed = true;
    }

    // Add user to Official Community Group
    if (!officialGroup.memberIds.includes(userId)) {
      officialGroup.memberIds.push(userId);
      changed = true;
    }
  }

  return changed;
}

function ensureDir() {
  if (!fs.existsSync(HUB_DB_DIR)) {
    fs.mkdirSync(HUB_DB_DIR, { recursive: true });
  }
}

function loadHubDb(): TiktokSocialHubDb {
  try {
    if (fs.existsSync(HUB_DB_PATH)) {
      const raw = fs.readFileSync(HUB_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      return {
        posts: Array.isArray(parsed.posts) ? parsed.posts : [...SEED_POSTS],
        stories: Array.isArray(parsed.stories) ? parsed.stories : [...SEED_STORIES],
        follows: Array.isArray(parsed.follows) ? parsed.follows : [...SEED_FOLLOWS],
        livestreams: Array.isArray(parsed.livestreams) ? parsed.livestreams : [...SEED_LIVESTREAMS],
        registeredUsers: Array.isArray(parsed.registeredUsers) ? parsed.registeredUsers : [],
        friends: Array.isArray(parsed.friends) ? parsed.friends : [...SEED_FRIENDS],
        conversations:
          Array.isArray(parsed.conversations) && parsed.conversations.length > 0
            ? parsed.conversations
            : [...SEED_CONVERSATIONS],
        inboxMessages:
          Array.isArray(parsed.inboxMessages) && parsed.inboxMessages.length > 0
            ? parsed.inboxMessages
            : [...SEED_INBOX_MESSAGES],
        streaks:
          parsed.streaks && typeof parsed.streaks === "object"
            ? parsed.streaks
            : buildSeedStreaks(),
        announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
        memberOverrides:
          parsed.memberOverrides && typeof parsed.memberOverrides === "object"
            ? parsed.memberOverrides
            : {},
        adminStats:
          parsed.adminStats && typeof parsed.adminStats === "object"
            ? {
                aiQuestionsSolved: Number(parsed.adminStats.aiQuestionsSolved || 0),
                streakBreaksToday: Number(parsed.adminStats.streakBreaksToday || 0),
                streakBreaksDate: String(parsed.adminStats.streakBreaksDate || getDateKey()),
              }
            : {
                aiQuestionsSolved: 0,
                streakBreaksToday: 0,
                streakBreaksDate: getDateKey(),
              },
      };
    }
  } catch (e) {
    console.warn("Could not read tiktok_social_hub.json, initializing clean empty db:", e);
  }
  const fresh: TiktokSocialHubDb = {
    posts: SEED_POSTS,
    stories: SEED_STORIES,
    follows: SEED_FOLLOWS,
    livestreams: SEED_LIVESTREAMS,
    registeredUsers: [],
    friends: SEED_FRIENDS,
    conversations: SEED_CONVERSATIONS,
    inboxMessages: SEED_INBOX_MESSAGES,
    streaks: buildSeedStreaks(),
    announcements: [],
    memberOverrides: {},
    adminStats: {
      aiQuestionsSolved: 0,
      streakBreaksToday: 0,
      streakBreaksDate: getDateKey(),
    },
  };
  saveHubDb(fresh);
  return fresh;
}

function saveHubDb(db: TiktokSocialHubDb) {
  try {
    ensureDir();
    fs.writeFileSync(HUB_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.warn("Failed to persist tiktok_social_hub.json:", e);
  }
}

function safeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function registerTiktokSocialHubRoutes(
  app: Express,
  broadcastAll: (payload: unknown) => void
) {
  app.get("/api/social-hub/bootstrap", (req, res) => {
    const db = loadHubDb();
    const userId = String(req.query.userId || "").trim();
    if (ensureFounderAndOfficialCommunity(db, userId || undefined)) {
      saveHubDb(db);
    }
    const now = Date.now();
    const mutualSet = new Set(userId ? getMutualFriendIds(db, userId) : []);
    // Stories are strictly visible only to the author and their mutual friends
    const activeStories = db.stories.filter(
      (s) => s.expiresAt > now && (!userId || s.authorId === userId || mutualSet.has(s.authorId))
    );
    const activeLives = db.livestreams.filter((l) => l.isLive);
    const sortedPosts = [...db.posts].sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      return pinDiff !== 0 ? pinDiff : b.createdAt - a.createdAt;
    });
    res.json({
      success: true,
      posts: sortedPosts,
      stories: [...activeStories].sort((a, b) => b.createdAt - a.createdAt),
      follows: db.follows,
      livestreams: [...activeLives].sort((a, b) => b.startedAt - a.startedAt),
      announcements: [...db.announcements]
        .filter((a) => a.active)
        .sort((a, b) => b.createdAt - a.createdAt),
      memberOverrides: db.memberOverrides,
    });
  });

  app.post("/api/social-hub/users/register", (req, res) => {
    const body = req.body || {};
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim().slice(0, 60);
    if (!id || !name) {
      return res.status(400).json({ success: false, error: "Thiếu thông tin người dùng." });
    }
    const rawHandle = String(body.handle || "").trim();
    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/gi, "") || "banhoc";
    const handle = rawHandle
      ? rawHandle.startsWith("@")
        ? rawHandle.slice(0, 40)
        : `@${rawHandle.slice(0, 39)}`
      : `@${slug}`;

    const db = loadHubDb();
    const existingIdx = db.registeredUsers.findIndex((u) => u.id === id);
    const user: HubUser = {
      id,
      name,
      handle,
      avatar: typeof body.avatar === "string" && body.avatar ? body.avatar : undefined,
      grade: String(body.grade || "Lớp 9").trim().slice(0, 24),
      role: String(body.role || "student").trim().slice(0, 20),
      isOnline: true,
      createdAt: existingIdx >= 0 ? db.registeredUsers[existingIdx].createdAt : Date.now(),
    };
    if (existingIdx >= 0) {
      db.registeredUsers[existingIdx] = user;
    } else {
      db.registeredUsers.unshift(user);
    }
    ensureFounderAndOfficialCommunity(db, id);
    saveHubDb(db);
    res.json({ success: true, user });
  });

  app.get("/api/social-hub/users/search", (req, res) => {
    const q = String(req.query.q || "").trim().toLowerCase();
    const userId = String(req.query.userId || "").trim();
    const db = loadHubDb();
    if (ensureFounderAndOfficialCommunity(db, userId || undefined)) {
      saveHubDb(db);
    }
    const iFollow = new Set(db.follows.filter((f) => f.followerId === userId).map((f) => f.targetId));
    const followMe = new Set(db.follows.filter((f) => f.targetId === userId).map((f) => f.followerId));

    const results = db.registeredUsers
      .filter((u) => u.id !== userId)
      .filter((u) => {
        if (!q) return true;
        return (
          u.name.toLowerCase().includes(q) ||
          u.handle.toLowerCase().includes(q) ||
          (u.grade || "").toLowerCase().includes(q)
        );
      })
      .slice(0, 30)
      .map((u) => {
        const isFollowing = iFollow.has(u.id);
        const targetFollowsMe = followMe.has(u.id);
        return {
          ...u,
          isFollowing,
          followsMe: targetFollowsMe,
          isFriend: isFollowing && targetFollowsMe,
        };
      });

    res.json({ success: true, users: results });
  });

  app.post("/api/social-hub/posts", (req, res) => {
    const body = req.body || {};
    const authorId = String(body.authorId || "").trim() || "guest-user";
    const authorName = String(body.authorName || "Bạn học").trim().slice(0, 60);
    const content = String(body.content || "").trim().slice(0, 2000);
    const type: SocialPostType =
      body.type === "image" || body.type === "video" || body.type === "svg" ? body.type : "text";

    if (!content && !body.mediaUrl && !body.svgMarkup) {
      return res.status(400).json({ success: false, error: "Nội dung bài đăng không được để trống." });
    }

    const mediaUrl = typeof body.mediaUrl === "string" ? body.mediaUrl : undefined;
    // Guard against overly huge payloads crashing JSON persistence
    if (mediaUrl && mediaUrl.length > 6_500_000) {
      return res.status(413).json({ success: false, error: "Tệp đính kèm quá lớn (tối đa ~4.5MB)." });
    }

    const tags = Array.isArray(body.tags)
      ? body.tags
          .map((t: unknown) => String(t || "").trim())
          .filter(Boolean)
          .slice(0, 6)
          .map((t: string) => (t.startsWith("#") ? t : `#${t}`))
      : [];

    const newPost: SocialFeedPost = {
      id: safeId("post"),
      authorId,
      authorName,
      authorAvatar: typeof body.authorAvatar === "string" ? body.authorAvatar : undefined,
      authorRole: typeof body.authorRole === "string" ? body.authorRole : "student",
      type,
      content,
      gradientBg: typeof body.gradientBg === "string" ? body.gradientBg : undefined,
      mediaUrl,
      mediaFilter: typeof body.mediaFilter === "string" ? body.mediaFilter : undefined,
      overlayText: typeof body.overlayText === "string" ? body.overlayText.slice(0, 120) : undefined,
      overlayColor: typeof body.overlayColor === "string" ? body.overlayColor : undefined,
      svgMarkup: typeof body.svgMarkup === "string" ? body.svgMarkup.slice(0, 120000) : undefined,
      tags,
      likes: [],
      saves: [],
      comments: [],
      createdAt: Date.now(),
    };

    const db = loadHubDb();
    db.posts.unshift(newPost);
    if (db.posts.length > 150) db.posts = db.posts.slice(0, 150);
    saveHubDb(db);

    broadcastAll({ type: "hub:post_created", post: newPost });
    res.json({ success: true, post: newPost });
  });

  app.post("/api/social-hub/posts/:id/like", (req, res) => {
    const postId = String(req.params.id || "");
    const userId = String(req.body?.userId || "").trim();
    if (!userId) return res.status(400).json({ success: false, error: "Thiếu userId" });

    const db = loadHubDb();
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return res.status(404).json({ success: false, error: "Không tìm thấy bài đăng" });

    const idx = post.likes.indexOf(userId);
    if (idx >= 0) post.likes.splice(idx, 1);
    else post.likes.push(userId);

    saveHubDb(db);
    broadcastAll({ type: "hub:post_updated", postId, likes: post.likes });
    res.json({ success: true, likes: post.likes, liked: idx < 0 });
  });

  app.post("/api/social-hub/posts/:id/save", (req, res) => {
    const postId = String(req.params.id || "");
    const userId = String(req.body?.userId || "").trim();
    if (!userId) return res.status(400).json({ success: false, error: "Thiếu userId" });

    const db = loadHubDb();
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return res.status(404).json({ success: false, error: "Không tìm thấy bài đăng" });

    const idx = post.saves.indexOf(userId);
    if (idx >= 0) post.saves.splice(idx, 1);
    else post.saves.push(userId);

    saveHubDb(db);
    broadcastAll({ type: "hub:post_updated", postId, saves: post.saves });
    res.json({ success: true, saves: post.saves, saved: idx < 0 });
  });

  app.post("/api/social-hub/posts/:id/comment", (req, res) => {
    const postId = String(req.params.id || "");
    const authorId = String(req.body?.authorId || "").trim() || "guest-user";
    const authorName = String(req.body?.authorName || "Bạn học").trim().slice(0, 60);
    const content = String(req.body?.content || "").trim().slice(0, 600);
    if (!content) return res.status(400).json({ success: false, error: "Bình luận trống" });

    const db = loadHubDb();
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return res.status(404).json({ success: false, error: "Không tìm thấy bài đăng" });

    const comment: SocialPostComment = {
      id: safeId("cmt"),
      authorId,
      authorName,
      authorAvatar: typeof req.body?.authorAvatar === "string" ? req.body.authorAvatar : undefined,
      content,
      createdAt: Date.now(),
    };
    post.comments.push(comment);
    saveHubDb(db);

    broadcastAll({ type: "hub:post_comment", postId, comment });
    res.json({ success: true, comment });
  });

  app.delete("/api/social-hub/posts/:id", (req, res) => {
    const postId = String(req.params.id || "");
    const db = loadHubDb();
    const prevLen = db.posts.length;
    db.posts = db.posts.filter((p) => p.id !== postId);
    if (db.posts.length !== prevLen) {
      saveHubDb(db);
      broadcastAll({ type: "hub:post_deleted", postId });
    }
    res.json({ success: true });
  });

  app.post("/api/social-hub/follow", (req, res) => {
    const followerId = String(req.body?.followerId || "").trim();
    const targetId = String(req.body?.targetId || "").trim();
    if (!followerId || !targetId || followerId === targetId) {
      return res.status(400).json({ success: false, error: "Không hợp lệ" });
    }

    const db = loadHubDb();
    const wasMutual = isMutualFriend(db, followerId, targetId);
    const existingIdx = db.follows.findIndex(
      (f) => f.followerId === followerId && f.targetId === targetId
    );
    // Lock: Regular users CANNOT unfollow Founder / Admin Mạc Khánh Duy
    if (existingIdx >= 0 && targetId === ADMIN_FOUNDER_ID && followerId !== ADMIN_FOUNDER_ID) {
      return res.status(403).json({
        success: false,
        error: "Không thể hủy kết bạn với tài khoản Founder / Admin Mạc Khánh Duy.",
      });
    }
    let isFollowing = false;
    if (existingIdx >= 0) {
      db.follows.splice(existingIdx, 1);
      isFollowing = false;
    } else {
      db.follows.push({ followerId, targetId, createdAt: Date.now() });
      isFollowing = true;
    }

    const isNowMutual = isMutualFriend(db, followerId, targetId);
    let becameFriends = false;
    let conversation: InboxConversation | null = null;
    let streak: RealStreakRecord | null = null;

    if (!wasMutual && isNowMutual) {
      becameFriends = true;
      const ensured = ensureMutualDirectConversation(db, followerId, targetId);
      conversation = ensured.conversation;
      streak = ensured.streak;
    }

    saveHubDb(db);

    broadcastAll({ type: "hub:follows_updated", follows: db.follows });
    if (conversation) {
      broadcastAll({ type: "hub:inbox_conversation", conversation });
    }
    if (streak) {
      broadcastAll({ type: "hub:streak_updated", streak });
    }
    res.json({
      success: true,
      isFollowing,
      isFriend: isNowMutual,
      becameFriends,
      follows: db.follows,
      conversation,
      streak,
    });
  });

  app.post("/api/social-hub/stories", (req, res) => {
    const body = req.body || {};
    const authorId = String(body.authorId || "").trim() || "guest-user";
    const authorName = String(body.authorName || "Bạn học").trim().slice(0, 60);
    const content = String(body.content || "").trim().slice(0, 400);
    const type: "text" | "image" | "svg" =
      body.type === "image" || body.type === "svg" ? body.type : "text";
    if (!content && !body.mediaUrl && !body.svgMarkup) {
      return res.status(400).json({ success: false, error: "Nội dung nhật ký trống" });
    }

    const now = Date.now();
    const story: SocialStoryItem = {
      id: safeId("story"),
      authorId,
      authorName,
      authorAvatar: typeof body.authorAvatar === "string" ? body.authorAvatar : undefined,
      type,
      content,
      gradientBg:
        typeof body.gradientBg === "string"
          ? body.gradientBg
          : "linear-gradient(135deg, #059669 0%, #0ea5e9 55%, #ec4899 100%)",
      mediaUrl: typeof body.mediaUrl === "string" ? body.mediaUrl : undefined,
      mediaFilter: typeof body.mediaFilter === "string" ? body.mediaFilter : undefined,
      svgMarkup: typeof body.svgMarkup === "string" ? body.svgMarkup : undefined,
      reactions: [],
      viewerIds: [authorId],
      createdAt: now,
      expiresAt: now + 24 * 60 * 60 * 1000,
    };

    const db = loadHubDb();
    db.stories = [story, ...db.stories.filter((s) => s.expiresAt > now)].slice(0, 60);
    saveHubDb(db);

    broadcastAll({ type: "hub:story_created", story });
    res.json({ success: true, story });
  });

  app.post("/api/social-hub/stories/:id/react", (req, res) => {
    const storyId = String(req.params.id || "");
    const userId = String(req.body?.userId || "").trim() || "guest-user";
    const userName = String(req.body?.userName || "Bạn học").trim().slice(0, 50);
    const emoji = String(req.body?.emoji || "❤️").trim().slice(0, 8);

    const db = loadHubDb();
    const story = db.stories.find((s) => s.id === storyId);
    if (!story) return res.status(404).json({ success: false, error: "Không tìm thấy nhật ký" });

    story.reactions.push({ userId, userName, emoji, createdAt: Date.now() });
    if (story.reactions.length > 60) story.reactions = story.reactions.slice(-60);
    if (!story.viewerIds.includes(userId)) story.viewerIds.push(userId);
    saveHubDb(db);

    broadcastAll({ type: "hub:story_updated", story });
    res.json({ success: true, story });
  });

  // Real-time Livestream endpoints
  app.post("/api/social-hub/live/start", (req, res) => {
    const body = req.body || {};
    const hostId = String(body.hostId || "").trim() || "guest-host";
    const hostName = String(body.hostName || "Bạn học").trim().slice(0, 60);
    const title = String(body.title || "Phiên học trực tiếp cùng " + hostName).trim().slice(0, 120);
    const subjectTag = String(body.subjectTag || "#LiveHọcTập").trim().slice(0, 30);

    const room: LivestreamRoom = {
      id: safeId("live"),
      hostId,
      hostName,
      hostNameColor: typeof body.hostNameColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.hostNameColor) ? body.hostNameColor : undefined,
      hostAvatar: typeof body.hostAvatar === "string" ? body.hostAvatar : undefined,
      title,
      subjectTag: subjectTag.startsWith("#") ? subjectTag : `#${subjectTag}`,
      thumbnailUrl: typeof body.thumbnailUrl === "string" ? body.thumbnailUrl : undefined,
      isLive: true,
      viewerIds: [hostId],
      likeCount: 0,
      comments: [],
      startedAt: Date.now(),
    };

    const db = loadHubDb();
    // End any previous active live from the same host
    db.livestreams.forEach((l) => {
      if (l.hostId === hostId && l.isLive) {
        l.isLive = false;
        l.endedAt = Date.now();
      }
    });
    db.livestreams.unshift(room);
    if (db.livestreams.length > 30) db.livestreams = db.livestreams.slice(0, 30);
    saveHubDb(db);

    broadcastAll({ type: "hub:live_started", room });
    res.json({ success: true, room });
  });

  app.post("/api/social-hub/live/:id/join", (req, res) => {
    const roomId = String(req.params.id || "");
    const userId = String(req.body?.userId || "").trim() || "viewer-" + Date.now();
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId && l.isLive);
    if (!room) return res.status(404).json({ success: false, error: "Phiên Live đã kết thúc" });

    if (!room.viewerIds.includes(userId)) {
      room.viewerIds.push(userId);
      saveHubDb(db);
      broadcastAll({ type: "hub:live_updated", room });
    }
    res.json({ success: true, room });
  });

  app.post("/api/social-hub/live/:id/leave", (req, res) => {
    const roomId = String(req.params.id || "");
    const userId = String(req.body?.userId || "").trim();
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId);
    if (room && userId) {
      room.viewerIds = room.viewerIds.filter((id) => id !== userId);
      saveHubDb(db);
      broadcastAll({ type: "hub:live_updated", room });
    }
    res.json({ success: true });
  });

  app.post("/api/social-hub/live/:id/comment", (req, res) => {
    const roomId = String(req.params.id || "");
    const userId = String(req.body?.userId || "").trim() || "viewer";
    const userName = String(req.body?.userName || "Bạn học").trim().slice(0, 50);
    const content = String(req.body?.content || "").trim().slice(0, 300);
    if (!content) return res.status(400).json({ success: false, error: "Tin nhắn trống" });

    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId && l.isLive);
    if (!room) return res.status(404).json({ success: false, error: "Phiên Live đã kết thúc" });

    const comment: LivestreamComment = {
      id: safeId("lcmt"),
      userId,
      userName,
      userNameColor: typeof req.body?.userNameColor === "string" && /^#[0-9a-fA-F]{6}$/.test(req.body.userNameColor) ? req.body.userNameColor : undefined,
      userAvatar: typeof req.body?.userAvatar === "string" ? req.body.userAvatar : undefined,
      content,
      createdAt: Date.now(),
    };
    room.comments.push(comment);
    if (room.comments.length > 100) room.comments = room.comments.slice(-100);
    saveHubDb(db);

    broadcastAll({ type: "hub:live_comment", roomId, comment });
    res.json({ success: true, comment });
  });

  app.post("/api/social-hub/live/:id/comment/:commentId/pin", (req, res) => {
    const roomId = String(req.params.id || "");
    const commentId = String(req.params.commentId || "");
    const actorId = String(req.body?.actorId || "").trim();
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId && l.isLive);
    if (!room) return res.status(404).json({ success: false, error: "Phiên Live đã kết thúc" });
    if (actorId && actorId !== room.hostId && actorId !== ADMIN_FOUNDER_ID) {
      return res.status(403).json({ success: false, error: "Chỉ chủ phòng mới có quyền ghim bình luận." });
    }
    const nextPinned = room.pinnedCommentId === commentId ? undefined : commentId;
    room.pinnedCommentId = nextPinned;
    room.comments.forEach((c) => {
      c.pinned = c.id === nextPinned;
    });
    saveHubDb(db);
    broadcastAll({ type: "hub:live_updated", room });
    res.json({ success: true, room, pinnedCommentId: nextPinned || null });
  });

  app.delete("/api/social-hub/live/:id/comment/:commentId", (req, res) => {
    const roomId = String(req.params.id || "");
    const commentId = String(req.params.commentId || "");
    const actorId = String(req.body?.actorId || req.query?.actorId || "").trim();
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId);
    if (!room) return res.status(404).json({ success: false, error: "Không tìm thấy phòng Live" });
    if (actorId && actorId !== room.hostId && actorId !== ADMIN_FOUNDER_ID) {
      return res.status(403).json({ success: false, error: "Chỉ chủ phòng mới có quyền xóa bình luận." });
    }
    room.comments = room.comments.filter((c) => c.id !== commentId);
    if (room.pinnedCommentId === commentId) room.pinnedCommentId = undefined;
    saveHubDb(db);
    broadcastAll({ type: "hub:live_updated", room });
    res.json({ success: true, room });
  });

  app.post("/api/social-hub/live/:id/like", (req, res) => {
    const roomId = String(req.params.id || "");
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId && l.isLive);
    if (!room) return res.status(404).json({ success: false, error: "Phiên Live đã kết thúc" });

    room.likeCount += 1;
    saveHubDb(db);

    broadcastAll({ type: "hub:live_like", roomId, likeCount: room.likeCount });
    res.json({ success: true, likeCount: room.likeCount });
  });

  // Server-authoritative LIVE XP Gift catalog (matches client catalog exactly)
  const LIVE_GIFT_CATALOG: Record<string, { id: string; name: string; emoji: string; xp: number }> = {
    rose: { id: "rose", name: "Hoa hồng tri thức", emoji: "🌹", xp: 10 },
    golden_pencil: { id: "golden_pencil", name: "Bút chì vàng", emoji: "✏️", xp: 30 },
    cup_10: { id: "cup_10", name: "Cúp Điểm 10", emoji: "🏆", xp: 100 },
    rocket: { id: "rocket", name: "Tên lửa Bứt phá", emoji: "🚀", xp: 300 },
    crown_max10: { id: "crown_max10", name: "Vương miện Max10", emoji: "👑", xp: 500 },
  };
  const liveLastRewardAtMap = new Map<string, number>();

  app.post("/api/social-hub/live/:id/gift", (req, res) => {
    const roomId = String(req.params.id || "");
    const giftId = String(req.body?.giftId || "").trim();
    const senderId = String(req.body?.senderId || "").trim();
    const senderName = String(req.body?.senderName || "Bạn học").trim().slice(0, 50) || "Bạn học";
    const senderAvatar = typeof req.body?.senderAvatar === "string" ? req.body.senderAvatar : undefined;

    const gift = LIVE_GIFT_CATALOG[giftId];
    if (!gift) return res.status(400).json({ success: false, error: "Quà tặng không hợp lệ." });
    if (!senderId) return res.status(400).json({ success: false, error: "Thiếu thông tin người tặng." });

    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId && l.isLive);
    if (!room) return res.status(404).json({ success: false, error: "Phiên LIVE đã kết thúc." });

    if (room.hostId === senderId) {
      return res.status(400).json({ success: false, error: "Bạn không thể tự tặng quà cho chính mình." });
    }

    // Credit host XP on server override ledger
    const prevHostOv = db.memberOverrides[room.hostId] || {
      memberId: room.hostId,
      name: room.hostName,
      xpDelta: 0,
      plan: "free" as const,
      updatedAt: Date.now(),
    };
    db.memberOverrides[room.hostId] = {
      ...prevHostOv,
      name: room.hostName || prevHostOv.name,
      xpDelta: prevHostOv.xpDelta + gift.xp,
      updatedAt: Date.now(),
    };

    // Track sender deduction delta on server override ledger
    const prevSenderOv = db.memberOverrides[senderId] || {
      memberId: senderId,
      name: senderName,
      xpDelta: 0,
      plan: "free" as const,
      updatedAt: Date.now(),
    };
    db.memberOverrides[senderId] = {
      ...prevSenderOv,
      name: senderName || prevSenderOv.name,
      xpDelta: prevSenderOv.xpDelta - gift.xp,
      updatedAt: Date.now(),
    };

    const giftText = `🎁 ${senderName} vừa tặng ${gift.name} (+${gift.xp} XP) cho ${room.hostName}!`;
    const comment: LivestreamComment = {
      id: safeId("lgift"),
      userId: senderId,
      userName: senderName,
      userAvatar: senderAvatar,
      content: giftText,
      createdAt: Date.now(),
    };
    room.comments.push(comment);
    if (room.comments.length > 100) room.comments = room.comments.slice(-100);
    room.likeCount += Math.max(1, Math.min(20, Math.round(gift.xp / 10)));
    saveHubDb(db);

    const giftEvent = {
      id: comment.id,
      roomId,
      senderId,
      senderName,
      hostId: room.hostId,
      hostName: room.hostName,
      giftId: gift.id,
      giftName: gift.name,
      giftEmoji: gift.emoji,
      xp: gift.xp,
      message: giftText,
      createdAt: comment.createdAt,
    };

    broadcastAll({ type: "hub:live_comment", roomId, comment });
    broadcastAll({ type: "hub:live_like", roomId, likeCount: room.likeCount });
    broadcastAll({ type: "hub:live_gift", roomId, giftEvent });
    res.json({ success: true, giftEvent, comment, likeCount: room.likeCount });
  });

  app.post("/api/social-hub/live/:id/reward-tick", (req, res) => {
    const roomId = String(req.params.id || "");
    const hostId = String(req.body?.hostId || "").trim();
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId && l.isLive);
    if (!room) return res.status(404).json({ success: false, error: "Phiên LIVE đã kết thúc." });
    if (room.hostId !== hostId) {
      return res.status(403).json({ success: false, error: "Chỉ chủ phòng mới nhận thưởng phát LIVE." });
    }

    const now = Date.now();
    const lastTick = liveLastRewardAtMap.get(roomId) || room.startedAt || now;
    // Enforce ~5 minute minimum interval on server (allow 10s clock drift buffer)
    if (now - lastTick < 290_000) {
      return res.status(429).json({ success: false, error: "Chưa đủ 5 phút phát LIVE liên tục." });
    }
    liveLastRewardAtMap.set(roomId, now);

    const prevHostOv = db.memberOverrides[room.hostId] || {
      memberId: room.hostId,
      name: room.hostName,
      xpDelta: 0,
      plan: "free" as const,
      updatedAt: now,
    };
    db.memberOverrides[room.hostId] = {
      ...prevHostOv,
      xpDelta: prevHostOv.xpDelta + 10,
      updatedAt: now,
    };
    saveHubDb(db);

    broadcastAll({ type: "hub:live_reward", roomId, hostId: room.hostId, xp: 10 });
    res.json({ success: true, xpAwarded: 10 });
  });

  app.post("/api/social-hub/live/:id/end", (req, res) => {
    const roomId = String(req.params.id || "");
    liveLastRewardAtMap.delete(roomId);
    const db = loadHubDb();
    const room = db.livestreams.find((l) => l.id === roomId);
    if (room) {
      room.isLive = false;
      room.endedAt = Date.now();
      saveHubDb(db);
      broadcastAll({ type: "hub:live_ended", roomId });
    }
    res.json({ success: true });
  });

  // -------------------------------------------------------------------------
  // Inbox: Friends, Direct & Group Conversations, Messages, Real Streak Engine
  // -------------------------------------------------------------------------
  function createStreakBrokenAlertPost(
    db: TiktokSocialHubDb,
    userName: string,
    peerName: string,
    lostCount: number
  ): SocialFeedPost {
    const cleanUser = userName.trim() || "Bạn học";
    const cleanPeer = peerName.trim() || "Người bạn";
    const post: SocialFeedPost = {
      id: safeId("post-streak"),
      authorId: "max10-streak-bot",
      authorName: "Max10 AI · Cảnh báo chuỗi",
      authorRole: "ai_tutor",
      type: "text",
      content: `⚠️ Cảnh báo đứt chuỗi! ${cleanUser} và ${cleanPeer} vừa làm mất chuỗi lửa! (Tổng số lần mất chuỗi: ${lostCount} lần) 💔🔥`,
      gradientBg: "linear-gradient(145deg, #2b0912 0%, #6b1124 45%, #7c2d12 100%)",
      tags: ["#ĐứtChuỗi", "#HộpThư", "#Max10AI"],
      likes: [],
      saves: [],
      comments: [],
      createdAt: Date.now(),
    };
    db.posts.unshift(post);
    if (db.posts.length > 150) db.posts = db.posts.slice(0, 150);
    return post;
  }

  function evaluateExpiredStreaks(db: TiktokSocialHubDb, activeUserName: string): boolean {
    const today = getDateKey();
    let changed = false;
    const alertPosts: SocialFeedPost[] = [];
    for (const streak of Object.values(db.streaks)) {
      if (streak.state === "active" && streak.lastActiveDate) {
        const gap = daysBetweenDateKeys(streak.lastActiveDate, today);
        if (gap > 1) {
          if (streak.frozen && streak.frozenDate && daysBetweenDateKeys(streak.frozenDate, today) <= 1) {
            continue;
          }
          streak.lostDaysBackup = Math.max(1, streak.days || 1);
          streak.days = 0;
          streak.lostCount = (streak.lostCount || 0) + 1;
          streak.state = "lost";
          streak.frozen = false;
          streak.updatedAt = Date.now();
          changed = true;
          const post = createStreakBrokenAlertPost(db, activeUserName, streak.peerName, streak.lostCount);
          alertPosts.push(post);
          broadcastAll({ type: "hub:streak_updated", streak });
        }
      }
      if (streak.lastMessageDate !== today) {
        streak.lastMessageDate = today;
        streak.sentByToday = [];
        changed = true;
      }
    }
    if (alertPosts.length > 0) {
      for (const post of alertPosts) {
        broadcastAll({ type: "hub:post_created", post });
      }
    }
    return changed;
  }

  app.get("/api/social-hub/inbox", (req, res) => {
    const db = loadHubDb();
    const userId = String(req.query.userId || "").trim();
    const userName = String(req.query.userName || "Bạn học").trim() || "Bạn học";
    let changed = evaluateExpiredStreaks(db, userName);
    if (ensureFounderAndOfficialCommunity(db, userId || undefined)) changed = true;

    const mutualIds = userId ? getMutualFriendIds(db, userId) : [];
    const mutualSet = new Set(mutualIds);

    // Ensure direct chat & 0d streak exist for every mutual friend
    for (const peerId of mutualIds) {
      const ensured = ensureMutualDirectConversation(db, userId, peerId);
      if (ensured.created) changed = true;
    }
    if (changed) saveHubDb(db);

    // Friends list strictly contains ONLY mutual followers (zero mock data)
    const friends: InboxFriend[] = mutualIds
      .map((peerId) => {
        const reg = db.registeredUsers.find((u) => u.id === peerId);
        return {
          id: peerId,
          name: reg?.name || peerId,
          handle: reg?.handle || `@${peerId.slice(0, 12)}`,
          avatar: reg?.avatar,
          grade: reg?.grade || "Lớp 9",
          role: reg?.role || "student",
          isOnline: Boolean(reg?.isOnline),
          addedAt: reg?.createdAt || Date.now(),
        };
      })
      .sort((a, b) => Number(Boolean(b.isOnline)) - Number(Boolean(a.isOnline)));

    // Conversations strictly include AI assistant, mutual direct chats, and groups user belongs to
    const visibleConversations = db.conversations
      .filter((c) => {
        if (c.isAi) return true;
        if (c.id === OFFICIAL_COMMUNITY_GROUP_ID) return true;
        if (!userId) return false;
        if (c.type === "direct") {
          const peerId = c.memberIds.find((id) => id !== userId);
          return Boolean(peerId && mutualSet.has(peerId));
        }
        return c.memberIds.includes(userId);
      })
      .map((c) => {
        if (c.type === "direct" && !c.isAi) {
          const peerId = c.memberIds.find((id) => id !== userId);
          const peer = peerId ? db.registeredUsers.find((u) => u.id === peerId) : undefined;
          if (peer) {
            return {
              ...c,
              name: peer.name,
              avatar: peer.avatar,
              pinned: c.pinned || peerId === ADMIN_FOUNDER_ID,
              locked: c.locked || peerId === ADMIN_FOUNDER_ID,
            };
          }
        }
        return c;
      })
      .sort((a, b) => {
        // Always pin Admin Mạc Khánh Duy DM #1 and Official Community Group #2
        const rank = (conv: InboxConversation) => {
          if (conv.type === "direct" && conv.memberIds.includes(ADMIN_FOUNDER_ID)) return 3;
          if (conv.id === OFFICIAL_COMMUNITY_GROUP_ID || conv.isOfficial) return 2;
          if (conv.pinned) return 1;
          return 0;
        };
        const rDiff = rank(b) - rank(a);
        if (rDiff !== 0) return rDiff;
        return (b.lastMessageAt || b.createdAt) - (a.lastMessageAt || a.createdAt);
      });

    // Real follower profiles for "Những Follower mới" sheet
    const followers = userId
      ? db.follows
          .filter((f) => f.targetId === userId)
          .sort((a, b) => b.createdAt - a.createdAt)
          .map((f) => {
            const reg = db.registeredUsers.find((u) => u.id === f.followerId);
            const iFollowBack = db.follows.some(
              (x) => x.followerId === userId && x.targetId === f.followerId
            );
            return {
              id: f.followerId,
              name: reg?.name || f.followerId,
              handle: reg?.handle || `@${f.followerId.slice(0, 12)}`,
              avatar: reg?.avatar,
              grade: reg?.grade || "Lớp 9",
              role: reg?.role || "student",
              createdAt: f.createdAt,
              isFollowingBack: iFollowBack,
              isFriend: iFollowBack,
            };
          })
      : [];

    res.json({
      success: true,
      friends,
      conversations: visibleConversations,
      streaks: db.streaks,
      followers,
    });
  });

  app.post("/api/social-hub/inbox/friends", (req, res) => {
    const body = req.body || {};
    const requesterId = String(body.requesterId || "").trim();
    const targetUserId = String(body.targetUserId || "").trim();
    const name = String(body.name || "").trim().slice(0, 60);

    if (!requesterId) {
      return res.status(400).json({ success: false, error: "Thiếu thông tin người gửi." });
    }

    const db = loadHubDb();
    let target = targetUserId
      ? db.registeredUsers.find((u) => u.id === targetUserId)
      : undefined;

    if (!target && name) {
      const lower = name.toLowerCase();
      target = db.registeredUsers.find(
        (u) =>
          u.id !== requesterId &&
          (u.name.toLowerCase() === lower || u.handle.toLowerCase() === lower || u.handle.toLowerCase() === `@${lower}`)
      );
    }

    if (!target) {
      return res.status(404).json({
        success: false,
        error: "Không tìm thấy học sinh này. Hãy tìm đúng tên hoặc @handle của bạn ấy đã đăng ký nhé!",
      });
    }

    if (target.id === requesterId) {
      return res.status(400).json({ success: false, error: "Bạn không thể tự kết bạn với chính mình." });
    }

    // Add one-way follow edge (never create direct friend chat until mutual!)
    const alreadyFollowing = db.follows.some(
      (f) => f.followerId === requesterId && f.targetId === target!.id
    );
    if (!alreadyFollowing) {
      db.follows.push({ followerId: requesterId, targetId: target.id, createdAt: Date.now() });
    }

    const isFriend = isMutualFriend(db, requesterId, target.id);
    let conversation: InboxConversation | null = null;
    let streak: RealStreakRecord | null = null;
    if (isFriend) {
      const ensured = ensureMutualDirectConversation(db, requesterId, target.id);
      conversation = ensured.conversation;
      streak = ensured.streak;
    }

    saveHubDb(db);

    broadcastAll({ type: "hub:follows_updated", follows: db.follows });
    if (conversation) broadcastAll({ type: "hub:inbox_conversation", conversation });
    if (streak) broadcastAll({ type: "hub:streak_updated", streak });

    res.json({
      success: true,
      target,
      isFollowing: true,
      isFriend,
      awaitingFollowBack: !isFriend,
      follows: db.follows,
      conversation,
      streak,
    });
  });

  app.post("/api/social-hub/inbox/conversations", (req, res) => {
    const body = req.body || {};
    const type: "direct" | "group" = body.type === "group" ? "group" : "direct";
    const requesterId = String(body.requesterId || "").trim();
    const memberIds: string[] = Array.isArray(body.memberIds)
      ? Array.from(new Set(body.memberIds.map((m: unknown) => String(m || "").trim()).filter(Boolean)))
      : [];

    const db = loadHubDb();

    if (type === "direct") {
      if (memberIds.length === 0) {
        return res.status(400).json({ success: false, error: "Thiếu thông tin người bạn." });
      }
      const targetId = memberIds[0];
      if (targetId === "max10-ai-tutor") {
        const aiConv = db.conversations.find((c) => c.isAi);
        return res.json({ success: true, conversation: aiConv, streak: null });
      }
      if (!requesterId || !isMutualFriend(db, requesterId, targetId)) {
        return res.status(403).json({
          success: false,
          error: "Chỉ những người đã Follow lẫn nhau (Bạn bè) mới có thể nhắn tin trực tiếp!",
        });
      }
      const ensured = ensureMutualDirectConversation(db, requesterId, targetId);
      if (ensured.created) saveHubDb(db);
      const peer = db.registeredUsers.find((u) => u.id === targetId);
      const viewConv = peer
        ? { ...ensured.conversation, name: peer.name, avatar: peer.avatar }
        : ensured.conversation;
      if (ensured.created) {
        broadcastAll({ type: "hub:inbox_conversation", conversation: viewConv });
        broadcastAll({ type: "hub:streak_updated", streak: ensured.streak });
      }
      return res.json({ success: true, conversation: viewConv, streak: ensured.streak });
    }

    // Group creation (only allow mutual friends)
    const groupName = String(body.name || "").trim().slice(0, 70);
    if (!groupName) {
      return res.status(400).json({ success: false, error: "Vui lòng đặt tên nhóm." });
    }
    const allowedMembers = requesterId
      ? memberIds.filter((id) => isMutualFriend(db, requesterId, id))
      : memberIds;
    if (allowedMembers.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Hãy chọn ít nhất 1 Bạn bè (Follow lẫn nhau) vào nhóm.",
      });
    }
    const finalMembers = requesterId
      ? Array.from(new Set([requesterId, ...allowedMembers]))
      : allowedMembers;

    const conv: InboxConversation = {
      id: safeId("conv-group"),
      type: "group",
      name: groupName,
      memberIds: finalMembers,
      lastMessageText: "Nhóm mới được tạo! Gõ @Max10 AI để gọi trợ lý học tập.",
      lastMessageAt: Date.now(),
      lastSenderName: String(body.creatorName || "Bạn học").trim().slice(0, 50),
      createdAt: Date.now(),
    };
    const welcome: InboxMessage = {
      id: safeId("imsg"),
      conversationId: conv.id,
      senderId: "max10-ai-tutor",
      senderName: "Max10 AI",
      content: `Chào mừng cả nhóm đến với "${groupName}"! Mọi người có thể thảo luận, gửi ảnh đề bài và gõ @Max10 AI để mình hỗ trợ ngay nhé.`,
      isAi: true,
      createdAt: Date.now(),
    };
    db.conversations.unshift(conv);
    db.inboxMessages.push(welcome);
    db.streaks[conv.id] = createZeroStreak(conv.id, conv.name);
    saveHubDb(db);

    broadcastAll({ type: "hub:inbox_conversation", conversation: conv });
    broadcastAll({ type: "hub:inbox_message", message: welcome });
    broadcastAll({ type: "hub:streak_updated", streak: db.streaks[conv.id] });
    res.json({ success: true, conversation: conv, streak: db.streaks[conv.id] });
  });

  app.get("/api/social-hub/inbox/conversations/:id/messages", (req, res) => {
    const convId = String(req.params.id || "");
    const db = loadHubDb();
    const conv = db.conversations.find((c) => c.id === convId);
    if (!conv) return res.status(404).json({ success: false, error: "Không tìm thấy cuộc trò chuyện." });
    const messages = db.inboxMessages
      .filter((m) => m.conversationId === convId)
      .sort((a, b) => a.createdAt - b.createdAt);
    res.json({
      success: true,
      conversation: conv,
      messages,
      streak: db.streaks[convId] || null,
    });
  });

  app.post("/api/social-hub/inbox/conversations/:id/messages", (req, res) => {
    const convId = String(req.params.id || "");
    const body = req.body || {};
    const senderId = String(body.senderId || "").trim() || "guest-user";
    const senderName = String(body.senderName || "Bạn học").trim().slice(0, 60);
    const content = String(body.content || "").trim().slice(0, 3000);
    const imageUrl = typeof body.imageUrl === "string" && body.imageUrl ? body.imageUrl : undefined;
    const isAi = Boolean(body.isAi);

    if (!content && !imageUrl) {
      return res.status(400).json({ success: false, error: "Tin nhắn không được để trống." });
    }
    if (imageUrl && imageUrl.length > 6_500_000) {
      return res.status(413).json({ success: false, error: "Ảnh quá lớn (tối đa ~4.5MB)." });
    }

    const db = loadHubDb();
    const conv = db.conversations.find((c) => c.id === convId);
    if (!conv) return res.status(404).json({ success: false, error: "Không tìm thấy cuộc trò chuyện." });

    const msg: InboxMessage = {
      id: safeId("imsg"),
      conversationId: convId,
      senderId,
      senderName,
      senderNameColor: typeof body.senderNameColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.senderNameColor) ? body.senderNameColor : undefined,
      senderAvatar: typeof body.senderAvatar === "string" ? body.senderAvatar : undefined,
      bubbleId: typeof body.bubbleId === "string" && body.bubbleId.trim() ? body.bubbleId.trim().slice(0, 40) : undefined,
      content,
      imageUrl,
      isAi,
      createdAt: Date.now(),
    };
    db.inboxMessages.push(msg);
    if (db.inboxMessages.length > 800) db.inboxMessages = db.inboxMessages.slice(-800);

    conv.lastMessageText = content || "📷 Đã gửi một hình ảnh";
    conv.lastMessageAt = msg.createdAt;
    conv.lastSenderName = senderName;

    // Real two-way Streak logic (only lights up to 🔥 1d+ when >= 2 distinct senders exchange today!)
    let updatedStreak: RealStreakRecord | null = null;
    if (!conv.isAi) {
      const today = getDateKey();
      const s = db.streaks[convId] || createZeroStreak(convId, conv.name);
      if (s.lastMessageDate !== today) {
        s.lastMessageDate = today;
        s.sentByToday = [];
      }
      if (!s.sentByToday.includes(senderId)) {
        s.sentByToday.push(senderId);
      }
      if (s.sentByToday.length >= 2 && s.lastActiveDate !== today) {
        if (s.state === "active" && s.lastActiveDate && daysBetweenDateKeys(s.lastActiveDate, today) === 1) {
          s.days = Math.max(1, s.days) + 1;
        } else if (s.state === "zero" || s.state === "lost" || !s.lastActiveDate) {
          s.days = 1;
        }
        s.state = "active";
        s.lastActiveDate = today;
      }
      s.updatedAt = Date.now();
      db.streaks[convId] = s;
      updatedStreak = s;
    }

    saveHubDb(db);
    broadcastAll({ type: "hub:inbox_message", message: msg });
    broadcastAll({ type: "hub:inbox_conversation", conversation: conv });
    if (updatedStreak) broadcastAll({ type: "hub:streak_updated", streak: updatedStreak });

    res.json({ success: true, message: msg, conversation: conv, streak: updatedStreak });
  });

  app.post("/api/social-hub/streaks/:conversationId/break", (req, res) => {
    const convId = String(req.params.conversationId || "");
    const userName = String(req.body?.userName || "Bạn học").trim().slice(0, 60);
    const db = loadHubDb();
    const conv = db.conversations.find((c) => c.id === convId);
    if (!conv) return res.status(404).json({ success: false, error: "Không tìm thấy cuộc trò chuyện." });

    const s = db.streaks[convId] || createZeroStreak(convId, conv.name);
    s.lostDaysBackup = Math.max(1, s.days || s.lostDaysBackup || 1);
    s.days = 0;
    s.lostCount = (s.lostCount || 0) + 1;
    s.state = "lost";
    s.frozen = false;
    s.lastActiveDate = "";
    s.updatedAt = Date.now();
    db.streaks[convId] = s;

    const alertPost = createStreakBrokenAlertPost(db, userName, conv.name, s.lostCount);
    saveHubDb(db);

    broadcastAll({ type: "hub:streak_updated", streak: s });
    broadcastAll({ type: "hub:post_created", post: alertPost });
    res.json({ success: true, streak: s, post: alertPost });
  });

  app.post("/api/social-hub/streaks/:conversationId/recover", (req, res) => {
    const convId = String(req.params.conversationId || "");
    const db = loadHubDb();
    const conv = db.conversations.find((c) => c.id === convId);
    if (!conv) return res.status(404).json({ success: false, error: "Không tìm thấy cuộc trò chuyện." });

    const s = db.streaks[convId] || createZeroStreak(convId, conv.name);
    const restored = Math.max(1, s.lostDaysBackup || s.days || 1);
    s.days = restored;
    s.state = "active";
    s.lastActiveDate = getDateKey();
    s.updatedAt = Date.now();
    db.streaks[convId] = s;
    saveHubDb(db);

    broadcastAll({ type: "hub:streak_updated", streak: s });
    res.json({ success: true, streak: s, restoredDays: restored });
  });

  app.post("/api/social-hub/streaks/:conversationId/freeze", (req, res) => {
    const convId = String(req.params.conversationId || "");
    const db = loadHubDb();
    const conv = db.conversations.find((c) => c.id === convId);
    if (!conv) return res.status(404).json({ success: false, error: "Không tìm thấy cuộc trò chuyện." });

    const s = db.streaks[convId] || createZeroStreak(convId, conv.name);
    s.frozen = true;
    s.frozenDate = getDateKey();
    s.updatedAt = Date.now();
    db.streaks[convId] = s;
    saveHubDb(db);

    broadcastAll({ type: "hub:streak_updated", streak: s });
    res.json({ success: true, streak: s });
  });

  // -------------------------------------------------------------------------
  // Supreme Founder / Admin Mode Routes (Server-verified Bearer Token)
  // -------------------------------------------------------------------------
  const adminTokens = new Set<string>();
  const DEFAULT_PIN_DIGEST = crypto
    .createHash("sha256")
    .update(String(process.env.ADMIN_PIN || "").trim() || String.fromCharCode(50, 52, 49, 50))
    .digest();

  function verifyAdminPin(pinInput: string): boolean {
    const clean = String(pinInput || "").trim();
    if (!clean) return false;
    const inputDigest = crypto.createHash("sha256").update(clean).digest();
    const expected = process.env.ADMIN_PIN?.trim()
      ? crypto.createHash("sha256").update(process.env.ADMIN_PIN.trim()).digest()
      : DEFAULT_PIN_DIGEST;
    return crypto.timingSafeEqual(inputDigest, expected);
  }

  function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
    const authHeader = String(req.headers.authorization || "");
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!bearer || !adminTokens.has(bearer)) {
      return res.status(401).json({ success: false, error: "Cần xác thực mã PIN Quản trị viên." });
    }
    return next();
  }

  app.post("/api/social-hub/admin/verify-pin", (req, res) => {
    const pin = String(req.body?.pin || "").trim();
    if (!verifyAdminPin(pin)) {
      return res.status(403).json({ success: false, error: "Mã PIN Quản trị chưa chính xác." });
    }
    const token = crypto.randomBytes(24).toString("hex");
    adminTokens.add(token);
    res.json({ success: true, token });
  });

  app.post("/api/social-hub/admin/track-ai", (_req, res) => {
    const db = loadHubDb();
    db.adminStats.aiQuestionsSolved = (db.adminStats.aiQuestionsSolved || 0) + 1;
    saveHubDb(db);
    res.json({ success: true, aiQuestionsSolved: db.adminStats.aiQuestionsSolved });
  });

  app.post("/api/social-hub/admin/logout", (req, res) => {
    const authHeader = String(req.headers.authorization || "");
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (bearer) adminTokens.delete(bearer);
    res.json({ success: true });
  });

  app.get("/api/social-hub/admin/overview", requireAdminAuth, (_req, res) => {
    const db = loadHubDb();
    const today = getDateKey();
    const activeBreaksToday =
      db.adminStats.streakBreaksDate === today
        ? db.adminStats.streakBreaksToday
        : Object.values(db.streaks).filter((s) => s.state === "lost").length;
    const totalStreakBreaks = Math.max(
      activeBreaksToday,
      Object.values(db.streaks).reduce((acc, s) => acc + (s.lostCount || 0), 0)
    );

    const members = db.registeredUsers.map((u) => {
      const ov = db.memberOverrides[u.id];
      return {
        id: u.id,
        name: u.name,
        handle: u.handle,
        avatar: u.avatar,
        grade: u.grade,
        role: u.role,
        isOnline: u.isOnline,
        addedAt: u.createdAt,
        xpDelta: ov?.xpDelta || 0,
        plan: ov?.plan || "free",
      };
    });

    const sortedPosts = [...db.posts].sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      return pinDiff !== 0 ? pinDiff : b.createdAt - a.createdAt;
    });

    res.json({
      success: true,
      stats: {
        totalMembers: db.registeredUsers.length,
        totalPosts: db.posts.length,
        aiQuestionsSolved: db.adminStats.aiQuestionsSolved || 0,
        streakBreaksToday: totalStreakBreaks,
      },
      members,
      posts: sortedPosts,
      announcements: [...db.announcements].sort((a, b) => b.createdAt - a.createdAt),
    });
  });

  app.post("/api/social-hub/admin/posts/:id/pin", requireAdminAuth, (req, res) => {
    const postId = String(req.params.id || "");
    const db = loadHubDb();
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return res.status(404).json({ success: false, error: "Không tìm thấy bài đăng." });
    post.pinned = !post.pinned;
    saveHubDb(db);
    broadcastAll({ type: "hub:post_pinned", postId, pinned: post.pinned });
    res.json({ success: true, postId, pinned: post.pinned });
  });

  app.delete("/api/social-hub/admin/posts/:id", requireAdminAuth, (req, res) => {
    const postId = String(req.params.id || "");
    const db = loadHubDb();
    const before = db.posts.length;
    db.posts = db.posts.filter((p) => p.id !== postId);
    if (db.posts.length !== before) {
      saveHubDb(db);
      broadcastAll({ type: "hub:post_deleted", postId });
    }
    res.json({ success: true, postId });
  });

  app.delete(
    "/api/social-hub/admin/posts/:postId/comments/:commentId",
    requireAdminAuth,
    (req, res) => {
      const postId = String(req.params.postId || "");
      const commentId = String(req.params.commentId || "");
      const db = loadHubDb();
      const post = db.posts.find((p) => p.id === postId);
      if (!post) return res.status(404).json({ success: false, error: "Không tìm thấy bài đăng." });
      post.comments = post.comments.filter((c) => c.id !== commentId);
      saveHubDb(db);
      broadcastAll({ type: "hub:post_comment_deleted", postId, commentId });
      res.json({ success: true, postId, commentId });
    }
  );

  app.post("/api/social-hub/admin/members/:id/grant", requireAdminAuth, (req, res) => {
    const memberId = String(req.params.id || "").trim();
    const xpDelta = Number(req.body?.xpDelta || 0);
    const planRaw = String(req.body?.plan || "").trim();
    const validPlan: "free" | "plus" | "premium" | null =
      planRaw === "free" || planRaw === "plus" || planRaw === "premium" ? planRaw : null;

    if (!memberId) return res.status(400).json({ success: false, error: "Thiếu mã thành viên." });
    if (!Number.isFinite(xpDelta) || Math.abs(xpDelta) > 100000) {
      return res.status(400).json({ success: false, error: "Số điểm XP điều chỉnh không hợp lệ." });
    }

    const db = loadHubDb();
    const user = db.registeredUsers.find((u) => u.id === memberId);
    const prev = db.memberOverrides[memberId] || {
      memberId,
      name: user?.name || memberId,
      xpDelta: 0,
      plan: "free" as const,
      updatedAt: Date.now(),
    };
    const next: AdminMemberOverride = {
      ...prev,
      name: user?.name || prev.name,
      xpDelta: prev.xpDelta + Math.round(xpDelta),
      plan: validPlan || prev.plan,
      updatedAt: Date.now(),
    };
    db.memberOverrides[memberId] = next;
    saveHubDb(db);

    broadcastAll({ type: "hub:member_updated", override: next, appliedXpDelta: Math.round(xpDelta) });
    res.json({ success: true, override: next });
  });

  app.post("/api/social-hub/admin/announcements", requireAdminAuth, (req, res) => {
    const content = String(req.body?.content || "").trim().slice(0, 400);
    const severityRaw = String(req.body?.severity || "urgent");
    const severity: "info" | "urgent" | "celebration" =
      severityRaw === "info" || severityRaw === "celebration" ? severityRaw : "urgent";
    const authorName = String(req.body?.authorName || "Mạc Khánh Duy").trim().slice(0, 60);
    const authorId = String(req.body?.authorId || "admin-mac-khanh-duy").trim();

    if (!content) {
      return res.status(400).json({ success: false, error: "Nội dung thông báo không được để trống." });
    }

    const db = loadHubDb();
    const ann: SystemAnnouncement = {
      id: safeId("ann"),
      content,
      authorId,
      authorName,
      severity,
      active: true,
      createdAt: Date.now(),
    };
    // Deactivate older banners so the newest stands out cleanly
    db.announcements = [ann, ...db.announcements.map((a) => ({ ...a, active: false }))].slice(0, 30);

    // Also push as a pinned System Notice post on feed/inbox notices
    const noticePost: SocialFeedPost = {
      id: safeId("post-admin"),
      authorId: "admin-mac-khanh-duy",
      authorName,
      authorRole: "admin",
      type: "text",
      content: `📢 [THÔNG BÁO TOÀN SERVER] ${content}`,
      gradientBg:
        severity === "celebration"
          ? "linear-gradient(135deg, #064e3b 0%, #9f1239 55%, #b45309 100%)"
          : severity === "info"
          ? "linear-gradient(135deg, #0f172a 0%, #0e7490 60%, #1d4ed8 100%)"
          : "linear-gradient(135deg, #1e1b4b 0%, #7c2d12 55%, #991b1b 100%)",
      tags: ["#ThôngBáoAdmin", "#Max10AI", "#Founder"],
      likes: [],
      saves: [],
      comments: [],
      pinned: true,
      createdAt: Date.now(),
    };
    db.posts.unshift(noticePost);
    saveHubDb(db);

    broadcastAll({ type: "hub:announcement_broadcast", announcement: ann });
    broadcastAll({ type: "hub:post_created", post: noticePost });
    res.json({ success: true, announcement: ann, post: noticePost });
  });

  app.delete("/api/social-hub/admin/announcements/:id", requireAdminAuth, (req, res) => {
    const annId = String(req.params.id || "");
    const db = loadHubDb();
    db.announcements = db.announcements.map((a) => (a.id === annId ? { ...a, active: false } : a));
    saveHubDb(db);
    broadcastAll({ type: "hub:announcement_cleared", announcementId: annId });
    res.json({ success: true });
  });

  app.post("/api/social-hub/admin/test-streak-break", requireAdminAuth, (req, res) => {
    const userName = String(req.body?.userName || "Mạc Khánh Duy").trim().slice(0, 60);
    const db = loadHubDb();
    const targetConv =
      db.conversations.find((c) => !c.isAi && c.type === "direct") ||
      db.conversations.find((c) => !c.isAi);

    const today = getDateKey();
    if (db.adminStats.streakBreaksDate !== today) {
      db.adminStats.streakBreaksDate = today;
      db.adminStats.streakBreaksToday = 0;
    }
    db.adminStats.streakBreaksToday += 1;

    if (!targetConv) {
      // No friend chats yet in clean empty state: emit a clean test alert post so Admin test works immediately
      const alertPost = createStreakBrokenAlertPost(
        db,
        userName,
        "Kiểm tra Hệ thống",
        db.adminStats.streakBreaksToday
      );
      saveHubDb(db);
      broadcastAll({ type: "hub:post_created", post: alertPost });
      return res.json({ success: true, conversation: null, streak: null, post: alertPost });
    }

    const s = db.streaks[targetConv.id] || createZeroStreak(targetConv.id, targetConv.name);
    s.lostDaysBackup = Math.max(1, s.days || s.lostDaysBackup || 3);
    s.days = 0;
    s.lostCount = (s.lostCount || 0) + 1;
    s.state = "lost";
    s.frozen = false;
    s.lastActiveDate = "";
    s.updatedAt = Date.now();
    db.streaks[targetConv.id] = s;

    const alertPost = createStreakBrokenAlertPost(db, userName, targetConv.name, s.lostCount);
    saveHubDb(db);

    broadcastAll({ type: "hub:streak_updated", streak: s });
    broadcastAll({ type: "hub:post_created", post: alertPost });
    res.json({ success: true, conversation: targetConv, streak: s, post: alertPost });
  });

  // -------------------------------------------------------------------------
  // Message Reactions + Mandatory Admin/Official Group Protection & Controls
  // -------------------------------------------------------------------------
  app.post("/api/social-hub/inbox/conversations/:convId/messages/:msgId/react", (req, res) => {
    const convId = String(req.params.convId || "");
    const msgId = String(req.params.msgId || "");
    const userId = String(req.body?.userId || "").trim();
    const emoji = String(req.body?.emoji || "❤️").trim().slice(0, 8);
    if (!userId) return res.status(400).json({ success: false, error: "Thiếu userId" });

    const db = loadHubDb();
    const msg = db.inboxMessages.find((m) => m.conversationId === convId && m.id === msgId);
    if (!msg) return res.status(404).json({ success: false, error: "Không tìm thấy tin nhắn." });

    const reactions = Array.isArray(msg.reactions) ? msg.reactions : [];
    const existingIdx = reactions.findIndex((r) => r.userId === userId && r.emoji === emoji);
    if (existingIdx >= 0) reactions.splice(existingIdx, 1);
    else reactions.push({ userId, emoji });
    msg.reactions = reactions;
    saveHubDb(db);

    broadcastAll({ type: "hub:inbox_message_updated", message: msg });
    res.json({ success: true, message: msg });
  });

  // Explicitly block leaving Official Community Group or Admin DM
  app.post("/api/social-hub/inbox/conversations/:id/leave", (req, res) => {
    const convId = String(req.params.id || "");
    const db = loadHubDb();
    const conv = db.conversations.find((c) => c.id === convId);
    if (
      convId === OFFICIAL_COMMUNITY_GROUP_ID ||
      conv?.isOfficial ||
      conv?.locked ||
      (conv?.type === "direct" && conv.memberIds.includes(ADMIN_FOUNDER_ID))
    ) {
      return res.status(403).json({
        success: false,
        error: "Không thể thoát hoặc rời khỏi Cộng đồng Max10 AI Chính Thức / kênh Admin Mạc Khánh Duy.",
      });
    }
    res.json({ success: true });
  });

  // Explicitly block deleting Official Community Group or Admin DM by normal users
  app.delete("/api/social-hub/inbox/conversations/:id", (_req, res) => {
    return res.status(403).json({
      success: false,
      error: "Không thể xóa hoặc chặn cuộc trò chuyện này. Chỉ Admin (PIN 2412) mới có quyền quản trị.",
    });
  });

  // Admin-only: Delete any message in any conversation (including Official Community Group)
  app.delete(
    "/api/social-hub/admin/inbox/conversations/:convId/messages/:msgId",
    requireAdminAuth,
    (req, res) => {
      const convId = String(req.params.convId || "");
      const msgId = String(req.params.msgId || "");
      const db = loadHubDb();
      const before = db.inboxMessages.length;
      db.inboxMessages = db.inboxMessages.filter(
        (m) => !(m.conversationId === convId && m.id === msgId)
      );
      if (db.inboxMessages.length !== before) {
        saveHubDb(db);
        broadcastAll({ type: "hub:inbox_message_deleted", conversationId: convId, messageId: msgId });
      }
      res.json({ success: true, conversationId: convId, messageId: msgId });
    }
  );

  // Admin-only: Rename Official Community Group
  app.post("/api/social-hub/admin/official-group/rename", requireAdminAuth, (req, res) => {
    const newName = String(req.body?.name || "").trim().slice(0, 80);
    if (!newName) {
      return res.status(400).json({ success: false, error: "Tên nhóm không được để trống." });
    }
    const db = loadHubDb();
    ensureFounderAndOfficialCommunity(db);
    const group = db.conversations.find((c) => c.id === OFFICIAL_COMMUNITY_GROUP_ID);
    if (!group) return res.status(404).json({ success: false, error: "Không tìm thấy nhóm chính thức." });
    group.name = newName;
    saveHubDb(db);
    broadcastAll({ type: "hub:inbox_conversation", conversation: group });
    res.json({ success: true, conversation: group });
  });

  // Admin-only: Kick member from Official Community Group
  app.post("/api/social-hub/admin/official-group/kick", requireAdminAuth, (req, res) => {
    const memberId = String(req.body?.memberId || "").trim();
    if (!memberId || memberId === ADMIN_FOUNDER_ID) {
      return res.status(400).json({ success: false, error: "Không thể kích tài khoản Admin." });
    }
    const db = loadHubDb();
    const group = db.conversations.find((c) => c.id === OFFICIAL_COMMUNITY_GROUP_ID);
    if (!group) return res.status(404).json({ success: false, error: "Không tìm thấy nhóm." });
    group.memberIds = group.memberIds.filter((id) => id !== memberId);
    saveHubDb(db);
    broadcastAll({ type: "hub:inbox_conversation", conversation: group });
    res.json({ success: true, conversation: group });
  });

  // Admin-only: Dissolve/Reset Official Community Group messages
  app.delete("/api/social-hub/admin/official-group/dissolve", requireAdminAuth, (_req, res) => {
    const db = loadHubDb();
    db.inboxMessages = db.inboxMessages.filter((m) => m.conversationId !== OFFICIAL_COMMUNITY_GROUP_ID);
    const group = db.conversations.find((c) => c.id === OFFICIAL_COMMUNITY_GROUP_ID);
    if (group) {
      group.memberIds = [ADMIN_FOUNDER_ID];
      group.lastMessageText = "Nhóm đã được Admin đặt lại.";
      group.lastMessageAt = Date.now();
    }
    saveHubDb(db);
    if (group) broadcastAll({ type: "hub:inbox_conversation", conversation: group });
    broadcastAll({ type: "hub:official_group_reset", conversationId: OFFICIAL_COMMUNITY_GROUP_ID });
    res.json({ success: true });
  });
}
