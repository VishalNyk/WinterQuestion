"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  phase: number;
  alpha: number;
  isCross: boolean;
}

export default function SnowfallBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    function createFlake(randomY: boolean): Flake {
      const isCross = Math.random() < 0.35;
      const size = isCross ? (Math.random() < 0.5 ? 2 : 3) : Math.random() < 0.5 ? 2 : 3;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        size,
        vy: 14 + Math.random() * 22,
        vx: -4 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.45,
        isCross,
      };
    }

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(90, Math.max(35, Math.floor((width * height) / 18000)));
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () => createFlake(true));
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    }

    function drawFrame(dt: number, nowSec: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        if (!reducedMotion) {
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(nowSec * 0.6 + f.phase) * 6) * dt;

          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x < -10) f.x = width + 10;
          if (f.x > width + 10) f.x = -10;
        }

        const px = Math.round(f.x);
        const py = Math.round(f.y);
        ctx.fillStyle = `rgba(205, 214, 232, ${f.alpha})`;

        if (f.isCross) {
          const s = f.size;
          ctx.fillRect(px, py - s, s, s * 3);
          ctx.fillRect(px - s, py, s * 3, s);
        } else {
          ctx.fillRect(px, py, f.size, f.size);
        }
      }
    }

    function loop(now: number) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dt, now / 1000);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function handleMotionChange(e: MediaQueryListEvent) {
      reducedMotion = e.matches;
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        drawFrame(0, performance.now() / 1000);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    }

    resize();
    window.addEventListener("resize", resize);
    motionQuery.addEventListener("change", handleMotionChange);

    if (reducedMotion) {
      drawFrame(0, performance.now() / 1000);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 select-none overflow-hidden bg-[var(--bg)]"
    >
      <img
        src="/bg.png"
        alt=""
        className="h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(14, 15, 18, 0.72) 0%, rgba(14, 15, 18, 0.42) 60%, rgba(14, 15, 18, 0.68) 100%)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
