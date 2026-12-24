import type { SocialFeedPost } from '../data/tiktokHubStore';

export const MAX_MEDIA_SIZE_BYTES = 200 * 1024 * 1024; // 200MB
export const MAX_MEDIA_SIZE_MB = 200;

const DB_NAME = 'max10_media_db';
const DB_VERSION = 1;
const STORE_MEDIA = 'media_blobs';
const STORE_POSTS = 'local_posts';

const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
const ALLOWED_VIDEO_EXTS = new Set(['mp4', 'mov', 'webm']);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v']);

export interface StoredMediaRecord {
  id: string;
  kind: 'image' | 'video';
  blob: Blob;
  mimeType: string;
  fileName: string;
  sizeBytes: number;
  createdAt: number;
}

export function formatBytesVi(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function getFileExtension(name: string): string {
  const parts = name.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

export function validateMediaFile(
  file: File,
  expectedMode: 'image' | 'video'
): { ok: true; kind: 'image' | 'video' } | { ok: false; error: string } {
  const ext = getFileExtension(file.name);
  const mime = (file.type || '').toLowerCase();

  const isImage = ALLOWED_IMAGE_MIMES.has(mime) || ALLOWED_IMAGE_EXTS.has(ext);
  const isVideo = ALLOWED_VIDEO_MIMES.has(mime) || ALLOWED_VIDEO_EXTS.has(ext);

  if (expectedMode === 'image' && !isImage) {
    return {
      ok: false,
      error: 'Định dạng ảnh chưa hỗ trợ. Vui lòng chọn JPG, PNG, WEBP hoặc GIF.',
    };
  }
  if (expectedMode === 'video' && !isVideo) {
    return {
      ok: false,
      error: 'Định dạng video chưa hỗ trợ. Vui lòng chọn MP4, MOV hoặc WEBM.',
    };
  }
  if (!isImage && !isVideo) {
    return {
      ok: false,
      error: 'Định dạng tệp không hợp lệ. Chỉ hỗ trợ ảnh (JPG, PNG, WEBP, GIF) hoặc video (MP4, MOV, WEBM).',
    };
  }

  if (file.size > MAX_MEDIA_SIZE_BYTES) {
    return {
      ok: false,
      error: `Tệp vượt quá giới hạn ${MAX_MEDIA_SIZE_MB}MB (kích thước hiện tại: ${formatBytesVi(file.size)}). Vui lòng chọn tệp nhẹ hơn.`,
    };
  }

  return { ok: true, kind: isVideo ? 'video' : 'image' };
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openMediaDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Trình duyệt không hỗ trợ IndexedDB.'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        db.createObjectStore(STORE_MEDIA, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_POSTS)) {
        db.createObjectStore(STORE_POSTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Không thể mở bộ nhớ IndexedDB.'));
    };
  });

  return dbPromise;
}

export async function compressImageBlobIfNeeded(
  blob: Blob,
  options: {
    fileName?: string;
    filterCss?: string;
    overlayText?: string;
    overlayColor?: string;
    maxDimension?: number;
    quality?: number;
  } = {}
): Promise<{ blob: Blob; compressed: boolean; originalSize: number; finalSize: number }> {
  const originalSize = blob.size;
  const mime = (blob.type || '').toLowerCase();
  const ext = options.fileName ? getFileExtension(options.fileName) : '';
  const isGif = mime === 'image/gif' || ext === 'gif';
  const hasFilter = Boolean(options.filterCss && options.filterCss !== 'none');
  const hasOverlay = Boolean(options.overlayText && options.overlayText.trim());

  // Preserve animated GIFs untouched unless user isn't baking anything
  if (isGif) {
    return { blob, compressed: false, originalSize, finalSize: originalSize };
  }

  // Only compress/redraw when image is large (> 1.5MB) or needs filter/overlay baked in
  const needsCompress = originalSize > 1.5 * 1024 * 1024 || hasFilter || hasOverlay;
  if (!needsCompress) {
    return { blob, compressed: false, originalSize, finalSize: originalSize };
  }

  const maxDim = options.maxDimension ?? 1600;
  const quality = options.quality ?? 0.84;
  const tempUrl = URL.createObjectURL(blob);

  try {
    const resultBlob = await new Promise<Blob | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(null);

        if (hasFilter && options.filterCss) {
          ctx.filter = options.filterCss;
        }
        ctx.drawImage(img, 0, 0, width, height);

        if (hasOverlay && options.overlayText) {
          ctx.filter = 'none';
          const fontSize = Math.max(24, Math.round(width * 0.055));
          ctx.font = `800 ${fontSize}px sans-serif`;
          ctx.textAlign = 'center';
          const y = Math.round(height * 0.16);
          ctx.fillStyle = 'rgba(0,0,0,0.58)';
          ctx.fillRect(width * 0.08, y - fontSize, width * 0.84, fontSize * 1.45);
          ctx.fillStyle = options.overlayColor || '#00f59b';
          ctx.fillText(options.overlayText.trim(), width / 2, y + fontSize * 0.08, width * 0.8);
        }

        const targetMime = mime === 'image/png' && !hasFilter && !hasOverlay ? 'image/webp' : 'image/jpeg';
        canvas.toBlob(
          (out) => resolve(out),
          targetMime,
          quality
        );
      };
      img.onerror = () => resolve(null);
      img.src = tempUrl;
    });

    if (!resultBlob) {
      return { blob, compressed: false, originalSize, finalSize: originalSize };
    }

    // If we didn't bake edits and compressed blob ended up larger, keep original
    if (!hasFilter && !hasOverlay && resultBlob.size >= originalSize) {
      return { blob, compressed: false, originalSize, finalSize: originalSize };
    }

    return {
      blob: resultBlob,
      compressed: resultBlob.size < originalSize,
      originalSize,
      finalSize: resultBlob.size,
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export function createMediaId(kind: 'image' | 'video'): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `media-${kind}-${Date.now()}-${rand}`;
}

