/*
 * Sky palette + time-of-day engine. Pure functions, no React, no Date:
 * the caller passes a fractional hour (0..24) in the site's timezone.
 */

export type Daypart = "dawn" | "day" | "dusk" | "night";

export type RGB = readonly [number, number, number];

export interface SkyColors {
  top: string;
  bottom: string;
  glow: string;
  ink: string;
}

/** Everything the shader needs for one instant. Colours are sRGB 0..1. */
export interface SkyState {
  daypart: Daypart;
  css: SkyColors;
  top: RGB;
  bottom: RGB;
  glow: RGB;
  /** Horizon colour the sky drifts toward near the bottom of a long page. */
  warm: RGB;
  /** Cloud tonal ramp: shadow, mid, light, lit. */
  cloud: readonly [RGB, RGB, RGB, RGB];
  cover: number;
  stars: number;
  sunAmt: number;
  moonAmt: number;
  /** Positions in uv (x 0..1 left to right, y 0..1 bottom to top). */
  sun: readonly [number, number];
  moon: readonly [number, number];
}

interface Stop {
  top: RGB;
  bottom: RGB;
  glow: RGB;
  warm: RGB;
  darkInk: RGB;
  cloud: readonly [RGB, RGB, RGB, RGB];
  cover: number;
  stars: number;
}

