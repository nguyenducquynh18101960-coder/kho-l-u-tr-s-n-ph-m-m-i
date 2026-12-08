export interface PhotoEditRecipe {
  brightness?: number;
  contrast?: number;
  saturate?: number;
  sepia?: number;
  grayscale?: number;
  hueRotate?: number;
  blur?: number;
  vignette?: number;
  tintColor?: string;
  tintOpacity?: number;
  rotation?: 0 | 90 | 180 | 270;
  flipHorizontal?: boolean;
  cropRatio?: 'original' | '1:1' | '16:9' | '9:16' | '4:3';
  frameStyle?: 'none' | 'clean_white' | 'golden' | 'neon_emerald' | 'polaroid';
  captionText?: string;
  captionPosition?: 'top' | 'bottom';
  captionColor?: string;
  stickers?: Array<'sparkles' | 'stars' | 'hearts' | 'sun_glow' | 'confetti'>;
  summaryVi?: string;
}

export const DEFAULT_PHOTO_EDIT_RECIPE: Required<
  Pick<
    PhotoEditRecipe,
    | 'brightness'
    | 'contrast'
    | 'saturate'
    | 'sepia'
    | 'grayscale'
    | 'hueRotate'
    | 'blur'
    | 'vignette'
    | 'tintColor'
    | 'tintOpacity'
    | 'rotation'
    | 'flipHorizontal'
    | 'cropRatio'
    | 'frameStyle'
    | 'captionText'
    | 'captionPosition'
    | 'captionColor'
  >
> & { stickers: NonNullable<PhotoEditRecipe['stickers']> } = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  sepia: 0,
  grayscale: 0,
  hueRotate: 0,
  blur: 0,
  vignette: 0,
  tintColor: '',
  tintOpacity: 0,
  rotation: 0,
  flipHorizontal: false,
  cropRatio: 'original',
  frameStyle: 'none',
  captionText: '',
  captionPosition: 'bottom',
  captionColor: '#ffffff',
  stickers: [],
};

function drawStickerDecorations(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stickers: string[]
) {
  if (!stickers || stickers.length === 0) return;
  const minDim = Math.min(w, h);

  if (stickers.includes('sun_glow')) {
    const grad = ctx.createRadialGradient(w * 0.16, h * 0.16, 4, w * 0.16, h * 0.16, minDim * 0.45);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.48)');
    grad.addColorStop(0.5, 'rgba(251, 146, 60, 0.18)');
    grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  if (stickers.includes('sparkles') || stickers.includes('stars')) {
    const pts = [
      [0.12, 0.15, 0.032],
      [0.86, 0.18, 0.036],
      [0.82, 0.78, 0.028],
      [0.15, 0.8, 0.025],
      [0.5, 0.1, 0.022],
    ];
    ctx.save();
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = 'rgba(253, 224, 71, 0.85)';
    ctx.shadowBlur = 12;
    for (const [px, py, sr] of pts) {
      const cx = w * px;
      const cy = h * py;
      const r = minDim * sr;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      ctx.fill();
    }
    ctx.restore();
  }

  if (stickers.includes('confetti')) {
    const colors = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa'];
    for (let i = 0; i < 24; i++) {
      const x = ((i * 137) % 92 + 4) * 0.01 * w;
      const y = ((i * 73) % 88 + 4) * 0.01 * h;
      ctx.save();
      ctx.fillStyle = colors[i % colors.length];
      ctx.translate(x, y);
      ctx.rotate((i * 25 * Math.PI) / 180);
      ctx.fillRect(-minDim * 0.012, -minDim * 0.005, minDim * 0.024, minDim * 0.01);
      ctx.restore();
    }
  }

  if (stickers.includes('hearts')) {
    ctx.save();
    ctx.fillStyle = 'rgba(244, 63, 94, 0.88)';
    const spots = [
      [0.14, 0.18],
      [0.86, 0.2],
    ];
    for (const [px, py] of spots) {
      const cx = w * px;
      const cy = h * py;
      const s = minDim * 0.025;
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.8);
      ctx.bezierCurveTo(cx - s * 1.4, cy - s * 0.2, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.4);
      ctx.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.4, cy - s * 0.2, cx, cy + s * 0.8);
      ctx.fill();
    }
    ctx.restore();
  }
}