export async function saveMediaBlobToIndexedDb(
  params: {
    id?: string;
    kind: 'image' | 'video';
    blob: Blob;
    fileName?: string;
  },
  onProgress?: (percent: number) => void
): Promise<StoredMediaRecord> {
  const id = params.id || createMediaId(params.kind);
  const record: StoredMediaRecord = {
    id,
    kind: params.kind,
    blob: params.blob,
    mimeType: params.blob.type || (params.kind === 'video' ? 'video/mp4' : 'image/jpeg'),
    fileName: params.fileName || `${params.kind}-${Date.now()}`,
    sizeBytes: params.blob.size,
    createdAt: Date.now(),
  };

  onProgress?.(5);

  const db = await openMediaDb();
  onProgress?.(18);

  // Smooth incremental progress while IndexedDB commits large binary Blobs without duplicating RAM
  let currentPct = 18;
  const estDurationMs = Math.min(4000, Math.max(250, (params.blob.size / (1024 * 1024)) * 28));
  const stepMs = 80;
  const stepInc = Math.max(2, (74 / Math.max(1, estDurationMs / stepMs)));
  const timer = window.setInterval(() => {
    currentPct = Math.min(92, currentPct + stepInc);
    onProgress?.(Math.round(currentPct));
  }, stepMs);

  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, 'readwrite');
      const store = tx.objectStore(STORE_MEDIA);
      const req = store.put(record);
      req.onerror = () => reject(req.error || new Error('Lỗi ghi tệp vào IndexedDB.'));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Giao dịch IndexedDB thất bại.'));
      tx.onabort = () => reject(tx.error || new Error('Đã hủy lưu tệp vào IndexedDB.'));
    });

    // Warm the Blob URL cache right away so immediate playback is instantaneous
    cacheBlobUrl(record.id, record.blob);
    onProgress?.(100);
    return record;
  } finally {
    window.clearInterval(timer);
  }
}

export async function getMediaRecordFromIndexedDb(id: string): Promise<StoredMediaRecord | null> {
  if (!id) return null;
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEDIA, 'readonly');
    const store = tx.objectStore(STORE_MEDIA);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as StoredMediaRecord) || null);
    req.onerror = () => reject(req.error || new Error('Không đọc được tệp từ IndexedDB.'));
  });
}

