import { CHAT_BUBBLE_STYLES, ChatBubbleStyleId, loadShopInventory, saveShopInventory } from '../data/tiktokHubStore';

export type VipPlanTier = 'pro' | 'premium';
export type AppPlanTier = 'plus' | 'premium';

export interface VipLicenseRecord {
  plan: VipPlanTier;
  appPlan: AppPlanTier;
  activatedAt: number;
  expiresAt: number;
  transactionId: string;
  backupKey: string;
  unlockedBubbleIds: string[];
  studentName?: string;
}

export interface IssuedVipKey {
  key: string;
  plan: VipPlanTier;
  createdAt: number;
  used: boolean;
  usedAt?: number;
  usedBy?: string;
  note?: string;
  source: 'receipt' | 'admin';
}

export interface ReceiptLogEntry {
  id: string;
  studentName: string;
  plan: VipPlanTier;
  amountVnd: number;
  transactionId: string;
  backupKey?: string;
  receiptThumb?: string;
  status: 'approved' | 'pending' | 'revoked';
  createdAt: number;
  source?: 'ai_verified' | 'manual' | 'server';
}

export type AiTutorMode = 'fast' | 'deepthink' | 'literature';
export type ThcsGrade = 'Lớp 6' | 'Lớp 7' | 'Lớp 8' | 'Lớp 9';
export type TextbookSeries = 'Kết nối tri thức' | 'Chân trời sáng tạo' | 'Cánh diều';

export interface Max10StudyMemory {
  grade: ThcsGrade;
  textbook: TextbookSeries;
  aiMode: AiTutorMode;
}

export const STORAGE_KEY_VIP_LICENSE = 'max10_vip_license_v1';
export const STORAGE_KEY_USED_TX_IDS = 'max10_used_tx_ids_v1';
export const STORAGE_KEY_VIP_KEYS_REGISTRY = 'max10_vip_keys_registry_v1';
export const STORAGE_KEY_ADMIN_CUSTOM_QR = 'max10_admin_custom_qr_v1';
export const STORAGE_KEY_RECEIPT_LOGS = 'max10_receipt_logs_v1';
export const STORAGE_KEY_STUDY_MEMORY = 'max10_study_memory_v1';
export const STORAGE_KEY_ADMIN_SHA256_HASH = 'max10_admin_sha256_hash_v1';

export const DEFAULT_ZALOPAY_QR_SRC = '/assets/aistudio/image_7ac138cd.png';
export const DEFAULT_ADMIN_SHA256_HASH: string = ''; // Optional hex SHA-256 hash — no plaintext password stored in source

export const VIP_UPDATED_EVENT = 'max10:vip-updated';
export const STUDY_MEMORY_UPDATED_EVENT = 'max10:study-memory-updated';
export const QR_UPDATED_EVENT = 'max10:qr-updated';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function getUnlockedBubbleIdsForPlan(plan: VipPlanTier): ChatBubbleStyleId[] {
  return CHAT_BUBBLE_STYLES.filter((b) =>
    plan === 'premium' ? b.tier === 'pro' || b.tier === 'premium' : b.tier === 'pro'
  ).map((b) => b.id);
}

/**
 * Generates a personal backup license key formatted like MAX10-PRO-8892 or MAX10-VIP-9941.
 * The last digit is a deterministic mod-10 checksum over the first 3 digits + plan salt.
 */
export function generateBackupKey(plan: VipPlanTier): string {
  const prefix = plan === 'premium' ? 'VIP' : 'PRO';
  const d1 = 1 + Math.floor(Math.random() * 9);
  const d2 = Math.floor(Math.random() * 10);
  const d3 = Math.floor(Math.random() * 10);
  const salt = plan === 'premium' ? 7 : 3;
  const check = (d1 * 3 + d2 * 5 + d3 * 7 + salt) % 10;
  return `MAX10-${prefix}-${d1}${d2}${d3}${check}`;
}

export function parseValidBackupKeyFormat(raw: string): { valid: boolean; plan?: VipPlanTier; normalized: string } {
  const normalized = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const match = normalized.match(/^MAX10-(PRO|VIP)-(\d{4})$/);
  if (!match) return { valid: false, normalized };
  const plan: VipPlanTier = match[1] === 'VIP' ? 'premium' : 'pro';
  const digits = match[2].split('').map((c) => Number(c));
  const salt = plan === 'premium' ? 7 : 3;
  const expectedCheck = (digits[0] * 3 + digits[1] * 5 + digits[2] * 7 + salt) % 10;
  if (digits[3] !== expectedCheck) {
    return { valid: false, normalized };
  }
  return { valid: true, plan, normalized };
}

