import React, { useEffect, useRef } from 'react';
import type { HolidayParticleKind } from '../../utils/vietnamHolidays';

interface HolidayEffectsOverlayProps {
  particleKind: HolidayParticleKind | null;
  enabled: boolean;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  phase: number;
  rot: number;
  rotSpeed: number;
  color: string;
  alpha: number;
  kind: 'circle' | 'blossom' | 'petal' | 'star' | 'ribbon' | 'lantern' | 'book' | 'spark';
  life?: number;
  maxLife?: number;
}

function drawBlossom(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.38, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    if (i === 0) ctx.moveTo(Math.cos(outerAngle) * r, Math.sin(outerAngle) * r);
    else ctx.lineTo(Math.cos(outerAngle) * r, Math.sin(outerAngle) * r);
    ctx.lineTo(Math.cos(innerAngle) * r * 0.45, Math.sin(innerAngle) * r * 0.45);
  }
  ctx.closePath();
  ctx.fill();
}

function drawLantern(ctx: CanvasRenderingContext2D, r: number) {
  // Subtle warm glow
  const grad = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.2);
  grad.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
  grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.8, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-r * 0.35, -r * 1.12, r * 0.7, r * 0.18);
  ctx.fillRect(-r * 0.35, r * 0.94, r * 0.7, r * 0.18);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, r * 1.12);
  ctx.lineTo(0, r * 1.6);
  ctx.stroke();
}

