"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { scrollToTarget, setActiveLenis } from "./scroll";

/** Input that means the visitor has taken over the scroll. */
const TAKEOVER_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
/** How long a landing keeps re-aiming while the page settles. */
const LANDING_SETTLE_MS = 2500;

/** Moves keyboard focus to a hash target, the way native fragment navigation does. */
function focusTarget(target: HTMLElement) {
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
  }
  target.focus({ preventScroll: true });
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * Lands on a hash after a route change or on a deep link. The browser and Next scroll there
 * too, but the page may still be laying out (and the browser may move the scroll position with
 * it), so this lands again whenever the body changes size, until it settles, the visitor takes
 * over, or time runs out. The landing is instant: route changes happen under the pixel wipe,
 * and native scroll-padding-top keeps the target below the menu bar. Returns the stop function.
 */
function landOnHash(hash: string): () => void {
  const target = document.getElementById(safeDecode(hash.slice(1)));
  if (!target) return () => {};
  const land = () => target.scrollIntoView({ behavior: "auto", block: "start" });
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(limit);
    for (const type of TAKEOVER_EVENTS) window.removeEventListener(type, stop);
  };
  const observer = new ResizeObserver(land);
  const limit = window.setTimeout(stop, LANDING_SETTLE_MS);
  for (const type of TAKEOVER_EVENTS) window.addEventListener(type, stop, { passive: true });
  observer.observe(document.body);
  land();
  return stop;
}

/**
 * Site-wide smooth scroll (Lenis), same-page hash links and route changes that land on a hash.
 * Renders nothing. Registers the Lenis instance with scroll.ts (scrollToTarget uses it).
 * Also sets <html data-motion="ready">. The motion components only hide content
 * (before it scrolls into view) after that flag is set, so no-JS and pre-hydration
 * pages show everything.
 */
export function SmoothScroll() {
  const reduced = usePrefersReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.dataset.motion = "ready";
  }, []);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: true });
    setActiveLenis(lenis);

    // Capture phase, so this runs before next/link handles the same click.
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;

      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
      if (!url.hash) return;
      const target = document.getElementById(safeDecode(url.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      scrollToTarget(target);
      window.history.pushState(window.history.state, "", url.hash);
      focusTarget(target);
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      setActiveLenis(null);
      lenis.destroy();
    };
  }, [reduced]);

  // Route changes that land on a hash (e.g. /#garden from /me) and deep links.
  useEffect(() => {
    if (reduced || !window.location.hash) return;
    return landOnHash(window.location.hash);
  }, [pathname, reduced]);

  return null;
}
