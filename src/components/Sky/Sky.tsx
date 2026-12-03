"use client";

/*
 * The live sky: a fixed, painted WebGL2 sky behind the whole site.
 *
 * CONTRACT (the sky owns <html> attributes and vars; the UI only reads them)
 *   html[data-daypart="dawn|day|dusk|night"]   nearest part of the day
 *   :root --sky-top, --sky-bottom   gradient ends of the sky
 *         --sky-glow                sun / moon tint
 *         --sky-ink                 text colour readable directly on the sky
 *                                   (>= 4.5:1 against top, bottom and the
 *                                   scroll-warmed horizon wherever achievable)
 *   Nothing is set before hydration. The UI's CSS must define day defaults:
 *     --sky-top: #b9c6f2; --sky-bottom: #f3e9f6;
 *     --sky-glow: #fff1d6; --sky-ink: #2b2a4a;
 *   These are exactly the day palette's values, so there is no jump.
 *   QA override: ?time=dawn|day|dusk|night or ?time=HH:MM (Asia/Kolkata clock).
 *
 * Fallbacks: no WebGL2 or lost context -> the CSS gradient div stays (vars and
 * daypart are still set). Reduced motion -> one still frame, redrawn only on a
 * daypart change or resize.
 *
 * Only one Sky is live at a time; a second mounted instance stays inert.
 */

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "../motion/usePrefersReducedMotion";
import {
  computeSky,
  DAYPARTS,
  hourInZone,
  parseTimeOverride,
  skyPalette,
  type Daypart,
  type SkyState,
} from "./palette";
import { createSkyRenderer, type SkyRenderer } from "./renderer";
import styles from "./Sky.module.css";

export { skyPalette };
export type { Daypart };

const DEFAULT_ZONE = "Asia/Kolkata"; // site.timezone; kept literal so the content module stays out of the client bundle
const STILL_TIME = 42; // the frozen frame for reduced motion
const IDLE_INTERVAL = 32; // ms, ~30 fps
const ACTIVE_INTERVAL = 14; // ms, up to ~60 fps
const BOOST_MS = 400;

let liveSkies = 0;

function applyVars(state: SkyState): void {
  const root = document.documentElement;
  root.dataset.daypart = state.daypart;
  root.style.setProperty("--sky-top", state.css.top);
  root.style.setProperty("--sky-bottom", state.css.bottom);
  root.style.setProperty("--sky-glow", state.css.glow);
  root.style.setProperty("--sky-ink", state.css.ink);
}

function renderScale(): number {
  const w = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches || w < 768;
  return w > 1600 || coarse ? 0.35 : 0.5;
}

export interface SkyProps {
  /** IANA timezone for the sky's clock. Defaults to Asia/Kolkata. */
  timeZone?: string;
}

