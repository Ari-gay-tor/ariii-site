"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { PixelArt } from "@/components/PixelArt";
import type { Room } from "./engine";
import type { HotspotId } from "@/lib/voxels/types";
import { cx } from "@/lib/cx";
import { scrollToTarget } from "@/components/motion/scroll";
import styles from "./Room.module.css";

/**
 * `auto`   server render and first client render (no decision yet; CSS decides from prefers-reduced-motion)
 * `full`   pinned stage, scroll choreography, idle animation
 * `still`  reduced motion: one rendered frame, no pin, no parallax; clicks change state instantly
 * `poster` no WebGL2 / saveData / low memory: the 2D sprite and a normal hero
 * Override for QA with ?room=full | still | poster.
 */
type Mode = "auto" | "full" | "still" | "poster";

type Item = { id: HotspotId; label: string; accent: string; href?: string };

const ITEMS: Item[] = [
  { id: "monitor", label: "monitor", accent: "lavender" },
  { id: "plant", label: "microgreens", accent: "matcha" },
  { id: "lamp", label: "lamp", accent: "butter" },
  { id: "shelf", label: "shelf", accent: "sky", href: "/me#games" },
  { id: "helmet", label: "helmet", accent: "pink", href: "/me" },
  { id: "pc", label: "pc", accent: "matcha", href: "/me" },
];

const TIPS: Record<HotspotId, string> = {
  monitor: "monitor · click to see what I've built",
  plant: "microgreens · click to water",
  lamp: "lamp · click to toggle night",
  shelf: "game shelf · click to see the games",
  helmet: "helmet · click for the riding bit",
  pc: "pc · click to read about my builds",
  clock: "clock · kolkata",
};

const STAGE_NAMES = ["a seed", "a sprout", "leafy", "blooming"];

function hasWebGL2() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

let cachedMode: Mode | null = null;
function detectMode(): Mode {
  if (cachedMode) return cachedMode;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const forced = new URLSearchParams(window.location.search).get("room");
  let mode: Mode;
  if (!hasWebGL2()) mode = "poster";
  else if (forced === "full" || forced === "still" || forced === "poster")
    mode = forced;
  else if (
    nav.connection?.saveData ||
    (nav.deviceMemory !== undefined && nav.deviceMemory < 4)
  )
    mode = "poster";
  else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    mode = "still";
  else mode = "full";
  cachedMode = mode;
  return mode;
}
const noopSubscribe = () => () => {};
const serverMode = (): Mode => "auto";

