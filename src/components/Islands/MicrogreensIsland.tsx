import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import styles from "./Islands.module.css";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [226, 186], blurb: [342, 150], fig: [205, 262] };

/** One sprout: a stem with two seed leaves, `h` tall, planted at (x, y). */
function Sprout({ x, y, h, sway }: { x: number; y: number; h: number; sway?: boolean }) {
  return (
    <g className={sway ? styles.sway : undefined}>
      <path d={`M${x} ${y} V${y - h}`} stroke="#5f9a59" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx={x - 2.6} cy={y - h} rx="3.2" ry="1.9" transform={`rotate(-24 ${x - 2.6} ${y - h})`} fill="#cfebd9" stroke={INK} strokeWidth="0.8" />
      <ellipse cx={x + 2.6} cy={y - h} rx="3.2" ry="1.9" transform={`rotate(24 ${x + 2.6} ${y - h})`} fill="#a8d9bc" stroke={INK} strokeWidth="0.8" />
    </g>
  );
}

const FRONT = [9, 14, 11, 16, 10, 15, 12, 17, 10] as const;
const SILL = [7, 10, 8, 11, 9, 10, 7] as const;

/** Microgreens: seed trays of sprouts on the grass, a small tray on a window sill, a watering can. */
export function MicrogreensIsland({ fig, passion, flip, bobDelay }: IslandProps) {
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
      <Puff x={158} y={104} s={1} />
      <Puff x={336} y={236} s={0.8} flip />
      <Puff x={158} y={262} s={0.65} />
      <IslandBase grass="#b6dd9e">
        {/* the window */}
        <rect x="268" y="112" width="76" height="78" rx="6" fill="#e3c3a4" stroke={INK} strokeWidth="1.6" />
        <rect x="274" y="118" width="64" height="66" rx="3" fill="#eceffc" stroke={INK} strokeWidth="1.1" />
        <path d="M306 118 V184 M274 151 H338" stroke={INK} strokeWidth="1.2" />
        <path d="M281 138 C281 133 287 132 289 135 C291 131 298 132 298 137 Z" fill="#fffdf8" stroke={INK} strokeWidth="0.9" />
        <circle cx="326" cy="130" r="5" fill="#fff1d6" stroke={INK} strokeWidth="1" />
        {/* the sill and its small tray */}
        <rect x="262" y="188" width="88" height="8" rx="3" fill="#e3c3a4" stroke={INK} strokeWidth="1.4" />
        <path d="M276 178 H336 L333 188 H279 Z" fill="#d6ddf8" stroke={INK} strokeWidth="1.2" />
        <path d="M277 178 H335 V181 H277 Z" fill="#7d5b44" />
        {SILL.map((h, i) => (
          <Sprout key={`s${i}`} x={284 + i * 8} y={178} h={h} sway={i % 2 === 0} />
        ))}

        {/* tray on the grass */}
        <path d="M188 192 H270 L264 208 H194 Z" fill="#b9c6f2" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M189 192 H269 V197 H189 Z" fill="#7d5b44" stroke={INK} strokeWidth="1" />
        {FRONT.map((h, i) => (
          <Sprout key={`f${i}`} x={196 + i * 8.2} y={193} h={h} sway={i % 3 === 0} />
        ))}

        {/* watering can */}
        <g transform="translate(300 196)">
          <path d="M0 6 H22 V16 Q22 20 18 20 H4 Q0 20 0 16 Z" fill="#b9c6f2" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M0 9 L-12 1" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M-15 -2 L-9 -3 L-10 4 Z" fill="#d6ddf8" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
          <path d="M22 9 C32 6 32 18 22 16" fill="none" stroke={INK} strokeWidth="1.6" />
        </g>
      </IslandBase>
    </IslandFigure>
  );
}
