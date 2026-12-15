"use client";

import { useEffect, useRef, useState } from "react";
import { useIntroDone } from "./PortraitIntro";

/* =====================================================================
   Pull cord — light / dark switch
   A verlet rope hangs from the top edge of the screen with a wooden knob.
   Grab the knob and pull it down past the click point to switch the theme,
   or just tap / click it (Enter or Space on the keyboard) for a quick tug.
   Brushing past it with the mouse makes it swing. The rope sleeps once it
   hangs still, so it costs nothing while you scroll.
   ===================================================================== */

export type Mode = "dark" | "light";
export const MODE_KEY = "mode";

const SEGMENTS = 13;
const SEG_LEN = 8;
const ROPE_LEN = SEGMENTS * SEG_LEN;
const PULL_TRIGGER = 34; // px beyond the resting length that clicks the switch
const MAX_PULL = 70;
const GRAVITY = 0.55;
const DAMPING = 0.985;
const KNOB_R = 7.5;
const CANVAS_H = ROPE_LEN + MAX_PULL + 60;

type P = { x: number; y: number; px: number; py: number };

/** Applies a theme, growing it out of (x, y) when the browser supports View Transitions. */
export function applyMode(mode: Mode, x: number, y: number) {
  const root = document.documentElement;
  const set = () => {
    if (mode === "light") root.dataset.mode = "light";
    else delete root.dataset.mode;
  };
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* storage blocked — the switch still works for this visit */
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduced) return set();

  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  doc.startViewTransition(set).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}

/** Where the rope hangs: just outside the content column on wide screens, near the right edge otherwise. */
function anchorX() {
  const w = document.documentElement.clientWidth;
  if (w >= 1280) return Math.min(w - 22, (w + 1152) / 2 + 30);
  return w >= 640 ? w - 16 : w - 9;
}

