import type Lenis from "lenis";

/* One Lenis instance for the whole page. SmoothScroll registers it; anything
   that needs to scroll or freeze the page goes through these helpers so it
   works the same with smooth scroll on or off (reduced motion = native). */

let lenis: Lenis | null = null;
let locks = 0;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Freeze page scroll while an overlay (menu, palette, modal) is open. Nested calls are counted. */
export function lockScroll(lock: boolean) {
  locks = Math.max(0, locks + (lock ? 1 : -1));
  const frozen = locks > 0;
  document.body.style.overflow = frozen ? "hidden" : "";
  if (frozen) lenis?.stop();
  else lenis?.start();
}

/** Scroll to an element, a #hash or a pixel offset — smoothly when Lenis is running. */
export function scrollToTarget(target: string | number | HTMLElement) {
  if (lenis) {
    // force: still scroll if an overlay has just paused Lenis (e.g. picking a section in the ⌘K palette)
    lenis.scrollTo(target, { offset: typeof target === "number" ? 0 : -88, force: true });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: "smooth" });
  }
}
