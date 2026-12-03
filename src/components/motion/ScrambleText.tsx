"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { useInView } from "./useInView";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import styles from "./ScrambleText.module.css";

/** Glyphs that unsettled characters cycle through. */
const GLYPHS = "▓▒░/\\_#";
const DURATION_MS = 500;
/** Characters lock left to right; the last one locks at this fraction of the run. */
const LAST_LOCK = 0.9;

type Props = {
  text: string;
  /** Element to render. Defaults to span. */
  as?: "span" | "p" | "h2" | "h3";
  id?: string;
  className?: string;
};

/**
 * One frame of the decode at `progress` (0 to 1). Characters left of their lock point keep
 * their letter; the rest show a random glyph. Spaces never change, so word shapes hold.
 */
export function scrambleFrame(text: string, progress: number): string {
  const chars = Array.from(text);
  return chars
    .map((ch, i) => {
      if (ch === " ") return ch;
      const lockAt = ((i + 1) / chars.length) * LAST_LOCK;
      if (progress >= lockAt) return ch;
      return GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
    })
    .join("");
}

/**
 * Text that decodes once, the first time it scrolls into view: glyphs cycle and settle
 * left to right over about half a second. The real text stays in the DOM, so it is still
 * the accessible name and still sets the layout. The scrambling layer is aria-hidden and
 * absolutely positioned. Reduced motion shows the text as is.
 */
export function ScrambleText({ text, as: Tag = "span", id, className }: Props) {
  const [ref, inView] = useInView<HTMLElement>();
  const reduced = usePrefersReducedMotion();
  const [frame, setFrame] = useState<string | null>(null);
  const finished = useRef(false);

  useEffect(() => {
    if (!inView || reduced || finished.current) return;
    let raf = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const progress = (now - start) / DURATION_MS;
      if (progress >= 1) {
        finished.current = true;
        setFrame(null);
        return;
      }
      setFrame(scrambleFrame(text, progress));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, text]);

  const scrambling = frame !== null && !reduced;
  return (
    <Tag ref={ref} id={id} className={cx(styles.root, className)}>
      {scrambling ? (
        <>
          <span className={styles.hidden}>{text}</span>
          <span className={styles.overlay} aria-hidden="true">
            {frame}
          </span>
        </>
      ) : (
        text
      )}
    </Tag>
  );
}
