export function isSvgImageUrl(url?: string | null): boolean {
  if (!url) return false;
  const lower = url.toLowerCase().trim();
  return lower.startsWith('data:image/svg+xml') || /\.svg(\?.*)?$/i.test(lower);
}

function sanitizeDownloadFilename(rawName: string): string {
  const cleaned = (rawName || 'max10-ai')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'max10-ai';
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const blobUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
}

async function rasterizeSvgUrlToPngBlob(svgUrl: string, scale = 2): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const baseW = img.naturalWidth || 960;
        const baseH = img.naturalHeight || 640;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(400, Math.round(baseW * scale));
        canvas.height = Math.max(300, Math.round(baseH * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas PNG export failed'));
          },
          'image/png',
          1
        );
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('SVG image failed to load'));
    img.src = svgUrl;
  });
}

export function toProxySafeUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (typeof window !== 'undefined' && parsed.origin !== window.location.origin) {
        return `/api/proxy-image?url=${encodeURIComponent(trimmed)}`;
      }
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export async function downloadMediaImage(
  url: string,
  rawFilename: string,
  format: 'auto' | 'png' | 'svg' = 'auto'
): Promise<void> {
  if (!url) return;
  const baseName = sanitizeDownloadFilename(rawFilename);
  const safeFetchUrl = toProxySafeUrl(url);
  const isSvg = isSvgImageUrl(url);

  if (isSvg) {
    if (format === 'svg') {
      try {
        const res = await fetch(safeFetchUrl);
        if (!res.ok) throw new Error('fetch failed');
        const blob = await res.blob();
        triggerBlobDownload(blob, `${baseName}.svg`);
        return;
      } catch {
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
    }

    try {
      const pngBlob = await rasterizeSvgUrlToPngBlob(safeFetchUrl, 2);
      triggerBlobDownload(pngBlob, `${baseName}.png`);
      return;
    } catch {
      try {
        const res = await fetch(safeFetchUrl);
        if (!res.ok) throw new Error('fetch failed');
        const svgBlob = await res.blob();
        triggerBlobDownload(svgBlob, `${baseName}.svg`);
        return;
      } catch {
        const a = document.createElement('a');
        a.href = url;
        a.download = `${baseName}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }
    }
  }

  try {
    const res = await fetch(safeFetchUrl);
    if (!res.ok) throw new Error('fetch failed');
    const blob = await res.blob();
    const mime = (blob.type || '').toLowerCase();
    const ext = mime.includes('png') ? 'png' : mime.includes('webp') ? 'webp' : 'jpg';
    triggerBlobDownload(blob, `${baseName}.${ext}`);
  } catch {
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}
