"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { profile } from "../lib/content";

/* =====================================================================
   Portrait intro
   Thousands of dots fly in from beyond the viewport on curved paths,
   glowing in the accent colour and cooling to the photo's true colours
   as they land. Once every dot is home, the real (background-free) photo
   resolves on top — then it shatters back into dots and reveals the site.
   Plays once per tab session. Add ?intro to the URL to force a replay.
   ===================================================================== */

type Stage = "pending" | "playing" | "exiting" | "done";

const IntroContext = createContext(true);

/** True once the intro has handed over to the page — the hero waits on this. */
export const useIntroDone = () => useContext(IntroContext);

const SEEN_KEY = "portrait-intro-seen";
const ACCENT = [255, 107, 61] as const;

// Timeline (seconds)
const PHOTO_FADE = 0.9;
const HOLD = 1.1;
const EXIT = 1.15;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;
const easeInCubic = (t: number) => t * t * t;

/**
 * How much a pixel belongs to the subject (0 = studio backdrop, 1 = person).
 * The backdrop is a bright, cool, near-neutral grey; skin is warm and the
 * hair, jacket and shirt are dark — so "bright and not warm" is background.
 */
function subjectAlpha(r: number, g: number, b: number) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const background = smooth(95, 125, lum) * (1 - smooth(10, 22, r - b));
  return 1 - background;
}

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const [stage, setStage] = useState<Stage>("pending");

  useEffect(() => {
    const force = new URLSearchParams(window.location.search).has("intro");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* storage blocked — just play it */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decided from browser-only state after hydration
    setStage(reduced || (seen && !force) ? "done" : "playing");
  }, []);

  const handleExit = useCallback(() => setStage("exiting"), []);
  const handleDone = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    setStage("done");
  }, []);

  return (
    <IntroContext.Provider value={stage === "exiting" || stage === "done"}>
      {children}
      {stage !== "done" && (
        <PortraitIntro run={stage === "playing" || stage === "exiting"} onExit={handleExit} onDone={handleDone} />
      )}
    </IntroContext.Provider>
  );
}

