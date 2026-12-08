import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Brush,
  PenTool,
  Droplets,
  Sparkles,
  Eraser,
  PaintBucket,
  Pipette,
  Layers,
  Undo2,
  Redo2,
  Download,
  Trash2,
  Eye,
  EyeOff,
  Plus,
  Grid,
  FlipHorizontal2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Wand2,
  X,
  Check,
  Loader2,
  Pencil,
  Wind,
  ArrowDownToLine,
  Hand,
  User,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { downloadMediaImage } from '../../utils/downloadImage';

export type ProcreateBrushId =
  | 'pencil'
  | 'ink'
  | 'oil'
  | 'watercolor'
  | 'airbrush'
  | 'glow'
  | 'eraser'
  | 'fill'
  | 'eyedropper';

export type CanvasRatioId = '1:1' | '4:3' | '16:9' | '3:4';
export type LayerBlendMode = 'source-over' | 'multiply' | 'screen' | 'overlay';

interface CanvasLayerMeta {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  blendMode: LayerBlendMode;
  thumbUrl?: string;
}

interface HistorySnapshot {
  layerId: string;
  imageData: ImageData;
}

interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
  time: number;
}

export interface ProcreateCanvasStudioProps {
  currentGrade: GradeLevel;
  userName?: string;
  isDark?: boolean;
  initialImageUrl?: string | null;
  onConsumeInitialImage?: () => void;
  onSendToChat?: (text: string, imageUrl?: string) => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
}

const CANVAS_DIMENSIONS: Record<CanvasRatioId, { width: number; height: number; label: string }> = {
  '1:1': { width: 1080, height: 1080, label: '1:1 Vuông' },
  '4:3': { width: 1200, height: 900, label: '4:3 Chuẩn' },
  '16:9': { width: 1280, height: 720, label: '16:9 Ngang' },
  '3:4': { width: 900, height: 1200, label: '3:4 Chân dung' },
};

const BRUSH_LIST: Array<{
  id: ProcreateBrushId;
  label: string;
  shortDesc: string;
  defaultSize: number;
  defaultOpacity: number;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'pencil', label: 'Chì 6B', shortDesc: 'Phác thảo có hạt chì tự nhiên', defaultSize: 6, defaultOpacity: 0.85, icon: Pencil },
  { id: 'ink', label: 'Mực Nét', shortDesc: 'Đi nét thanh đậm mượt kiểu Procreate', defaultSize: 10, defaultOpacity: 1, icon: PenTool },
  { id: 'oil', label: 'Sơn Dầu', shortDesc: 'Cọ bản dày mềm mịn hòa màu', defaultSize: 26, defaultOpacity: 0.92, icon: Brush },
  { id: 'watercolor', label: 'Màu Nước', shortDesc: 'Loang nhẹ trong suốt nhiều lớp', defaultSize: 34, defaultOpacity: 0.45, icon: Droplets },
  { id: 'airbrush', label: 'Phun Mịn', shortDesc: 'Đổ bóng & chuyển sắc cực êm', defaultSize: 48, defaultOpacity: 0.35, icon: Wind },
  { id: 'glow', label: 'Phát Sáng', shortDesc: 'Tia sáng & viền lung linh', defaultSize: 16, defaultOpacity: 0.95, icon: Sparkles },
  { id: 'eraser', label: 'Tẩy', shortDesc: 'Tẩy mềm chính xác trên lớp hiện tại', defaultSize: 24, defaultOpacity: 1, icon: Eraser },
  { id: 'fill', label: 'Đổ Màu', shortDesc: 'Tô kín vùng nhanh', defaultSize: 12, defaultOpacity: 1, icon: PaintBucket },
  { id: 'eyedropper', label: 'Hút Màu', shortDesc: 'Chấm lấy màu trên tranh', defaultSize: 12, defaultOpacity: 1, icon: Pipette },
];

const CURATED_PALETTES: Array<{ name: string; colors: string[] }> = [
  {
    name: 'Procreate Cổ Điển',
    colors: ['#0f172a', '#334155', '#ffffff', '#ef4444', '#f97316', '#facc15', '#22c55e', '#0ea5e9', '#6366f1', '#ec4899'],
  },
  {
    name: 'Hoàng Hôn & Ánh Sáng',
    colors: ['#1e1b4b', '#4c1d95', '#9d174d', '#e11d48', '#fb7185', '#f59e0b', '#fde047', '#fef9c3', '#38bdf8', '#2dd4bf'],
  },
  {
    name: 'Màu Nước Pastel',
    colors: ['#475569', '#94a3b8', '#fecdd3', '#fed7aa', '#fef08a', '#bbf7d0', '#bae6fd', '#ddd6fe', '#fbcfe8', '#f8fafc'],
  },
  {
    name: 'Chân Dung & Thiên Nhiên',
    colors: ['#2b1810', '#6b3e26', '#c68642', '#e0ac69', '#f1c27d', '#ffdbac', '#14532d', '#15803d', '#0369a1', '#0284c7'],
  },
];

