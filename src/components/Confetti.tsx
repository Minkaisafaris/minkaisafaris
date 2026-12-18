import { useEffect, useRef, useState } from "react";

const COLOURS = ["#C4972B", "#1B3A2D", "#E9D58B", "#8FBF9F", "#FFFFFF", "#B5651D"];
const PIECES = 140;
const HARD_STOP_MS = 9000;

interface Piece {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  vx: number;
  r: number;
  vr: number;
  c: string;
}

/**
 * One-shot celebration. Every piece falls until it leaves the bottom of the screen (fading over the last
 * quarter), then the canvas unmounts itself. Speeds scale with the viewport height, so the slowest piece
 * is gone in about 6.5 seconds on any screen. Never intercepts a tap; skipped for reduced motion.
 */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pieces: Piece[] = Array.from({ length: PIECES }, () => ({
      x: Math.random() * W,
      y: -20 - Math.random() * H * 0.4,
      w: 6 + Math.random() * 6,
      h: 9 + Math.random() * 8,
      vy: H * (0.22 + Math.random() * 0.2),
      vx: (-1.2 + Math.random() * 2.4) * 40,
      r: Math.random() * 6,
      vr: (-0.2 + Math.random() * 0.4) * 60,
      c: COLOURS[Math.floor(Math.random() * COLOURS.length)],
    }));

    const start = performance.now();
    let last = start;
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        if (p.y > H + 20) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, (H + 20 - p.y) / (H * 0.25)));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive && now - start < HARD_STOP_MS) {
        raf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
        setDone(true);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}
