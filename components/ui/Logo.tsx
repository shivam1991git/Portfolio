"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/** One continuous "S" stroke, drawn on a 32×32 grid. */
export const S_PATH =
  "M21.4 10.6c-1.1-1.7-3-2.7-5.3-2.7-3.1 0-5.4 1.8-5.4 4.3 0 5.9 11.2 3.6 11.2 9.6 0 2.7-2.4 4.4-5.7 4.4-2.4 0-4.5-1-5.7-2.8";

/**
 * Monogram: a hand-drawn "S" with an orange echo behind it, inside a ring
 * that fills as the page scrolls. Draws itself on load; on hover the badge
 * turns, the echo slides out and the name rolls letter by letter.
 */
export function LogoMark() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  // hidden at the very top, where the round cap would show as a stray dot
  const ringOpacity = useTransform(progress, [0, 0.01], [0, 1]);

  return (
    <span className="relative grid h-9 w-9 shrink-0 place-items-center">
      {/* Scroll progress ring */}
      <svg viewBox="0 0 36 36" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="18" cy="18" r="17" fill="none" strokeWidth="1.2" className="stroke-line-strong" />
        <motion.circle
          cx="18"
          cy="18"
          r="17"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="stroke-accent"
          style={{ pathLength: progress, opacity: ringOpacity }}
        />
      </svg>

      {/* Badge */}
      <span className="relative grid h-[30px] w-[30px] place-items-center overflow-hidden rounded-full bg-fg transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/logo:rotate-[360deg] group-hover/logo:scale-105">
        {/* sheen that sweeps across on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-[left] duration-700 group-hover/logo:left-[150%]"
        />
        <svg viewBox="0 0 32 32" aria-hidden="true" className="relative h-[22px] w-[22px]">
          {/* orange echo */}
          <motion.path
            d={S_PATH}
            fill="none"
            strokeWidth="3.4"
            strokeLinecap="round"
            className="stroke-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform:translate(1.6px,1.4px)] group-hover/logo:[transform:translate(3px,2.6px)]"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.35 }}
          />
          {/* main stroke */}
          <motion.path
            d={S_PATH}
            fill="none"
            strokeWidth="3.4"
            strokeLinecap="round"
            className="stroke-ink-950 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/logo:[transform:translate(-0.8px,-0.6px)]"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
          />
        </svg>
      </span>
    </span>
  );
}

/** Name whose letters roll up one after another into an accent copy on hover. */
export function LogoName({ name }: { name: string }) {
  return (
    <span className="flex whitespace-nowrap text-sm font-medium tracking-tight" aria-hidden="true">
      {[...name].map((ch, i) => (
        <span key={i} className="relative inline-block h-[1.25em] overflow-hidden leading-[1.25em]">
          <span
            className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/logo:-translate-y-1/2"
            style={{ transitionDelay: `${i * 22}ms` }}
          >
            <span>{ch === " " ? " " : ch}</span>
            <span className="text-accent">{ch === " " ? " " : ch}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
