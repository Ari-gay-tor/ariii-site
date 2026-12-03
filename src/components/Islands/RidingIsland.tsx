import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [250, 184], blurb: [340, 186], fig: [205, 262] };

/** Riding: a tiny motorcycle on a ribbon of road, a road sign, a bush. */
export function RidingIsland({ fig, passion, flip, bobDelay }: IslandProps) {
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
      <Puff x={158} y={140} s={1.1} />
      <Puff x={336} y={92} s={0.8} flip />
      <Puff x={336} y={262} s={0.7} />
      <IslandBase>
        {/* the road */}
        <path d="M156 207 C200 196 240 216 282 205 S352 197 368 203" fill="none" stroke={INK} strokeWidth="17" />
        <path d="M156 207 C200 196 240 216 282 205 S352 197 368 203" fill="none" stroke="#dcd6ea" strokeWidth="14" />
        <path
          d="M160 207 C200 197 240 217 282 206 S352 198 366 203"
          fill="none"
          stroke="#fff1d6"
          strokeWidth="1.8"
          strokeDasharray="6 6"
        />

        {/* road sign */}
        <path d="M184 176 V198" stroke={INK} strokeWidth="2" />
        <rect x="174" y="166" width="22" height="12" rx="3" fill="#cfebd9" stroke={INK} strokeWidth="1.4" />
        <path d="M179 172 H190 M187 169.5 L190 172 L187 174.5" fill="none" stroke={INK} strokeWidth="1.2" />

        {/* bush */}
        <circle cx="342" cy="190" r="8" fill="#a8d9bc" stroke={INK} strokeWidth="1.4" />
        <circle cx="352" cy="194" r="6" fill="#cfebd9" stroke={INK} strokeWidth="1.4" />

        {/* the motorcycle */}
        <g transform="translate(224 197)">
          <circle cx="-12" cy="-2" r="2.6" fill="#fffdf8" stroke={INK} strokeWidth="1" opacity="0.85" />
          <circle cx="-20" cy="-6" r="3.4" fill="#fffdf8" stroke={INK} strokeWidth="1" opacity="0.7" />
          <circle cx="-29" cy="-11" r="4" fill="#fffdf8" stroke={INK} strokeWidth="1" opacity="0.55" />
          <path d="M5 -1 L-8 1" stroke={INK} strokeWidth="2.2" />
          <circle cx="0" cy="0" r="10.5" fill="#fffdf8" stroke={INK} strokeWidth="1.6" />
          <circle cx="0" cy="0" r="4" fill="#f8c58f" stroke={INK} strokeWidth="1.2" />
          <circle cx="46" cy="0" r="10.5" fill="#fffdf8" stroke={INK} strokeWidth="1.6" />
          <circle cx="46" cy="0" r="4" fill="#f8c58f" stroke={INK} strokeWidth="1.2" />
          <path d="M0 0 L16 -9 L34 -9 L28 3 L14 3 Z" fill="#fffdf8" stroke={INK} strokeWidth="1.4" />
          <path
            d="M10 -9 C14 -20 24 -22 33 -18 L37 -12 L31 -6 L13 -5 Z"
            fill="#f8c58f"
            stroke={INK}
            strokeWidth="1.5"
          />
          <path d="M3 -10 L16 -14 L18 -10 L5 -6 Z" fill={INK} />
          <path d="M37 -12 L46 0" stroke={INK} strokeWidth="2.2" />
          <path d="M35 -18 L40 -25 L46 -25" fill="none" stroke={INK} strokeWidth="1.8" />
          <circle cx="42" cy="-12" r="2.6" fill="#fff1d6" stroke={INK} strokeWidth="1" />
        </g>
      </IslandBase>
    </IslandFigure>
  );
}
