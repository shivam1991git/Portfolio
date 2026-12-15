"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* =====================================================================
   Flip calendar
   Words on an endless desk calendar: every couple of seconds the top page
   lifts over the spiral rings and drops away behind, showing the next one.
   Everything is sized in em, so the calendar follows the surrounding font.
   ===================================================================== */

const HOLD = 1700;
const FLIP = 1100;
const pad = (n: number) => String(n).padStart(2, "0");

function Page({ word, index, total, shadeRef }: { word: string; index: number; total: number; shadeRef?: React.Ref<HTMLSpanElement> }) {
  return (
    <>
      <span className="absolute inset-x-0 top-[0.14em] flex justify-around px-[0.3em]" aria-hidden="true">
        {/* punched holes the rings pass through */}
        {Array.from({ length: 6 }, (_, i) => (
          <i key={i} className="block h-[0.09em] w-[0.09em] rounded-full bg-ink-950/60" />
        ))}
      </span>
      <span className="absolute inset-0 flex items-center justify-center pt-[0.12em] font-semibold tracking-[-0.03em]">
        {word}
      </span>
      <span className="absolute bottom-[0.1em] right-[0.18em] font-mono text-[0.2em] tracking-[0.1em] opacity-50">
        {pad(index + 1)} / {pad(total)}
      </span>
      <span ref={shadeRef} className="pointer-events-none absolute inset-0 rounded-[inherit] bg-black opacity-0" />
    </>
  );
}

export function FlipCalendar({ words, play = true, className = "" }: { words: string[]; play?: boolean; className?: string }) {
  const [i, setI] = useState(0);
  const [widthEm, setWidthEm] = useState(5);
  const measureRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const leafRef = useRef<HTMLSpanElement>(null);
  const faceShade = useRef<HTMLSpanElement>(null);
  const underShade = useRef<HTMLSpanElement>(null);
  const n = words.length;

  // size the page to the longest word
  useLayoutEffect(() => {
    const fit = () => {
      const m = measureRef.current;
      const root = rootRef.current;
      if (!m || !root) return;
      const fs = parseFloat(getComputedStyle(root).fontSize) || 16;
      let max = 0;
      for (const w of words) {
        m.textContent = w;
        max = Math.max(max, m.getBoundingClientRect().width);
      }
      setWidthEm(max / fs + 0.8);
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [words]);

  useEffect(() => {
    if (!play) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    let cancelled = false;
    let current = i;
    const leafEl = leafRef.current;

    const flip = () => {
      if (cancelled) return;
      if (document.hidden) {
        timer = window.setTimeout(flip, 600);
        return;
      }
      const leaf = leafRef.current;
      if (reduced || !leaf) {
        current = (current + 1) % n;
        setI(current);
        timer = window.setTimeout(flip, HOLD + 700);
        return;
      }
      const easing = "cubic-bezier(.5,.05,.2,1)";
      // lifts toward you, goes over the rings, then fades as it drops away behind the stack
      const a = leaf.animate(
        [
          { transform: "rotateX(0deg)", opacity: 1 },
          { transform: "rotateX(200deg)", opacity: 1, offset: 0.7 },
          { transform: "rotateX(260deg)", opacity: 0 },
        ],
        { duration: FLIP, easing, fill: "forwards" }
      );
      faceShade.current?.animate([{ opacity: 0 }, { opacity: 0.4, offset: 0.25 }, { opacity: 0 }], { duration: FLIP * 0.5 });
      underShade.current?.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: FLIP * 0.85, easing: "ease-out", fill: "forwards" });
      a.onfinish = () => {
        if (cancelled) return;
        current = (current + 1) % n;
        setI(current);
        // let React paint the new top page before the leaf snaps back over it
        requestAnimationFrame(() => {
          a.cancel();
          underShade.current?.getAnimations().forEach((x) => x.cancel());
        });
        timer = window.setTimeout(flip, HOLD);
      };
    };

    timer = window.setTimeout(flip, 1200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      leafEl?.getAnimations().forEach((x) => x.cancel());
    };
    // `i` is read once as the starting page; the loop keeps its own counter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, n]);

  const next = (i + 1) % n;
  const page = "absolute inset-0 rounded-[0.12em] bg-fg text-ink-950";

  return (
    <span ref={rootRef} className={`relative inline-block align-[-0.28em] ${className}`} style={{ width: `${widthEm}em` }}>
      <span className="sr-only">{words[i]}</span>
      <span ref={measureRef} aria-hidden="true" className="invisible absolute whitespace-nowrap font-semibold tracking-[-0.03em]" />

      <span aria-hidden="true" className="relative block h-[1.3em] [perspective:8em]">
        {/* the pad's thickness: older pages peeking out underneath */}
        <span className="absolute inset-x-[0.06em] -bottom-[0.1em] top-[0.1em] rounded-[0.12em] bg-fg/35" />
        <span className="absolute inset-x-[0.03em] -bottom-[0.05em] top-[0.05em] rounded-[0.12em] bg-fg/60" />

        {/* the next page, waiting underneath */}
        <span className={page}>
          <Page word={words[next]} index={next} total={n} shadeRef={underShade} />
        </span>

        {/* the page that flips */}
        <span ref={leafRef} className="absolute inset-0 origin-top [transform-style:preserve-3d]">
          <span className={`${page} [backface-visibility:hidden]`}>
            <Page word={words[i]} index={i} total={n} shadeRef={faceShade} />
          </span>
          {/* back of the page */}
          <span className="absolute inset-0 rounded-[0.12em] bg-muted [backface-visibility:hidden] [transform:rotateX(180deg)]" />
        </span>

        {/* spiral rings */}
        <span className="absolute inset-x-[0.3em] -top-[0.16em] z-10 flex justify-around">
          {Array.from({ length: 6 }, (_, k) => (
            <i key={k} className="block h-[0.3em] w-[0.07em] rounded-full bg-gradient-to-b from-subtle via-fg to-subtle shadow-[0_0.02em_0.03em_rgb(0_0_0/0.4)]" />
          ))}
        </span>
      </span>
    </span>
  );
}
