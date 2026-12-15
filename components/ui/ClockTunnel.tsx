"use client";

import { useMotionValueEvent, type MotionValue } from "framer-motion";
import { useEffect, useRef } from "react";

/* =====================================================================
   Clock tunnel
   A row of clock dials receding into the distance behind the year. As you
   scroll down the timeline you travel deeper "back in time": the dials
   wind backwards, their hands turn, and dust drifts past. It only redraws
   when the scroll position (or the theme, or the size) changes.
   ===================================================================== */

const RINGS = 12;
const GAP = 340;
const FOCAL = 520;
const R = 620;

type Dust = { a: number; r: number; z: number; s: number };

function fgRgb() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--color-fg").trim();
  const hex = raw.replace("#", "");
  if (hex.length === 6) {
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
  }
  return "237,237,239";
}

type ClockTunnelProps = {
  progress: MotionValue<number>;
  chapters: number;
  /** The tunnel is centred on this element when it is on screen (the big year), else on the canvas. */
  anchor?: React.RefObject<HTMLElement | null>;
  className?: string;
};

export function ClockTunnel({ progress, chapters, anchor, className = "" }: ClockTunnelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({ w: 0, h: 0, dpr: 1, rgb: "237,237,239", reduced: false });
  const dust = useRef<Dust[]>([]);

  // the drawing routine lives in a ref, so scroll, resize and theme changes all call the latest one
  const drawRef = useRef<(p: number) => void>(() => {});
  useEffect(() => {
    drawRef.current = (p: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const { w, h, dpr, rgb, reduced } = state.current;
      if (!canvas || !ctx || !w) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      let cx = w / 2;
      let cy = h / 2;
      const a = anchor?.current;
      if (a && a.offsetParent) {
        const box = canvas.getBoundingClientRect();
        const r = a.getBoundingClientRect();
        cx = r.left + r.width / 2 - box.left;
        cy = r.top + r.height / 2 - box.top;
      }
      const k = Math.min(w, h) / (w < 768 ? 520 : 620);
      const pp = reduced ? 0 : p;
      const camZ = pp * Math.max(1, chapters - 1) * GAP * 1.6; // scrolling carries you deeper into the past
      const spin = -pp * Math.PI * 1.5; // the dials wind backwards
      const len = RINGS * GAP;
      ctx.lineCap = "round";

      for (let i = 0; i < RINGS; i++) {
        const z = (((i * GAP - camZ) % len) + len) % len + 60;
        const s = (FOCAL / z) * k;
        // fades out as it comes close, so it never sits heavily over the text
        const fog = Math.min(1, Math.max(0, (z - 260) / 1100)) * Math.max(0, 1 - z / len);
        if (fog <= 0.01) continue;
        const rr = R * s;
        const rot = spin + i * 0.21;

        ctx.strokeStyle = `rgba(${rgb},${(fog * 0.26).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, 1.4 * s);
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();

        // ticks: long ones on the hours, batched into two paths per dial
        const T = w < 768 ? 36 : 60;
        for (const hour of [false, true]) {
          const l = (hour ? 46 : 18) * s;
          ctx.beginPath();
          for (let j = 0; j < T; j++) {
            if ((j % (T / 12) === 0) !== hour) continue;
            const a = rot + (j / T) * Math.PI * 2;
            const c = Math.cos(a);
            const d = Math.sin(a);
            ctx.moveTo(cx + c * (rr - l), cy + d * (rr - l));
            ctx.lineTo(cx + c * rr, cy + d * rr);
          }
          ctx.strokeStyle = `rgba(${rgb},${(fog * (hour ? 0.5 : 0.25)).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, (hour ? 3 : 1.4) * s);
          ctx.stroke();
        }

        // a single hand on each dial, turning faster than the dial
        const ha = rot * 3 + i;
        ctx.strokeStyle = `rgba(${rgb},${(fog * 0.3).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, 2.4 * s);
        if (rr < Math.max(w, h) * 0.6) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ha) * rr * 0.55, cy + Math.sin(ha) * rr * 0.55);
          ctx.stroke();
        }
      }

      // dust drifting past
      for (const q of dust.current) {
        const z = (((q.z - camZ * 1.1) % len) + len) % len + 40;
        const s = (FOCAL / z) * k;
        const fog = Math.min(1, Math.max(0, (z - 300) / 900)) * Math.max(0, 1 - z / len);
        const a = q.a + spin * 0.3;
        ctx.fillStyle = `rgba(${rgb},${(fog * 0.5).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * q.r * s, cy + Math.sin(a) * q.r * s, Math.max(0.5, q.s * s * 2.2), 0, Math.PI * 2);
        ctx.fill();
      }
    };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    dust.current = Array.from({ length: 50 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 120 + Math.random() * 760,
      z: Math.random() * RINGS * GAP,
      s: 0.6 + Math.random() * 1.4,
    }));
    state.current.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.current.rgb = fgRgb();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      state.current = { ...state.current, w, h, dpr };
      drawRef.current(progress.get());
    };
    resize();
    // the year settles into place after fonts load and the page lays out
    const settle = window.setTimeout(() => drawRef.current(progress.get()), 600);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // the pull cord flips the theme: re-read the ink colour
    const mo = new MutationObserver(() => {
      state.current.rgb = fgRgb();
      drawRef.current(progress.get());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });

    // while on screen, keep the tunnel centred on the year as the page moves under it
    let visible = false;
    let frame = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const onScroll = () => {
      if (!visible || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        drawRef.current(progress.get());
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      clearTimeout(settle);
      ro.disconnect();
      mo.disconnect();
    };
  }, [progress]);

  useMotionValueEvent(progress, "change", (v) => drawRef.current(v));

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