export async function deleteMediaBlobFromIndexedDb(id: string): Promise<void> {
  if (!id) return;
  revokeMediaBlobUrl(id, true);
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MEDIA, 'readwrite');
    tx.objectStore(STORE_MEDIA).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveLocalMediaPostToIndexedDb(post: SocialFeedPost): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_POSTS, 'readwrite');
    tx.objectStore(STORE_POSTS).put(post);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function updateLocalMediaPostInIndexedDb(
  postId: string,
  updater: (post: SocialFeedPost) => SocialFeedPost
): Promise<void> {
  if (!postId) return;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_POSTS, 'readwrite');
      const store = tx.objectStore(STORE_POSTS);
      const getReq = store.get(postId);
      getReq.onsuccess = () => {
        const existing = getReq.result as SocialFeedPost | undefined;
        if (!existing) return resolve();
        store.put(updater(existing));
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

export async function loadLocalMediaPostsFromIndexedDb(): Promise<SocialFeedPost[]> {
  try {
    const db = await openMediaDb();
    return await new Promise<SocialFeedPost[]>((resolve) => {
      const tx = db.transaction(STORE_POSTS, 'readonly');
      const req = tx.objectStore(STORE_POSTS).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as SocialFeedPost[]) : [];
        rows.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt - a.createdAt);
        resolve(rows);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteLocalMediaPostFromIndexedDb(postId: string): Promise<void> {
  try {
    const db = await openMediaDb();
    let mediaId: string | undefined;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_POSTS, 'readwrite');
      const store = tx.objectStore(STORE_POSTS);
      const getReq = store.get(postId);
      getReq.onsuccess = () => {
        const existing = getReq.result as SocialFeedPost | undefined;
        mediaId = existing?.mediaId;
        store.delete(postId);
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    if (mediaId) {
      await deleteMediaBlobFromIndexedDb(mediaId);
    }
  } catch {}
}

// ============================================================================
// Ref-Counted LRU Blob URL Cache (Prevents RAM bloat when scrolling huge videos)
// ============================================================================

interface CachedBlobEntry {
  url: string;
  refs: number;
  lastUsed: number;
}

const blobUrlCache = new Map<string, CachedBlobEntry>();
const pendingUrlLoads = new Map<string, Promise<string | null>>();
const MAX_IDLE_CACHED_URLS = 16;

function evictIdleBlobUrls(): void {
  const idleEntries: Array<[string, CachedBlobEntry]> = [];
  for (const [key, entry] of blobUrlCache.entries()) {
    if (entry.refs <= 0) idleEntries.push([key, entry]);
  }
  if (idleEntries.length <= MAX_IDLE_CACHED_URLS) return;

  idleEntries.sort((a, b) => a[1].lastUsed - b[1].lastUsed);
  const toEvict = idleEntries.slice(0, idleEntries.length - MAX_IDLE_CACHED_URLS);
  for (const [key, entry] of toEvict) {
    URL.revokeObjectURL(entry.url);
    blobUrlCache.delete(key);
  }
}

function cacheBlobUrl(id: string, blob: Blob): string {
  const existing = blobUrlCache.get(id);
  if (existing) {
    existing.lastUsed = Date.now();
    return existing.url;
  }
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(id, { url, refs: 0, lastUsed: Date.now() });
  evictIdleBlobUrls();
  return url;
}

export async function acquireMediaBlobUrl(id: string): Promise<string | null> {
  if (!id) return null;
  const cached = blobUrlCache.get(id);
  if (cached) {
    cached.refs += 1;
    cached.lastUsed = Date.now();
    return cached.url;
  }

  let loader = pendingUrlLoads.get(id);
  if (!loader) {
    loader = getMediaRecordFromIndexedDb(id)
      .then((rec) => {
        if (!rec?.blob) return null;
        return cacheBlobUrl(id, rec.blob);
      })
      .catch(() => null)
      .finally(() => {
        pendingUrlLoads.delete(id);
      });
    pendingUrlLoads.set(id, loader);
  }

  const url = await loader;
  if (!url) return null;
  const entry = blobUrlCache.get(id);
  if (entry) {
    entry.refs += 1;
    entry.lastUsed = Date.now();
  }
  return url;
}

export function releaseMediaBlobUrl(id: string): void {
  const entry = blobUrlCache.get(id);
  if (!entry) return;
  entry.refs = Math.max(0, entry.refs - 1);
  entry.lastUsed = Date.now();
  evictIdleBlobUrls();
}

export function revokeMediaBlobUrl(id: string, force = false): void {
  const entry = blobUrlCache.get(id);
  if (!entry) return;
  if (force || entry.refs <= 0) {
    URL.revokeObjectURL(entry.url);
    blobUrlCache.delete(id);
  }
}

export async function getStorageUsageEstimate(): Promise<{ usageBytes: number; quotaBytes: number } | null> {
  if (!navigator.storage?.estimate) return null;
  try {
    const est = await navigator.storage.estimate();
    return {
      usageBytes: est.usage || 0,
      quotaBytes: est.quota || 0,
    };
  } catch {
    return null;
  }
}
