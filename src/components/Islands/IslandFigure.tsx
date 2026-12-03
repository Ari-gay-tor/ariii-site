"use client";

import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { useInView } from "@/components/motion/useInView";
import styles from "./Islands.module.css";

export type Point = readonly [number, number];

export type Anchors = {
  /** Where the leader for the island's main detail starts, in the 520 x 360 art box. */
  detail: Point;
  /** Where the leader for the one-line description starts. */
  blurb: Point;
  /** Where the leader for the figure number starts (usually on the rock). */
  fig: Point;
};

type Props = {
  /** "fig. 02" */
  fig: string;
  title: string;
  detail: string;
  blurb: string;
  /** Optional second line under the blurb (the games on the shelf). */
  extra?: string;
  anchors: Anchors;
  /** Swap the caption columns left and right. */
  flip?: boolean;
  /** Seconds, staggers the bob so the islands do not move in sync. */
  bobDelay?: number;
  /** The island art: SVG children in a 520 x 360 box. */
  children: ReactNode;
};

const W = 520;
const H = 360;
/** Caption column width in art units, and where the leaders end beside it. */
const COL = 128;
const GAP = 6;

/** The art is drawn in a 520 x 360 box with the island around y 86-352; it is scaled up a little and centred. */
const SCALE = 1.15;
const TX = 260 * (1 - SCALE);
const TY = 22 - 86 * SCALE;
/** Anchor position after scaling, and after mirroring when the island is flipped. */
function place([x, y]: Point, flip: boolean): Point {
  const px = x * SCALE + TX;
  return [flip ? W - px : px, y * SCALE + TY];
}

type Caption = {
  key: string;
  text: ReactNode;
  mono?: boolean;
  from: Point;
  y: number;
  side: "left" | "right";
};

/** A leader from `from` to the edge of its caption column: one diagonal, then a short run. */
function leaderPath(from: Point, y: number, side: "left" | "right"): string {
  const end = side === "left" ? COL + GAP : W - COL - GAP;
  const elbow = side === "left" ? end + 30 : end - 30;
  return `M${from[0]} ${from[1]} L${elbow} ${y} L${end} ${y}`;
}

/**
 * One passion as a field-guide plate: the island art with thin leader lines running to mono
 * captions. The leaders draw in the first time the figure scrolls into view. Below 48rem the
 * captions stack under the island and the leaders are hidden. The art is decorative; the
 * captions are real text.
 */
export function IslandFigure({ fig, title, detail, blurb, extra, anchors, flip, bobDelay = 0, children }: Props) {
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: "0px 0px -15% 0px" });
  const flipped = Boolean(flip);
  const near = flip ? "right" : "left";
  const far = flip ? "left" : "right";

  const captions: Caption[] = [
    { key: "detail", text: detail, from: place(anchors.detail, flipped), y: 78, side: near },
    {
      key: "blurb",
      text: (
        <>
          {blurb}
          {extra ? <span className={styles.extra}>{extra}</span> : null}
        </>
      ),
      from: place(anchors.blurb, flipped),
      y: 172,
      side: far,
    },
    { key: "fig", text: `${fig} — ${title}`, mono: true, from: place(anchors.fig, flipped), y: 292, side: near },
  ];

  return (
    <figure
      ref={ref}
      className={cx(styles.figure, flip && styles.flip)}
      data-inview={inView ? "" : undefined}
      style={{ "--bob-delay": `${bobDelay}s` } as CSSProperties}
    >
      <div className={styles.stage}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
          <g className={styles.bob}>
            <g transform={flipped ? `matrix(${-SCALE} 0 0 ${SCALE} ${W - TX} ${TY})` : `matrix(${SCALE} 0 0 ${SCALE} ${TX} ${TY})`}>{children}</g>
          </g>
          <g className={styles.leaders}>
            {captions.map((c, i) => (
              <g key={c.key} style={{ "--i": i } as CSSProperties}>
                <path className={styles.leader} d={leaderPath(c.from, c.y, c.side)} pathLength={1} />
                <circle className={styles.pin} cx={c.from[0]} cy={c.from[1]} r="2.6" />
              </g>
            ))}
          </g>
        </svg>

        <figcaption className={styles.captions}>
          {captions.map((c, i) => (
            <p
              key={c.key}
              className={cx(styles.caption, c.key === "fig" && styles.figLabel)}
              data-side={c.side}
              style={{ "--y": `${(c.y / H) * 100}%`, "--i": i } as CSSProperties}
            >
              {c.text}
            </p>
          ))}
        </figcaption>
      </div>
    </figure>
  );
}
