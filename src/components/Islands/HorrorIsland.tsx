import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import styles from "./Islands.module.css";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [226, 158], blurb: [305, 176], fig: [205, 262] };

/** Atmospheric horror games: a lantern on a post, a dark doorway with fog, a bare tree. */
export function HorrorIsland({ fig, passion, flip, bobDelay }: IslandProps) {
  return (
    <IslandFigure
      fig={fig}
      title={passion.title}
      detail={passion.detail}
      blurb={passion.blurb}
      extra={passion.shelf ? `on the shelf: ${passion.shelf.join(", ")}` : undefined}
      anchors={ANCHORS}
      flip={flip}
      bobDelay={bobDelay}
    >
      <defs>
        <radialGradient id="games-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fddfbd" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fddfbd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Puff x={158} y={110} s={0.9} flip />
      <Puff x={336} y={86} s={1.05} />
      <Puff x={336} y={250} s={0.7} flip />
      <IslandBase grass="#a9cfa0">
        {/* bare tree */}
        <g fill="none" stroke="#7d5b44" strokeWidth="2.6" strokeLinecap="round">
          <path d="M180 210 C181 196 178 186 181 172" />
          <path d="M180 192 L170 184 M181 184 L191 176 M181 174 L176 166" strokeWidth="1.8" />
        </g>

        {/* lantern on a post */}
        <ellipse cx="236" cy="209" rx="24" ry="4" fill="#fddfbd" opacity="0.55" />
        <path d="M222 208 V148" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M222 150 C222 141 236 140 236 148" fill="none" stroke={INK} strokeWidth="1.8" />
        <circle className={styles.flicker} cx="236" cy="160" r="24" fill="url(#games-glow)" />
        <path d="M229 150 L243 150 L236 143 Z" fill={INK} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <rect x="229" y="150" width="14" height="18" rx="3" fill="#fddfbd" stroke={INK} strokeWidth="1.5" />
        <ellipse className={styles.flicker} cx="236" cy="160" rx="2.8" ry="4.6" fill="#fff1d6" />
        <rect x="231" y="168" width="10" height="3" rx="1.5" fill={INK} />

        {/* dark doorway */}
        <rect x="254" y="203" width="58" height="6" rx="2" fill="#b9a8c9" stroke={INK} strokeWidth="1.3" />
        <path
          d="M259 205 L259 152 C259 130 307 130 307 152 L307 205 Z"
          fill="#cfc6dc"
          stroke={INK}
          strokeWidth="1.6"
        />
        <path d="M266 205 L266 154 C266 140 300 140 300 154 L300 205 Z" fill={INK} />
        <path d="M273 205 L273 158 C273 150 293 150 293 158 L293 205 Z" fill="#46456b" opacity="0.75" />
        <path d="M262 168 H266 M300 176 H304 M262 186 H266 M301 160 H305" stroke={INK} strokeWidth="1" opacity="0.5" />
        {/* fog at the threshold */}
        <ellipse className={styles.flicker} cx="283" cy="206" rx="26" ry="5" fill="#fffdf8" opacity="0.7" />
        <ellipse cx="300" cy="200" rx="14" ry="3.2" fill="#fffdf8" opacity="0.55" />
      </IslandBase>
    </IslandFigure>
  );
}
