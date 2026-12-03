import { CanvasTexture, NearestFilter } from "three";

/** 3x5 pixel glyphs, row-major. Enough for the boot text. */
const GLYPHS: Record<string, string> = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  F: "111100110100100",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  J: "001001001101010",
  K: "101101110101101",
  L: "100100100100111",
  M: "101111111101101",
  N: "110101101101101",
  O: "010101101101010",
  P: "110101110100100",
  Q: "010101101111011",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  W: "101101111111101",
  X: "101101010101101",
  Y: "101101010010010",
  Z: "111001010100111",
  "0": "111101101101111",
  "1": "010110010010111",
  "2": "110001010100111",
  "3": "110001010001110",
  "4": "101101111001001",
  "5": "111100110001110",
  "6": "011100111101111",
  "7": "111001010010010",
  "8": "111101111101111",
  "9": "111101111001110",
  "~": "000011110000000",
  "/": "001001010100100",
  "%": "101001010100101",
  ".": "000000000000010",
  ">": "100010001010100",
  _: "000000000000111",
  ":": "000010000010000",
  "-": "000000111000000",
};

export type ScreenColors = {
  ink: string;
  white: string;
  lav: string;
  lavDeep: string;
  pink: string;
  sky: string;
  matcha: string;
  butter: string;
};

export const SCREEN_W = 112;
export const SCREEN_H = 64;

/** Code-looking lines: [indent, ...bar widths]. Fixed, so the screen is deterministic. */
const CODE: number[][] = [
  [0, 10, 18, 8],
  [4, 14, 6],
  [4, 22],
  [8, 8, 10, 12],
  [4, 16, 4],
  [0],
  [4, 12, 8, 14],
  [0, 6],
];

/**
 * The monitor's live screen: idle = tiny code lines and a blinking cursor;
 * p 0.45..0.85 = "ariii OS", then "loading ~/built" with a progress bar.
 */
export function createScreen(colors: ScreenColors) {
  const canvas = document.createElement("canvas");
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;

  let lastKey = "";
  const accents = [
    colors.lav,
    colors.pink,
    colors.sky,
    colors.matcha,
    colors.butter,
  ];

  function text(
    str: string,
    x: number,
    y: number,
    scale: number,
    colour: string,
  ) {
    if (!ctx) return;
    ctx.fillStyle = colour;
    let cx = x;
    for (const raw of str.toUpperCase()) {
      const g = GLYPHS[raw];
      if (g) {
        for (let i = 0; i < 15; i++) {
          if (g[i] === "1")
            ctx.fillRect(
              cx + (i % 3) * scale,
              y + Math.floor(i / 3) * scale,
              scale,
              scale,
            );
        }
      }
      cx += 4 * scale;
    }
  }
  const textWidth = (str: string, scale: number) =>
    str.length * 4 * scale - scale;

  /** Redraws when something visible changed. Returns true if the texture was updated. */
  function draw(p: number, time: number): boolean {
    if (!ctx) return false;
    const boot = Math.min(1, Math.max(0, (p - 0.45) / 0.4));
    const blink = Math.floor(time * 2) % 2 === 0;
    const key =
      p < 0.45 ? `idle|${blink}` : `boot|${Math.round(boot * 80)}|${blink}`;
    if (key === lastKey) return false;
    lastKey = key;

    if (p < 0.45) {
      ctx.fillStyle = colors.ink;
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
      ctx.fillStyle = colors.lavDeep;
      ctx.fillRect(0, 0, SCREEN_W, 8);
      [colors.white, colors.pink, colors.matcha].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(3 + i * 5, 3, 3, 3);
      });
      CODE.forEach((line, i) => {
        const y = 12 + i * 6;
        let x = 6 + line[0];
        for (let s = 1; s < line.length; s++) {
          ctx.fillStyle = accents[(i + s) % accents.length];
          ctx.fillRect(x, y, line[s], 3);
          x += line[s] + 3;
        }
        if (i === 5 && blink) {
          ctx.fillStyle = colors.white;
          ctx.fillRect(6 + line[0], y - 1, 3, 5);
        }
      });
      texture.needsUpdate = true;
      return true;
    }

    ctx.fillStyle = colors.lavDeep;
    ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const title = "ariii OS";
    text(
      title,
      Math.floor((SCREEN_W - textWidth(title, 3)) / 2),
      10,
      3,
      colors.white,
    );
    if (boot > 0.12) {
      const msg = "loading ~/built";
      text(
        msg,
        Math.floor((SCREEN_W - textWidth(msg, 1)) / 2),
        36,
        1,
        colors.lav,
      );
      const bx = 14;
      const bw = SCREEN_W - 28;
      ctx.fillStyle = colors.white;
      ctx.fillRect(bx - 2, 46, bw + 4, 9);
      ctx.fillStyle = colors.ink;
      ctx.fillRect(bx - 1, 47, bw + 2, 7);
      const fill = Math.round(((boot - 0.12) / 0.88) * bw);
      ctx.fillStyle = colors.matcha;
      ctx.fillRect(bx, 48, fill, 5);
      if (blink && boot < 1) {
        ctx.fillStyle = colors.white;
        ctx.fillRect(bx + fill, 48, 2, 5);
      }
    } else if (blink) {
      ctx.fillStyle = colors.white;
      ctx.fillRect(Math.floor(SCREEN_W / 2 - 1), 36, 3, 5);
    }
    texture.needsUpdate = true;
    return true;
  }

  return { texture, draw, dispose: () => texture.dispose() };
}