const CANVAS_BACKGROUNDS = [
  { id: 'white', label: 'Giấy trắng', value: '#ffffff' },
  { id: 'warm', label: 'Giấy kem ấm', value: '#faf5eb' },
  { id: 'night', label: 'Nền tối', value: '#0f172a' },
  { id: 'transparent', label: 'Trong suốt', value: 'transparent' },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

export const ProcreateCanvasStudio: React.FC<ProcreateCanvasStudioProps> = ({
  currentGrade,
  userName = 'bạn',
  initialImageUrl,
  onConsumeInitialImage,
  onSendToChat,
  onUpdateAvatar,
}) => {
  const [ratio, setRatio] = useState<CanvasRatioId>('1:1');
  const dims = CANVAS_DIMENSIONS[ratio];

  const [activeBrush, setActiveBrush] = useState<ProcreateBrushId>('ink');
  const [prevBrush, setPrevBrush] = useState<ProcreateBrushId>('ink');
  const [brushSize, setBrushSize] = useState<number>(12);
  const [brushOpacity, setBrushOpacity] = useState<number>(1);
  const [color, setColor] = useState<string>('#0f172a');
  const [recentColors, setRecentColors] = useState<string[]>([
    '#0f172a',
    '#e11d48',
    '#0ea5e9',
    '#10b981',
    '#f59e0b',
    '#ffffff',
  ]);
  const [canvasBg, setCanvasBg] = useState<string>('#ffffff');
  const [symmetryEnabled, setSymmetryEnabled] = useState<boolean>(false);
  const [gridEnabled, setGridEnabled] = useState<boolean>(false);
  const [panMode, setPanMode] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Popover drawers
  const [showLayersPanel, setShowLayersPanel] = useState<boolean>(false);
  const [showColorPanel, setShowColorPanel] = useState<boolean>(false);
  const [hsvState, setHsvState] = useState<[number, number, number]>(() => {
    const [r, g, b] = hexToRgb('#0f172a');
    return rgbToHsv(r, g, b);
  });

  // Layers state
  const [layers, setLayers] = useState<CanvasLayerMeta[]>([
    { id: 'layer-1', name: 'Lớp Nền Phác Thảo', visible: true, opacity: 1, blendMode: 'source-over' },
    { id: 'layer-2', name: 'Lớp Đi Nét & Tô Màu', visible: true, opacity: 1, blendMode: 'source-over' },
  ]);
  const [activeLayerId, setActiveLayerId] = useState<string>('layer-2');

  // Offscreen canvases keyed by layer id
  const layerCanvasesRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorWheelRef = useRef<HTMLCanvasElement | null>(null);

  // Undo / Redo stacks
  const undoStackRef = useRef<HistorySnapshot[]>([]);
  const redoStackRef = useRef<HistorySnapshot[]>([]);
  const [historyCounts, setHistoryCounts] = useState<{ undo: number; redo: number }>({ undo: 0, redo: 0 });

  // Active stroke state
  const isDrawingRef = useRef<boolean>(false);
  const isPanningRef = useRef<boolean>(false);
  const panStartRef = useRef<{ clientX: number; clientY: number; origX: number; origY: number }>({
    clientX: 0,
    clientY: 0,
    origX: 0,
    origY: 0,
  });
  const pointsRef = useRef<StrokePoint[]>([]);
  const preStrokeSnapshotRef = useRef<HistorySnapshot | null>(null);

  // AI Polish Modal State
  const [showAiPolishModal, setShowAiPolishModal] = useState<boolean>(false);
  const [aiPolishPrompt, setAiPolishPrompt] = useState<string>(
    'Biến phác thảo này thành tranh minh họa kỹ thuật số rực rỡ, ánh sáng lung linh đẹp kiểu Procreate'
  );
  const [isAiPolishing, setIsAiPolishing] = useState<boolean>(false);
  const [aiPolishResultUrl, setAiPolishResultUrl] = useState<string | null>(null);
  const [aiPolishMessage, setAiPolishMessage] = useState<string>('');
  const [exportToast, setExportToast] = useState<string | null>(null);
  const [showSketchMenu, setShowSketchMenu] = useState<boolean>(false);

  const ensureLayerCanvas = useCallback(
    (layerId: string, w: number, h: number): HTMLCanvasElement => {
      let c = layerCanvasesRef.current.get(layerId);
      if (!c) {
        c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        layerCanvasesRef.current.set(layerId, c);
      } else if (c.width !== w || c.height !== h) {
        const snapshot = document.createElement('canvas');
        snapshot.width = c.width;
        snapshot.height = c.height;
        snapshot.getContext('2d')?.drawImage(c, 0, 0);
        c.width = w;
        c.height = h;
        c.getContext('2d')?.drawImage(snapshot, 0, 0, w, h);
      }
      return c;
    },
    []
  );

  const compositeLayers = useCallback(() => {
    const display = displayCanvasRef.current;
    if (!display) return;
    if (display.width !== dims.width || display.height !== dims.height) {
      display.width = dims.width;
      display.height = dims.height;
    }
    const ctx = display.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dims.width, dims.height);

    // Draw background
    if (canvasBg === 'transparent') {
      const sq = 24;
      for (let y = 0; y < dims.height; y += sq) {
        for (let x = 0; x < dims.width; x += sq) {
          ctx.fillStyle = ((x / sq + y / sq) | 0) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
          ctx.fillRect(x, y, sq, sq);
        }
      }
    } else {
      ctx.fillStyle = canvasBg;
      ctx.fillRect(0, 0, dims.width, dims.height);
    }

    // Composite bottom -> top
    for (const layer of layers) {
      if (!layer.visible) continue;
      const off = ensureLayerCanvas(layer.id, dims.width, dims.height);
      ctx.save();
      ctx.globalAlpha = layer.opacity;
      ctx.globalCompositeOperation = layer.blendMode;
      ctx.drawImage(off, 0, 0);
      ctx.restore();
    }
  }, [canvasBg, dims.height, dims.width, ensureLayerCanvas, layers]);

  // Initialize layers and re-composite on state change
  useEffect(() => {
    layers.forEach((l) => ensureLayerCanvas(l.id, dims.width, dims.height));
    compositeLayers();
  }, [compositeLayers, dims.height, dims.width, ensureLayerCanvas, layers]);

  const updateLayerThumbnail = useCallback(
    (layerId: string) => {
      const off = layerCanvasesRef.current.get(layerId);
      if (!off) return;
      try {
        const thumb = document.createElement('canvas');
        thumb.width = 72;
        thumb.height = Math.round((72 * dims.height) / dims.width);
        const tctx = thumb.getContext('2d');
        if (tctx) {
          tctx.drawImage(off, 0, 0, thumb.width, thumb.height);
          const url = thumb.toDataURL('image/png');
          setLayers((prev) => prev.map((l) => (l.id === layerId ? { ...l, thumbUrl: url } : l)));
        }
      } catch {
        // ignore tainted canvas thumbnail errors
      }
    },
    [dims.height, dims.width]
  );

  // Load external image onto Layer 1 if sent from ImageGenerator ("Vẽ trên Procreate")
  useEffect(() => {
    if (!initialImageUrl) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetId = layers[0]?.id || 'layer-1';
      const off = ensureLayerCanvas(targetId, dims.width, dims.height);
      const ctx = off.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, dims.width, dims.height);
        const natW = img.naturalWidth || img.width || dims.width;
        const natH = img.naturalHeight || img.height || dims.height;
        const scale = Math.min(dims.width / natW, dims.height / natH);
        const dw = natW * scale;
        const dh = natH * scale;
        const dx = (dims.width - dw) / 2;
        const dy = (dims.height - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        updateLayerThumbnail(targetId);
        compositeLayers();
      }
      if (layers[1]?.id) setActiveLayerId(layers[1].id);
      onConsumeInitialImage?.();
    };
    img.onerror = () => {
      setExportToast('Không thể nhập ảnh này vào bảng vẽ.');
      window.setTimeout(() => setExportToast(null), 2500);
      onConsumeInitialImage?.();
    };
    const safeSrc =
      /^https?:\/\//i.test(initialImageUrl) && !initialImageUrl.startsWith(window.location.origin)
        ? `/api/proxy-image?url=${encodeURIComponent(initialImageUrl)}`
        : initialImageUrl;
    img.src = safeSrc;
  }, [
    compositeLayers,
    dims.height,
    dims.width,
    ensureLayerCanvas,
    initialImageUrl,
    layers,
    onConsumeInitialImage,
    updateLayerThumbnail,
  ]);

  const syncHistoryCounts = () => {
    setHistoryCounts({
      undo: undoStackRef.current.length,
      redo: redoStackRef.current.length,
    });
  };

  const pushUndoSnapshot = useCallback(
    (snap: HistorySnapshot) => {
      undoStackRef.current.push(snap);
      if (undoStackRef.current.length > 25) undoStackRef.current.shift();
      redoStackRef.current = [];
      syncHistoryCounts();
    },
    []
  );

  const handleUndo = useCallback(() => {
    const snap = undoStackRef.current.pop();
    if (!snap) return;
    const off = layerCanvasesRef.current.get(snap.layerId);
    if (off) {
      const ctx = off.getContext('2d');
      if (ctx) {
        redoStackRef.current.push({
          layerId: snap.layerId,
          imageData: ctx.getImageData(0, 0, off.width, off.height),
        });
        ctx.putImageData(snap.imageData, 0, 0);
        updateLayerThumbnail(snap.layerId);
        compositeLayers();
      }
    }
    syncHistoryCounts();
  }, [compositeLayers, updateLayerThumbnail]);

  const handleRedo = useCallback(() => {
    const snap = redoStackRef.current.pop();
    if (!snap) return;
    const off = layerCanvasesRef.current.get(snap.layerId);
    if (off) {
      const ctx = off.getContext('2d');
      if (ctx) {
        undoStackRef.current.push({
          layerId: snap.layerId,
          imageData: ctx.getImageData(0, 0, off.width, off.height),
        });
        ctx.putImageData(snap.imageData, 0, 0);
        updateLayerThumbnail(snap.layerId);
        compositeLayers();
      }
    }
    syncHistoryCounts();
  }, [compositeLayers, updateLayerThumbnail]);

  // Keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleUndo]);

  const selectBrush = (id: ProcreateBrushId) => {
    setPanMode(false);
    if (activeBrush !== 'eyedropper' && activeBrush !== 'fill') {
      setPrevBrush(activeBrush);
    }
    setActiveBrush(id);
    const meta = BRUSH_LIST.find((b) => b.id === id);
    if (meta && id !== 'fill' && id !== 'eyedropper') {
      setBrushSize(meta.defaultSize);
      setBrushOpacity(meta.defaultOpacity);
    }
  };

  const commitRecentColor = (hex: string) => {
    setRecentColors((prev) => [hex, ...prev.filter((c) => c.toLowerCase() !== hex.toLowerCase())].slice(0, 10));
  };

  const setActiveColorHex = (hex: string) => {
    setColor(hex);
    const [r, g, b] = hexToRgb(hex);
    setHsvState(rgbToHsv(r, g, b));
  };

  // Draw HSV Color Disc when Color Panel opens
  useEffect(() => {
    if (!showColorPanel || !colorWheelRef.current) return;
    const wheel = colorWheelRef.current;
    const size = wheel.width;
    const r = size / 2;
    const ctx = wheel.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(size, size);
    const d = imgData.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - r;
        const dy = y - r;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * size + x) * 4;
        if (dist <= r - 2) {
          let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          if (angle < 0) angle += 360;
          const sat = Math.min(1, dist / (r - 2));
          const [rr, gg, bb] = hsvToRgb(angle, sat, hsvState[2] || 1);
          d[idx] = rr;
          d[idx + 1] = gg;
          d[idx + 2] = bb;
          d[idx + 3] = 255;
        } else {
          d[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }, [showColorPanel, hsvState]);

  const handleColorWheelPick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wheel = colorWheelRef.current;
    if (!wheel) return;
    const rect = wheel.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const r = rect.width / 2;
    const dx = x - r;
    const dy = y - r;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > r) return;
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    const sat = Math.min(1, dist / r);
    const val = hsvState[2] || 0.95;
    const [rr, gg, bb] = hsvToRgb(angle, sat, val);
    const hex = rgbToHex(rr, gg, bb);
    setHsvState([angle, sat, val]);
    setColor(hex);
    commitRecentColor(hex);
  };

  // Paint brush dab / segment onto target layer context
  const stampBrushSegment = (
    ctx: CanvasRenderingContext2D,
    p1: StrokePoint,
    p2: StrokePoint,
    brush: ProcreateBrushId,
    baseSize: number,
    opacity: number,
    strokeColor: string,
    mirror: boolean
  ) => {
    const drawHalf = (x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      const step = Math.max(1, brush === 'airbrush' || brush === 'watercolor' ? baseSize * 0.18 : Math.min(2.5, baseSize * 0.14));
      const steps = Math.max(1, Math.ceil(dist / step));
      const [r, g, b] = hexToRgb(strokeColor);

      ctx.save();
      if (brush === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
      } else if (brush === 'glow') {
        ctx.globalCompositeOperation = 'lighter';
      }

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = x1 + dx * t;
        const cy = y1 + dy * t;
        const pres = p1.pressure + (p2.pressure - p1.pressure) * t;
        const rad = Math.max(0.8, (baseSize * (0.45 + 0.65 * pres)) / 2);

        if (brush === 'ink') {
          ctx.fillStyle = `rgba(${r},${g},${b},${opacity})`;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        } else if (brush === 'pencil') {
          const grainCount = Math.max(4, Math.round(rad * 2.2));
          ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(1, opacity * 0.42)})`;
          for (let k = 0; k < grainCount; k++) {
            const ang = Math.random() * Math.PI * 2;
            const dRad = Math.random() * rad * 1.1;
            const gx = cx + Math.cos(ang) * dRad;
            const gy = cy + Math.sin(ang) * dRad;
            ctx.fillRect(gx, gy, 1.35, 1.35);
          }
        } else if (brush === 'oil') {
          const grad = ctx.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad * 1.15);
          grad.addColorStop(0, `rgba(${r},${g},${b},${Math.min(1, opacity * 0.65)})`);
          grad.addColorStop(0.75, `rgba(${r},${g},${b},${Math.min(1, opacity * 0.35)})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else if (brush === 'watercolor') {
          const wRad = rad * 1.35;
          const grad = ctx.createRadialGradient(cx, cy, wRad * 0.1, cx, cy, wRad);
          grad.addColorStop(0, `rgba(${r},${g},${b},${opacity * 0.08})`);
          grad.addColorStop(0.78, `rgba(${r},${g},${b},${opacity * 0.14})`);
          grad.addColorStop(0.95, `rgba(${r},${g},${b},${opacity * 0.22})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, wRad, 0, Math.PI * 2);
          ctx.fill();
        } else if (brush === 'airbrush') {
          const aRad = rad * 1.75;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, aRad);
          grad.addColorStop(0, `rgba(${r},${g},${b},${opacity * 0.16})`);
          grad.addColorStop(0.55, `rgba(${r},${g},${b},${opacity * 0.06})`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, aRad, 0, Math.PI * 2);
          ctx.fill();
        } else if (brush === 'glow') {
          const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad * 2.2);
          halo.addColorStop(0, `rgba(255,255,255,${opacity * 0.55})`);
          halo.addColorStop(0.32, `rgba(${r},${g},${b},${opacity * 0.42})`);
          halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(cx, cy, rad * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (brush === 'eraser') {
          ctx.fillStyle = `rgba(0,0,0,${opacity})`;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    drawHalf(p1.x, p1.y, p2.x, p2.y);
    if (mirror) {
      drawHalf(dims.width - p1.x, p1.y, dims.width - p2.x, p2.y);
    }
  };

  // Fast scanline flood fill on active layer
  const floodFillAt = (startX: number, startY: number, fillHex: string) => {
    const off = layerCanvasesRef.current.get(activeLayerId);
    if (!off) return;
    const ctx = off.getContext('2d');
    if (!ctx) return;

    const x0 = Math.floor(startX);
    const y0 = Math.floor(startY);
    if (x0 < 0 || y0 < 0 || x0 >= off.width || y0 >= off.height) return;

    pushUndoSnapshot({
      layerId: activeLayerId,
      imageData: ctx.getImageData(0, 0, off.width, off.height),
    });

    const imgData = ctx.getImageData(0, 0, off.width, off.height);
    const data = imgData.data;
    const w = off.width;
    const h = off.height;
    const startIdx = (y0 * w + x0) * 4;
    const sr = data[startIdx];
    const sg = data[startIdx + 1];
    const sb = data[startIdx + 2];
    const sa = data[startIdx + 3];

    const [fr, fg, fb] = hexToRgb(fillHex);
    const fa = Math.round(brushOpacity * 255);
    if (sr === fr && sg === fg && sb === fb && sa === fa) return;

    const tol = 38;
    const matchesTarget = (idx: number) =>
      Math.abs(data[idx] - sr) <= tol &&
      Math.abs(data[idx + 1] - sg) <= tol &&
      Math.abs(data[idx + 2] - sb) <= tol &&
      Math.abs(data[idx + 3] - sa) <= tol;

    const visited = new Uint8Array(w * h);
    const stack = [x0, y0];

    while (stack.length > 0) {
      const y = stack.pop()!;
      let x = stack.pop()!;
      while (x >= 0 && !visited[y * w + x] && matchesTarget((y * w + x) * 4)) x--;
      x++;
      let spanUp = false;
      let spanDown = false;
      while (x < w && !visited[y * w + x] && matchesTarget((y * w + x) * 4)) {
        const pIdx = y * w + x;
        visited[pIdx] = 1;
        const idx = pIdx * 4;
        data[idx] = fr;
        data[idx + 1] = fg;
        data[idx + 2] = fb;
        data[idx + 3] = fa;

        if (y > 0) {
          const upMatch = !visited[(y - 1) * w + x] && matchesTarget(((y - 1) * w + x) * 4);
          if (!spanUp && upMatch) {
            stack.push(x, y - 1);
            spanUp = true;
          } else if (spanUp && !upMatch) {
            spanUp = false;
          }
        }
        if (y < h - 1) {
          const downMatch = !visited[(y + 1) * w + x] && matchesTarget(((y + 1) * w + x) * 4);
          if (!spanDown && downMatch) {
            stack.push(x, y + 1);
            spanDown = true;
          } else if (spanDown && !downMatch) {
            spanDown = false;
          }
        }
        x++;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    updateLayerThumbnail(activeLayerId);
    compositeLayers();
  };

  const getCanvasCoordinates = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const display = displayCanvasRef.current!;
    const rect = display.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * dims.width;
    const y = ((e.clientY - rect.top) / rect.height) * dims.height;
    const rawPressure = e.pressure && e.pressure > 0 && e.pressure !== 0.5 ? e.pressure : 0.72;
    return { x, y, pressure: rawPressure, time: performance.now() };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setShowColorPanel(false);
    setShowLayersPanel(false);

    if (panMode || e.button === 1) {
      isPanningRef.current = true;
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        origX: panOffset.x,
        origY: panOffset.y,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const pt = getCanvasCoordinates(e);

    if (activeBrush === 'eyedropper') {
      const display = displayCanvasRef.current;
      const ctx = display?.getContext('2d');
      if (ctx) {
        const px = ctx.getImageData(Math.floor(pt.x), Math.floor(pt.y), 1, 1).data;
        const picked = rgbToHex(px[0], px[1], px[2]);
        setActiveColorHex(picked);
        commitRecentColor(picked);
        setActiveBrush(prevBrush);
      }
      return;
    }

    if (activeBrush === 'fill') {
      commitRecentColor(color);
      floodFillAt(pt.x, pt.y, color);
      return;
    }

    const activeMeta = layers.find((l) => l.id === activeLayerId);
    if (activeMeta && !activeMeta.visible) {
      setExportToast('Lớp đang bị ẩn — hãy bật biểu tượng mắt để vẽ!');
      setTimeout(() => setExportToast(null), 2200);
      return;
    }

    const off = ensureLayerCanvas(activeLayerId, dims.width, dims.height);
    const ctx = off.getContext('2d');
    if (!ctx) return;

    preStrokeSnapshotRef.current = {
      layerId: activeLayerId,
      imageData: ctx.getImageData(0, 0, off.width, off.height),
    };
    isDrawingRef.current = true;
    pointsRef.current = [pt];
    commitRecentColor(color);
    e.currentTarget.setPointerCapture(e.pointerId);

    stampBrushSegment(
      ctx,
      pt,
      pt,
      activeBrush,
      brushSize,
      brushOpacity,
      color,
      symmetryEnabled
    );
    compositeLayers();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isPanningRef.current) {
      const dx = e.clientX - panStartRef.current.clientX;
      const dy = e.clientY - panStartRef.current.clientY;
      setPanOffset({ x: panStartRef.current.origX + dx, y: panStartRef.current.origY + dy });
      return;
    }
    if (!isDrawingRef.current) return;
    const off = layerCanvasesRef.current.get(activeLayerId);
    const ctx = off?.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasCoordinates(e);
    const pts = pointsRef.current;
    const prev = pts[pts.length - 1];
    const dt = Math.max(1, pt.time - prev.time);
    const speed = Math.hypot(pt.x - prev.x, pt.y - prev.y) / dt;
    // Subtle Procreate-style velocity taper if device has no hardware pen pressure
    if (e.pointerType !== 'pen') {
      pt.pressure = Math.max(0.32, Math.min(0.95, 0.88 - speed * 0.14));
    }

    // StreamLine smoothing interpolation
    const smoothed: StrokePoint = {
      x: prev.x * 0.24 + pt.x * 0.76,
      y: prev.y * 0.24 + pt.y * 0.76,
      pressure: prev.pressure * 0.35 + pt.pressure * 0.65,
      time: pt.time,
    };
    pts.push(smoothed);

    stampBrushSegment(
      ctx,
      prev,
      smoothed,
      activeBrush,
      brushSize,
      brushOpacity,
      color,
      symmetryEnabled
    );
    compositeLayers();
  };

  const finishStroke = () => {
    if (isPanningRef.current) {
      isPanningRef.current = false;
      return;
    }
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    pointsRef.current = [];
    if (preStrokeSnapshotRef.current) {
      pushUndoSnapshot(preStrokeSnapshotRef.current);
      preStrokeSnapshotRef.current = null;
    }
    updateLayerThumbnail(activeLayerId);
  };

  // Layer Management Actions
  const handleAddLayer = () => {
    if (layers.length >= 6) {
      setExportToast('Tối đa 6 lớp vẽ để giữ mượt trên mọi thiết bị!');
      setTimeout(() => setExportToast(null), 2200);
      return;
    }
    const newId = `layer-${Date.now()}`;
    ensureLayerCanvas(newId, dims.width, dims.height);
    setLayers((prev) => [
      ...prev,
      { id: newId, name: `Lớp ${prev.length + 1}`, visible: true, opacity: 1, blendMode: 'source-over' },
    ]);
    setActiveLayerId(newId);
  };

  const handleDeleteLayer = (id: string) => {
    if (layers.length <= 1) return;
    layerCanvasesRef.current.delete(id);
    setLayers((prev) => {
      const next = prev.filter((l) => l.id !== id);
      if (activeLayerId === id && next[next.length - 1]) {
        setActiveLayerId(next[next.length - 1].id);
      }
      return next;
    });
  };

  const handleClearLayer = (id: string) => {
    const off = layerCanvasesRef.current.get(id);
    const ctx = off?.getContext('2d');
    if (off && ctx) {
      pushUndoSnapshot({ layerId: id, imageData: ctx.getImageData(0, 0, off.width, off.height) });
      ctx.clearRect(0, 0, off.width, off.height);
      updateLayerThumbnail(id);
      compositeLayers();
    }
  };

  const handleMergeDown = (index: number) => {
    if (index <= 0) return;
    const upper = layers[index];
    const lower = layers[index - 1];
    const upperCanvas = layerCanvasesRef.current.get(upper.id);
    const lowerCanvas = layerCanvasesRef.current.get(lower.id);
    const lowerCtx = lowerCanvas?.getContext('2d');
    if (!upperCanvas || !lowerCanvas || !lowerCtx) return;

    pushUndoSnapshot({
      layerId: lower.id,
      imageData: lowerCtx.getImageData(0, 0, lowerCanvas.width, lowerCanvas.height),
    });

    lowerCtx.save();
    lowerCtx.globalAlpha = upper.opacity;
    lowerCtx.globalCompositeOperation = upper.blendMode;
    lowerCtx.drawImage(upperCanvas, 0, 0);
    lowerCtx.restore();

    layerCanvasesRef.current.delete(upper.id);
    setLayers((prev) => prev.filter((l) => l.id !== upper.id));
    setActiveLayerId(lower.id);
    setTimeout(() => updateLayerThumbnail(lower.id), 30);
  };

  const handleClearAllCanvas = () => {
    layers.forEach((l) => {
      const off = layerCanvasesRef.current.get(l.id);
      off?.getContext('2d')?.clearRect(0, 0, dims.width, dims.height);
      updateLayerThumbnail(l.id);
    });
    undoStackRef.current = [];
    redoStackRef.current = [];
    syncHistoryCounts();
    compositeLayers();
  };

  type SketchTemplateId = 'player-kick' | 'player-celebrate' | 'human-portrait';

  const applySketchTemplate = (templateId: SketchTemplateId) => {
    setShowSketchMenu(false);
    const targetId = layers[0]?.id || activeLayerId;
    const off = ensureLayerCanvas(targetId, dims.width, dims.height);
    const ctx = off.getContext('2d');
    if (!ctx) return;

    pushUndoSnapshot({
      layerId: targetId,
      imageData: ctx.getImageData(0, 0, off.width, off.height),
    });

    const w = dims.width;
    const h = dims.height;
    const cx = w * 0.5;
    const scale = Math.min(w, h) / 900;

    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = Math.max(2, 2.5 * scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([7 * scale, 5 * scale]);

    const drawCircle = (x: number, y: number, r: number, fill = true) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (fill) ctx.fill();
      ctx.stroke();
    };

    const drawSegment = (x1: number, y1: number, x2: number, y2: number, jointR = 6 * scale) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x2, y2, jointR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    if (templateId === 'player-kick') {
      const headX = cx - 40 * scale;
      const headY = h * 0.23;
      drawCircle(headX, headY, 44 * scale);
      // Spine & Torso box
      const shL = { x: cx - 105 * scale, y: h * 0.32 };
      const shR = { x: cx + 45 * scale, y: h * 0.34 };
      const hipL = { x: cx - 65 * scale, y: h * 0.52 };
      const hipR = { x: cx + 25 * scale, y: h * 0.53 };
      ctx.beginPath();
      ctx.moveTo(shL.x, shL.y);
      ctx.lineTo(shR.x, shR.y);
      ctx.lineTo(hipR.x, hipR.y);
      ctx.lineTo(hipL.x, hipL.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Arms for balance
      drawSegment(shL.x, shL.y, shL.x - 90 * scale, shL.y + 45 * scale);
      drawSegment(shL.x - 90 * scale, shL.y + 45 * scale, shL.x - 135 * scale, shL.y + 5 * scale);
      drawSegment(shR.x, shR.y, shR.x + 85 * scale, shR.y + 55 * scale);
      drawSegment(shR.x + 85 * scale, shR.y + 55 * scale, shR.x + 120 * scale, shR.y + 115 * scale);
      // Planted leg
      drawSegment(hipL.x, hipL.y, hipL.x - 35 * scale, h * 0.69);
      drawSegment(hipL.x - 35 * scale, h * 0.69, hipL.x - 45 * scale, h * 0.85);
      // Kicking leg extended toward ball
      drawSegment(hipR.x, hipR.y, hipR.x + 100 * scale, h * 0.66);
      drawSegment(hipR.x + 100 * scale, h * 0.66, hipR.x + 165 * scale, h * 0.78);
      // Football & turf guide
      drawCircle(cx + 215 * scale, h * 0.81, 36 * scale);
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.86);
      ctx.quadraticCurveTo(cx, h * 0.83, w * 0.86, h * 0.86);
      ctx.stroke();
    } else if (templateId === 'player-celebrate') {
      const headY = h * 0.22;
      drawCircle(cx, headY, 44 * scale);
      const shL = { x: cx - 78 * scale, y: h * 0.32 };
      const shR = { x: cx + 78 * scale, y: h * 0.32 };
      const hipL = { x: cx - 50 * scale, y: h * 0.54 };
      const hipR = { x: cx + 50 * scale, y: h * 0.54 };
      ctx.beginPath();
      ctx.moveTo(shL.x, shL.y);
      ctx.lineTo(shR.x, shR.y);
      ctx.lineTo(hipR.x, hipR.y);
      ctx.lineTo(hipL.x, hipL.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Victory raised arms
      drawSegment(shL.x, shL.y, shL.x - 65 * scale, shL.y - 65 * scale);
      drawSegment(shL.x - 65 * scale, shL.y - 65 * scale, shL.x - 45 * scale, shL.y - 145 * scale);
      drawSegment(shR.x, shR.y, shR.x + 65 * scale, shR.y - 65 * scale);
      drawSegment(shR.x + 65 * scale, shR.y - 65 * scale, shR.x + 45 * scale, shR.y - 145 * scale);
      // Athletic stance legs
      drawSegment(hipL.x, hipL.y, hipL.x - 25 * scale, h * 0.71);
      drawSegment(hipL.x - 25 * scale, h * 0.71, hipL.x - 40 * scale, h * 0.86);
      drawSegment(hipR.x, hipR.y, hipR.x + 25 * scale, h * 0.71);
      drawSegment(hipR.x + 25 * scale, h * 0.71, hipR.x + 40 * scale, h * 0.86);
      drawCircle(cx - 160 * scale, h * 0.83, 32 * scale);
    } else {
      // Classic Loomis Human Portrait Construction
      const headY = h * 0.38;
      const headR = 135 * scale;
      drawCircle(cx, headY, headR);
      // Jaw & chin taper
      ctx.beginPath();
      ctx.moveTo(cx - headR * 0.92, headY + headR * 0.15);
      ctx.quadraticCurveTo(cx - headR * 0.72, headY + headR * 1.12, cx, headY + headR * 1.32);
      ctx.quadraticCurveTo(cx + headR * 0.72, headY + headR * 1.12, cx + headR * 0.92, headY + headR * 0.15);
      ctx.stroke();
      // Center vertical & eye/nose/mouth axes
      ctx.beginPath();
      ctx.moveTo(cx, headY - headR * 1.08);
      ctx.lineTo(cx, headY + headR * 1.38);
      ctx.moveTo(cx - headR * 0.96, headY + headR * 0.08);
      ctx.lineTo(cx + headR * 0.96, headY + headR * 0.08);
      ctx.moveTo(cx - headR * 0.7, headY + headR * 0.56);
      ctx.lineTo(cx + headR * 0.7, headY + headR * 0.56);
      ctx.moveTo(cx - headR * 0.5, headY + headR * 0.92);
      ctx.lineTo(cx + headR * 0.5, headY + headR * 0.92);
      ctx.stroke();
      // Neck & shoulders
      ctx.beginPath();
      ctx.moveTo(cx - 55 * scale, headY + headR * 1.12);
      ctx.lineTo(cx - 65 * scale, headY + headR * 1.65);
      ctx.lineTo(cx - 245 * scale, h * 0.88);
      ctx.moveTo(cx + 55 * scale, headY + headR * 1.12);
      ctx.lineTo(cx + 65 * scale, headY + headR * 1.65);
      ctx.lineTo(cx + 245 * scale, h * 0.88);
      ctx.stroke();
    }

    ctx.restore();
    updateLayerThumbnail(targetId);
    if (layers[1]?.id) setActiveLayerId(layers[1].id);
    compositeLayers();
    setExportToast('Đã đặt khung phác thảo chuẩn — hãy đi nét & tô màu trên Lớp trên!');
    setTimeout(() => setExportToast(null), 2600);
  };

  const exportCompositedPngDataUrl = (): string => {
    compositeLayers();
    return displayCanvasRef.current?.toDataURL('image/png') || '';
  };

  const handleExportPng = async () => {
    const dataUrl = exportCompositedPngDataUrl();
    if (!dataUrl) return;
    await downloadMediaImage(dataUrl, `max10-procreate-${Date.now()}`, 'png');
    setExportToast('Đã lưu tranh PNG sắc nét về máy!');
    setTimeout(() => setExportToast(null), 2200);
  };

  const handleRunAiPolish = async () => {
    if (isAiPolishing) return;
    const dataUrl = exportCompositedPngDataUrl();
    if (!dataUrl) return;
    const commaIdx = dataUrl.indexOf(',');
    const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
    if (!base64Data) return;

    setIsAiPolishing(true);
    setAiPolishResultUrl(null);
    setAiPolishMessage('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: currentGrade,
          subject: 'Hội họa Procreate AI',
          mode: 'tutor',
          isImageMode: true,
          message: aiPolishPrompt.trim() || 'Biến thành tranh minh họa đẹp kiểu Procreate',
          image: {
            mimeType: 'image/png',
            data: base64Data,
            name: 'procreate-sketch.png',
          },
          userName,
        }),
      });
      const data = await res.json();
      const genImg =
        data.generatedImage || (Array.isArray(data.generatedImages) ? data.generatedImages[0] : null);
      if (data.success && genImg?.url) {
        setAiPolishResultUrl(genImg.url);
        setAiPolishMessage(data.reply?.replace(/\*\*/g, '') || 'Đã hoàn thiện tranh theo phong cách Procreate!');
      } else {
        setAiPolishMessage(data.error || 'Chưa thể chuyển đổi tranh lúc này. Bạn hãy thử mô tả thêm chi tiết nhé!');
      }
    } catch {
      setAiPolishMessage('Lỗi kết nối khi hoàn thiện tranh bằng AI.');
    } finally {
      setIsAiPolishing(false);
    }
  };

  const handleLoadResultIntoCanvas = (url: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const targetId = layers[0]?.id || activeLayerId;
      const off = ensureLayerCanvas(targetId, dims.width, dims.height);
      const ctx = off.getContext('2d');
      if (ctx) {
        pushUndoSnapshot({
          layerId: targetId,
          imageData: ctx.getImageData(0, 0, off.width, off.height),
        });
        ctx.clearRect(0, 0, dims.width, dims.height);
        ctx.drawImage(img, 0, 0, dims.width, dims.height);
        updateLayerThumbnail(targetId);
        compositeLayers();
      }
      setShowAiPolishModal(false);
    };
    img.onerror = () => {
      setExportToast('Không thể tải ảnh AI vào layer.');
      window.setTimeout(() => setExportToast(null), 2500);
    };
    const safeSrc =
      /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin)
        ? `/api/proxy-image?url=${encodeURIComponent(url)}`
        : url;
    img.src = safeSrc;
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#121317] text-slate-100 select-none overflow-hidden relative">
      {/* Procreate Top Studio Toolbar */}
      <div className="shrink-0 px-3 py-2 bg-[#1a1c22] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 z-20">
        {/* Left: Canvas Settings & Guides */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <select
            value={ratio}
            onChange={(e) => setRatio(e.target.value as CanvasRatioId)}
            aria-label="Khổ giấy vẽ"
            className="px-2.5 py-1.5 rounded-lg bg-[#252831] border border-white/10 text-xs font-semibold text-slate-200 outline-none cursor-pointer"
          >
            {Object.entries(CANVAS_DIMENSIONS).map(([id, info]) => (
              <option key={id} value={id}>
                {info.label}
              </option>
            ))}
          </select>

          <select
            value={canvasBg}
            onChange={(e) => setCanvasBg(e.target.value)}
            aria-label="Màu giấy nền"
            className="px-2.5 py-1.5 rounded-lg bg-[#252831] border border-white/10 text-xs font-semibold text-slate-200 outline-none cursor-pointer"
          >
            {CANVAS_BACKGROUNDS.map((bg) => (
              <option key={bg.id} value={bg.value}>
                {bg.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSymmetryEnabled((v) => !v)}
            title="Bật/tắt vẽ đối xứng gương"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              symmetryEnabled
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'bg-[#252831] border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Đối xứng</span>
          </button>

          <button
            type="button"
            onClick={() => setGridEnabled((v) => !v)}
            title="Bật/tắt lưới phác thảo"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              gridEnabled
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'bg-[#252831] border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lưới</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowSketchMenu((v) => !v);
                setShowColorPanel(false);
                setShowLayersPanel(false);
              }}
              title="Đặt khung phác thảo nhanh cho người hoặc cầu thủ"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                showSketchMenu
                  ? 'bg-sky-600 border-sky-400 text-white'
                  : 'bg-[#252831] border-white/10 text-sky-300 hover:bg-white/10'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Mẫu người &amp; Cầu thủ</span>
            </button>

            {showSketchMenu && (
              <div className="absolute left-0 top-full mt-1.5 w-56 bg-[#1c1e26] border border-white/15 rounded-xl shadow-2xl p-1.5 z-40 space-y-1">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Khung phác thảo siêu nhanh
                </div>
                <button
                  type="button"
                  onClick={() => applySketchTemplate('player-kick')}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-200 hover:bg-sky-600/30 cursor-pointer"
                >
                  Cầu thủ sút bóng
                </button>
                <button
                  type="button"
                  onClick={() => applySketchTemplate('player-celebrate')}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-200 hover:bg-sky-600/30 cursor-pointer"
                >
                  Cầu thủ ăn mừng bàn thắng
                </button>
                <button
                  type="button"
                  onClick={() => applySketchTemplate('human-portrait')}
                  className="w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-200 hover:bg-sky-600/30 cursor-pointer"
                >
                  Chân dung người chuẩn tỷ lệ
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleClearAllCanvas}
            title="Xóa toàn bộ để vẽ tranh mới"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#252831] border border-white/10 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Tạo mới</span>
          </button>
        </div>

        {/* Center: Procreate Brush Bar */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-full py-0.5">
          {BRUSH_LIST.map((b) => {
            const Icon = b.icon;
            const isActive = !panMode && activeBrush === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => selectBrush(b.id)}
                title={`${b.label}: ${b.shortDesc}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-[#252831] text-slate-300 hover:bg-white/10 border border-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{b.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setPanMode((v) => !v)}
            title="Kéo di chuyển khung tranh"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              panMode
                ? 'bg-amber-500 text-slate-950'
                : 'bg-[#252831] text-slate-300 hover:bg-white/10 border border-white/[0.06]'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Layers, Color Disc, AI Polish, Export */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowLayersPanel((v) => !v);
              setShowColorPanel(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              showLayersPanel
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'bg-[#252831] border-white/10 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Lớp ({layers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowColorPanel((v) => !v);
              setShowLayersPanel(false);
            }}
            title="Chọn màu vẽ Procreate"
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#252831] border border-white/15 hover:bg-white/10 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              className="w-4 h-4 rounded-full border border-white/60 shadow-inner"
              style={{ backgroundColor: color }}
            />
            <span className="hidden sm:inline">Màu sắc</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAiPolishResultUrl(null);
              setAiPolishMessage('');
              setShowAiPolishModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Hoàn thiện AI</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải PNG</span>
          </button>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* Iconic Procreate Left Vertical Sidebar (Size, Opacity, Undo/Redo, Zoom) */}
        <div className="shrink-0 w-16 sm:w-20 bg-[#181a20] border-r border-white/[0.08] py-3 px-1.5 flex flex-col items-center justify-between gap-3 z-10">
          {/* Brush Size Slider */}
          <div className="flex flex-col items-center gap-1.5 w-full">
            <span className="text-[10px] font-semibold text-slate-400">Cỡ nét</span>
            <div className="w-8 h-8 rounded-lg bg-[#252831] border border-white/10 flex items-center justify-center">
              <div
                className="rounded-full bg-white"
                style={{
                  width: `${Math.max(3, Math.min(24, Math.round(brushSize * 0.35)))}px`,
                  height: `${Math.max(3, Math.min(24, Math.round(brushSize * 0.35)))}px`,
                }}
              />
            </div>
            <input
              type="range"
              min={2}
              max={80}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              aria-label="Kích thước nét vẽ"
              className="w-14 accent-sky-500 cursor-pointer"
            />
            <span className="text-[11px] font-mono tabular-nums text-slate-300">{brushSize}px</span>
          </div>

          {/* Brush Opacity Slider */}
          <div className="flex flex-col items-center gap-1.5 w-full">
            <span className="text-[10px] font-semibold text-slate-400">Độ đậm</span>
            <input
              type="range"
              min={10}
              max={100}
              value={Math.round(brushOpacity * 100)}
              onChange={(e) => setBrushOpacity(Number(e.target.value) / 100)}
              aria-label="Độ đậm nhạt nét vẽ"
              className="w-14 accent-sky-500 cursor-pointer"
            />
            <span className="text-[11px] font-mono tabular-nums text-slate-300">
              {Math.round(brushOpacity * 100)}%
            </span>
          </div>

          {/* Undo / Redo & Zoom */}
          <div className="flex flex-col items-center gap-1.5 w-full">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyCounts.undo === 0}
                title="Hoàn tác (Ctrl+Z)"
                className="p-2 rounded-lg bg-[#252831] hover:bg-white/10 disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyCounts.redo === 0}
                title="Làm lại (Ctrl+Y)"
                className="p-2 rounded-lg bg-[#252831] hover:bg-white/10 disabled:opacity-35 cursor-pointer"
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
                title="Thu nhỏ"
                className="p-1.5 rounded-lg bg-[#252831] hover:bg-white/10 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
                title="Phóng to"
                className="p-1.5 rounded-lg bg-[#252831] hover:bg-white/10 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPanOffset({ x: 0, y: 0 });
              }}
              className="text-[10px] font-mono tabular-nums text-slate-400 hover:text-white cursor-pointer"
              title="Đặt lại khung nhìn 100%"
            >
              {Math.round(zoom * 100)}%
            </button>
          </div>
        </div>

        {/* Center Matte Canvas Viewport */}
        <div
          className="flex-1 min-w-0 min-h-0 flex items-center justify-center p-4 sm:p-6 overflow-hidden relative"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        >
          <div
            className="relative shadow-[0_24px_60px_rgba(0,0,0,0.65)] rounded-sm overflow-hidden transition-transform duration-75"
            style={{
              transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
              aspectRatio: `${dims.width} / ${dims.height}`,
              maxWidth: '100%',
              maxHeight: '100%',
              width: dims.width >= dims.height ? 'min(82vh * 1.25, 92%)' : 'auto',
              height: dims.height > dims.width ? 'min(76vh, 94%)' : 'auto',
            }}
          >
            <canvas
              ref={displayCanvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className={`w-full h-full block touch-none ${
                panMode
                  ? 'cursor-grab active:cursor-grabbing'
                  : activeBrush === 'eyedropper'
                  ? 'cursor-crosshair'
                  : 'cursor-crosshair'
              }`}
            />

            {/* Non-destructive Drawing Guides Overlay */}
            {gridEnabled && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.22) 1px, transparent 1px)',
                  backgroundSize: '12.5% 12.5%',
                }}
              />
            )}
            {symmetryEnabled && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-sky-400/75"
              />
            )}
          </div>

          {/* Floating Toast Feedback */}
          {exportToast && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-slate-900/95 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shadow-xl z-30">
              {exportToast}
            </div>
          )}
        </div>

        {/* Floating Procreate Layers Drawer */}
        {showLayersPanel && (
          <div className="absolute top-3 right-3 w-72 max-h-[82%] bg-[#1c1e26] border border-white/12 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-30">
            <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold text-white">Lớp Vẽ (Layers)</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAddLayer}
                  className="p-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                  title="Thêm lớp mới"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowLayersPanel(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
              {[...layers].reverse().map((layer) => {
                const origIndex = layers.findIndex((l) => l.id === layer.id);
                const isSelected = activeLayerId === layer.id;
                return (
                  <div
                    key={layer.id}
                    onClick={() => setActiveLayerId(layer.id)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-sky-600/20 border-sky-500/60'
                        : 'bg-[#252831] border-white/[0.06] hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                        {layer.thumbUrl ? (
                          <img src={layer.thumbUrl} alt={layer.name} className="w-full h-full object-contain" />
                        ) : (
                          <Layers className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold truncate">{layer.name}</div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          Độ rõ: {Math.round(layer.opacity * 100)}%
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLayers((prev) =>
                            prev.map((l) => (l.id === layer.id ? { ...l, visible: !l.visible } : l))
                          );
                        }}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
                        title={layer.visible ? 'Ẩn lớp' : 'Hiện lớp'}
                      >
                        {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                      </button>
                    </div>

                    {isSelected && (
                      <div className="pt-1 border-t border-white/10 space-y-2 text-[11px]" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 w-12">Độ mờ</span>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={Math.round(layer.opacity * 100)}
                            onChange={(e) => {
                              const val = Number(e.target.value) / 100;
                              setLayers((prev) =>
                                prev.map((l) => (l.id === layer.id ? { ...l, opacity: val } : l))
                              );
                            }}
                            className="flex-1 accent-sky-500"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-1">
                          <select
                            value={layer.blendMode}
                            onChange={(e) => {
                              const bm = e.target.value as LayerBlendMode;
                              setLayers((prev) =>
                                prev.map((l) => (l.id === layer.id ? { ...l, blendMode: bm } : l))
                              );
                            }}
                            className="px-2 py-1 rounded-md bg-[#181a20] border border-white/10 text-[11px] outline-none"
                          >
                            <option value="source-over">Thường (Normal)</option>
                            <option value="multiply">Tô đậm (Multiply)</option>
                            <option value="screen">Làm sáng (Screen)</option>
                            <option value="overlay">Hòa trộn (Overlay)</option>
                          </select>

                          <div className="flex items-center gap-1">
                            {origIndex > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMergeDown(origIndex)}
                                title="Gộp xuống lớp dưới"
                                className="p-1.5 rounded-md bg-white/5 hover:bg-white/15 text-slate-200 cursor-pointer"
                              >
                                <ArrowDownToLine className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleClearLayer(layer.id)}
                              title="Xóa nét trên lớp này"
                              className="p-1.5 rounded-md bg-white/5 hover:bg-amber-500/20 text-amber-300 cursor-pointer"
                            >
                              <Eraser className="w-3.5 h-3.5" />
                            </button>
                            {layers.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteLayer(layer.id)}
                                title="Xóa lớp"
                                className="p-1.5 rounded-md bg-white/5 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Floating Procreate Color Disc & Artist Swatches Drawer */}
        {showColorPanel && (
          <div className="absolute top-3 right-3 w-72 max-h-[85%] bg-[#1c1e26] border border-white/12 rounded-2xl shadow-2xl p-3.5 space-y-3 overflow-y-auto z-30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Bảng Màu Procreate</span>
              <button
                type="button"
                onClick={() => setShowColorPanel(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Interactive HSV Color Disc */}
            <div className="flex flex-col items-center gap-2.5">
              <canvas
                ref={colorWheelRef}
                width={176}
                height={176}
                onPointerDown={handleColorWheelPick}
                onPointerMove={(e) => {
                  if (e.buttons === 1) handleColorWheelPick(e);
                }}
                className="rounded-full cursor-crosshair shadow-inner border border-white/15"
              />
              <label className="w-full flex items-center gap-2 text-[11px] text-slate-300">
                <span className="w-12 shrink-0">Độ sáng</span>
                <input
                  type="range"
                  min={8}
                  max={100}
                  value={Math.round((hsvState[2] || 1) * 100)}
                  onChange={(e) => {
                    const nextV = Number(e.target.value) / 100;
                    const [h, s] = hsvState;
                    const [rr, gg, bb] = hsvToRgb(h, s, nextV);
                    const hex = rgbToHex(rr, gg, bb);
                    setHsvState([h, s, nextV]);
                    setColor(hex);
                  }}
                  className="flex-1 accent-sky-500"
                />
              </label>
              <div className="w-full flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg border border-white/25 shrink-0" style={{ backgroundColor: color }} />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => {
                    const v = e.target.value;
                    setColor(v);
                    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
                      setActiveColorHex(v);
                    }
                  }}
                  className="flex-1 px-2.5 py-1 rounded-lg bg-[#252831] border border-white/10 text-xs font-mono text-white outline-none"
                />
              </div>
            </div>

            {/* Recent Colors */}
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-400">Màu vừa dùng</div>
              <div className="flex flex-wrap gap-1.5">
                {recentColors.map((rc) => (
                  <button
                    key={rc}
                    type="button"
                    onClick={() => setActiveColorHex(rc)}
                    className={`w-6 h-6 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                      color.toLowerCase() === rc.toLowerCase() ? 'border-white ring-2 ring-sky-400' : 'border-white/25'
                    }`}
                    style={{ backgroundColor: rc }}
                    aria-label={`Chọn màu ${rc}`}
                  />
                ))}
              </div>
            </div>

            {/* Curated Artist Palettes */}
            <div className="space-y-2.5 pt-1 border-t border-white/10">
              {CURATED_PALETTES.map((pal) => (
                <div key={pal.name} className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-300">{pal.name}</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {pal.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setActiveColorHex(c);
                          commitRecentColor(c);
                        }}
                        className={`h-6 rounded-md border cursor-pointer transition-transform hover:scale-105 ${
                          color.toLowerCase() === c.toLowerCase() ? 'border-white ring-2 ring-sky-400' : 'border-white/15'
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Bảng màu ${c}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Polish Modal (Transform Canvas Sketch into Procreate Masterpiece) */}
      {showAiPolishModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#181a20] border border-white/12 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Wand2 className="w-4 h-4 text-indigo-400" />
                <span>Hoàn thiện nét vẽ thành tranh Procreate AI</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAiPolishModal(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Mô tả phong cách bạn muốn AI hoàn thiện từ bức tranh vừa vẽ:
                </label>
                <input
                  type="text"
                  value={aiPolishPrompt}
                  onChange={(e) => setAiPolishPrompt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#252831] border border-white/10 text-xs sm:text-sm text-white outline-none focus:border-sky-500"
                />
              </div>

              {isAiPolishing && (
                <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-slate-300 text-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                  <span>Max10 đang phân tích bố cục nét vẽ và tô màu phong cách Procreate...</span>
                </div>
              )}

              {aiPolishResultUrl && (
                <div className="space-y-3">
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-slate-950 flex justify-center">
                    <img
                      src={aiPolishResultUrl}
                      alt="Tranh hoàn thiện Procreate AI"
                      referrerPolicy="no-referrer"
                      className="max-h-72 object-contain"
                    />
                  </div>
                  {aiPolishMessage && (
                    <p className="text-xs text-slate-300 leading-relaxed">{aiPolishMessage}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadResultIntoCanvas(aiPolishResultUrl)}
                      className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Đưa vào Bảng Vẽ để tô tiếp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadMediaImage(aiPolishResultUrl, `max10-procreate-ai-${Date.now()}`, 'png')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Tải PNG</span>
                    </button>
                    {onUpdateAvatar && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateAvatar(aiPolishResultUrl);
                          setShowAiPolishModal(false);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#252831] hover:bg-white/10 border border-white/10 text-xs font-bold cursor-pointer"
                      >
                        Đặt làm Avatar
                      </button>
                    )}
                    {onSendToChat && (
                      <button
                        type="button"
                        onClick={() => {
                          onSendToChat('Hãy nhận xét và gợi ý thêm về bức tranh mình vừa vẽ:', aiPolishResultUrl);
                          setShowAiPolishModal(false);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#252831] hover:bg-white/10 border border-white/10 text-xs font-bold cursor-pointer"
                      >
                        Gửi cho Gia sư
                      </button>
                    )}
                  </div>
                </div>
              )}

              {!isAiPolishing && !aiPolishResultUrl && aiPolishMessage && (
                <p className="text-xs text-rose-400">{aiPolishMessage}</p>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAiPolishModal(false)}
                className="px-4 py-2 rounded-xl bg-[#252831] hover:bg-white/10 text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleRunAiPolish}
                disabled={isAiPolishing}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{isAiPolishing ? 'Đang xử lý...' : 'Bắt đầu hoàn thiện AI'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
