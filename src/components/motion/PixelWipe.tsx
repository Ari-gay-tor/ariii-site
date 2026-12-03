"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import styles from "./PixelWipe.module.css";

/** Size of one wipe cell, in CSS px. */
const CELL = 28;
const COVER_MS = 350;
const UNCOVER_MS = 350;
/** Uncover anyway if the new route has not rendered after this long. */
const NAV_TIMEOUT_MS = 4000;
const FALLBACK_COLOR = "#e2d9f8";
/** 4x4 Bayer matrix. Cells join the wipe in this rank order, so it dithers rather than sweeps. */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type PixelWipeValue = { navigate: (href: string) => void };

const PixelWipeContext = createContext<PixelWipeValue | null>(null);

/** The wipe's navigate function, or null outside a PixelWipeProvider. */
export function usePixelWipe(): PixelWipeValue | null {
  return useContext(PixelWipeContext);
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
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}

/** Paints every cell whose Bayer rank satisfies `isCovered`. One canvas, not thousands of divs. */
function paint(canvas: HTMLCanvasElement, color: string, isCovered: (rank: number) => boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
  for (let row = 0; row * CELL < height; row += 1) {
    for (let col = 0; col * CELL < width; col += 1) {
      if (isCovered(BAYER[row % 4][col % 4])) ctx.fillRect(col * CELL, row * CELL, CELL, CELL);
    }
  }
}

/** The wipe colour is the lavender token, read at run time so the canvas follows the theme. */
function readWipeColor(): string {
  return getComputedStyle(document.documentElement).getPropertyValue("--lavender-200").trim() || FALLBACK_COLOR;
}

/**
 * Owns the full-screen pixel wipe. `navigate(href)` fills the viewport with square cells in
 * Bayer order (about 350ms), routes, then clears in the same order once the new route shows.
 * Renders once, in the layout. Focus moves to #main after every client route change.
 */
export function PixelWipeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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
    const color = readWipeColor();
    stopFrames.current = tween(
      UNCOVER_MS,
      (progress) => paint(canvas, color, (rank) => (rank + 0.5) / 16 > progress),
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
      canvas.setAttribute("data-active", "");
      const color = readWipeColor();
      stopFrames.current = tween(
        COVER_MS,
        (progress) => paint(canvas, color, (rank) => (rank + 0.5) / 16 <= progress),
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
    <PixelWipeContext.Provider value={value}>
      {children}
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </PixelWipeContext.Provider>
  );
}