export function Sky({ timeZone = DEFAULT_ZONE }: SkyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || liveSkies > 0) return;
    liveSkies++;

    const override = parseTimeOverride(window.location.search);
    const currentHour = () => override ?? hourInZone(timeZone, Date.now());

    let state = computeSky(currentHour());
    applyVars(state);

    let renderer: SkyRenderer | null = createSkyRenderer(canvas);
    let raf = 0;
    let running = false;
    let last = 0;
    let boostUntil = 0;
    let time = 0;
    let scrollD = 0;
    let progD = 0;
    let lastScrollY = window.scrollY;
    let maxScroll = 1;
    let ptrTarget: [number, number] = [0.5, 0.5];
    let ptr: [number, number] = [0.5, 0.5];
    let ptrStr = 0;
    let ptrActive = false;
    let lastW = 0;
    let lastH = 0;

    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const sizeCanvas = () => {
      if (!renderer) return;
      const scale = renderScale();
      const w = Math.max(2, Math.round(window.innerWidth * scale));
      const h = Math.max(2, Math.round(window.innerHeight * scale));
      // Mobile URL-bar show/hide changes innerHeight a little: ignore those.
      if (coarseQuery.matches && w === lastW && Math.abs(h - lastH) < 60) return;
      lastW = w;
      lastH = h;
      renderer.resize(w, h);
    };

    const drawNow = () => {
      if (!renderer) return;
      renderer.draw({
        state,
        time: reduced ? STILL_TIME : time,
        scroll: reduced ? 0 : scrollD,
        progress: reduced ? 0 : progD,
        pointer: ptr,
        pointerStrength: reduced ? 0 : ptrStr,
        grain: reduced ? 0 : (time * 3.7) % 1,
      });
      canvas.dataset.ready = "true";
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const interval = now < boostUntil ? ACTIVE_INTERVAL : IDLE_INTERVAL;
      if (last !== 0 && now - last < interval - 2) return;
      const dt = last === 0 ? 1 / 30 : Math.min(0.1, (now - last) / 1000);
      last = now;

      const sy = window.scrollY;
      if (Math.abs(sy - lastScrollY) > 0.5) {
        lastScrollY = sy;
        boostUntil = now + BOOST_MS;
      }
      const targetScroll = sy / Math.max(1, window.innerHeight);
      const targetProg = Math.min(1, Math.max(0, sy / maxScroll));
      const k = 1 - Math.exp(-dt * 5);
      scrollD += (targetScroll - scrollD) * k;
      progD += (targetProg - progD) * k;
      if (Math.abs(targetScroll - scrollD) > 0.002) boostUntil = Math.max(boostUntil, now + 120);

      const kp = 1 - Math.exp(-dt * 6);
      ptr = [ptr[0] + (ptrTarget[0] - ptr[0]) * kp, ptr[1] + (ptrTarget[1] - ptr[1]) * kp];
      ptrStr += ((ptrActive ? 1 : 0) - ptrStr) * (1 - Math.exp(-dt * 3.5));
      if (ptrStr > 0.01 && (Math.abs(ptrTarget[0] - ptr[0]) > 0.002 || ptrActive)) {
        boostUntil = Math.max(boostUntil, now + 120);
      }

      time += dt;
      drawNow();
    };

    const startLoop = () => {
      if (running || reduced || !renderer || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const boost = () => {
      boostUntil = performance.now() + BOOST_MS;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      ptrTarget = [e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight];
      if (!ptrActive) ptr = ptrTarget; // do not sweep in from the old spot
      ptrActive = true;
      boost();
    };
    const onPointerOut = (e: MouseEvent) => {
      if (!e.relatedTarget) ptrActive = false;
    };

    const onResize = () => {
      sizeCanvas();
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      drawNow();
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      renderer = null;
      delete canvas.dataset.ready;
    };
    const onContextRestored = () => {
      renderer = createSkyRenderer(canvas);
      lastW = 0;
      lastH = 0;
      sizeCanvas();
      drawNow();
      startLoop();
    };

    const resizeObserver = new ResizeObserver(() => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    });
    resizeObserver.observe(document.body);

    const minuteTimer = window.setInterval(() => {
      const next = computeSky(currentHour());
      const changed = next.daypart !== state.daypart;
      state = next;
      applyVars(state);
      if (reduced && changed) drawNow();
    }, 60_000);

    if (renderer) {
      sizeCanvas();
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      drawNow();
      if (!reduced) {
        window.addEventListener("scroll", boost, { passive: true });
        window.addEventListener("wheel", boost, { passive: true });
        window.addEventListener("touchmove", boost, { passive: true });
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("mouseout", onPointerOut);
        document.addEventListener("visibilitychange", onVisibility);
        startLoop();
      }
      window.addEventListener("resize", onResize);
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);
    }

    return () => {
      stopLoop();
      window.clearInterval(minuteTimer);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", boost);
      window.removeEventListener("wheel", boost);
      window.removeEventListener("touchmove", boost);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseout", onPointerOut);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      renderer?.dispose();
      renderer = null;
      delete canvas.dataset.ready;
      liveSkies--;
    };
  }, [reduced, timeZone]);

  return (
    <div className={styles.root} aria-hidden>
      <div className={styles.fallback} />
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden />
    </div>
  );
}

function subscribeDaypart(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-daypart"],
  });
  return () => observer.disconnect();
}

function getDaypart(): Daypart {
  const v = document.documentElement.dataset.daypart;
  return DAYPARTS.find((d) => d === v) ?? "day";
}

function getServerDaypart(): Daypart {
  return "day";
}

/** The current daypart as set by the sky (`day` on the server and during hydration). */
export function useDaypart(): Daypart {
  return useSyncExternalStore(subscribeDaypart, getDaypart, getServerDaypart);
}
