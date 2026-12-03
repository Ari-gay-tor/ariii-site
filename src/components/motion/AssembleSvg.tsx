"use client";

import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { useHydrated } from "./useHydrated";
import { useInView } from "./useInView";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import styles from "./AssembleSvg.module.css";

/** One horizontal run of a sprite, with its place in the assemble order. */
export type AssembleRect = {
  x: number;
  y: number;
  width: number;
  fill: string;
  className?: string;
  /** Appearance slot, 0 to count - 1 (becomes the `--i` custom property). */
  order: number;
};

/** Inline custom properties (`--i`, `--n`) are not in CSSProperties, so type them here. */
export type CssVarStyle = CSSProperties & { [key: `--${string}`]: string | number };

type Props = {
  viewBox: string;
  size: number | string;
  label?: string;
  className?: string;
  style?: CSSProperties;
  rects: readonly AssembleRect[];
};

/**
 * The client half of `PixelArt assemble`. Renders the complete sprite on the server and
 * before hydration. After hydration, pixels that are not in view are hidden; when the sprite
 * scrolls into view they appear one by one in the order given by `--i`. Reduced motion
 * never hides anything.
 */
export function AssembleSvg({ viewBox, size, label, className, style, rects }: Props) {
  const [ref, inView] = useInView<SVGSVGElement>();
  const hydrated = useHydrated();
  const reduced = usePrefersReducedMotion();
  const state = hydrated && !reduced ? (inView ? "in" : "pending") : undefined;
  const sizing: CssVarStyle = { width: size, height: "auto", "--n": rects.length, ...style };

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      shapeRendering="crispEdges"
      className={cx(styles.svg, className)}
      data-assemble={state}
      style={sizing}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {rects.map((rect) => {
        const pixel: CssVarStyle = { "--i": rect.order };
        return (
          <rect
            key={`${rect.x}-${rect.y}`}
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={1.02}
            fill={rect.fill}
            className={rect.className}
            style={pixel}
          />
        );
      })}
    </svg>
  );
}