export const HolidayEffectsOverlay: React.FC<HolidayEffectsOverlayProps> = ({
  particleKind,
  enabled,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || !particleKind) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 640;
    const count =
      particleKind === 'lanterns'
        ? isMobile
          ? 7
          : 12
        : isMobile
        ? 22
        : 36;

    const createFallingParticle = (randomY = true): Particle => {
      const base: Particle = {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -24,
        size: 4 + Math.random() * 5,
        speedY: 0.45 + Math.random() * 0.85,
        speedX: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        color: '#ffffff',
        alpha: 0.55 + Math.random() * 0.35,
        kind: 'circle',
      };

      switch (particleKind) {
        case 'tet_blossoms':
          base.kind = 'blossom';
          base.size = 6 + Math.random() * 5;
          base.color = Math.random() > 0.48 ? '#facc15' : '#fb7185';
          base.alpha = 0.72 + Math.random() * 0.22;
          base.speedY = 0.55 + Math.random() * 0.7;
          break;
        case 'petals':
          base.kind = 'petal';
          base.size = 6 + Math.random() * 5;
          base.color = Math.random() > 0.5 ? '#f472b6' : '#fda4af';
          base.alpha = 0.65 + Math.random() * 0.25;
          base.speedY = 0.5 + Math.random() * 0.65;
          break;
        case 'stars_flags':
          base.kind = Math.random() > 0.42 ? 'star' : 'ribbon';
          base.size = 5 + Math.random() * 5;
          base.color = Math.random() > 0.38 ? '#facc15' : '#ef4444';
          base.alpha = 0.68 + Math.random() * 0.25;
          base.speedY = 0.55 + Math.random() * 0.8;
          break;
        case 'lanterns':
          base.kind = 'lantern';
          base.size = isMobile ? 10 + Math.random() * 5 : 13 + Math.random() * 7;
          // Keep lanterns gently along outer edges so center study text stays crystal clear
          base.x =
            Math.random() > 0.5
              ? Math.random() * width * 0.24
              : width * (0.76 + Math.random() * 0.24);
          base.y = randomY ? Math.random() * height : height + 30;
          base.speedY = -(0.32 + Math.random() * 0.38);
          base.alpha = 0.75 + Math.random() * 0.2;
          break;
        case 'roses_books':
          base.kind = Math.random() > 0.25 ? 'petal' : 'book';
          base.size = 6 + Math.random() * 5;
          base.color = base.kind === 'book' ? '#fef3c7' : '#e11d48';
          base.alpha = 0.65 + Math.random() * 0.22;
          base.speedY = 0.45 + Math.random() * 0.6;
          break;
        case 'fireworks':
          base.kind = 'star';
          base.size = 3 + Math.random() * 3.5;
          base.color = ['#fde047', '#38bdf8', '#fb7185', '#a78bfa'][Math.floor(Math.random() * 4)];
          base.alpha = 0.5 + Math.random() * 0.35;
          base.speedY = 0.3 + Math.random() * 0.5;
          break;
        case 'snow':
        default:
          base.kind = 'circle';
          base.size = 2 + Math.random() * 3.8;
          base.color = '#e0f2fe';
          base.alpha = 0.5 + Math.random() * 0.35;
          base.speedY = 0.45 + Math.random() * 0.75;
          break;
      }
      return base;
    };

    const particles: Particle[] = Array.from({ length: count }, () => createFallingParticle(true));
    const sparks: Particle[] = [];
    let lastBurstAt = 0;

    const spawnFireworkBurst = () => {
      const cx =
        Math.random() > 0.5
          ? width * (0.12 + Math.random() * 0.22)
          : width * (0.66 + Math.random() * 0.22);
      const cy = height * (0.12 + Math.random() * 0.26);
      const palette = ['#fde047', '#38bdf8', '#fb7185', '#34d399', '#c084fc'];
      const color = palette[Math.floor(Math.random() * palette.length)];
      const burstCount = isMobile ? 12 : 18;
      for (let i = 0; i < burstCount; i++) {
        const angle = (i / burstCount) * Math.PI * 2;
        const spd = 0.8 + Math.random() * 1.6;
        sparks.push({
          x: cx,
          y: cy,
          size: 2.2 + Math.random() * 1.8,
          speedX: Math.cos(angle) * spd,
          speedY: Math.sin(angle) * spd,
          phase: 0,
          rot: 0,
          rotSpeed: 0,
          color,
          alpha: 0.9,
          kind: 'spark',
          life: 0,
          maxLife: 52 + Math.random() * 24,
        });
      }
    };

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (particleKind === 'fireworks' && now - lastBurstAt > 2800) {
        lastBurstAt = now;
        spawnFireworkBurst();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.018;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.phase) * 0.35;
        p.rot += p.rotSpeed;

        if (particleKind === 'lanterns') {
          if (p.y < -40) Object.assign(p, createFallingParticle(false));
        } else if (p.y > height + 24) {
          Object.assign(p, createFallingParticle(false));
        }
        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.kind === 'circle') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'blossom') {
          drawBlossom(ctx, p.size, p.color);
        } else if (p.kind === 'petal') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.48, p.size * 0.9, 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'star') {
          drawStar(ctx, p.size, p.color);
        } else if (p.kind === 'ribbon') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.7, -p.size * 0.25, p.size * 1.4, p.size * 0.5);
        } else if (p.kind === 'lantern') {
          ctx.rotate(Math.sin(p.phase) * 0.08 - p.rot);
          drawLantern(ctx, p.size);
        } else if (p.kind === 'book') {
          ctx.fillStyle = '#fffbeb';
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 0.8;
          ctx.fillRect(-p.size * 0.65, -p.size * 0.48, p.size * 1.3, p.size * 0.96);
          ctx.strokeRect(-p.size * 0.65, -p.size * 0.48, p.size * 1.3, p.size * 0.96);
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.48);
          ctx.lineTo(0, p.size * 0.48);
          ctx.stroke();
        }

        ctx.restore();
      }

      // Update gentle firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life = (s.life || 0) + 1;
        s.x += s.speedX;
        s.y += s.speedY;
        s.speedY += 0.02;
        const progress = s.life / (s.maxLife || 60);
        if (progress >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - progress) * 0.85);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [particleKind, enabled]);

  if (!enabled || !particleKind) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[15] pointer-events-none select-none"
    />
  );
};