export function loadVipLicense(): VipLicenseRecord | null {
  const rec = readJson<VipLicenseRecord | null>(STORAGE_KEY_VIP_LICENSE, null);
  if (!rec || (rec.plan !== 'pro' && rec.plan !== 'premium')) return null;
  if (rec.expiresAt && rec.expiresAt < Date.now()) {
    return null;
  }
  return rec;
}

export function clearVipLicense(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_VIP_LICENSE);
  } catch {}
  window.dispatchEvent(new CustomEvent(VIP_UPDATED_EVENT, { detail: null }));
}

export function saveVipLicense(params: {
  plan: VipPlanTier;
  transactionId: string;
  backupKey?: string;
  studentName?: string;
  activatedAt?: number;
  expiresAt?: number;
}): VipLicenseRecord {
  const now = params.activatedAt || Date.now();
  const expiresAt = params.expiresAt || now + 30 * 24 * 60 * 60 * 1000;
  const appPlan: AppPlanTier = params.plan === 'premium' ? 'premium' : 'plus';
  const backupKey = (params.backupKey || generateBackupKey(params.plan)).toUpperCase();
  const unlockedBubbleIds = getUnlockedBubbleIdsForPlan(params.plan);

  const license: VipLicenseRecord = {
    plan: params.plan,
    appPlan,
    activatedAt: now,
    expiresAt,
    transactionId: params.transactionId,
    backupKey,
    unlockedBubbleIds,
    studentName: params.studentName,
  };

  writeJson(STORAGE_KEY_VIP_LICENSE, license);

  // Also persist plan + bubbles inside shop inventory so every screen reflects immediately
  const inv = loadShopInventory();
  const nextPlans = new Set(inv.ownedPlans);
  nextPlans.add('plus');
  if (params.plan === 'premium') nextPlans.add('premium');
  const nextBubbles = new Set([...inv.ownedBubbles, ...unlockedBubbleIds]);
  saveShopInventory({
    ...inv,
    ownedPlans: Array.from(nextPlans),
    ownedBubbles: Array.from(nextBubbles),
  });

  // Record in keys registry and used tx IDs
  registerIssuedKey({
    key: backupKey,
    plan: params.plan,
    createdAt: now,
    used: true,
    usedAt: now,
    usedBy: params.studentName,
    note: `Khởi tạo từ giao dịch ${params.transactionId}`,
    source: 'receipt',
  });
  recordUsedTxId(params.transactionId);

  window.dispatchEvent(new CustomEvent(VIP_UPDATED_EVENT, { detail: license }));
  return license;
}

export function restoreVipFromStorage(): VipLicenseRecord | null {
  const license = loadVipLicense();
  if (!license) return null;
  const inv = loadShopInventory();
  const nextPlans = new Set(inv.ownedPlans);
  nextPlans.add('plus');
  if (license.plan === 'premium') nextPlans.add('premium');
  const unlocked = license.unlockedBubbleIds?.length
    ? license.unlockedBubbleIds
    : getUnlockedBubbleIdsForPlan(license.plan);
  const nextBubbles = new Set<ChatBubbleStyleId>([
    ...inv.ownedBubbles,
    ...(unlocked as ChatBubbleStyleId[]),
  ]);
  if (
    nextPlans.size !== inv.ownedPlans.length ||
    nextBubbles.size !== inv.ownedBubbles.length
  ) {
    saveShopInventory({
      ...inv,
      ownedPlans: Array.from(nextPlans),
      ownedBubbles: Array.from(nextBubbles),
    });
  }
  return license;
}

export function loadUsedTxIds(): string[] {
  return readJson<string[]>(STORAGE_KEY_USED_TX_IDS, []);
}

export function recordUsedTxId(txId: string): void {
  const clean = String(txId || '').trim().toUpperCase();
  if (!clean) return;
  const existing = loadUsedTxIds();
  if (!existing.includes(clean)) {
    writeJson(STORAGE_KEY_USED_TX_IDS, [clean, ...existing].slice(0, 300));
  }
}

export function isTxIdAlreadyUsed(txId: string): boolean {
  const clean = String(txId || '').trim().toUpperCase();
  if (!clean || clean.length < 6) return false;
  return loadUsedTxIds().includes(clean);
}

export function loadIssuedKeys(): IssuedVipKey[] {
  return readJson<IssuedVipKey[]>(STORAGE_KEY_VIP_KEYS_REGISTRY, []);
}

