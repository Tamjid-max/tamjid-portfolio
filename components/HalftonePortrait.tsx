"use client";

import { useEffect, useRef } from "react";

type Dot = { x: number; y: number; r: number; warm: number; sx: number; sy: number; delay: number; ox: number; oy: number };

const GAP = 6; // CSS px between dot centres
const INTRO = 1.6; // seconds for the fly-in
const SCAN = 5; // seconds per scan sweep

const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/**
 * Renders a photo as an animated halftone "signal" portrait on canvas.
 * `cutout` = the image has a transparent background; otherwise an oval fade hides the background.
 */
export function HalftonePortrait({ src, alt, cutout, once = false, className = "" }: { src: string; alt: string; cutout: boolean; once?: boolean; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Theme is read on every build so the portrait follows the light/dark switch.
    let dark = false;
    let ink = "#1c2340";
    let warm = "#f2a27c";
    function readTheme() {
      const css = getComputedStyle(document.documentElement);
      // Light dots on a dark page must grow with brightness, dark dots on a light page with darkness.
      dark = document.documentElement.dataset.theme === "dark";
      ink = css.getPropertyValue("--ink").trim() || ink;
      warm = css.getPropertyValue("--peach").trim() || warm;
    }

    let dots: Dot[] = [];
    let W = 0;
    let H = 0;
    let raf = 0;
    let start = 0;
    let visible = true;
    const mouse = { x: -1e4, y: -1e4 };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = `${src}${src.includes("?") ? "&" : "?"}w=640&fm=png`;

    function build() {
      readTheme();
      W = el!.clientWidth;
      H = Math.round((W * img.naturalHeight) / img.naturalWidth);
      el!.style.height = `${H}px`;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas!.width = W * dpr;
      canvas!.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sample the photo at one pixel per dot.
      const cols = Math.floor(W / GAP);
      const rows = Math.floor(H / GAP);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.drawImage(img, 0, 0, cols, rows);
      const px = o.getImageData(0, 0, cols, rows).data;

      // Auto-levels: stretch the subject's own 5th–95th percentile luminance to full range.
      const lums: number[] = [];
      for (let k = 0; k < px.length; k += 4) if (px[k + 3] > 128) lums.push(0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2]);
      lums.sort((a, b) => a - b);
      const lo = lums.length ? lums[Math.floor(lums.length * 0.05)] / 255 : 0;
      const hi = lums.length ? lums[Math.floor(lums.length * 0.95)] / 255 : 1;

      dots = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = (j * cols + i) * 4;
          let a = px[k + 3] / 255;
          if (!cutout) {
            // Oval fade centred on the head and shoulders.
            const dx = (i / cols - 0.5) / 0.46;
            const dy = (j / rows - 0.45) / 0.55;
            a *= 1 - smooth(0.55, 1, Math.hypot(dx, dy));
          }
          a *= 1 - smooth(0.62, 1, j / rows); // dissolve the bottom edge into the page
          if (a < 0.04) continue;
          const lum = (0.2126 * px[k] + 0.7152 * px[k + 1] + 0.0722 * px[k + 2]) / 255;
          const c = Math.min(Math.max((lum - lo) / Math.max(hi - lo, 0.05), 0), 1);
          const r = (GAP / 2) * Math.pow(dark ? c : 1 - c, 0.8) * a;
          if (r < 0.35) continue;
          const x = i * GAP + GAP / 2;
          const y = j * GAP + GAP / 2;
          const ang = Math.random() * Math.PI * 2;
          const dist = 40 + Math.random() * 160;
          dots.push({ x, y, r, warm: dark ? 1 - c : c, sx: x + Math.cos(ang) * dist, sy: y + Math.sin(ang) * dist, delay: (y / H) * 0.55 + Math.random() * 0.25, ox: 0, oy: 0 });
        }
      }
    }

    function draw(now: number) {
      const t = reduce ? 99 : (now - start) / 1000;
      const scanY = ((t - INTRO) / SCAN) % 1.2 * H - 0.1 * H; // sweeps top→bottom with a short pause
      ctx!.clearRect(0, 0, W, H);
      const cool = new Path2D();
      const hot = new Path2D();
      for (const d of dots) {
        const p = ease((t - d.delay) / (INTRO - 0.55));
        let x = d.sx + (d.x - d.sx) * p;
        let y = d.sy + (d.y - d.sy) * p;
        // Cursor pushes dots aside, then they ease back.
        const mx = x - mouse.x;
        const my = y - mouse.y;
        const md = Math.hypot(mx, my);
        const push = md < 70 ? (1 - md / 70) * 10 : 0;
        d.ox += ((md ? (mx / md) * push : 0) - d.ox) * 0.15;
        d.oy += ((md ? (my / md) * push : 0) - d.oy) * 0.15;
        x += d.ox;
        y += d.oy;
        const band = t > INTRO && !reduce ? Math.max(0, 1 - Math.abs(y - scanY) / 26) : 0;
        const r = d.r * (0.4 + 0.6 * p) * (1 + band * 0.55);
        const path = band > 0.35 || d.warm > 0.72 ? hot : cool;
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx!.globalAlpha = Math.min(1, t / 0.4);
      ctx!.fillStyle = ink;
      ctx!.fill(cool);
      ctx!.fillStyle = warm;
      ctx!.fill(hot);
    }

    function loop(now: number) {
      if (visible) draw(now);
      // `once`: play only the fly-in, then stop (the clear photo fades in over it).
      if (once && (now - start) / 1000 > INTRO) return;
      raf = requestAnimationFrame(loop);
    }

    img.onload = () => {
      build();
      start = performance.now();
      if (reduce) draw(start);
      else raf = requestAnimationFrame(loop);
    };

    const mo = new MutationObserver(() => img.complete && img.naturalWidth && build());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = new ResizeObserver(() => img.complete && img.naturalWidth && build());
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const move = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
    };
    const leave = () => ((mouse.x = -1e4), (mouse.y = -1e4));
    if (!reduce) {
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [src, cutout, once]);

  return (
    <div ref={wrap} className={`relative w-full ${className}`}>
      <canvas ref={canvasRef} role="img" aria-label={alt} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
