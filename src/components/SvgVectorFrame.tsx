import React, { useMemo } from 'react';

/**
 * Strictly sanitizes SVG markup on the client side before inline rendering.
 * Strips dangerous tags (<script>, <foreignObject>, <iframe>, <object>, <embed>,
 * <applet>, <link>, <meta>), inline event handlers (on*), unsafe URIs, and
 * namespaces internal SVG IDs so multiple inline SVGs on the same page never collide.
 */
export function sanitizeClientSvgMarkup(
  rawSvg: string,
  instancePrefix = 'svg'
): string {
  if (!rawSvg || typeof rawSvg !== 'string') return '';

  let cleaned = rawSvg
    .replace(/```(?:svg|xml|html)?/gi, '')
    .replace(/```/g, '')
    .trim();

  const match = cleaned.match(/<svg[\s\S]*?<\/svg>/i);
  if (match) {
    cleaned = match[0];
  } else {
    const startIdx = cleaned.search(/<svg\b/i);
    if (startIdx === -1) return '';
    cleaned = `${cleaned.slice(startIdx).replace(/<[^>]*$/, '').trim()}\n</svg>`;
  }

  // Strip dangerous elements completely
  cleaned = cleaned
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<script[^>]*\/>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?<\/embed>/gi, '')
    .replace(/<applet[\s\S]*?<\/applet>/gi, '')
    .replace(/<link[^>]*>/gi, '')
    .replace(/<meta[^>]*>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, (block) =>
      block.replace(/@import[^;]*;/gi, '').replace(/url\(\s*['"]?\s*(?:javascript:|https?:\/\/|\/\/)[^)]*\)/gi, 'none')
    );

  // Strip inline JS event handlers
  cleaned = cleaned.replace(
    /\s+on[a-zA-Z0-9_-]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ''
  );

  // Strip unsafe URIs (javascript:, vbscript:, data:text/html, external URLs)
  cleaned = cleaned.replace(
    /\s+(?:xlink:)?(?:href|src)\s*=\s*(?:"\s*(?:javascript:|vbscript:|data:text\/html|https?:\/\/|\/\/)[^"]*"|'\s*(?:javascript:|vbscript:|data:text\/html|https?:\/\/|\/\/)[^']*')/gi,
    ''
  );
  cleaned = cleaned.replace(
    /url\(\s*['"]?\s*(?:javascript:|vbscript:|data:text\/html|https?:\/\/|\/\/)[^)]*\)/gi,
    'none'
  );

  // Ensure opening <svg> scales crisply inside its container
  const openTagMatch = cleaned.match(/^<svg([^>]*)>/i);
  if (!openTagMatch) return '';
  let attrs = openTagMatch[1] || '';

  if (!/\bxmlns\s*=/i.test(attrs)) {
    attrs += ' xmlns="http://www.w3.org/2000/svg"';
  }
  if (!/\bviewBox\s*=/i.test(attrs)) {
    const wMatch = attrs.match(/\bwidth\s*=\s*["'](\d+(?:\.\d+)?)["']/i);
    const hMatch = attrs.match(/\bheight\s*=\s*["'](\d+(?:\.\d+)?)["']/i);
    const w = wMatch ? wMatch[1] : '1200';
    const h = hMatch ? hMatch[1] : '900';
    attrs += ` viewBox="0 0 ${w} ${h}"`;
  }
  if (!/\bpreserveAspectRatio\s*=/i.test(attrs)) {
    attrs += ' preserveAspectRatio="xMidYMid meet"';
  }

  // Strip rigid pixel width/height attributes for fluid responsive inline rendering
  attrs = attrs
    .replace(/\s+\bwidth\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/\s+\bheight\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/\s+\bstyle\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');

  cleaned = cleaned.replace(
    /^<svg[^>]*>/i,
    `<svg${attrs} style="display:block;width:100%;height:auto;max-height:100%;">`
  );

  // Namespace internal IDs so gradients/filters/clips never collide across messages
  const safePrefix = instancePrefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'svg';
  const idMap = new Map<string, string>();
  const idRegex = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
  let idMatch: RegExpExecArray | null;
  while ((idMatch = idRegex.exec(cleaned)) !== null) {
    const orig = idMatch[1] || idMatch[2];
    if (orig && !orig.startsWith(`${safePrefix}_`)) {
      idMap.set(orig, `${safePrefix}_${orig}`);
    }
  }
  idMap.forEach((nextId, origId) => {
    const escaped = origId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(
      new RegExp(`\\bid\\s*=\\s*"${escaped}"`, 'g'),
      `id="${nextId}"`
    );
    cleaned = cleaned.replace(
      new RegExp(`\\bid\\s*=\\s*'${escaped}'`, 'g'),
      `id='${nextId}'`
    );
    cleaned = cleaned.replace(
      new RegExp(`url\\(#${escaped}\\)`, 'g'),
      `url(#${nextId})`
    );
    cleaned = cleaned.replace(
      new RegExp(`((?:xlink:)?href\\s*=\\s*["'])#${escaped}(["'])`, 'g'),
      `$1#${nextId}$2`
    );
  });

  // Escape stray ampersands
  cleaned = cleaned.replace(
    /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g,
    '&amp;'
  );

  return cleaned;
}

/**
 * Extracts raw SVG XML markup from either an explicit svgMarkup string or a
 * data:image/svg+xml URL.
 */
export function extractSvgMarkup(svgMarkup?: string | null, imageUrl?: string | null): string {
  if (svgMarkup && /<svg\b/i.test(svgMarkup)) {
    return svgMarkup;
  }
  if (!imageUrl) return '';
  const trimmed = imageUrl.trim();
  const utf8Prefix = 'data:image/svg+xml;charset=utf-8,';
  const plainPrefix = 'data:image/svg+xml,';
  const b64Prefix = 'data:image/svg+xml;base64,';

  try {
    if (trimmed.toLowerCase().startsWith(utf8Prefix)) {
      return decodeURIComponent(trimmed.slice(utf8Prefix.length));
    }
    if (trimmed.toLowerCase().startsWith(plainPrefix)) {
      return decodeURIComponent(trimmed.slice(plainPrefix.length));
    }
    if (trimmed.toLowerCase().startsWith(b64Prefix)) {
      const bin = atob(trimmed.slice(b64Prefix.length));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }
  } catch {
    return '';
  }
  return '';
}

/**
 * Converts raw SVG markup directly to a high-resolution PNG file download via
 * HTML5 <canvas>. Always draws onto a crisp white background so diagrams and
 * transparent vectors look great when opened or printed.
 */
export async function exportSvgToHighResPng(
  svgMarkup: string,
  fileName = 'max10-vector.png',
  targetMaxEdge = 1800
): Promise<boolean> {
  const sanitized = sanitizeClientSvgMarkup(svgMarkup, 'export');
  if (!sanitized) return false;

  // Determine natural aspect ratio from viewBox
  let naturalW = 1200;
  let naturalH = 900;
  const vbMatch = sanitized.match(/\bviewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (vbMatch) {
    const parsedW = parseFloat(vbMatch[1]);
    const parsedH = parseFloat(vbMatch[2]);
    if (parsedW > 0 && parsedH > 0) {
      naturalW = parsedW;
      naturalH = parsedH;
    }
  }

  const scale = Math.max(1, targetMaxEdge / Math.max(naturalW, naturalH));
  const canvasW = Math.round(naturalW * scale);
  const canvasH = Math.round(naturalH * scale);

  // Build explicit pixel-sized SVG for reliable cross-browser canvas rasterization
  const sizedSvg = sanitized.replace(
    /^<svg([^>]*)>/i,
    (_m, rawAttrs: string) => {
      const cleanedAttrs = rawAttrs
        .replace(/\s+\bwidth\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
        .replace(/\s+\bheight\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
        .replace(/\s+\bstyle\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
      return `<svg${cleanedAttrs} width="${canvasW}" height="${canvasH}">`;
    }
  );

  const svgBlob = new Blob([sizedSvg], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('SVG canvas decode failed'));
      el.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.drawImage(img, 0, 0, canvasW, canvasH);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1)
    );
    if (!pngBlob) return false;

    const dlUrl = URL.createObjectURL(pngBlob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
    return true;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

interface SvgVectorFrameProps {
  svgMarkup: string;
  instanceId: string;
  title?: string;
  onClick?: () => void;
  className?: string;
}

export const SvgVectorFrame: React.FC<SvgVectorFrameProps> = ({
  svgMarkup,
  instanceId,
  title,
  onClick,
  className = '',
}) => {
  const safeSvg = useMemo(
    () => sanitizeClientSvgMarkup(svgMarkup, instanceId),
    [svgMarkup, instanceId]
  );

  if (!safeSvg) return null;

  return (
    <div
      role={onClick ? 'button' : 'img'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={title || 'Hình minh họa Vector SVG Max10 AI'}
      title={title}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`w-full overflow-hidden rounded-xl bg-white flex items-center justify-center ${
        onClick ? 'cursor-zoom-in' : ''
      } ${className}`}
      dangerouslySetInnerHTML={{ __html: safeSvg }}
    />
  );
};
