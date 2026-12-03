import type { CSSProperties } from "react";
import { PALETTE, PIXEL_CLASS, SPRITES, type SpriteName } from "@/lib/sprites";
import { AssembleSvg, type AssembleRect } from "@/components/motion/AssembleSvg";

type Props = {
  name: SpriteName;
  /** CSS width, e.g. 40 or "100%". Height follows the sprite's aspect ratio. */
  size?: number | string;
  /** Accessible description. Omit for decorative art (it is then hidden from screen readers). */
  label?: string;
  className?: string;
  style?: CSSProperties;
  /** Pixels assemble one by one once the sprite scrolls into view. Opt-in; the rest stays static. */
  assemble?: boolean;
};

type Run = { x: number; y: number; width: number; ch: string };

/** Horizontal runs of one palette character become one rect. */
function spriteRuns(rows: readonly string[]): Run[] {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === ".") {
        x += 1;
        continue;
      }
      let width = 1;
      while (x + width < row.length && row[x + width] === ch) width += 1;
      runs.push({ x, y, width, ch });
      x += width;
    }
  });
  return runs;
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** mulberry32: a small seeded PRNG, so the server and client produce the same order. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seeded shuffle of 0..count-1. Same sprite name, same order, every render. */
function assembleOrder(name: string, count: number): number[] {
  const random = mulberry32(hashSeed(name));
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** Renders a text-grid sprite as a crisp SVG. Horizontal runs merge into one rect. */
export function PixelArt({ name, size = "100%", label, className, style, assemble = false }: Props) {
  const rows = SPRITES[name];
  const height = rows.length;
  const width = rows[0].length;
  const runs = spriteRuns(rows);

  if (assemble) {
    const order = assembleOrder(name, runs.length);
    const rects: AssembleRect[] = runs.map((run, k) => ({
      x: run.x,
      y: run.y,
      width: run.width,
      fill: PALETTE[run.ch],
      className: PIXEL_CLASS[run.ch],
      order: order[k],
    }));
    return (
      <AssembleSvg
        viewBox={`0 0 ${width} ${height}`}
        size={size}
        label={label}
        className={className}
        style={style}
        rects={rects}
      />
    );
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={className}
      style={{ width: size, height: "auto", ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {runs.map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height={1.02}
          fill={PALETTE[run.ch]}
          className={PIXEL_CLASS[run.ch]}
        />
      ))}
    </svg>
  );
}
