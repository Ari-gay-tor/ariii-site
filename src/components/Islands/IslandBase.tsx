import type { ReactNode } from "react";

/*
 * Shared art for every island. All islands live in one 520 x 360 box: the grass top sits
 * around y 177-228, the rocky underside hangs to about y 330. Island-specific details are
 * passed as children and drawn on top of the grass.
 */

export const INK = "#2b2a4a";

/** A small flat cloud puff, drawn behind an island. */
export function Puff({ x, y, s = 1, flip }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity="0.95">
      <path
        d="M0 14 C-8 14 -12 8 -8 3 C-6 -1 -1 -2 2 0 C3 -7 10 -10 15 -7 C19 -11 27 -9 28 -2 C34 -3 38 3 35 8 C33 13 29 14 25 14 Z"
        fill="#fffdf8"
        stroke={INK}
        strokeWidth="1.2"
        strokeLinejoin="round"
        opacity="0.9"
      />
    </g>
  );
}

/** The island body: rocky underside, scalloped grass lip, a few stones and floating pebbles. */
export function IslandBase({ grass = "#b6dd9e", children }: { grass?: string; children?: ReactNode }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* floating pebbles */}
      <circle cx="214" cy="338" r="5" fill="#e3c3a4" stroke={INK} strokeWidth="1.3" />
      <circle cx="306" cy="346" r="3.5" fill="#e3c3a4" stroke={INK} strokeWidth="1.3" />
      <circle cx="276" cy="352" r="2.2" fill="#e3c3a4" stroke={INK} strokeWidth="1.1" />

      {/* rocky underside */}
      <path
        d="M154 210 C160 246 196 266 220 290 C234 306 246 322 258 332 C272 320 284 304 302 288 C330 264 362 246 366 210 Z"
        fill="#e3c3a4"
        stroke={INK}
        strokeWidth="1.5"
      />
      {/* cool shade on the right side of the rock */}
      <path
        d="M284 226 C290 262 284 296 258 332 C272 320 284 304 302 288 C330 264 362 246 366 210 Z"
        fill="#b9a8c9"
        opacity="0.28"
      />
      {/* facets and cracks */}
      <path d="M190 236 C200 246 212 250 224 262" fill="none" stroke="#b08968" strokeWidth="1.4" />
      <path d="M240 250 C246 268 242 288 250 306" fill="none" stroke="#b08968" strokeWidth="1.4" />
      <path d="M318 242 C312 256 300 262 296 276" fill="none" stroke="#b08968" strokeWidth="1.4" />
      <ellipse cx="206" cy="232" rx="9" ry="5" fill="#d3ab87" opacity="0.7" />
      <ellipse cx="332" cy="228" rx="8" ry="4.5" fill="#d3ab87" opacity="0.7" />
      {/* a couple of roots */}
      <path d="M232 292 C228 306 232 314 226 324" fill="none" stroke="#7d5b44" strokeWidth="1.4" />
      <path d="M290 296 C294 308 290 316 296 326" fill="none" stroke="#7d5b44" strokeWidth="1.4" />

      {/* grass top with a scalloped lip */}
      <path
        d="M148 204 C148 186 190 177 260 177 C330 177 372 186 372 204 C372 213 364 218 356 216 C350 225 340 227 332 221 C322 229 308 229 300 222 C290 229 274 229 266 222 C256 229 240 229 232 222 C222 228 208 228 200 221 C192 227 180 226 174 217 C164 220 148 214 148 204 Z"
        fill={grass}
        stroke={INK}
        strokeWidth="1.5"
      />
      <ellipse cx="244" cy="190" rx="76" ry="7.5" fill="#fffdf8" opacity="0.32" />
      {/* tufts */}
      <path d="M176 208 l3 -7 l3 7 M184 212 l3 -6 l3 6" fill="none" stroke="#5f9a59" strokeWidth="1.3" />
      <path d="M334 206 l3 -7 l3 7 M343 209 l3 -6 l3 6" fill="none" stroke="#5f9a59" strokeWidth="1.3" />

      {children}
    </g>
  );
}
