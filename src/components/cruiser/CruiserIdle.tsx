import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
}

export function CruiserIdle({ small = false }: { small?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const rafId = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const originX = width * 0.22;
    const originY = height * 0.82;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      if (Math.random() > 0.65) {
        for (let n = 0; n < 2; n++) {
          particles.current.push({
            x: originX + (Math.random() - 0.5) * 18,
            y: originY + (Math.random() - 0.5) * 8,
            vx: -(Math.random() * 3 + 1),
            vy: -(Math.random() * 2 + 0.5),
            size: Math.random() * 5 + 2,
            opacity: Math.random() * 0.5 + 0.25,
            life: 0,
            maxLife: Math.random() * 45 + 30,
          });
        }
      }

      particles.current = particles.current.filter((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.size *= 0.985;
        const progress = p.life / p.maxLife;
        if (progress >= 1) return false;
        const t = p.opacity * (1 - progress);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(196,167,125,${t * 0.45})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245,240,232,${t * 0.3})`;
        ctx.fill();

        return true;
      });

      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  const width = small ? 220 : 340;
  const height = small ? 100 : 155;

  return (
    <div className="relative" style={{ width, height }}>
      <img
        src="/cruiser.png"
        alt="Minkai Safari Land Cruiser 70 Series"
        className="absolute inset-0 z-10 h-full w-full select-none object-contain drop-shadow-lg"
        draggable={false}
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 h-full w-full pointer-events-none" />
    </div>
  );
}
