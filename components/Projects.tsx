"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowLeft, ArrowUpRight, Check, Github, Lock } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { projects, type Project } from "../lib/content";
import { ease } from "../lib/motion";
import { lockScroll, scrollToTarget } from "../lib/scroll";
import { Tag } from "./ui/Icons";

/** Live badge for a project that is still being built. */
function StatusBadge({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-line-strong bg-ink-900/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted ${className}`}
    >
      <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-[#4ade80]" aria-hidden="true" />
      {text}
    </span>
  );
}

/* =====================================================================
   Projects: one door per project
   A lit wall of arched doors. Hover a door and the others fade away, it
   cracks open and its story appears in the space they leave; a badge on
   the cursor says "Click to enter". Click and the handle presses, the door
   swings open, and you walk through: the whole wall scales up around the
   dark gap beside the door until it fills the screen, and the project's
   room floats in out of the dark. "Back to the doors" walks you back out
   and the door swings shut. On phones the wall stays pinned while you
   scroll, moving one door along per stretch of scrolling.
   ===================================================================== */

const N = projects.length;
const DOORS: Record<string, { color: string; plate: string }> = {
  lms: { color: "#233150", plate: "Enterprise LMS" },
  "ride-it": { color: "#4b3442", plate: "Ride-It" },
  ecommerce: { color: "#6c7b64", plate: "E-Commerce" },
};
const doorOf = (p: Project) => DOORS[p.id] ?? { color: "#2b2b33", plate: p.title };
const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const ANG_HOVER = 15; // a crack of light on hover
const ANG_OPEN = 76; // swung open to walk through

/* ---------------------------------------------------------------- */

function Door({
  project,
  angle,
  pressed,
}: {
  project: Project;
  angle: MotionValue<number>;
  pressed: boolean;
}) {
  const { color, plate } = doorOf(project);
  const shade = useTransform(angle, [0, 90], [0, 0.55]);
  const spill = useTransform(angle, [0, 25, 90], [0, 0.8, 1]);

  return (
    <span className="relative block aspect-[1/2.25] w-full">
      {/* stone casing */}
      <span
        className="absolute inset-0 rounded-t-[50cqi] shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_2cqi_6cqi_rgb(0_0_0/0.18),inset_0_1px_0_rgb(255_255_255/0.4)] transition-shadow duration-500 group-data-[on=true]/unit:shadow-[0_0_0_1px_rgb(0_0_0/0.06),2cqi_5cqi_9cqi_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.55)]"
        style={{ background: "linear-gradient(160deg, var(--casing-hi), var(--casing-lo))" }}
      >
        <span className="absolute inset-x-[4.6cqi] bottom-0 top-[4.6cqi] rounded-t-[45.4cqi] border-[0.45cqi] border-b-0 border-black/10" />
      </span>

      {/* the opening: a dark room behind the door, with the project glowing faintly inside */}
      <span className="absolute inset-x-[7.5cqi] bottom-0 top-[7.5cqi] overflow-hidden rounded-t-[42.5cqi] [perspective:160cqi] [perspective-origin:50%_42%]">
        <span className="absolute inset-0 bg-[var(--room)]">
          <Image
            src={project.image}
            alt=""
            fill
            sizes="280px"
            className="object-cover object-top opacity-25 mix-blend-luminosity"
          />
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgb(255_200_140/0.18),transparent_60%)]" />
        </span>
        {/* warm light spilling out of the gap */}
        <motion.span
          className="absolute inset-y-0 right-0 w-1/2 bg-[linear-gradient(90deg,transparent,rgb(255_210_150/0.22))]"
          style={{ opacity: spill }}
        />

        {/* the door itself, hinged on the left */}
        <motion.span
          data-door
          className="absolute inset-0 origin-left rounded-t-[42.5cqi] [transform-style:preserve-3d]"
          style={{
            rotateY: angle,
            background: `linear-gradient(90deg, rgb(0 0 0 / 0.18), transparent 18%, transparent 82%, rgb(0 0 0 / 0.22)), ${color}`,
            boxShadow: "inset 0 0 0 0.35cqi rgb(0 0 0 / 0.2), inset -2.5cqi 0 3cqi rgb(0 0 0 / 0.18)",
          }}
        >
          {/* fluting */}
          <span
            className="absolute inset-[6cqi] rounded-t-[36cqi] opacity-70"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgb(0 0 0 / 0.22) 0 0.5cqi, transparent 0.5cqi 2.4cqi, rgb(255 255 255 / 0.06) 2.4cqi 2.8cqi, transparent 2.8cqi 3.6cqi)",
              boxShadow: "inset 0 0 0 0.6cqi rgb(0 0 0 / 0.18), inset 0 0 0 1.2cqi rgb(255 255 255 / 0.04)",
            }}
          />
          {/* brass name plate */}
          <span
            className="absolute left-1/2 top-[29%] flex w-[66%] -translate-x-1/2 items-center justify-center rounded-[0.8cqi] px-[3cqi] py-[2.6cqi] text-center font-semibold uppercase leading-[1.15] tracking-[0.12em] text-[#3b2a10] shadow-[0_0.8cqi_1.6cqi_rgb(0_0_0/0.35),inset_0_0.3cqi_0_rgb(255_255_255/0.5)]"
            style={{
              fontSize: "5.6cqi",
              background: "linear-gradient(170deg, #f3dc94 0%, #c9a24c 45%, #e6c574 60%, #a9822f 100%)",
            }}
          >
            {plate}
          </span>
          {/* handle and lock */}
          <span className="absolute right-[9%] top-[60%] block h-[7cqi] w-[7cqi]">
            <span
              className={`absolute right-0 top-0 block h-[7cqi] w-[7cqi] origin-[85%_50%] transition-transform duration-300 ${
                pressed ? "rotate-[-32deg]" : ""
              }`}
            >
              <span
                className="absolute right-0 top-0 h-[7cqi] w-[7cqi] rounded-full shadow-[0_0.6cqi_1cqi_rgb(0_0_0/0.4)]"
                style={{ background: "radial-gradient(circle at 35% 30%, #f8e3a2, #b48a35 70%)" }}
              />
              <span
                className="absolute right-[3cqi] top-[2.2cqi] h-[2.6cqi] w-[22cqi] rounded-full shadow-[0_0.6cqi_1cqi_rgb(0_0_0/0.4)]"
                style={{ background: "linear-gradient(180deg, #f6df9c, #b18734)" }}
              />
            </span>
            <span
              className="absolute right-[1.5cqi] top-[12cqi] block h-[7cqi] w-[4cqi] rounded-[1cqi]"
              style={{ background: "linear-gradient(180deg, #f1d68b, #a97f2e)" }}
            >
              <span className="absolute left-1/2 top-[30%] h-[1.6cqi] w-[1.6cqi] -translate-x-1/2 rounded-full bg-[#140d04]" />
            </span>
          </span>
          {/* the door darkens as it turns away from the light */}
          <motion.span className="absolute inset-0 rounded-[inherit] bg-black" style={{ opacity: shade }} />
        </motion.span>
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- */

type Walk = { tx: number; ty: number; s: number };

/**
 * Walk through the doorway: the whole wall scales up around the dark gap beside the open
 * door until that darkness fills the screen (one GPU-only transform, driven per frame).
 * Calls onCovered the moment the dark covers the screen. Returns the first frame's id.
 */
function walkThrough(
  stage: HTMLElement,
  opening: HTMLElement,
  door: HTMLElement,
  reduced: boolean,
  onStep: (w: Walk) => void,
  onCovered: () => void
) {
  const r = opening.getBoundingClientRect();
  const dr = door.getBoundingClientRect();
  const gapL = Math.min(Math.max(dr.right, r.left), r.right - 6);
  const gw = Math.max(r.right - gapL, 10);
  const gh = r.height;
  const cx = (gapL + r.right) / 2;
  const cy = r.top + gh * 0.5;
  const sr = stage.getBoundingClientRect();
  stage.style.transformOrigin = `${cx - sr.left}px ${cy - sr.top}px`;
  const tx = window.innerWidth / 2 - cx;
  const ty = window.innerHeight / 2 - cy;
  const sEnd = Math.min(60, Math.max(window.innerWidth / gw, window.innerHeight / gh) * 1.15);
  const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const t0 = performance.now();
  const D = reduced ? 1 : 1500;
  let covered = false;

  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / D);
    const e = inOut(p);
    const s = Math.exp(Math.log(sEnd) * e); // an even speed of approach
    const f = Math.min(1, e * 1.6); // drift the doorway to the centre early on
    stage.style.transform = `translate(${tx * f}px, ${ty * f}px) scale(${s})`;
    onStep({ tx: tx * f, ty: ty * f, s });
    // the moment the dark covers the screen, the room takes over: no waiting in the blank
    if (!covered && (s >= sEnd / 1.15 || p >= 1)) {
      covered = true;
      onCovered();
    }
    if (p < 1) requestAnimationFrame(step);
  };
  return requestAnimationFrame(step);
}

/** Back out of the doorway to where you stood. */
function walkBack(stage: HTMLElement, from: Walk, reduced: boolean, onDone: () => void) {
  const { tx, ty, s } = from;
  const t0 = performance.now();
  const D = reduced ? 1 : 1300;
  const out = (x: number) => 1 - Math.pow(1 - x, 3);
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / D);
    const e = out(p);
    const sc = Math.exp(Math.log(Math.max(1, s)) * (1 - e));
    stage.style.transform = `translate(${tx * (1 - e)}px, ${ty * (1 - e)}px) scale(${sc})`;
    if (p < 1) requestAnimationFrame(step);
    else {
      stage.style.transform = "";
      stage.style.transformOrigin = "";
      onDone();
    }
  };
  requestAnimationFrame(step);
}

/* ---------------------------------------------------------------- */

/** The project's room: it floats in out of the dark once you've walked through. */
function ProjectRoom({ index, onBack, leaving }: { index: number; onBack: () => void; leaving: boolean }) {
  const project = projects[index];
  const { color } = doorOf(project);
  const backRef = useRef<HTMLButtonElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 120, damping: 18 });
  const ry = useSpring(0, { stiffness: 120, damping: 18 });

  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  });
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onBackRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const float = (k: number) => ({
    initial: { opacity: 0, y: 40 },
    animate: leaving ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 },
    transition: leaving ? { duration: 0.35, ease } : { duration: 0.9, ease, delay: 0.25 + k * 0.09 },
  });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — project`}
      className="fixed inset-0 z-[90] bg-[var(--room)]"
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.36, delay: leaving ? 0.5 : 0 }}
    >
      <motion.div
        data-lenis-prevent
        className="absolute inset-0 overflow-y-auto overscroll-contain bg-ink-950 sm:inset-2 sm:rounded-[2rem] sm:border sm:border-line"
        initial={{ opacity: 0 }}
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: leaving ? 0.4 : 0.7, ease: "easeOut" }}
      >
        <div className="mx-auto max-w-6xl px-5 pb-32 pt-10 sm:px-10 sm:pt-16">
          <motion.p {...float(0)} className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-subtle">
            <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
            Project {pad(index + 1)} / {pad(N)}
            <span className="text-line-strong">·</span>
            <span className="truncate">{project.context}</span>
          </motion.p>
          <motion.h2
            {...float(1)}
            className="mt-5 text-balance text-[clamp(2.8rem,8.5vw,7rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
          >
            {project.title}
          </motion.h2>
          {project.status && (
            <motion.div {...float(1)} className="mt-5">
              <StatusBadge text={project.status} />
            </motion.div>
          )}
          <motion.p {...float(2)} className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted">
            {project.description}
          </motion.p>

          {/* the showcase card */}
          <motion.div
            {...float(3)}
            className="mt-12 grid items-center gap-10 overflow-hidden rounded-[2rem] border border-line bg-ink-900 p-6 shadow-2xl shadow-black/20 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14"
          >
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">What I built</p>
              <ul className="mt-5 space-y-3">
                {project.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] leading-6 text-fg/90">
                    <span
                      className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"
                      style={{ background: color }}
                      aria-hidden="true"
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <ul className="mt-8 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <li key={t}>
                    <Tag>{t}</Tag>
                  </li>
                ))}
              </ul>
            </div>

            {/* a browser window that leans toward the pointer */}
            <div
              className="[perspective:1400px] lg:col-span-7"
              onPointerMove={(e) => {
                const r = deviceRef.current?.getBoundingClientRect();
                if (!r || e.pointerType !== "mouse") return;
                ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
                rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
              }}
              onPointerLeave={() => {
                rx.set(0);
                ry.set(0);
              }}
            >
              <motion.div
                ref={deviceRef}
                style={{ rotateX: rx, rotateY: ry }}
                className="overflow-hidden rounded-2xl border border-line-strong bg-ink-950 shadow-2xl shadow-black/40"
              >
                <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="mx-auto truncate rounded-md bg-tint/[0.05] px-3 py-1 font-mono text-[11px] text-subtle">
                    {project.frameLabel}
                  </span>
                </div>
                <div className="relative aspect-[16/10]">
                  <Image src={project.image} alt={project.imageAlt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover object-top" />
                </div>
              </motion.div>
            </div>
          </motion.div>

          <motion.div {...float(4)} className="mt-10 flex flex-wrap items-center gap-3">
            {project.links.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-fg px-6 text-sm font-medium text-ink-950 transition-colors hover:bg-accent"
              >
                Live demo
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {project.links.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-medium transition-colors hover:bg-tint/[0.04]"
              >
                <Github size={15} aria-hidden="true" />
                Source code
              </a>
            )}
            {project.note && (
              <p className="inline-flex items-center gap-2 text-sm text-subtle">
                <Lock size={14} aria-hidden="true" />
                {project.note}
              </p>
            )}
          </motion.div>
        </div>

        <motion.button
          ref={backRef}
          type="button"
          onClick={onBack}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: leaving ? 0 : 1, y: 0 }}
          transition={{ duration: 0.5, ease, delay: leaving ? 0 : 0.6 }}
          className="fixed bottom-5 left-5 z-10 inline-flex h-12 items-center gap-2 rounded-full border border-line-strong bg-ink-900/85 px-5 text-sm font-medium text-fg shadow-lg backdrop-blur-xl transition-colors hover:bg-ink-800 sm:bottom-8 sm:left-8"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to the doors
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