export function registerIssuedKey(entry: IssuedVipKey): IssuedVipKey[] {
  const list = loadIssuedKeys();
  const filtered = list.filter((k) => k.key !== entry.key);
  const next = [entry, ...filtered].slice(0, 150);
  writeJson(STORAGE_KEY_VIP_KEYS_REGISTRY, next);
  return next;
}

export function createAdminVipKey(plan: VipPlanTier, note?: string): IssuedVipKey {
  const entry: IssuedVipKey = {
    key: generateBackupKey(plan),
    plan,
    createdAt: Date.now(),
    used: false,
    note: note || `Key ${plan === 'premium' ? 'PREMIUM' : 'PRO'} cấp từ Quản trị viên`,
    source: 'admin',
  };
  registerIssuedKey(entry);
  return entry;
}

export function deleteIssuedKey(keyStr: string): IssuedVipKey[] {
  const next = loadIssuedKeys().filter((k) => k.key !== keyStr);
  writeJson(STORAGE_KEY_VIP_KEYS_REGISTRY, next);
  return next;
}

export function validateAndRedeemBackupKey(
  rawKey: string,
  studentName?: string
): { ok: boolean; license?: VipLicenseRecord; error?: string } {
  const normalized = String(rawKey || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!normalized) {
    return { ok: false, error: 'Vui lòng nhập mã kích hoạt bản quyền.' };
  }

  const registry = loadIssuedKeys();
  const found = registry.find((k) => k.key.toUpperCase() === normalized);

  let targetPlan: VipPlanTier | null = null;
  if (found) {
    targetPlan = found.plan;
  } else {
    const parsed = parseValidBackupKeyFormat(normalized);
    if (parsed.valid && parsed.plan) {
      targetPlan = parsed.plan;
    }
  }

  if (!targetPlan) {
    return {
      ok: false,
      error: 'Mã kích hoạt không hợp lệ. Định dạng đúng: MAX10-PRO-XXXX hoặc MAX10-VIP-XXXX.',
    };
  }

  const license = saveVipLicense({
    plan: targetPlan,
    transactionId: `RESTORE-${normalized}`,
    backupKey: normalized,
    studentName,
  });

  registerIssuedKey({
    key: normalized,
    plan: targetPlan,
    createdAt: found?.createdAt || Date.now(),
    used: true,
    usedAt: Date.now(),
    usedBy: studentName,
    note: found?.note || 'Khôi phục từ mã kích hoạt bản quyền',
    source: found?.source || 'receipt',
  });

  return { ok: true, license };
}

export function getActiveQrSrc(): string {
  try {
    const custom = localStorage.getItem(STORAGE_KEY_ADMIN_CUSTOM_QR);
    if (custom && custom.startsWith('data:image/')) {
      return custom;
    }
  } catch {}
  return DEFAULT_ZALOPAY_QR_SRC;
}

export function saveAdminCustomQr(dataUrl: string | null): void {
  try {
    if (dataUrl && dataUrl.startsWith('data:image/')) {
      localStorage.setItem(STORAGE_KEY_ADMIN_CUSTOM_QR, dataUrl);
    } else {
      localStorage.removeItem(STORAGE_KEY_ADMIN_CUSTOM_QR);
    }
  } catch {}
  window.dispatchEvent(new CustomEvent(QR_UPDATED_EVENT, { detail: dataUrl || DEFAULT_ZALOPAY_QR_SRC }));
}

export function loadReceiptLogs(): ReceiptLogEntry[] {
  return readJson<ReceiptLogEntry[]>(STORAGE_KEY_RECEIPT_LOGS, []);
}

export function saveReceiptLog(entry: ReceiptLogEntry): ReceiptLogEntry[] {
  const list = loadReceiptLogs();
  const filtered = list.filter((x) => x.id !== entry.id);
  const next = [entry, ...filtered].slice(0, 80);
  writeJson(STORAGE_KEY_RECEIPT_LOGS, next);
  return next;
}

export function updateReceiptLogStatus(
  id: string,
  status: ReceiptLogEntry['status']
): ReceiptLogEntry[] {
  const next = loadReceiptLogs().map((x) => (x.id === id ? { ...x, status } : x));
  writeJson(STORAGE_KEY_RECEIPT_LOGS, next);
  return next;
}

export function compressImageToThumbnail(dataUrl: string, maxWidth = 220): Promise<string> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    } catch {
      resolve('');
    }
  });
}

