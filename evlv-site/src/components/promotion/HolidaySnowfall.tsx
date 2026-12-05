"use client";

import { useEffect, useRef } from "react";

/*
 * Falling snowflakes for the Christmas look (see src/lib/holiday.ts).
 * One fixed, click-through canvas. Six-armed crystal flakes are drawn once
 * into small sprites, then each frame only copies sprites, so it stays
 * cheap on phones. Runs only while body has .evlv-holiday, stops when the
 * tab is hidden, and is fewer and slower for visitors who prefer reduced motion.
 */

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; spin: number; rot: number; sprite: number; alpha: number };

function drawCrystal(size: number, variant: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = c.height = Math.ceil(size * dpr);
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  const R = size / 2 - 2;
  g.translate(size / 2, size / 2);
  g.lineCap = "round";
  const width = Math.max(1.2, size / 14);
  // Two passes: an ice-blue outline, then white on top, so the flakes read
  // on the white sections of the site as well as on the dark ones.
  for (const [color, w] of [["rgba(84,130,176,.75)", width + 1.6], ["#fff", width]] as const) {
  g.strokeStyle = color;
  g.lineWidth = w;
  for (let k = 0; k < 6; k++) {
    g.save();
    g.rotate((k * Math.PI) / 3);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -R);
    // side branches differ per variant
    const branches = variant === 0 ? [0.45, 0.72] : variant === 1 ? [0.35, 0.58, 0.8] : [0.6];
    for (const b of branches) {
      const len = R * (variant === 2 ? 0.42 : 0.3) * (1.1 - b * 0.5);
      g.moveTo(0, -R * b);
      g.lineTo(-len, -R * b - len);
      g.moveTo(0, -R * b);
      g.lineTo(len, -R * b - len);
    }
    g.stroke();
    g.restore();
  }
  }
  if (variant === 2) {
    g.beginPath();
    g.arc(0, 0, R * 0.18, 0, Math.PI * 2);
    g.fillStyle = "#fff";
    g.fill();
  }
  return c;
}

function drawDot(size: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = c.height = Math.ceil(size * dpr);
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.5, "rgba(236,244,251,.95)");
  grad.addColorStop(0.78, "rgba(120,160,200,.55)");
  grad.addColorStop(1, "rgba(120,160,200,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

export function HolidaySnowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!document.body.classList.contains("evlv-holiday")) return;
    // Visitors who ask for reduced motion get fewer, slower flakes.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprites = [drawCrystal(40, 0), drawCrystal(40, 1), drawCrystal(40, 2), drawDot(14)];
    let w = 0, h = 0, dpr = 1;
    let flakes: Flake[] = [];
    const make = (anyY: boolean): Flake => {
      const crystal = Math.random() < 0.55;
      const r = crystal ? 8 + Math.random() * 11 : 3.5 + Math.random() * 4;
      return {
        x: Math.random() * w,
        y: anyY ? Math.random() * h : -r * 2,
        r,
        vy: (0.35 + r * 0.045 + Math.random() * 0.3) * (calm ? 0.45 : 1),
        sway: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.012,
        rot: Math.random() * Math.PI,
        sprite: crystal ? Math.floor(Math.random() * 3) : 3,
        alpha: 0.75 + Math.random() * 0.25,
      };
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const target = calm ? (w < 640 ? 16 : 30) : w < 640 ? 34 : 70;
      flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(make(true));
    };
    resize();

    let raf = 0;
    let last = performance.now();
    let wind = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      wind = Math.sin(now / 7000) * 0.35;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.012 * dt;
        f.y += f.vy * dt;
        f.x += (Math.sin(f.phase) * f.sway * 0.45 + wind) * dt;
        f.rot += f.spin * dt;
        if (f.y > h + f.r * 2 || f.x < -40 || f.x > w + 40) {
          flakes[i] = make(false);
          continue;
        }
        const size = f.r * 2;
        ctx.globalAlpha = f.alpha;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(sprites[f.sprite], -f.r, -f.r, size, size);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVisibility = () => (document.hidden ? stop() : start());
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    start();
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="xmas-snowfall" aria-hidden="true" />;
}
