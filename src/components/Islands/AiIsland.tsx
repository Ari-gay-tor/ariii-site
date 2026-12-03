import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import styles from "./Islands.module.css";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [236, 138], blurb: [356, 178], fig: [205, 262] };

function Spark({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      className={styles.pulse}
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -7 C1 -2 2 -1 7 0 C2 1 1 2 0 7 C-1 2 -2 1 -7 0 C-2 -1 -1 -2 0 -7 Z"
      fill="#fff1d6"
      stroke={INK}
      strokeWidth="0.9"
    />
  );
}

/** Local AI: a small glowing orb over a plinth, and a little terminal beside it. */
export function AiIsland({ fig, passion, flip, bobDelay }: IslandProps) {
  return (
    <IslandFigure
      fig={fig}
      title={passion.title}
      detail={passion.detail}
      blurb={passion.blurb}
      anchors={ANCHORS}
      flip={flip}
      bobDelay={bobDelay}
    >
      <defs>
        <radialGradient id="ai-orb" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#e4d6f4" />
          <stop offset="1" stopColor="#b9c6f2" />
        </radialGradient>
        <radialGradient id="ai-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e4d6f4" stopOpacity="0.95" />
          <stop offset="1" stopColor="#e4d6f4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Puff x={158} y={120} s={1} />
      <Puff x={336} y={96} s={0.85} flip />
      <Puff x={336} y={268} s={0.6} />
      <IslandBase grass="#c4dfb0">
        {/* plinth */}
        <path d="M238 207 L242 190 L276 190 L280 207 Z" fill="#e3c3a4" stroke={INK} strokeWidth="1.4" />
        <rect x="235" y="185" width="48" height="7" rx="3.5" fill="#cfc6dc" stroke={INK} strokeWidth="1.4" />

        {/* orb */}
        <circle className={styles.pulse} cx="259" cy="146" r="38" fill="url(#ai-glow)" />
        <ellipse
          cx="259"
          cy="146"
          rx="42"
          ry="11"
          transform="rotate(-16 259 146)"
          fill="none"
          stroke={INK}
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <circle cx="259" cy="146" r="24" fill="url(#ai-orb)" stroke={INK} strokeWidth="1.6" />
        <path d="M248 136 C251 131 257 129 262 130" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="291" cy="134" r="3.2" fill="#fffdf8" stroke={INK} strokeWidth="1" />
        <Spark x={216} y={118} s={1} />
        <Spark x={302} y={112} s={0.8} />
        <Spark x={222} y={166} s={0.6} />

        {/* terminal */}
        <g transform="translate(300 164)">
          <rect x="0" y="0" width="56" height="40" rx="6" fill="#46456b" stroke={INK} strokeWidth="1.5" />
          <path d="M0 6 Q0 0 6 0 H50 Q56 0 56 6 V12 H0 Z" fill="#d6ddf8" stroke={INK} strokeWidth="1.5" />
          <circle cx="8" cy="6.4" r="2" fill="#f2b6c9" stroke={INK} strokeWidth="0.8" />
          <circle cx="15" cy="6.4" r="2" fill="#f8c58f" stroke={INK} strokeWidth="0.8" />
          <circle cx="22" cy="6.4" r="2" fill="#a8d9bc" stroke={INK} strokeWidth="0.8" />
          <path d="M6 18 L10 21 L6 24" fill="none" stroke="#a8d9bc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="14" y="19.6" width="22" height="2.8" rx="1.4" fill="#cfebd9" />
          <rect x="6" y="28" width="32" height="2.8" rx="1.4" fill="#d6ddf8" />
          <rect x="6" y="34" width="14" height="2.8" rx="1.4" fill="#e4d6f4" />
          <rect className={styles.blink} x="23" y="32.6" width="4.5" height="5.6" fill="#fff1d6" />
        </g>
      </IslandBase>
    </IslandFigure>
  );
}
