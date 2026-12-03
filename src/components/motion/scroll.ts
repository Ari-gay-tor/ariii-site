import type Lenis from "lenis";

/** The live Lenis instance, set by SmoothScroll while it is mounted and smoothing. */
let activeLenis: Lenis | null = null;

/** Input that means the visitor has taken over a scroll we are following. */
const TAKEOVER_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
/** Give up following after this long, in case the scroll never reports completion. */
const FOLLOW_LIMIT_MS = 4000;

/** Called by SmoothScroll with its Lenis instance, and with null when it is torn down. */
export function setActiveLenis(lenis: Lenis | null): void {
  activeLenis = lenis;
}

/** Height of the sticky menu bar, the only header that sits directly in <body>. */
function menuBarHeight(): number {
  return document.querySelector("body > header")?.getBoundingClientRect().height ?? 0;
}

function documentTop(el: HTMLElement): number {
  return el.getBoundingClientRect().top + window.scrollY;
}

/**
 * Smooth-scrolls with Lenis so the element sits just below the menu bar, and keeps following
 * it while the page is still laying out (a page can shift after load, and browser scroll
 * anchoring can move the scroll position with it). Each time the body changes size it aims
 * again. Following stops when the scroll completes, when the visitor takes over, or after a
 * time limit.
 *
 * Lenis takes an absolute position, not the element: for element targets it would also
 * subtract the root's scroll-padding-top and double-count the menu bar offset.
 */
function followWithLenis(lenis: Lenis, el: HTMLElement): void {
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(limit);
    for (const type of TAKEOVER_EVENTS) window.removeEventListener(type, stop);
  };
  const aim = () => {
    lenis.scrollTo(documentTop(el), { offset: -menuBarHeight(), onComplete: stop });
  };
  const observer = new ResizeObserver(() => {
    if (activeLenis === lenis) aim();
  });
  const limit = window.setTimeout(stop, FOLLOW_LIMIT_MS);
  for (const type of TAKEOVER_EVENTS) window.addEventListener(type, stop, { passive: true });
  observer.observe(document.body);
  aim();
}

/**
 * Scrolls to a section or element so it sits just below the sticky menu bar.
 * `target` is an element or an id, with or without the leading "#" (e.g. "built", "#built").
 * Uses the live Lenis instance when there is one. Otherwise falls back to native
 * scrollIntoView (instant for reduced motion; scroll-padding-top keeps it below the bar).
 */
export function scrollToTarget(target: string | HTMLElement): void {
  const el = typeof target === "string" ? document.getElementById(target.replace(/^#/, "")) : target;
  if (!el) return;
  if (activeLenis) {
    followWithLenis(activeLenis, el);
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}