export default function PullCord() {
  const introDone = useIntroDone();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<Mode>("dark");
  const modeRef = useRef<Mode>("dark");

  useEffect(() => {
    const initial: Mode = document.documentElement.dataset.mode === "light" ? "light" : "dark";
    modeRef.current = initial;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the theme is decided by an inline script before hydration
    setMode(initial);
  }, []);

  useEffect(() => {
    if (!introDone) return;
    const canvas = canvasRef.current;
    const knob = knobRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !knob || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ax = anchorX();
    let dpr = 1;
    let frame = 0;
    let still = 0;

    // starts folded up above the screen, then drops and swings into place
    // (a slight sideways curl: a rope stacked perfectly straight up would balance there forever)
    const pts: P[] = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
      const y = reduced ? i * SEG_LEN : -i * SEG_LEN * 0.6;
      const x = reduced ? ax : ax - i * 3.5;
      return { x, y, px: x, py: y };
    });
    const end = pts[SEGMENTS];

    let dragging = false;
    let pointerId = -1;
    let grab = { x: 0, y: 0 };
    let downAt = { x: 0, y: 0, t: 0 };
    let moved = false;
    let armed = true; // the switch clicks once per pull
    let lastPointer = { x: 0, y: 0, vx: 0, vy: 0 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      // clientWidth: the layout width without the scrollbar, so the canvas can never widen the page
      const vw = document.documentElement.clientWidth;
      canvas.width = vw * dpr;
      canvas.height = CANVAS_H * dpr;
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${CANVAS_H}px`;
      const nx = anchorX();
      const dx = nx - ax;
      ax = nx;
      pts.forEach((p) => {
        p.x += dx;
        p.px += dx;
      });
      wake();
    };

    const toggle = () => {
      const next: Mode = modeRef.current === "dark" ? "light" : "dark";
      modeRef.current = next;
      setMode(next);
      applyMode(next, end.x, end.y);
    };

    /* ----- physics ----- */
    const step = () => {
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (dragging && i === SEGMENTS) continue;
        const vx = (p.x - p.px) * DAMPING;
        const vy = (p.y - p.py) * DAMPING;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }
      pts[0].x = ax;
      pts[0].y = 0;
      if (dragging) {
        // the hand sets the knob, but no further than the rope (plus the switch's travel) allows
        const dx = grab.x - ax;
        const dy = Math.max(grab.y, 0);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, (ROPE_LEN + MAX_PULL) / d);
        end.x = ax + dx * k;
        end.y = dy * k;
        end.px = end.x;
        end.py = end.y;
      }
      for (let it = 0; it < 14; it++) {
        for (let i = 0; i < SEGMENTS; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          // with the knob held past the rope's length the segments can't all be satisfied,
          // so the rope pulls taut: that extra reach is the switch's travel
          const diff = (d - SEG_LEN) / d;
          const aFixed = i === 0;
          const bFixed = dragging && i + 1 === SEGMENTS;
          if (aFixed && bFixed) continue;
          const wa = aFixed ? 0 : bFixed ? 1 : 0.5;
          const wb = bFixed ? 0 : aFixed ? 1 : 0.5;
          a.x += dx * diff * wa;
          a.y += dy * diff * wa;
          b.x -= dx * diff * wb;
          b.y -= dy * diff * wb;
        }
      }
      if (dragging) {
        const stretch = Math.hypot(end.x - ax, end.y) - ROPE_LEN;
        if (armed && stretch > PULL_TRIGGER) {
          armed = false;
          toggle();
          navigator.vibrate?.(8);
        } else if (!armed && stretch < PULL_TRIGGER - 14) armed = true;
      }
    };

    /* ----- drawing ----- */
    const draw = () => {
      // clear in raw canvas pixels: with the scaled transform a zoomed-out page (dpr < 1)
      // would leave the right edge, where the rope hangs, uncleared and smear every frame
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const light = modeRef.current === "light";

      // the cord: a dark edge, the cotton body, then a thin lit side
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(end.x, end.y);
      };
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      path();
      ctx.strokeStyle = light ? "rgba(60,45,30,0.55)" : "rgba(0,0,0,0.6)";
      ctx.lineWidth = 3.6;
      ctx.stroke();
      path();
      ctx.strokeStyle = "#cdbb9f";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // braid: short dashes give it a twisted look
      path();
      ctx.setLineDash([2.2, 2.6]);
      ctx.strokeStyle = "rgba(120,95,65,0.55)";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.setLineDash([]);

      // knob, hanging in line with the last bit of rope
      const prev = pts[SEGMENTS - 1];
      const ang = Math.atan2(end.y - prev.y, end.x - prev.x) - Math.PI / 2;
      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(ang);
      // cast shadow on the wall behind
      ctx.fillStyle = light ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(3, KNOB_R + 6, KNOB_R * 0.95, KNOB_R * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
      // brass ferrule where the cord is crimped
      const brass = ctx.createLinearGradient(-3, 0, 3, 0);
      brass.addColorStop(0, "#8a6a2c");
      brass.addColorStop(0.5, "#f1d48a");
      brass.addColorStop(1, "#7a5a22");
      ctx.fillStyle = brass;
      ctx.fillRect(-2.6, -1, 5.2, 5);
      // turned walnut body
      const wood = ctx.createRadialGradient(-KNOB_R * 0.4, KNOB_R * 0.6, 1, 0, KNOB_R + 4, KNOB_R * 1.6);
      wood.addColorStop(0, "#a8724a");
      wood.addColorStop(0.55, "#6b3f22");
      wood.addColorStop(1, "#2f1a0d");
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.ellipse(0, KNOB_R + 4, KNOB_R * 0.82, KNOB_R * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      // grain
      ctx.strokeStyle = "rgba(30,15,5,0.35)";
      ctx.lineWidth = 0.6;
      for (const o of [-2.6, 0.4, 3]) {
        ctx.beginPath();
        ctx.moveTo(o, 5);
        ctx.quadraticCurveTo(o + 1.2, KNOB_R + 4, o - 0.4, KNOB_R * 2 + 1);
        ctx.stroke();
      }
      // crisp specular streak
      ctx.strokeStyle = "rgba(255,240,220,0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, KNOB_R + 4, KNOB_R * 0.55, Math.PI * 1.05, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();

      // keep the real button (focus ring, screen readers, hit area) on the knob
      knob.style.transform = `translate(${end.x - 18}px, ${end.y - 6}px)`;
    };

    /* ----- loop: runs while the rope moves, sleeps when it hangs still ----- */
    const tick = () => {
      const before = pts.map((p) => ({ x: p.x, y: p.y }));
      step();
      draw();
      // largest distance any point moved this frame (x and y separately, so a diagonal swing can't cancel out)
      let motion = 0;
      pts.forEach((p, i) => (motion = Math.max(motion, Math.abs(p.x - before[i].x), Math.abs(p.y - before[i].y))));
      // only sleep once the knob truly hangs at rest below the anchor, never mid-swing or folded up
      const atRest = end.y > ROPE_LEN - 6 && Math.abs(end.x - ax) < 3;
      still = motion < 0.01 && atRest && !dragging ? still + 1 : 0;
      frame = still > 40 ? 0 : requestAnimationFrame(tick);
    };
    function wake() {
      still = 0;
      if (!frame) frame = requestAnimationFrame(tick);
    }

    /* ----- input ----- */
    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      dragging = true;
      pointerId = e.pointerId;
      knob.setPointerCapture(e.pointerId);
      grab = { x: e.clientX, y: e.clientY };
      downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
      moved = false;
      armed = true;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (dragging && e.pointerId === pointerId) {
        lastPointer = { x: e.clientX, y: e.clientY, vx: e.clientX - grab.x, vy: e.clientY - grab.y };
        grab = { x: e.clientX, y: e.clientY };
        if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) moved = true;
        return;
      }
      // brushing past the rope with the mouse nudges it
      if (e.pointerType !== "mouse" || e.clientY > CANVAS_H) return;
      const vx = e.clientX - lastPointer.x;
      lastPointer = { x: e.clientX, y: e.clientY, vx, vy: 0 };
      for (let i = 2; i < pts.length; i++) {
        const p = pts[i];
        if (Math.abs(p.x - e.clientX) < 10 && Math.abs(p.y - e.clientY) < 10) {
          p.px -= Math.max(-6, Math.min(6, vx)) * 0.5;
          wake();
          break;
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      // fling: carry the hand's last velocity into the rope
      end.px = end.x - lastPointer.vx * 0.6;
      end.py = end.y - lastPointer.vy * 0.6;
      if (!moved && performance.now() - downAt.t < 400) {
        // a quick tug: yank the cord just past the click point
        end.py = end.y - 22;
        toggle();
      }
      wake();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      end.py = end.y - 22;
      toggle();
      wake();
    };

    resize();
    knob.addEventListener("pointerdown", onDown);
    knob.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frame);
      knob.removeEventListener("pointerdown", onDown);
      knob.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", resize);
    };
  }, [introDone]);

  return (
    <>
      <canvas ref={canvasRef} data-cord aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[65]" />
      <button
        ref={knobRef}
        data-cord
        type="button"
        aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title="Pull for light / dark"
        className={`fixed left-0 top-0 z-[66] h-9 w-9 cursor-grab touch-none rounded-full active:cursor-grabbing ${
          introDone ? "" : "invisible"
        }`}
        // inline so the global `button { touch-action: manipulation }` rule cannot win: a drag must never turn into a scroll
        style={{ transform: "translate(-100px, -100px)", touchAction: "none" }}
      />
    </>
  );
}
