/*
 * Pixel-art cursors. This file is the editable source for the cursor rules in
 * src/app/globals.css (the "Pixel cursor" block). After changing a grid, regenerate that block:
 *
 *   node --input-type=module -e "import { ARROW_CURSOR, HAND_CURSOR, cursorCss } from './src/lib/cursors.ts'; console.log(cursorCss(ARROW_CURSOR)); console.log(cursorCss(HAND_CURSOR));"
 *
 * Grid characters: k = ink outline (#3b3352), w = ivory fill (#fffdf8), . = transparent.
 * Each art pixel is drawn CURSOR_SCALE CSS px square with crispEdges, so the cursors stay
 * sharp and read on any background. Keep the rows of a grid the same length.
 */

export const CURSOR_INK = "#3b3352";
export const CURSOR_IVORY = "#fffdf8";
export const CURSOR_SCALE = 2;

export type PixelCursor = {
  name: string;
  grid: readonly string[];
  /** Click point, in art pixels from the top-left corner. */
  hotspot: { x: number; y: number };
};

const COLOURS: Record<string, string> = { k: CURSOR_INK, w: CURSOR_IVORY };

export const ARROW_CURSOR: PixelCursor = {
  name: "arrow",
  grid: [
    "k...........",
    "kk..........",
    "kwk.........",
    "kwwk........",
    "kwwwk.......",
    "kwwwwk......",
    "kwwwwwk.....",
    "kwwwwwwk....",
    "kwwwwwwwk...",
    "kwwwwwwwwk..",
    "kwwwwwwwwwk.",
    "kwwwwwkkkkkk",
    "kwwwkwwk....",
    "kwwk.kwwk...",
    "kwk...kwwk..",
    "kk.....kwwk.",
    "k.......kwwk",
    "........kwk.",
    ".........kk.",
  ],
  hotspot: { x: 0, y: 0 },
};

export const HAND_CURSOR: PixelCursor = {
  name: "hand",
  grid: [
    "....kk..........",
    "...kwwk.........",
    "...kwwk.........",
    "...kwwk.........",
    "...kwwkkk.......",
    "...kwwkwwkkk....",
    ".kkkwwkwwkwwkk..",
    "kwwkwwwwwwwwwwk.",
    "kwwkwwwwwwwwwwk.",
    ".kwwwwwwwwwwwwk.",
    "..kwwwwwwwwwwk..",
    "...kwwwwwwwwk...",
    "....kwwwwwwk....",
    ".....kkkkkkk....",
    "................",
    "................",
  ],
  hotspot: { x: 4, y: 0 },
};

/** Run-length SVG for a grid: one path per colour, sized at CURSOR_SCALE CSS px per pixel. */
export function cursorSvg(cursor: PixelCursor): string {
  const height = cursor.grid.length;
  const width = cursor.grid[0].length;
  const paths = Object.entries(COLOURS)
    .map(([ch, fill]) => {
      let d = "";
      cursor.grid.forEach((row, y) => {
        let x = 0;
        while (x < width) {
          if (row[x] !== ch) {
            x += 1;
            continue;
          }
          let run = 1;
          while (x + run < width && row[x + run] === ch) run += 1;
          d += `M${x} ${y}h${run}v1h-${run}z`;
          x += run;
        }
      });
      return `<path fill='${fill}' d='${d}'/>`;
    })
    .join("");
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${width * CURSOR_SCALE}' height='${height * CURSOR_SCALE}' viewBox='0 0 ${width} ${height}' shape-rendering='crispEdges'>${paths}</svg>`;
}

/** A complete CSS `url(...) x y` value for a cursor. Only # < > are escaped; quotes are single. */
export function cursorCss(cursor: PixelCursor): string {
  const body = cursorSvg(cursor).replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E");
  const x = cursor.hotspot.x * CURSOR_SCALE;
  const y = cursor.hotspot.y * CURSOR_SCALE;
  return `url("data:image/svg+xml,${body}") ${x} ${y}`;
}
