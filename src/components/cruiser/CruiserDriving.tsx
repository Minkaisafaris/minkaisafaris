import { useEffect, useRef } from "react";
import gsap from "gsap";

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

export function CruiserDriving({ onComplete }: { onComplete: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const rafId = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const vehicle = container.querySelector<HTMLElement>(".drive-vehicle");

    const timeline = gsap.timeline({
      onComplete: () => {
        cancelAnimationFrame(rafId.current);
        setTimeout(onComplete, 300);
      },
    });
    timeline.to(vehicle, { x: width * 0.8, duration: 2.2, ease: "power2.in" }, 0);
    timeline.to(vehicle, { y: "+=4", duration: 0.09, yoyo: true, repeat: 22, ease: "sine.inOut" }, 0);
    timeline.to(vehicle, { scale: 0.65, opacity: 0.25, duration: 2.2, ease: "power2.in" }, 0);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      const vehicleX = (gsap.getProperty(vehicle, "x") as number) || 0;
      const originX = width * 0.12 + vehicleX;
      const originY = height * 0.72;

      for (let n = 0; n < 5; n++) {
        particles.current.push({
          x: originX + (Math.random() - 0.5) * 16,
          y: originY + (Math.random() - 0.5) * 8,
          vx: -(Math.random() * 6 + 2),
          vy: -(Math.random() * 3 + 1),
          size: Math.random() * 9 + 3,
          opacity: Math.random() * 0.7 + 0.3,
          life: 0,
          maxLife: Math.random() * 55 + 40,
        });
      }

      particles.current = particles.current.filter((p) => {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.015;
        p.vx *= 0.99;
        p.size *= 0.985;
        const progress = p.life / p.maxLife;
        if (progress >= 1) return false;
        const t = p.opacity * (1 - progress);

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `rgba(196,167,125,${t * 0.55})`);
        gradient.addColorStop(0.5, `rgba(184,131,90,${t * 0.3})`);
        gradient.addColorStop(1, "rgba(196,167,125,0)");

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        return true;
      });

      rafId.current = requestAnimationFrame(tick);
    };

    rafId.current = requestAnimationFrame(tick);
    return () => {
      timeline.kill();
      cancelAnimationFrame(rafId.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="relative flex h-[180px] w-full items-center justify-center overflow-hidden"
    >
      <div className="drive-vehicle absolute left-[8%] z-10">
        <img
          src="/cruiser.png"
          alt="Minkai Safari Cruiser driving away"
          className="h-[120px] w-[260px] select-none object-contain drop-shadow-lg"
          draggable={false}
        />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 h-full w-full pointer-events-none" />
    </div>
  );
}