/* ---------------------------------------------------------------- */

/** Scroll progress across the pinned wall → a door position that rests on each door and glides between. */
function dwell(p: number) {
  const f = clamp(p, 0, 1) * (N - 1);
  const i = Math.min(N - 2, Math.floor(f));
  const u = clamp((f - i - 0.2) / 0.6, 0, 1);
  return i + u * u * (3 - 2 * u);
}

export default function Projects() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const unitRefs = useRef<(HTMLLIElement | null)[]>([]);
  const wayRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const inView = useInView(headingRef, { once: true, margin: "0px 0px -15% 0px" });

  // one spring per door: 0 = shut, ANG_HOVER = cracked, ANG_OPEN = swung open
  const a0 = useSpring(0, { stiffness: 140, damping: 16 });
  const a1 = useSpring(0, { stiffness: 140, damping: 16 });
  const a2 = useSpring(0, { stiffness: 140, damping: 16 });
  // (add a spring here for every project beyond three)
  const angles = useMemo(() => [a0, a1, a2].slice(0, N), [a0, a1, a2]);

  const [hovered, setHovered] = useState(-1);
  const [pressed, setPressed] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [room, setRoom] = useState<{ index: number; leaving: boolean } | null>(null);
  const [info, setInfo] = useState<{ left: number; top: number; width: number } | null>(null);
  const [mobile, setMobile] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [mIndex, setMIndex] = useState(0);
  const badgeX = useMotionValue(-200);
  const badgeY = useMotionValue(-200);
  const walk = useRef<{ raf: number; tx: number; ty: number; s: number }>({ raf: 0, tx: 0, ty: 0, s: 1 });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639.98px)");
    const update = () => setMobile(mq.matches);
    update();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the browser after hydration
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  /* ----- phones: the pinned wall slides one door per stretch of scrolling ----- */
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const mPos = useSpring(useTransform(scrollYProgress, dwell), { stiffness: 120, damping: 24 });
  const [mStep, setMStep] = useState(0);
  const rowX = useTransform(mPos, (v) => (mobile ? -v * mStep : 0));
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (mobile) setMIndex(clamp(Math.round(dwell(p)), 0, N - 1));
  });
  useEffect(() => {
    if (!mobile) return;
    const measure = () => {
      const u = unitRefs.current;
      if (u[0] && u[1]) setMStep(u[1].offsetLeft - u[0].offsetLeft);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [mobile]);

  /* ----- desktop hover: the others fade, this one cracks open, its story fills the gap ----- */
  const showInfo = useCallback((i: number) => {
    const row = rowRef.current;
    const units = unitRefs.current;
    if (!row || !units[i]) return;
    const wr = row.getBoundingClientRect();
    const r = units[i]!.getBoundingClientRect();
    // the space of the doors that faded: to the right of the first doors, to the left of the last
    const others = i < N - 1 ? units.slice(i + 1, i + 3) : units.slice(Math.max(0, i - 2), i);
    const rects = others.filter(Boolean).map((u) => u!.getBoundingClientRect());
    if (!rects.length) return;
    const left = Math.min(...rects.map((x) => x.left));
    const right = Math.max(...rects.map((x) => x.right));
    const width = Math.min(right - left, 352);
    setInfo({ left: left - wr.left + (right - left - width) / 2, top: r.top - wr.top + r.height * 0.55, width });
  }, []);

  const hover = (i: number) => {
    if (busy || mobile) return;
    setHovered(i);
    angles.forEach((a, k) => a.set(k === i ? ANG_HOVER : 0));
    if (i >= 0) showInfo(i);
  };

  /* ----- click: press the handle, swing the door open, walk through ----- */
  const through = (i: number) => {
    const stage = stageRef.current;
    const door = unitRefs.current[i]?.querySelector<HTMLElement>("[data-door]");
    const opening = door?.parentElement;
    if (!stage || !door || !opening) return;
    walk.current.raf = walkThrough(stage, opening, door, reduced, (state) => {
      walk.current = { ...walk.current, ...state };
    }, () => setRoom({ index: i, leaving: false }));
  };

  const enter = (i: number) => {
    if (busy) return;
    const stage = stageRef.current;
    if (!stage) return;

    // stand in front of the door first
    let wait = 0;
    if (mobile) {
      const track = trackRef.current!;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const want = top + (track.offsetHeight - window.innerHeight) * (N > 1 ? i / (N - 1) : 0);
      if (Math.abs(window.scrollY - want) > 4) {
        scrollToTarget(want);
        wait = 700;
      }
    } else {
      const r = stage.getBoundingClientRect();
      const want = window.scrollY + r.top + r.height / 2 - window.innerHeight / 2;
      if (Math.abs(r.top + r.height / 2 - window.innerHeight / 2) > 40) {
        scrollToTarget(want);
        wait = 700;
      }
    }

    setBusy(true);
    setHovered(-1);
    window.setTimeout(() => {
      lockScroll(true);
      document.body.dataset.walking = "1";
      angles.forEach((a, k) => k !== i && a.set(0));
      setPressed(i);
      window.setTimeout(() => setPressed(-1), 380);
      window.setTimeout(() => angles[i].set(ANG_OPEN), reduced ? 0 : 170);
      window.setTimeout(() => through(i), reduced ? 0 : 760);
    }, wait);
  };

  /* ----- leaving the room: it sinks into the dark, you back out, the door swings shut ----- */
  const leave = () => {
    if (!room || room.leaving) return;
    const i = room.index;
    setRoom({ index: i, leaving: true });
    window.setTimeout(() => {
      setRoom(null);
      const stage = stageRef.current;
      if (!stage) return;
      walkBack(stage, walk.current, reduced, () => {
        angles[i].set(0);
        delete document.body.dataset.walking;
        lockScroll(false);
        setBusy(false);
        wayRefs.current[i]?.focus({ preventScroll: true });
      });
    }, reduced ? 0 : 880);
  };

  useEffect(() => () => cancelAnimationFrame(walk.current.raf), []);

  const active = mobile ? mIndex : hovered;
  const shown = active >= 0 ? projects[active] : null;

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative">
      <div ref={trackRef} className="relative max-sm:h-[300svh]">
        <div
          ref={stageRef}
          className={`relative overflow-hidden max-sm:sticky max-sm:top-0 max-sm:flex max-sm:h-[100svh] max-sm:flex-col ${busy ? "z-[70] will-change-transform" : ""}`}
          style={{ background: "linear-gradient(180deg, var(--wall-hi) 0%, var(--wall) 60%)" }}
        >
          {/* faint plaster texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, color-mix(in srgb, var(--color-tint) 2%, transparent) 0 1px, transparent 1px 7px)",
            }}
          />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-5 pt-24 max-sm:min-h-0 max-sm:flex-1 sm:px-8 sm:pt-28">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-subtle">
              <span className="text-accent">03</span>
              <span className="mx-2 text-line-strong">/</span>
              Selected work
            </p>
            {/* painted onto the wall, left to right */}
            <motion.h2
              ref={headingRef}
              id="projects-title"
              initial={{ clipPath: "inset(-20% 100% -30% -6%)" }}
              animate={inView ? { clipPath: "inset(-20% -6% -30% -6%)" } : undefined}
              transition={{ duration: 1.5, ease: [0.65, 0, 0.25, 1], delay: 0.1 }}
              className="mt-4 text-balance text-center text-[clamp(2.4rem,6.4vw,5rem)] font-semibold leading-[1] tracking-[-0.045em]"
            >
              Every project hides behind a door
            </motion.h2>

            {/* phones: the story of the door in front of you */}
            <div className="mt-6 min-h-[8.5rem] w-full sm:hidden" aria-live="polite">
              <AnimatePresence mode="wait">
                {shown && (
                  <motion.div
                    key={shown.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.36, ease }}
                    className="text-center"
                  >
                    <h3 className="text-2xl font-semibold tracking-[-0.03em]">{shown.title}</h3>
                    <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-subtle">{shown.context}</p>
                    {shown.status && <StatusBadge text={shown.status} className="mt-2" />}
                    <p className="mx-auto mt-3 line-clamp-2 max-w-xs text-sm leading-6 text-muted">{shown.description}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              <p className="mt-2 flex items-center justify-center gap-1.5" aria-hidden="true">
                {projects.map((p, k) => (
                  <i
                    key={p.id}
                    className={`block h-1.5 rounded-full transition-all duration-300 ${k === mIndex ? "w-5 bg-fg" : "w-1.5 bg-line-strong"}`}
                  />
                ))}
              </p>
            </div>

            {/* ===== the doors ===== */}
            <div ref={rowRef} className="relative mt-10 w-full max-sm:mt-auto sm:mt-16">
              <motion.ul
                style={{ x: rowX }}
                className="relative z-[2] grid grid-cols-3 items-end gap-8 max-sm:flex max-sm:gap-10 max-sm:pl-[calc(50%_-_min(26vw,(100svh_-_31rem)_/_4.5))] lg:gap-12"
              >
                {projects.map((p, i) => {
                  const on = hovered === i || (mobile && mIndex === i);
                  const faded = !mobile && hovered >= 0 && hovered !== i;
                  return (
                    <motion.li
                      key={p.id}
                      ref={(el) => {
                        unitRefs.current[i] = el;
                      }}
                      data-on={on}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                      transition={{ duration: 0.9, ease, delay: 0.25 + i * 0.12 }}
                      className="group/unit @container relative w-full max-w-[230px] shrink-0 max-sm:w-[min(52vw,calc((100svh_-_31rem)_/_2.25))] sm:mx-auto"
                    >
                      {/* the lamp above each door */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-[22%] left-1/2 h-[60%] w-[190%] -translate-x-1/2 transition-opacity duration-500 ${faded ? "opacity-0" : "opacity-100"}`}
                        style={{ background: "radial-gradient(ellipse 50% 55% at 50% 30%, var(--lamp), transparent 70%)" }}
                      />
                      <button
                        ref={(el) => {
                          wayRefs.current[i] = el;
                        }}
                        type="button"
                        aria-label={`Open the ${p.title} door — ${p.context}`}
                        onPointerEnter={(e) => e.pointerType === "mouse" && hover(i)}
                        onPointerLeave={(e) => e.pointerType === "mouse" && hover(-1)}
                        onPointerMove={(e) => {
                          badgeX.set(e.clientX);
                          badgeY.set(e.clientY);
                        }}
                        onFocus={(e) => e.currentTarget.matches(":focus-visible") && hover(i)}
                        onBlur={() => hover(-1)}
                        onClick={() => enter(i)}
                        className={`relative block w-full rounded-t-[50cqi] transition-[opacity,filter] duration-500 [-webkit-tap-highlight-color:transparent] ${
                          faded ? "opacity-[0.04] saturate-[0.2]" : "opacity-100"
                        } ${hovered === i ? "cursor-none" : "cursor-pointer"}`}
                      >
                        <Door project={p} angle={angles[i]} pressed={pressed === i} />
                      </button>
                    </motion.li>
                  );
                })}
              </motion.ul>

              {/* desktop: the door's story, in the space the faded doors left */}
              <AnimatePresence>
                {!mobile && shown && info && (
                  <motion.div
                    key={shown.id}
                    aria-live="polite"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.5, ease, delay: 0.08 }}
                    className="pointer-events-none absolute z-[3] -translate-y-1/2"
                    style={{ left: info.left, top: info.top, width: info.width }}
                  >
                    <h3 className="text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.03em]">{shown.title}</h3>
                    <p className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-muted">{shown.context}</p>
                    {shown.status && <StatusBadge text={shown.status} className="mt-3" />}
                    <ul className="mt-5 flex flex-col gap-2.5">
                      {shown.features.slice(0, 5).map((f, k) => (
                        <motion.li
                          key={f}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.45, ease, delay: 0.12 + k * 0.05 }}
                          className="flex items-center gap-3 text-[1.02rem] leading-snug text-fg"
                        >
                          <span
                            aria-hidden="true"
                            className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"
                            style={{ background: doorOf(shown).color }}
                          >
                            <Check size={11} strokeWidth={3.2} />
                          </span>
                          {f}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* the floor the doors stand on */}
          <div
            aria-hidden="true"
            className="relative h-20 shrink-0 sm:h-24"
            style={{ background: "linear-gradient(180deg, var(--floor-2), var(--floor))" }}
          >
            <div className="absolute inset-x-0 top-0 h-[3px] bg-black/15" />
            <div className="absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-black/20 to-transparent" />
          </div>
        </div>
      </div>

      {/* cursor badge: sits exactly on the pointer */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[75] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#141416] px-4 py-2 text-[13px] font-medium text-white shadow-xl"
        style={{ x: badgeX, y: badgeY }}
        animate={{ opacity: hovered >= 0 && !busy ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        Click to enter
      </motion.span>

      <AnimatePresence>
        {room && <ProjectRoom key={room.index} index={room.index} leaving={room.leaving} onBack={leave} />}
      </AnimatePresence>
    </section>
  );
}
