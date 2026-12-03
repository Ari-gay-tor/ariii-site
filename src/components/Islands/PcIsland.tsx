import { IslandBase, INK, Puff } from "./IslandBase";
import { IslandFigure, type Anchors } from "./IslandFigure";
import styles from "./Islands.module.css";
import type { IslandProps } from "./types";

const ANCHORS: Anchors = { detail: [216, 150], blurb: [306, 168], fig: [205, 262] };

/** PC building: an open tower with fans, a graphics card and RAM, and a screwdriver left on the grass. */
export function PcIsland({ fig, passion, flip, bobDelay }: IslandProps) {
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
      <Puff x={158} y={96} s={0.9} />
      <Puff x={336} y={140} s={1} flip />
      <Puff x={158} y={270} s={0.7} flip />
      <IslandBase grass="#a8d9bc">
        {/* screwdriver and a loose screw */}
        <path d="M168 212 L198 204" stroke={INK} strokeWidth="1.6" />
        <path d="M168 212 L180 208.6" stroke="#f8c58f" strokeWidth="6" strokeLinecap="round" />
        <path d="M168 212 L180 208.6" stroke={INK} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        <circle cx="208" cy="214" r="1.9" fill="#b08968" stroke={INK} strokeWidth="0.9" />

        {/* tower */}
        <rect x="222" y="206" width="8" height="4" rx="1.5" fill={INK} />
        <rect x="262" y="206" width="8" height="4" rx="1.5" fill={INK} />
        <rect x="214" y="116" width="62" height="92" rx="8" fill="#eceffc" stroke={INK} strokeWidth="1.6" />
        <rect x="220" y="122" width="50" height="80" rx="4" fill="#e4d6f4" stroke={INK} strokeWidth="1" />
        {/* LED strip */}
        <path className={styles.flicker} d="M222.5 126 V198" stroke="#f8c58f" strokeWidth="2.4" strokeLinecap="round" />
        {/* CPU cooler fan */}
        <circle cx="240" cy="142" r="14" fill="#fffdf8" stroke={INK} strokeWidth="1.3" />
        <g className={styles.spin}>
          <ellipse cx="240" cy="134" rx="3.6" ry="6" fill="#b9c6f2" stroke={INK} strokeWidth="0.9" />
          <ellipse cx="247" cy="146" rx="3.6" ry="6" fill="#b9c6f2" stroke={INK} strokeWidth="0.9" transform="rotate(120 247 146)" />
          <ellipse cx="233" cy="146" rx="3.6" ry="6" fill="#b9c6f2" stroke={INK} strokeWidth="0.9" transform="rotate(240 233 146)" />
        </g>
        <circle cx="240" cy="142" r="3" fill="#fffdf8" stroke={INK} strokeWidth="1" />
        {/* RAM */}
        <rect x="257" y="128" width="3.4" height="26" rx="1" fill="#a8d9bc" stroke={INK} strokeWidth="0.9" />
        <rect x="262" y="128" width="3.4" height="26" rx="1" fill="#a8d9bc" stroke={INK} strokeWidth="0.9" />
        {/* graphics card */}
        <rect x="224" y="166" width="42" height="13" rx="3" fill="#f2b6c9" stroke={INK} strokeWidth="1.2" />
        <circle cx="234" cy="172.5" r="4.4" fill="#fffdf8" stroke={INK} strokeWidth="0.9" />
        <circle cx="255" cy="172.5" r="4.4" fill="#fffdf8" stroke={INK} strokeWidth="0.9" />
        <g className={styles.spin}>
          <path d="M234 169 V176 M230.5 172.5 H237.5" stroke={INK} strokeWidth="0.8" />
        </g>
        <g className={styles.spin}>
          <path d="M255 169 V176 M251.5 172.5 H258.5" stroke={INK} strokeWidth="0.8" />
        </g>
        {/* power supply and cables */}
        <rect x="224" y="188" width="42" height="10" rx="2.5" fill="#cfc6dc" stroke={INK} strokeWidth="1.1" />
        <path d="M258 154 C264 164 262 178 252 188" fill="none" stroke={INK} strokeWidth="1" />
        <path d="M232 156 C228 166 230 176 236 188" fill="none" stroke="#a8416a" strokeWidth="1" />

        {/* the side panel, swung open */}
        <path
          d="M276 122 L306 134 L306 216 L276 204 Z"
          fill="#fffdf8"
          fillOpacity="0.5"
          stroke={INK}
          strokeWidth="1.5"
        />
        <path d="M284 140 L298 146 M284 150 L298 156" stroke={INK} strokeWidth="1" opacity="0.4" />
      </IslandBase>
    </IslandFigure>
  );
}