function PortraitIntro({ run, onExit, onDone }: { run: boolean; onExit: () => void; onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});
  const [caption, setCaption] = useState(false);
  const [leaving, setLeaving] = useState(false);

  // Lock scrolling while the overlay is up
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!run) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onExit();
      onDone();
      return;
    }

    let cancelled = false;
    let raf = 0;
    const cleanups: (() => void)[] = [];

    const img = new Image();
    img.decoding = "async";
    img.src = profile.portrait.src;

    img
      .decode()
      .then(() => {
        if (!cancelled) start(img);
      })
      .catch(() => {
        if (!cancelled) {
          onExit();
          onDone();
        }
      });

    function start(image: HTMLImageElement) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(vw * dpr);
      canvas!.height = Math.round(vh * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* ---------- Layout: portrait centred, slightly above the middle ---------- */
      const aspect = image.naturalHeight / image.naturalWidth;
      const pw = Math.min(vw * 0.88, (vh * 0.6) / aspect, 640);
      const ph = pw * aspect;
      const px = (vw - pw) / 2;
      const py = (vh - ph) / 2 - vh * 0.04;
      const gap = vw < 640 ? 3.6 : 4.4;
      // Pin the caption just under where the portrait visibly ends
      if (captionRef.current) captionRef.current.style.top = `${py + ph * 0.92 + 12}px`;

      /* ---------- Sample the photo into a dot grid ---------- */
      const cols = Math.round(pw / gap);
      const rows = Math.round(ph / gap);
      const sampler = document.createElement("canvas");
      sampler.width = cols;
      sampler.height = rows;
      const sctx = sampler.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(image, 0, 0, cols, rows);
      const px32 = sctx.getImageData(0, 0, cols, rows).data;

      // Face sits roughly here in the frame — the portrait builds outward from it
      const faceX = px + pw * 0.52;
      const faceY = py + ph * 0.36;
      const reach = Math.hypot(pw, ph) * 0.62;
      const far = Math.hypot(vw, vh) * 0.62;

      const tx: number[] = [], ty: number[] = [];
      const sx: number[] = [], sy: number[] = [];
      const delay: number[] = [], dur: number[] = [], swirl: number[] = [];
      const rad: number[] = [], cr: number[] = [], cg: number[] = [], cb: number[] = [];
      const fill: string[] = [], step: number[] = [], fade: number[] = [];
      const ex: number[] = [], ey: number[] = [];
      const offX: number[] = [], offY: number[] = [];

      for (let y = 0; y < rows; y++) {
        // Fade the bottom edge so the jacket doesn't end on a hard line
        const bottomFade = 1 - smooth(0.8, 1, y / rows);
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = px32[i], g = px32[i + 1], b = px32[i + 2];
          const a = subjectAlpha(r, g, b);
          if (a < 0.5 || bottomFade < 0.04 || Math.random() > a * 1.15) continue;

          const X = px + (x + 0.5) * gap + (Math.random() - 0.5) * gap * 0.25;
          const Y = py + (y + 0.5) * gap + (Math.random() - 0.5) * gap * 0.25;
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Lift the darks a touch so the black jacket still reads on a black page
          const R = Math.round(30 + r * 0.9), G = Math.round(30 + g * 0.9), B = Math.round(32 + b * 0.9);

          const ang = Math.random() * Math.PI * 2;
          const dist = far * (0.85 + Math.random() * 0.7);
          const dn = Math.min(1, Math.hypot(X - faceX, Y - faceY) / reach);

          tx.push(X);
          ty.push(Y);
          sx.push(vw / 2 + Math.cos(ang) * dist);
          sy.push(vh / 2 + Math.sin(ang) * dist);
          delay.push(dn * 0.8 + Math.random() * 0.5);
          dur.push(1.05 + Math.random() * 0.5);
          swirl.push((Math.random() - 0.5) * Math.min(vw, 900) * 0.45);
          rad.push(gap * (0.3 + 0.2 * lum));
          cr.push(R);
          cg.push(G);
          cb.push(B);
          fill.push("");
          fade.push(bottomFade);
          step.push(-1);
          // Exit: burst outward from the face with some scatter
          const ea = Math.atan2(Y - faceY, X - faceX) + (Math.random() - 0.5) * 0.9;
          const ev = far * (0.5 + Math.random() * 0.9);
          ex.push(Math.cos(ea) * ev);
          ey.push(Math.sin(ea) * ev);
          offX.push(0);
          offY.push(0);
        }
      }

      const n = tx.length;
      let assembled = 0;
      for (let i = 0; i < n; i++) assembled = Math.max(assembled, delay[i] + dur[i]);

      /* ---------- The finished photo, cut out of its backdrop ---------- */
      const photo = document.createElement("canvas");
      photo.width = Math.round(pw * dpr);
      photo.height = Math.round(ph * dpr);
      const pctx = photo.getContext("2d", { willReadFrequently: true })!;
      pctx.drawImage(image, 0, 0, photo.width, photo.height);
      const pd = pctx.getImageData(0, 0, photo.width, photo.height);
      const d = pd.data;
      for (let y = 0; y < photo.height; y++) {
        const bottomFade = 1 - smooth(0.78, 1, y / photo.height);
        for (let x = 0; x < photo.width; x++) {
          const i = (y * photo.width + x) * 4;
          d[i + 3] = Math.round(255 * subjectAlpha(d[i], d[i + 1], d[i + 2]) * bottomFade);
        }
      }
      pctx.putImageData(pd, 0, 0);

      /* ---------- Interaction ---------- */
      let mx = -9999, my = -9999;
      const onMove = (e: PointerEvent) => {
        mx = e.clientX;
        my = e.clientY;
      };
      const onLeave = () => {
        mx = my = -9999;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerleave", onLeave);
      });

      const t0 = performance.now();
      let exitAt = assembled + PHOTO_FADE + HOLD;
      let exiting = false;
      let captionShown = false;

      skipRef.current = () => {
        const now = (performance.now() - t0) / 1000;
        if (!exiting) exitAt = Math.min(exitAt, now);
      };

      const frame = (ms: number) => {
        const t = (ms - t0) / 1000;
        ctx!.clearRect(0, 0, vw, vh);

        if (!exiting && t >= exitAt) {
          exiting = true;
          setLeaving(true);
          onExit();
        }
        if (!captionShown && t >= assembled - 0.2) {
          captionShown = true;
          setCaption(true);
        }

        const te = exiting ? clamp01((t - exitAt) / EXIT) : 0;
        const burst = easeInCubic(te);
        const repel = !exiting && mx > -9999;
        let landed = 0;
        // Dots step aside as the photo resolves, and come back for the exit burst
        const photoIn = smooth(assembled - 0.15, assembled + PHOTO_FADE, t);
        const dotsAlpha = exiting ? 1 - te : 1 - photoIn;

        for (let i = 0; i < n; i++) {
          const local = (t - delay[i]) / dur[i];
          if (local <= 0 && !exiting) continue;
          const p = exiting ? 1 : clamp01(local);
          const e = easeOutQuart(p);
          if (p >= 1) landed++;

          // Curved flight: straight lerp plus a sideways swing that vanishes on landing
          const lx = tx[i] - sx[i], ly = ty[i] - sy[i];
          const len = Math.hypot(lx, ly) || 1;
          const bend = Math.sin(Math.PI * e) * swirl[i];
          let x = sx[i] + lx * e + (-ly / len) * bend;
          let y = sy[i] + ly * e + (lx / len) * bend;

          // Cursor gently parts the dots; a spring brings them home
          if (repel && p >= 1) {
            const dx = tx[i] + offX[i] - mx, dy = ty[i] + offY[i] - my;
            const dist2 = dx * dx + dy * dy;
            if (dist2 < 8100) {
              const dist = Math.sqrt(dist2) || 1;
              const f = (1 - dist / 90) * 5;
              offX[i] += (dx / dist) * f;
              offY[i] += (dy / dist) * f;
            }
          }
          offX[i] *= 0.86;
          offY[i] *= 0.86;
          x += offX[i] + ex[i] * burst;
          y += offY[i] + ey[i] * burst;

          // Colour cools from accent glow to the true pixel colour (quantised to avoid per-frame strings)
          const s = Math.round(e * 8);
          if (s !== step[i]) {
            step[i] = s;
            const k = s / 8;
            fill[i] = `rgb(${Math.round(ACCENT[0] + (cr[i] - ACCENT[0]) * k)},${Math.round(
              ACCENT[1] + (cg[i] - ACCENT[1]) * k
            )},${Math.round(ACCENT[2] + (cb[i] - ACCENT[2]) * k)})`;
          }

          ctx!.globalAlpha = Math.min(1, Math.max(0, local) * 4) * fade[i] * dotsAlpha;
          ctx!.fillStyle = fill[i];
          const r = rad[i] * (exiting ? 1 + burst * 0.6 : 0.6 + 0.4 * e);
          ctx!.beginPath();
          ctx!.arc(x, y, r, 0, Math.PI * 2);
          ctx!.fill();
        }

        // The real photo resolves over the dots, then leaves first on exit
        const photoOut = exiting ? 1 - smooth(0, 0.3, t - exitAt) : 1;
        const photoAlpha = photoIn * photoOut;
        if (photoAlpha > 0.001) {
          ctx!.globalAlpha = photoAlpha;
          ctx!.drawImage(photo, px, py, pw, ph);
        }
        ctx!.globalAlpha = 1;

        if (progressRef.current) {
          progressRef.current.textContent = String(Math.round((landed / n) * 100)).padStart(2, "0");
        }

        if (exiting && te >= 1) {
          onDone();
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
    };
  }, [run, onExit, onDone]);

  // Esc / Enter skips straight to the reveal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") skipRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      id="portrait-intro"
      role="presentation"
      className={`fixed inset-0 z-[95] ${leaving ? "pointer-events-none" : ""}`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-ink-950 transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          leaving ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="bg-blueprint absolute inset-0 opacity-60" />
        <div className="absolute left-1/2 top-[44%] h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.07] blur-[90px]" />
      </div>

      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

      {/* Caption under the portrait */}
      <div
        ref={captionRef}
        aria-hidden="true"
        className={`absolute inset-x-0 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          caption && !leaving ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <p className="text-2xl font-semibold tracking-[-0.04em] text-fg sm:text-3xl">{profile.name}</p>
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-subtle">{profile.role}</p>
      </div>

      {/* HUD */}
      <div
        className={`absolute inset-x-0 bottom-0 flex items-center justify-between px-5 py-5 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle transition-opacity duration-500 sm:px-8 ${
          leaving ? "opacity-0" : "opacity-100"
        }`}
      >
        <span aria-hidden="true">
          Assembling <span ref={progressRef} className="tabular-nums text-accent">00</span>%
        </span>
        <button
          type="button"
          onClick={() => skipRef.current()}
          className="rounded-full border border-line px-3.5 py-1.5 transition-colors hover:border-line-strong hover:text-fg"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
