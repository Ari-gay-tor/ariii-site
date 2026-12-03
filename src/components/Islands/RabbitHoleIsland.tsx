import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import styles from "./Islands.module.css";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [232, 205], blurb: [316, 178], fig: [205, 262] };

/** Rabbit holes: a burrow in the grass with a thread winding out of it and hanging off the edge. */
export function RabbitHoleIsland({ fig, passion, flip, bobDelay }: IslandProps) {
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
      <Puff x={158} y={130} s={1} flip />
      <Puff x={336} y={104} s={0.8} />
      <Puff x={158} y={278} s={0.6} />
      <IslandBase grass="#b3d9a3">
        {/* the thread, hanging off the edge of the island */}
        <path
          className={styles.sway}
          d="M346 214 C358 222 346 240 352 262 C355 274 346 284 350 298"
          fill="none"
          stroke="#a8416a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M256 203 C250 172 290 148 304 172 C316 194 330 206 346 214"
          fill="none"
          stroke="#a8416a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="350" cy="299" r="2.4" fill="#f2b6c9" stroke={INK} strokeWidth="1" />

        {/* the burrow */}
        <ellipse cx="256" cy="207" rx="46" ry="12" fill="#e3c3a4" stroke={INK} strokeWidth="1.6" />
        <ellipse cx="256" cy="205" rx="33" ry="8.4" fill={INK} />
        <path d="M232 207 C242 212 270 212 280 207" fill="none" stroke="#46456b" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M214 214 l3 -6 l3 6 M292 214 l3 -6 l3 6" fill="none" stroke="#5f9a59" strokeWidth="1.3" />
        {/* the thread dips back into the hole */}
        <path d="M256 203 C254 207 252 208 249 208" fill="none" stroke="#a8416a" strokeWidth="2" strokeLinecap="round" />

        {/* an open book */}
        <g transform="translate(184 160)">
          <path d="M0 0 L20 -4 V14 L0 18 Z" fill="#fffdf8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M20 -4 L40 0 V18 L20 14 Z" fill="#fffdf8" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M4 4 L16 1.6 M4 9 L16 6.6 M24 1.6 L36 4 M24 6.6 L36 9" stroke="#b9c6f2" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* mushrooms */}
        <g>
          <path d="M318 214 V206" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d="M318 214 V206" stroke="#fffdf8" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M310 206 C310 197 326 197 326 206 Z" fill="#f2b6c9" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="316" cy="202" r="1.2" fill="#fffdf8" />
          <circle cx="321" cy="203" r="1" fill="#fffdf8" />
        </g>
      </IslandBase>
    </IslandFigure>
  );
}
