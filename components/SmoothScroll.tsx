"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { setLenis } from "../lib/scroll";

/**
 * Inertia smooth scrolling (Lenis). Lenis still moves the real window scroll
 * position, so Framer Motion's useScroll and sticky positioning keep working.
 * Skipped entirely for visitors who prefer reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      // in-page #links glide too, stopping just below the fixed navbar
      anchors: { offset: -88 },
    });
    setLenis(lenis);

    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });

    return () => {
      cancelAnimationFrame(frame);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
