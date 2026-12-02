import type { CSSProperties, ReactElement } from "react";
import { PALETTE, PIXEL_CLASS, SPRITES, type SpriteName } from "@/lib/sprites";

type Props = {
  name: SpriteName;
  /** CSS width, e.g. 40 or "100%". Height follows the sprite's aspect ratio. */
  size?: number | string;
  /** Accessible description. Omit for decorative art (it is then hidden from screen readers). */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/** Renders a text-grid sprite as a crisp SVG. Horizontal runs merge into one rect. */
export function PixelArt({ name, size = "100%", label, className, style }: Props) {
  const rows = SPRITES[name];
  const height = rows.length;
  const width = rows[0].length;
  const rects: ReactElement[] = [];

  rows.forEach((row, y) => {
    let x = 0;
    while (x < width) {
      const ch = row[x];
      if (ch === ".") {
        x += 1;
        continue;
      }
      let run = 1;
      while (x + run < width && row[x + run] === ch) run += 1;
      rects.push(
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={run}
          height={1.02}
          fill={PALETTE[ch]}
          className={PIXEL_CLASS[ch]}
        />,
      );
      x += run;
    }
  });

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
      {rects}
    </svg>
  );
}