function toCorsSafeImageUrl(url: string): string {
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

export async function applyPhotoEditToDataUrl(
  sourceUrl: string,
  recipe: PhotoEditRecipe
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const merged = { ...DEFAULT_PHOTO_EDIT_RECIPE, ...recipe };
        const natW = img.naturalWidth || img.width || 1024;
        const natH = img.naturalHeight || img.height || 1024;
        const rot = merged.rotation === 90 || merged.rotation === 180 || merged.rotation === 270 ? merged.rotation : 0;
        const rotatedW = rot === 90 || rot === 270 ? natH : natW;
        const rotatedH = rot === 90 || rot === 270 ? natW : natH;

        // Determine crop ratio
        let targetW = rotatedW;
        let targetH = rotatedH;
        const ratioMap: Record<string, number> = {
          '1:1': 1,
          '16:9': 16 / 9,
          '9:16': 9 / 16,
          '4:3': 4 / 3,
        };
        if (merged.cropRatio && merged.cropRatio !== 'original' && ratioMap[merged.cropRatio]) {
          const desired = ratioMap[merged.cropRatio];
          const current = rotatedW / rotatedH;
          if (current > desired) {
            targetW = Math.round(rotatedH * desired);
          } else {
            targetH = Math.round(rotatedW / desired);
          }
        }

        // Cap max output dimension at 1440px for crisp quality + fast export
        const maxSide = 1440;
        const scale = Math.min(1, maxSide / Math.max(targetW, targetH));
        const outW = Math.max(160, Math.round(targetW * scale));
        const outH = Math.max(160, Math.round(targetH * scale));

        const framePad =
          merged.frameStyle === 'polaroid'
            ? Math.round(Math.min(outW, outH) * 0.045)
            : merged.frameStyle && merged.frameStyle !== 'none'
            ? Math.round(Math.min(outW, outH) * 0.03)
            : 0;
        const bottomExtra = merged.frameStyle === 'polaroid' ? Math.round(outH * 0.12) : framePad;

        const canvas = document.createElement('canvas');
        canvas.width = outW + framePad * 2;
        canvas.height = outH + framePad + bottomExtra;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }

        // Draw frame background if enabled
        if (merged.frameStyle === 'clean_white' || merged.frameStyle === 'polaroid') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (merged.frameStyle === 'golden') {
          const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          g.addColorStop(0, '#f59e0b');
          g.addColorStop(0.5, '#fef08a');
          g.addColorStop(1, '#d97706');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (merged.frameStyle === 'neon_emerald') {
          const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          g.addColorStop(0, '#059669');
          g.addColorStop(1, '#0284c7');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // Clip image region
        ctx.save();
        ctx.beginPath();
        ctx.rect(framePad, framePad, outW, outH);
        ctx.clip();

        // Filter string
        const filters = [
          `brightness(${Math.max(40, Math.min(200, merged.brightness))}%)`,
          `contrast(${Math.max(40, Math.min(200, merged.contrast))}%)`,
          `saturate(${Math.max(0, Math.min(250, merged.saturate))}%)`,
          `sepia(${Math.max(0, Math.min(100, merged.sepia))}%)`,
          `grayscale(${Math.max(0, Math.min(100, merged.grayscale))}%)`,
          `hue-rotate(${Math.max(-180, Math.min(180, merged.hueRotate))}deg)`,
          ...(merged.blur > 0 ? [`blur(${Math.min(8, merged.blur)}px)`] : []),
        ].join(' ');
        ctx.filter = filters;

        const centerX = framePad + outW / 2;
        const centerY = framePad + outH / 2;
        ctx.translate(centerX, centerY);
        if (rot) ctx.rotate((rot * Math.PI) / 180);
        if (merged.flipHorizontal) ctx.scale(-1, 1);

        const drawW = natW * scale;
        const drawH = natH * scale;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();

        // Color tint overlay
        if (merged.tintColor && merged.tintOpacity > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(0.45, merged.tintOpacity));
          ctx.fillStyle = merged.tintColor;
          ctx.fillRect(framePad, framePad, outW, outH);
          ctx.restore();
        }

        // Vignette
        if (merged.vignette > 0) {
          ctx.save();
          const rad = Math.max(outW, outH) * 0.7;
          const vg = ctx.createRadialGradient(
            framePad + outW / 2,
            framePad + outH / 2,
            rad * 0.35,
            framePad + outW / 2,
            framePad + outH / 2,
            rad
          );
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(1, `rgba(0,0,0,${Math.max(0, Math.min(0.8, merged.vignette))})`);
          ctx.fillStyle = vg;
          ctx.fillRect(framePad, framePad, outW, outH);
          ctx.restore();
        }

        // Decorative stickers
        drawStickerDecorations(ctx, canvas.width, canvas.height, merged.stickers || []);

        // Caption overlay
        if (merged.captionText && merged.captionText.trim()) {
          const text = merged.captionText.trim().slice(0, 64);
          const fontSize = Math.max(18, Math.round(outW * 0.044));
          ctx.save();
          ctx.font = `800 ${fontSize}px 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const isPolaroidBottom = merged.frameStyle === 'polaroid' && merged.captionPosition !== 'top';
          const textY = isPolaroidBottom
            ? framePad + outH + bottomExtra * 0.52
            : merged.captionPosition === 'top'
            ? framePad + Math.max(36, outH * 0.085)
            : framePad + outH - Math.max(36, outH * 0.085);

          if (!isPolaroidBottom) {
            const padX = fontSize * 0.9;
            const metrics = ctx.measureText(text);
            const boxW = Math.min(outW * 0.92, metrics.width + padX * 2);
            const boxH = fontSize * 1.85;
            const bx = canvas.width / 2 - boxW / 2;
            const by = textY - boxH / 2;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
              ctx.roundRect(bx, by, boxW, boxH, 16);
            } else {
              const r = 16;
              ctx.moveTo(bx + r, by);
              ctx.lineTo(bx + boxW - r, by);
              ctx.quadraticCurveTo(bx + boxW, by, bx + boxW, by + r);
              ctx.lineTo(bx + boxW, by + boxH - r);
              ctx.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - r, by + boxH);
              ctx.lineTo(bx + r, by + boxH);
              ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
              ctx.lineTo(bx, by + r);
              ctx.quadraticCurveTo(bx, by, bx + r, by);
              ctx.closePath();
            }
            ctx.fill();
            ctx.fillStyle = merged.captionColor || '#ffffff';
          } else {
            ctx.fillStyle = '#0f172a';
          }
          ctx.fillText(text, canvas.width / 2, textY, outW * 0.88);
          ctx.restore();
        }

        resolve(canvas.toDataURL('image/png', 0.95));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Không thể tải ảnh nguồn để chỉnh sửa.'));
    img.src = toCorsSafeImageUrl(sourceUrl);
  });
}
