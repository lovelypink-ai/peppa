import React, { useEffect, useRef } from 'react';
import { Sparkles, ArrowRight, RotateCcw } from 'lucide-react';

interface FireworksCanvasProps {
  visible: boolean;
  studentName: string | null;
  spokenAnswer: string;
  feedbackEn: string;
  feedbackZh: string;
  isFinalQuestion: boolean;
  onNext: () => void;
  onReplay: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

const COLORS = [
  '#EC4899', // Peppa Pink
  '#F59E0B', // Gold
  '#38BDF8', // Sky Blue
  '#10B981', // Emerald
  '#A855F7', // Violet
  '#FB7185', // Rose
  '#FACC15', // Sun Yellow
];

export const FireworksCanvas: React.FC<FireworksCanvasProps> = ({
  visible,
  studentName,
  spokenAnswer,
  feedbackEn,
  feedbackZh,
  isFinalQuestion,
  onNext,
  onReplay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const createBurst = (x: number, y: number, color: string) => {
      const count = 64;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 2.4 + Math.random() * 6.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: Math.random() > 0.25 ? color : COLORS[Math.floor(Math.random() * COLORS.length)],
          size: 2.2 + Math.random() * 2.5,
        });
      }
    };

    const launchRocket = () => {
      const w = canvas.width;
      const h = canvas.height;
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h + 10,
        targetY: h * (0.14 + Math.random() * 0.36),
        vy: -(9.5 + Math.random() * 4),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    // Immediate opening bursts!
    createBurst(canvas.width * 0.28, canvas.height * 0.28, '#EC4899');
    createBurst(canvas.width * 0.72, canvas.height * 0.24, '#F59E0B');
    createBurst(canvas.width * 0.5, canvas.height * 0.2, '#38BDF8');

    let frameCount = 0;
    const render = () => {
      frameCount++;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (frameCount % 22 === 0 && rockets.length < 5) {
        launchRocket();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.5) {
          createBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.085; // gravity
        p.vx *= 0.985; // air drag
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fireworks-title"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-pink-50 text-pink-600">
          <Sparkles className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold tracking-wide text-pink-600">
          {isFinalQuestion ? 'All Questions Completed · 全部完成' : 'Correct Answer · 答對了'}
        </p>

        <h2
          id="fireworks-title"
          className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900"
        >
          {studentName ? `Hooray, ${studentName}!` : 'Hooray! Great Job!'}
        </h2>

        <p className="mt-2 text-sm text-slate-600">{feedbackZh}</p>

        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
          <p className="text-xs font-medium text-emerald-700">Your Answer</p>
          <p className="mt-0.5 font-display text-lg font-semibold text-slate-900">
            “{spokenAnswer}”
          </p>
          <p className="mt-1 text-xs text-slate-600">{feedbackEn}</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {isFinalQuestion ? (
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Practice Again (重新練習)
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Next Question (下一題)
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