export function RoomHero({ children }: { children: ReactNode }) {
  const router = useRouter();
  const detected = useSyncExternalStore(noopSubscribe, detectMode, serverMode);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [night, setNight] = useState(false);
  const [message, setMessage] = useState("");
  const [tip, setTip] = useState<string | null>(null);
  const [hot, setHot] = useState(false);

  const mode: Mode = failed ? "poster" : detected;
  const engineMode = mode === "full" || mode === "still";

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<Room | null>(null);
  const nightRef = useRef(false);
  const hoverRef = useRef<HotspotId | null>(null);

  /* --------------------------------------------------------- engine life */
  useEffect(() => {
    if (mode !== "full" && mode !== "still") return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const runway = runwayRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !runway || !canvas) return;

    let cancelled = false;
    let room: Room | null = null;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    let onVis: (() => void) | null = null;
    let idleHandle = 0;
    let timeoutHandle = 0;
    let visible = false;

    const pinned =
      mode === "full" && getComputedStyle(runway).display !== "none";
    const overlay = () => pinned && window.innerWidth >= 960;

    const getProgress = () => {
      if (!pinned) return 0;
      const runH = runway.offsetHeight;
      if (!runH) return 0;
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const stageStart = runway.offsetTop - stage.offsetHeight;
      const rect = section.getBoundingClientRect();
      return Math.min(
        1,
        Math.max(0, (-rect.top - stageStart + stickyTop) / runH),
      );
    };

    const onProgress = (p: number) => {
      if (!pinned) return;
      const f = Math.min(1, Math.max(0, (p - 0.2) / 0.25));
      const e = f * f * (3 - 2 * f);
      section.style.setProperty("--copy-o", overlay() ? String(1 - e) : "1");
      section.style.setProperty(
        "--copy-y",
        overlay() ? `${(-e * 64).toFixed(1)}px` : "0px",
      );
      section.dataset.copy = overlay() && e > 0.98 ? "hidden" : "shown";
      section.dataset.done = p > 0.88 ? "1" : "0";
    };

    const start = async () => {
      try {
        const { createRoom } = await import("./engine");
        if (cancelled) return;
        room = createRoom(canvas, {
          mode: mode === "full" ? "full" : "still",
          pinned,
          getProgress,
          onProgress,
          onReady: () => setReady(true),
          onLost: () => setFailed(true),
        });
        roomRef.current = room;
        if (mode === "full") {
          const update = () => room?.setActive(visible && !document.hidden);
          io = new IntersectionObserver((entries) => {
            visible = entries.some((en) => en.isIntersecting);
            update();
          });
          io.observe(stage);
          onVis = update;
          document.addEventListener("visibilitychange", onVis);
        }
        ro = new ResizeObserver(() => room?.resize());
        ro.observe(stage);
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    if (typeof window.requestIdleCallback === "function")
      idleHandle = window.requestIdleCallback(() => void start(), {
        timeout: 2500,
      });
    else timeoutHandle = window.setTimeout(() => void start(), 300);

    return () => {
      cancelled = true;
      if (idleHandle) window.cancelIdleCallback(idleHandle);
      if (timeoutHandle) window.clearTimeout(timeoutHandle);
      io?.disconnect();
      ro?.disconnect();
      if (onVis) document.removeEventListener("visibilitychange", onVis);
      room?.dispose();
      roomRef.current = null;
      setReady(false);
      section.style.removeProperty("--copy-o");
      section.style.removeProperty("--copy-y");
      delete section.dataset.copy;
      delete section.dataset.done;
    };
  }, [mode]);

  /* ------------------------------------------------------------- actions */
  const activate = useCallback(
    (id: HotspotId) => {
      const room = roomRef.current;
      switch (id) {
        case "monitor":
          scrollToTarget("built");
          break;
        case "plant": {
          if (!room) break;
          const stage = room.water();
          setMessage(
            stage === 0
              ? "bloomed, so I replanted it"
              : `the microgreens are ${STAGE_NAMES[stage]}`,
          );
          break;
        }
        case "lamp": {
          if (!room) break;
          nightRef.current = !nightRef.current;
          room.setNight(nightRef.current);
          setNight(nightRef.current);
          setMessage(nightRef.current ? "night mode on" : "night mode off");
          break;
        }
        case "shelf":
          router.push("/me#games");
          break;
        case "helmet":
        case "pc":
          router.push("/me");
          break;
        default:
          break;
      }
    },
    [router],
  );

  const highlight = useCallback(
    (id: HotspotId | null) => roomRef.current?.setHighlight(id),
    [],
  );

  /* ------------------------------------------------------------- pointer */
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const room = roomRef.current;
    const stage = stageRef.current;
    if (!room || !stage || e.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    room.setPointer(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -(((e.clientY - rect.top) / rect.height) * 2 - 1),
    );
    const id = room.pick(e.clientX, e.clientY);
    if (id !== hoverRef.current) {
      hoverRef.current = id;
      room.setHighlight(id === "clock" ? null : id);
      setTip(
        id
          ? id === "clock"
            ? `clock · kolkata ${room.clockLabel()}`
            : TIPS[id]
          : null,
      );
      setHot(!!id && id !== "clock");
    }
    const t = tipRef.current;
    if (t) {
      let x = e.clientX - rect.left + 14;
      if (x + t.offsetWidth > rect.width - 8)
        x = e.clientX - rect.left - t.offsetWidth - 14;
      t.style.transform = `translate(${Math.round(Math.max(8, x))}px, ${Math.round(e.clientY - rect.top + 18)}px)`;
    }
  };
  const onPointerLeave = () => {
    roomRef.current?.setPointer(0, 0);
    roomRef.current?.setHighlight(null);
    hoverRef.current = null;
    setTip(null);
    setHot(false);
  };
  const onCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const id = roomRef.current?.pick(e.clientX, e.clientY);
    if (id && id !== "clock") activate(id);
  };

  const items =
    mode === "poster"
      ? ITEMS.filter((i) => i.id !== "plant" && i.id !== "lamp")
      : ITEMS;

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      aria-labelledby="hero-title"
      data-mode={mode}
      data-pin={mode === "full" || mode === "auto" ? "1" : "0"}
      data-ready={ready ? "1" : "0"}
      data-copy="shown"
      data-done="0"
    >
      <div className={styles.copyWrap}>
        <div className={cx("container", styles.copyInner)}>{children}</div>
      </div>

      <div ref={stageRef} className={styles.stage}>
        <div className={styles.slot}>
          <div className={styles.poster}>
            <div className={styles.posterBox}>
              <PixelArt
                name="desk"
                label="Pixel art of a cosy desk: a lavender monitor with code on screen, a keyboard, a pink mug and a potted plant."
              />
            </div>
          </div>
          <canvas
            ref={canvasRef}
            className={styles.canvas}
            aria-hidden="true"
            data-ready={ready ? "1" : "0"}
            data-hot={hot ? "1" : "0"}
            hidden={!engineMode}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            onClick={onCanvasClick}
          />
        </div>

        <div className={styles.chipsWrap}>
          <div className={styles.chipsRow}>
            <span className={styles.chipsLabel} aria-hidden="true">
              on the desk:
            </span>
            <ul className={styles.chips} aria-label="Desk items">
              {items.map((item) => {
                const common = {
                  className: cx("chip", styles.chip),
                  "data-accent": item.accent,
                  onPointerEnter: () => highlight(item.id),
                  onPointerLeave: () => highlight(null),
                  onFocus: () => highlight(item.id),
                  onBlur: () => highlight(null),
                };
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <Link href={item.href} {...common}>
                        {item.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        {...common}
                        aria-pressed={item.id === "lamp" ? night : undefined}
                        onClick={() => activate(item.id)}
                      >
                        {item.label}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div
          ref={tipRef}
          className={styles.tip}
          hidden={!tip}
          aria-hidden="true"
        >
          {tip}
        </div>
      </div>

      <div ref={runwayRef} className={styles.runway} aria-hidden="true" />
      <p className="visually-hidden" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
