import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import styles from "./Islands.module.css";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [190, 182], blurb: [320, 134], fig: [205, 262] };

/** Indie software: a small workbench with an app window on it, a pencil cup, a wrench, an idea. */
export function IndieIsland({ fig, passion, flip, bobDelay }: IslandProps) {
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
        <radialGradient id="indie-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Puff x={158} y={116} s={0.95} />
      <Puff x={336} y={110} s={0.75} flip />
      <Puff x={336} y={264} s={0.9} />
      <IslandBase grass="#bfe0a8">
        {/* bench */}
        <rect x="198" y="184" width="8" height="22" rx="2" fill="#b08968" stroke={INK} strokeWidth="1.3" />
        <rect x="318" y="184" width="8" height="22" rx="2" fill="#b08968" stroke={INK} strokeWidth="1.3" />
        <path d="M206 198 H318" stroke={INK} strokeWidth="1.3" />
        <rect x="186" y="176" width="152" height="10" rx="4" fill="#e3c3a4" stroke={INK} strokeWidth="1.5" />

        {/* app window */}
        <rect x="210" y="116" width="86" height="60" rx="7" fill="#fffdf8" stroke={INK} strokeWidth="1.5" />
        <path d="M210 123 Q210 116 217 116 H289 Q296 116 296 123 V130 H210 Z" fill="#d6ddf8" stroke={INK} strokeWidth="1.5" />
        <circle cx="219" cy="123" r="2.3" fill="#f2b6c9" stroke={INK} strokeWidth="0.8" />
        <circle cx="226.5" cy="123" r="2.3" fill="#f8c58f" stroke={INK} strokeWidth="0.8" />
        <circle cx="234" cy="123" r="2.3" fill="#a8d9bc" stroke={INK} strokeWidth="0.8" />
        <rect x="218" y="137" width="42" height="4" rx="2" fill="#d6ddf8" />
        <rect x="218" y="145" width="30" height="4" rx="2" fill="#e4d6f4" />
        <rect x="218" y="156" width="30" height="11" rx="5.5" fill="#b9c6f2" stroke={INK} strokeWidth="1" />
        <rect x="268" y="156" width="5" height="11" rx="1.5" fill="#f2b6c9" stroke={INK} strokeWidth="0.8" />
        <rect x="276" y="150" width="5" height="17" rx="1.5" fill="#a8d9bc" stroke={INK} strokeWidth="0.8" />
        <rect x="284" y="159" width="5" height="8" rx="1.5" fill="#f8c58f" stroke={INK} strokeWidth="0.8" />
        <path d="M244 163 L244 174 L247 171.5 L249.6 176 L251.6 175 L249 170.5 L253 170 Z" fill={INK} stroke="#fffdf8" strokeWidth="0.8" strokeLinejoin="round" />

        {/* pencil cup and wrench */}
        <path d="M314 160 V176 H328 V160" fill="#f8c58f" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M317 160 L316 148 M321 160 L322 146 M325 160 L328 150" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M318 148 l-2 -4 M322 146 l0.6 -4.5" stroke="#f2b6c9" strokeWidth="1.6" strokeLinecap="round" />
        <g transform="translate(298 171) rotate(-18)">
          <path d="M-14 0 H8" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M-14 0 H8" stroke="#d6ddf8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 -4 L14 -4 L12 0 L14 4 L8 4 Z" fill="#d6ddf8" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        </g>

        {/* an idea */}
        <circle className={styles.pulse} cx="322" cy="128" r="16" fill="url(#indie-glow)" />
        <circle cx="322" cy="128" r="6.4" fill="#fff1d6" stroke={INK} strokeWidth="1.3" />
        <rect x="319" y="133.4" width="6" height="3.6" rx="1" fill="#cfc6dc" stroke={INK} strokeWidth="1" />
        <path d="M322 114 V110 M311 118 L308 115 M333 118 L336 115" stroke={INK} strokeWidth="1.2" strokeLinecap="round" />
      </IslandBase>
    </IslandFigure>
  );
}
