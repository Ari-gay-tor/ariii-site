"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import styles from "./CloudWipe.module.css";

/** Each half of the wipe (cover, then clear). Together about 450ms plus the route's own time. */
const COVER_MS = 230;
const UNCOVER_MS = 230;
/** Clear anyway if the new route has not rendered after this long. */
const NAV_TIMEOUT_MS = 4000;
/** Approximate spacing between puffs, in CSS px. */
const SPACING = 78;
/** How much of the sweep is spent staggering puffs left to right (0 to 1). */
const SPREAD = 0.55;
const FALLBACK_CLOUD = "#fffdf8";
const FALLBACK_SHADE = "#d6ddf8";

type CloudWipeValue = { navigate: (href: string) => void };

const CloudWipeContext = createContext<CloudWipeValue | null>(null);

/** The wipe's navigate function, or null outside a CloudWipeProvider. */
export function useCloudWipe(): CloudWipeValue | null {
  return useContext(CloudWipeContext);
}

type Puff = { x: number; y: number; r: number; delay: number };

/** Small seeded generator, so a given viewport always gets the same cloud bank. */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Lays puffs over the whole viewport with jitter, each with a left-to-right delay. */
function makePuffs(width: number, height: number): Puff[] {
  const rand = lcg(width * 31 + height);
  const puffs: Puff[] = [];
  const cols = Math.ceil(width / SPACING) + 2;
  const rows = Math.ceil(height / SPACING) + 2;
  for (let row = -1; row < rows; row += 1) {
    for (let col = -1; col < cols; col += 1) {
      const x = col * SPACING + (rand() - 0.5) * SPACING * 0.8;
      const y = row * SPACING + (rand() - 0.5) * SPACING * 0.8;
      const r = SPACING * (0.85 + rand() * 0.55);
      puffs.push({ x, y, r, delay: Math.min(1, Math.max(0, (x + SPACING) / (width + 2 * SPACING))) });
    }
  }
  return puffs;
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Calls `onFrame` with progress from 0 to 1 over `duration` ms, then `onDone`. Returns a cancel function. */
function tween(duration: number, onFrame: (progress: number) => void, onDone: () => void): () => void {
  let raf = 0;
  let start: number | null = null;
  const step = (now: number) => {
    if (start === null) start = now;
    const progress = Math.min(1, (now - start) / duration);
    onFrame(progress);
    if (progress < 1) raf = requestAnimationFrame(step);
    else onDone();
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/** Sizes the canvas backing store to the viewport, at device pixel ratio. */
function fit(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}

function readColors(): { cloud: string; shade: string } {
  const style = getComputedStyle(document.documentElement);
  return {
    cloud: style.getPropertyValue("--cloud-50").trim() || FALLBACK_CLOUD,
    shade: style.getPropertyValue("--periwinkle-200").trim() || FALLBACK_SHADE,
  };
}

/**
 * Paints the bank. `amount` is how far the wipe is (0 clear, 1 covered). Each puff opens in
 * order of its delay; a shaded rim is drawn first so the bank reads as soft rather than flat.
 */
function paint(canvas: HTMLCanvasElement, puffs: Puff[], colors: { cloud: string; shade: string }, amount: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = canvas.width / window.innerWidth;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const local = (puff: Puff) => easeOut(Math.min(1, Math.max(0, (amount * (1 + SPREAD) - puff.delay * SPREAD) / 1)));
  ctx.fillStyle = colors.shade;
  for (const puff of puffs) {
    const q = local(puff);
    if (q <= 0) continue;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y + 6, puff.r * 1.06 * q, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = colors.cloud;
  for (const puff of puffs) {
    const q = local(puff);
    if (q <= 0) continue;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.r * q, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Owns the full-screen cloud wipe. `navigate(href)` swells a soft cloud bank across the
 * viewport (left to right, about 230ms), routes, then lets it clear once the new route
 * shows. Renders once, in the layout. Focus moves to #main after every client route change.
 * Reduced motion: no wipe at all, plain navigation.
 */
export function CloudWipeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const puffsRef = useRef<Puff[]>([]);
  const busy = useRef(false);
  const stopFrames = useRef<(() => void) | null>(null);
  const timeout = useRef<number | null>(null);
  const lastPathname = useRef(pathname);

  const uncover = useCallback(() => {
    if (timeout.current !== null) {
      window.clearTimeout(timeout.current);
      timeout.current = null;
    }
    stopFrames.current?.();
    const canvas = canvasRef.current;
    if (!canvas) {
      busy.current = false;
      return;
    }
    const colors = readColors();
    stopFrames.current = tween(
      UNCOVER_MS,
      (progress) => paint(canvas, puffsRef.current, colors, 1 - progress),
      () => {
        stopFrames.current = null;
        canvas.removeAttribute("data-active");
        canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        busy.current = false;
      },
    );
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;
      const canvas = canvasRef.current;
      const target = new URL(href, window.location.href);
      const url = `${target.pathname}${target.search}${target.hash}`;
      if (reduced || !canvas || target.pathname === window.location.pathname) {
        router.push(url);
        return;
      }
      busy.current = true;
      fit(canvas);
      puffsRef.current = makePuffs(window.innerWidth, window.innerHeight);
      canvas.setAttribute("data-active", "");
      const colors = readColors();
      stopFrames.current = tween(
        COVER_MS,
        (progress) => paint(canvas, puffsRef.current, colors, progress),
        () => {
          stopFrames.current = null;
          timeout.current = window.setTimeout(uncover, NAV_TIMEOUT_MS);
          router.push(url);
        },
      );
    },
    [reduced, router, uncover],
  );

  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    if (busy.current) uncover();
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname, uncover]);

  const value = useMemo(() => ({ navigate }), [navigate]);

  return (
    <CloudWipeContext.Provider value={value}>
      {children}
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </CloudWipeContext.Provider>
  );
}