export function loadStudyMemory(): Max10StudyMemory {
  const def: Max10StudyMemory = {
    grade: 'Lớp 9',
    textbook: 'Kết nối tri thức',
    aiMode: 'fast',
  };
  const saved = readJson<Partial<Max10StudyMemory>>(STORAGE_KEY_STUDY_MEMORY, def);
  const validGrades: ThcsGrade[] = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'];
  const validBooks: TextbookSeries[] = ['Kết nối tri thức', 'Chân trời sáng tạo', 'Cánh diều'];
  const validModes: AiTutorMode[] = ['fast', 'deepthink', 'literature'];
  return {
    grade: validGrades.includes(saved.grade as ThcsGrade) ? (saved.grade as ThcsGrade) : def.grade,
    textbook: validBooks.includes(saved.textbook as TextbookSeries)
      ? (saved.textbook as TextbookSeries)
      : def.textbook,
    aiMode: validModes.includes(saved.aiMode as AiTutorMode)
      ? (saved.aiMode as AiTutorMode)
      : def.aiMode,
  };
}

export function saveStudyMemory(next: Max10StudyMemory): void {
  writeJson(STORAGE_KEY_STUDY_MEMORY, next);
  window.dispatchEvent(new CustomEvent(STUDY_MEMORY_UPDATED_EVENT, { detail: next }));
}

export function buildStudyMemoryDirective(memory: Max10StudyMemory): string {
  const modePrompt =
    memory.aiMode === 'deepthink'
      ? [
          '[CHẾ ĐỘ: Max10 DeepThink — Suy luận sâu từng bước]',
          'Bắt đầu câu trả lời bằng đúng tiêu đề "## Quá trình suy luận từng bước..." trình bày phân tích logic, giả thiết, lựa chọn công thức và kiểm tra điều kiện. Sau đó mới trình bày phần "## Lời giải chính thức".',
        ].join('\n')
      : memory.aiMode === 'literature'
      ? [
          '[CHẾ ĐỘ: Max10 Văn Chương — Phân tích sâu sắc, giàu cảm xúc]',
          'Viết bằng giọng văn mượt mà, sâu sắc, giàu hình ảnh như cây bút chuyên Ngữ văn; phân tích nghệ thuật, ý nghĩa, dẫn chứng và dàn ý chuẩn điểm 9-10.',
        ].join('\n')
      : [
          '[CHẾ ĐỘ: Max10 Fast — Nhanh, gọn, chính xác]',
          'Trả lời súc tích, rõ từng bước, dễ hiểu ngay lập tức.',
        ].join('\n');

  return [
    `[Max10 Memory · Chuẩn GDPT 2018] Học sinh: ${memory.grade} · Bộ sách: ${memory.textbook}.`,
    modePrompt,
    'Cấu trúc chuẩn Điểm 10: Luôn kết thúc lời giải bài tập/kiến thức bằng 2 mục ngắn gọn rõ ràng: "### ⚠️ Cảnh báo bẫy đề thi" và "### 🎯 Thử thách luyện tập tương tự".',
    'Nếu học sinh yêu cầu vẽ sơ đồ tư duy, thí nghiệm Lý/Hóa/Sinh hoặc hình học, hãy xuất kèm khối mã ```svg ... ``` sắc nét bằng tiếng Việt.',
    '',
  ].join('\n');
}

export async function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function getConfiguredAdminSha256Hash(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_ADMIN_SHA256_HASH);
    if (saved && /^[a-f0-9]{64}$/i.test(saved.trim())) {
      return saved.trim().toLowerCase();
    }
  } catch {}
  if (DEFAULT_ADMIN_SHA256_HASH && /^[a-f0-9]{64}$/i.test(DEFAULT_ADMIN_SHA256_HASH)) {
    return DEFAULT_ADMIN_SHA256_HASH.toLowerCase();
  }
  return '';
}

export function saveAdminSha256Hash(hexHash: string): void {
  const clean = hexHash.trim().toLowerCase();
  if (/^[a-f0-9]{64}$/.test(clean)) {
    try {
      localStorage.setItem(STORAGE_KEY_ADMIN_SHA256_HASH, clean);
    } catch {}
  }
}

export function exportSvgMarkupToPng(svgMarkup: string, fileName = 'max10-so-do.png'): boolean {
  try {
    const cleaned = svgMarkup
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
      .replace(/\s+on[a-zA-Z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}`;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1000;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const ratio = Math.min(canvas.width / Math.max(1, img.width), canvas.height / Math.max(1, img.height));
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      const dx = (canvas.width - dw) / 2;
      const dy = (canvas.height - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    img.src = dataUrl;
    return true;
  } catch {
    return false;
  }
}
