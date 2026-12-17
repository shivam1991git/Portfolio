"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { about, profile, proofStats } from "../lib/content";
import type { TechIconKey } from "../lib/tech-icons";
import { TechIcon } from "./ui/Icons";

/* =====================================================================
   Ability card
   The hero portrait as a flip card. Hovering it with the mouse
   flips it over to the back (core stack + quick facts); on touch screens a
   tap flips it. It also leans toward the pointer, follows a finger drag and
   answers the phone's own tilt. The photo always keeps its true colours.
   ===================================================================== */

const spring = { stiffness: 170, damping: 18, mass: 0.6 };
/** The stack shown on the back of the card: logo and name. */
const coreStack: { name: string; icon: TechIconKey }[] = [
  { name: "React", icon: "react" },
  { name: "React Native", icon: "reactnative" },
  { name: "GCP", icon: "gcp" },
  { name: "Node.js", icon: "nodejs" },
  { name: "Express", icon: "express" },
  { name: "Next.js", icon: "nextjs" },
  { name: "NestJS", icon: "nestjs" },
  { name: "MongoDB", icon: "mongodb" },
  { name: "Redux", icon: "redux" },
];
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type OrientationCtor = { requestPermission?: () => Promise<"granted" | "denied"> };

export default function AbilityCard() {
  const ref = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [reduced, setReduced] = useState(false);

  const rx = useSpring(0, spring);
  const ry = useSpring(0, spring);
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgb(255 255 255 / 0.28), transparent 55%)`;

  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const lastPointer = useRef<string>("mouse");
  const askedTilt = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
  }, []);

  // phones that report their own tilt move the card without a finger on it
  useEffect(() => {
    if (reduced || !window.matchMedia("(pointer: coarse)").matches) return;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null || drag.current) return;
      ry.set(clamp(e.gamma, -25, 25) * 0.6);
      rx.set(clamp(e.beta - 45, -25, 25) * -0.5);
      gx.set(50 + clamp(e.gamma, -25, 25) * 1.6);
      gy.set(40 + clamp(e.beta - 45, -25, 25) * 1.2);
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [reduced, rx, ry, gx, gy]);

  const onPointerMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reduced) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    gx.set(px * 100);
    gy.set(py * 100);

    if (e.pointerType === "mouse") {
      rx.set((0.5 - py) * 16);
      ry.set((px - 0.5) * 20);
    } else if (drag.current) {
      // a finger drag only turns the card
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      if (Math.hypot(dx, dy) > 8) drag.current.moved = true;
      ry.set(clamp(dx * 0.35, -28, 28));
      rx.set(clamp(-dy * 0.25, -18, 18));
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    lastPointer.current = e.pointerType;
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const settle = () => {
    rx.set(0);
    ry.set(0);
  };

  const flip = () => {
    // with a mouse, hovering already flips the card: a click shouldn't flip it straight back
    if (lastPointer.current === "mouse") {
      drag.current = null;
      return;
    }
    if (drag.current?.moved) {
      drag.current = null;
      settle();
      return;
    }
    drag.current = null;
    setFlipped((f) => !f);

    // iOS only reports tilt after the visitor allows it, and only from a tap
    const ctor = (typeof DeviceOrientationEvent !== "undefined" ? DeviceOrientationEvent : null) as OrientationCtor | null;
    if (!askedTilt.current && ctor?.requestPermission) {
      askedTilt.current = true;
      ctor.requestPermission().catch(() => {});
    }
  };

  return (
    <figure className="mx-auto w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[520px]">
      <div className="[perspective:1400px]">
        <motion.div
          ref={ref}
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={`Portrait of ${profile.name}. Press to flip the card and see ${flipped ? "the photo" : "the stack"}.`}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setFlipped(true);
          }}
          onPointerLeave={(e) => {
            drag.current = null;
            if (e.pointerType === "mouse") setFlipped(false);
            settle();
          }}
          onPointerCancel={() => {
            drag.current = null;
            settle();
          }}
          onClick={flip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          style={{ rotateX: rx, rotateY: ry }}
          className="group relative aspect-[1100/1071] cursor-pointer touch-pan-y select-none [transform-style:preserve-3d]"
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 15 }}
            className="absolute inset-0 [transform-style:preserve-3d]"
          >
            {/* ===== Front: the portrait, cut out so it sits straight on the page background ===== */}
            <div aria-hidden="true" className="absolute inset-0 [backface-visibility:hidden]">
              <Image
                src={profile.portraitCutout}
                alt=""
                fill
                priority
                placeholder="blur"
                sizes="(min-width: 1024px) 520px, (min-width: 640px) 70vw, 100vw"
                className="object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
                draggable={false}
              />
              {/* <div className="absolute inset-x-0 bottom-3 flex justify-center">
                <span className="rounded-full border border-line-strong bg-ink-950/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-muted backdrop-blur">
                  <span className="hidden [@media(pointer:fine)]:inline">Hover to flip</span> 
                  <span className="[@media(pointer:fine)]:hidden">Tap to flip</span>
                </span>
              </div> */}
            </div>

            {/* ===== Back: the stack ===== */}
            <div
              aria-hidden="true"
              className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-ink-900 p-6 shadow-2xl shadow-black/30 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-7"
            >
              <div aria-hidden="true" className="bg-blueprint absolute inset-0 opacity-70" />
              <motion.div
                className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
                style={{ backgroundImage: glare }}
              />
              <div className="relative flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">
                <span className="text-accent">Ability card</span>
                <span>No. 001</span>
              </div>
              <p className="relative mt-4 text-2xl font-semibold tracking-[-0.04em] sm:mt-6 sm:text-3xl">{profile.name}</p>
              <p className="relative mt-1 text-sm text-muted">{profile.role}</p>

              <p className="relative mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-subtle sm:mt-7">Core stack- MERN</p>
              {/* logo + name, three to a row */}
              <ul className="relative mt-3 grid grid-cols-3 gap-2">
                {coreStack.map((s) => (
                  <li
                    key={s.name}
                    className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-ink-800/60 px-2 py-1.5 sm:px-2.5 sm:py-2"
                  >
                    <TechIcon name={s.icon} className="h-4 w-4 shrink-0 text-fg sm:h-[18px] sm:w-[18px]" />
                    <span className="min-w-0 text-[11px] leading-[1.15] text-fg/90 sm:text-xs">{s.name}</span>
                  </li>
                ))}
              </ul>

              {/* the facts need room: hidden on the small phone-sized card */}
              <dl className="relative mt-auto hidden divide-y divide-line border-t border-line text-sm sm:block">
                {about.facts.slice(0, 2).map((f) => (
                  <div key={f.label} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">{f.label}</dt>
                    <dd className="truncate text-right text-fg">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* proof up front: numbers from real work, right under the photo */}
      <figcaption className="mt-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-line py-5 text-center sm:grid-cols-4 sm:gap-x-3">
          {proofStats.map((s) => (
            <div key={s.label} className="min-w-0">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block text-2xl font-semibold tracking-[-0.04em] tabular-nums text-fg sm:text-[1.65rem]">
                  {s.value}
                </span>
                <span className="mx-auto mt-1 block max-w-[11rem] text-pretty text-xs leading-4 text-muted">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </figcaption>
    </figure>
  );
}