export function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbToHex(c: RGB): string {
  const h = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${h(c[0])}${h(c[1])}${h(c[2])}`;
}

const mixRgb = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const mixNum = (a: number, b: number, t: number): number => a + (b - a) * t;

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function stop(
  top: string,
  bottom: string,
  glow: string,
  warm: string,
  darkInk: string,
  cloud: [string, string, string, string],
  cover: number,
  stars: number,
): Stop {
  return {
    top: hexToRgb(top),
    bottom: hexToRgb(bottom),
    glow: hexToRgb(glow),
    warm: hexToRgb(warm),
    darkInk: hexToRgb(darkInk),
    cloud: [
      hexToRgb(cloud[0]),
      hexToRgb(cloud[1]),
      hexToRgb(cloud[2]),
      hexToRgb(cloud[3]),
    ],
    cover,
    stars,
  };
}

const STOPS: Record<Daypart, Stop> = {
  // Day end values are the contract defaults the UI uses before hydration.
  day: stop("#b9c6f2", "#f3e9f6", "#fff1d6", "#ffe6d2", "#2b2a4a",
    ["#a3aee6", "#d2d8f4", "#f7f0ef", "#fffbf2"], 0.5, 0),
  dawn: stop("#c6b4ea", "#ffd0b2", "#ffd9b8", "#ffe2c6", "#3a2549",
    ["#b69bd2", "#e6b8c6", "#ffd8c4", "#fff1de"], 0.5, 0.2),
  dusk: stop("#9d8fd2", "#ffb8a6", "#ffc9a2", "#ffd2b8", "#2c1f45",
    ["#7f69aa", "#c58db6", "#ffb7b2", "#ffe2c4"], 0.5, 0.25),
  night: stop("#13123b", "#3c3074", "#dcd6ff", "#5c4592", "#1b1840",
    ["#15143f", "#24215a", "#3a347c", "#6f67ab"], 0.32, 1),
};

const LIGHT_INK = hexToRgb("#eeeaff");

/** Keyframes over the day (hours in the site's timezone). Blends are smoothstepped. */
const KEYS: ReadonlyArray<readonly [number, Daypart]> = [
  [0, "night"],
  [4.75, "night"],
  [6.25, "dawn"],
  [8.5, "day"],
  [16.25, "day"],
  [18.25, "dusk"],
  [20.5, "night"],
  [24, "night"],
];

function lum(c: RGB): number {
  const f = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}

export function contrast(a: RGB, b: RGB): number {
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Pick the dark or the light ink, whichever reads better on the whole sky; push it to 4.5:1 if needed. */
function pickInk(top: RGB, bottom: RGB, warm: RGB, dark: RGB): RGB {
  const worst = (ink: RGB) =>
    Math.min(contrast(ink, top), contrast(ink, bottom), contrast(ink, warm));
  const cd = worst(dark);
  const cl = worst(LIGHT_INK);
  const useDark = cd >= cl;
  const base = useDark ? dark : LIGHT_INK;
  if (Math.max(cd, cl) >= 4.5) return base;
  const target: RGB = useDark ? [0, 0, 0] : [1, 1, 1];
  let best = base;
  for (let k = 1; k <= 20; k++) {
    best = mixRgb(base, target, k / 20);
    if (worst(best) >= 4.5) break;
  }
  return best;
}

/** Worst-case contrast of an ink against the top, bottom and scroll-warmed horizon. */
export function inkContrast(state: SkyState): number {
  const ink = hexToRgb(state.css.ink);
  return Math.min(
    contrast(ink, state.top),
    contrast(ink, state.bottom),
    contrast(ink, state.warm),
  );
}

function buildState(stopMix: Stop, daypart: Daypart, hour: number): SkyState {
  const ink = pickInk(stopMix.top, stopMix.bottom, stopMix.warm, stopMix.darkInk);

  // Sun: rises ~05:30, sets ~18:30, on a low arc.
  const sunT = Math.min(1, Math.max(0, (hour - 5.5) / 13));
  const sunAmt = smooth(5.0, 6.3, hour) * (1 - smooth(18.2, 19.5, hour));
  const sun: [number, number] = [0.14 + 0.72 * sunT, 0.1 + 0.62 * Math.sin(Math.PI * sunT)];

  // Moon: rises ~18:00, sets ~06:00.
  const moonT = (((hour - 18) % 24) + 24) % 24 / 12;
  const moonAmt = moonT <= 1 ? smooth(0, 0.12, moonT) * (1 - smooth(0.88, 1, moonT)) : 0;
  const mt = Math.min(1, moonT);
  const moon: [number, number] = [0.14 + 0.72 * mt, 0.12 + 0.6 * Math.sin(Math.PI * mt)];

  return {
    daypart,
    css: {
      top: rgbToHex(stopMix.top),
      bottom: rgbToHex(stopMix.bottom),
      glow: rgbToHex(stopMix.glow),
      ink: rgbToHex(ink),
    },
    top: stopMix.top,
    bottom: stopMix.bottom,
    glow: stopMix.glow,
    warm: stopMix.warm,
    cloud: stopMix.cloud,
    cover: stopMix.cover,
    stars: stopMix.stars,
    sunAmt,
    moonAmt,
    sun,
    moon,
  };
}

function lerpStop(a: Stop, b: Stop, t: number): Stop {
  return {
    top: mixRgb(a.top, b.top, t),
    bottom: mixRgb(a.bottom, b.bottom, t),
    glow: mixRgb(a.glow, b.glow, t),
    warm: mixRgb(a.warm, b.warm, t),
    darkInk: mixRgb(a.darkInk, b.darkInk, t),
    cloud: [
      mixRgb(a.cloud[0], b.cloud[0], t),
      mixRgb(a.cloud[1], b.cloud[1], t),
      mixRgb(a.cloud[2], b.cloud[2], t),
      mixRgb(a.cloud[3], b.cloud[3], t),
    ],
    cover: mixNum(a.cover, b.cover, t),
    stars: mixNum(a.stars, b.stars, t),
  };
}

/** The full sky for a fractional hour 0..24 (e.g. 18.5 = 18:30). */
export function computeSky(hourIn: number): SkyState {
  const hour = ((hourIn % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && hour >= KEYS[i + 1][0]) i++;
  const [h0, p0] = KEYS[i];
  const [h1, p1] = KEYS[i + 1];
  const t = smooth(h0, h1, hour);
  const mixed = p0 === p1 ? STOPS[p0] : lerpStop(STOPS[p0], STOPS[p1], t);
  return buildState(mixed, t < 0.5 ? p0 : p1, hour);
}

/** The pure palette of one daypart (what the CSS vars are at the heart of that part). */
export function skyPalette(daypart: Daypart): SkyColors {
  const s = STOPS[daypart];
  return buildState(s, daypart, 12).css;
}

export const DAYPARTS: readonly Daypart[] = ["dawn", "day", "dusk", "night"];

/** Representative hours used by the `?time=<daypart>` QA override. */
export const DAYPART_HOUR: Record<Daypart, number> = {
  dawn: 6.25,
  day: 12.5,
  dusk: 18.25,
  night: 22.5,
};

/** Parse the `?time=` QA override: a daypart name or HH:MM. Returns null if absent/invalid. */
export function parseTimeOverride(search: string): number | null {
  const raw = new URLSearchParams(search).get("time");
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === "dawn" || v === "day" || v === "dusk" || v === "night") return DAYPART_HOUR[v];
  const m = /^(\d{1,2}):(\d{2})$/.exec(v);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h + min / 60;
}

/** Fractional hour right now in a timezone. Client only (reads the clock). */
export function hourInZone(timeZone: string, at: number): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(at));
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? "12");
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return (h % 24) + m / 60;
}
