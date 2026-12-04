import styles from "./Room.module.css";
import { VB } from "./layout";

/* Colours match src/styles/tokens.css (hex, like the islands, so the SVG stays self-contained). */
const INK = "#2b2a4a";
const C = {
  cloud50: "#fffdf8",
  peri100: "#eceffc",
  peri200: "#d6ddf8",
  peri300: "#b9c6f2",
  lilac100: "#f3ecfa",
  lilac200: "#e4d6f4",
  lilac300: "#cfb8ec",
  blush100: "#fdeff3",
  blush200: "#f9d8e3",
  blush300: "#f2b6c9",
  apricot200: "#fddfbd",
  apricot300: "#f8c58f",
  mint200: "#cfebd9",
  mint300: "#a8d9bc",
  earth300: "#e3c3a4",
  earth500: "#b08968",
  earth700: "#7d5b44",
  grass500: "#8cc47a",
} as const;

/** Deterministic pseudo-random in [0, 1): no Math.random during render. */
function pseudo(i: number): number {
  return ((i * 9301 + 49297) % 233280) / 233280;
}

const CORK_SPECKS = Array.from({ length: 70 }, (_, i) => ({
  x: 310 + pseudo(i + 1) * 300,
  y: 70 + pseudo(i + 91) * 160,
  r: 0.9 + pseudo(i + 7) * 1.4,
  dark: i % 3 === 0,
}));

/* ---- fairy lights: arcs between pins, bulbs placed along each arc ---- */
const PINS = [14, 250, 490, 740, 986] as const;
const WIRE_Y = 28;
const SAG = 24;
const BULB_COLORS = [C.apricot300, C.blush300, C.mint300, C.peri300, "#fff1d6"] as const;

function festoon() {
  let wire = `M${PINS[0]} ${WIRE_Y}`;
  const bulbs: { x: number; y: number; color: string; delay: number }[] = [];
  PINS.slice(0, -1).forEach((x0, i) => {
    const x1 = PINS[i + 1];
    const cx = (x0 + x1) / 2;
    const cy = WIRE_Y + 2 * SAG;
    wire += ` Q${cx} ${cy} ${x1} ${WIRE_Y}`;
    [0.2, 0.4, 0.6, 0.8].forEach((t, j) => {
      const u = 1 - t;
      const n = i * 4 + j;
      bulbs.push({
        x: Math.round((u * u * x0 + 2 * u * t * cx + t * t * x1) * 10) / 10,
        y: Math.round((u * u * WIRE_Y + 2 * u * t * cy + t * t * WIRE_Y + 6) * 10) / 10,
        color: BULB_COLORS[n % BULB_COLORS.length],
        delay: Math.round(pseudo(n + 3) * 36) / 10,
      });
    });
  });
  return { wire, bulbs };
}
const LIGHTS = festoon();

function Sprout({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <path d={`M${x} ${y} V${y - h}`} stroke="#5f9a59" strokeWidth="1.3" strokeLinecap="round" />
      <ellipse cx={x - 2.4} cy={y - h} rx="3" ry="1.8" transform={`rotate(-24 ${x - 2.4} ${y - h})`} fill={C.mint200} stroke={INK} strokeWidth="0.7" />
      <ellipse cx={x + 2.4} cy={y - h} rx="3" ry="1.8" transform={`rotate(24 ${x + 2.4} ${y - h})`} fill={C.mint300} stroke={INK} strokeWidth="0.7" />
    </g>
  );
}

const WALL = "M10 32 Q10 10 32 10 H968 Q990 10 990 32 V482 H10 Z";
const HOLE = "M40 80 Q40 70 50 70 H250 Q260 70 260 80 V280 Q260 290 250 290 H50 Q40 290 40 280 Z";

/**
 * The cut-away room. Decorative: aria-hidden. The wall is a path with a hole where the
 * window is, so the glass is truly empty and the site's sky shows through it.
 */
export function RoomArt() {
  return (
    <svg
      className={styles.art}
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      aria-hidden="true"
      focusable="false"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern id="room-wp" width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#fdf1f4" />
          <rect width="2" height="44" fill={C.blush200} opacity="0.55" />
          <circle cx="22" cy="22" r="2.2" fill={C.lilac200} />
          <path d="M22 6 v6 M19 9 h6" stroke={C.lilac200} strokeWidth="1" />
          <path d="M22 34 v6 M19 37 h6" stroke={C.peri200} strokeWidth="1" />
        </pattern>
        <linearGradient id="room-wallshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor={C.lilac300} stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id="room-glow">
          <stop offset="0" stopColor="#ffce6e" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffce6e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="room-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffce6e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffce6e" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ground shadow + floor slab */}
      <ellipse cx="500" cy="630" rx="470" ry="8" fill={INK} opacity="0.12" />
      <rect x="10" y="596" width="980" height="26" rx="8" fill="#d3ab87" stroke={INK} strokeWidth="1.5" />

      {/* floor */}
      <rect x="10" y="470" width="980" height="128" fill={C.earth300} stroke={INK} strokeWidth="1.5" />
      <g stroke={C.earth500} strokeWidth="1.2" opacity="0.5" fill="none">
        <path d="M10 512 H990 M10 544 H990 M10 574 H990" />
        <path d="M120 482 V512 M340 512 V544 M610 482 V512 M860 512 V544 M230 544 V574 M720 544 V574 M450 482 V512" />
      </g>
      {/* rug */}
      <ellipse cx="520" cy="562" rx="290" ry="28" fill={C.lilac200} stroke={INK} strokeWidth="1.5" />
      <ellipse cx="520" cy="562" rx="250" ry="21" fill="none" stroke={C.blush300} strokeWidth="2.5" strokeDasharray="2 7" />

      {/* wall with a window-shaped hole */}
      <path d={`${WALL} ${HOLE}`} fillRule="evenodd" fill="url(#room-wp)" stroke={INK} strokeWidth="1.5" />
      <path d={`${WALL} ${HOLE}`} fillRule="evenodd" fill="url(#room-wallshade)" />
      {/* skirting */}
      <rect x="10" y="466" width="980" height="16" fill={C.cloud50} stroke={INK} strokeWidth="1.5" />

      {/* window frame, mullions, sheen, curtains, sill */}
      <path
        d={`M44 60 H256 Q270 60 270 74 V286 Q270 300 256 300 H44 Q30 300 30 286 V74 Q30 60 44 60 Z ${HOLE}`}
        fillRule="evenodd"
        fill={C.cloud50}
        stroke={INK}
        strokeWidth="1.5"
      />
      <rect x="146" y="70" width="8" height="220" fill={C.cloud50} stroke={INK} strokeWidth="1.2" />
      <rect x="40" y="176" width="220" height="8" fill={C.cloud50} stroke={INK} strokeWidth="1.2" />
      <path d="M62 78 H104 L62 150 Z M164 78 H190 L164 120 Z" fill="#ffffff" opacity="0.14" />
      <path d="M20 52 H66 C62 120 70 200 58 300 H20 Z" fill={C.blush200} stroke={INK} strokeWidth="1.5" />
      <path d="M36 56 C34 130 40 200 34 298 M50 56 C50 130 54 200 48 298" fill="none" stroke={C.blush300} strokeWidth="1.5" />
      <path d="M234 52 H280 V300 H242 C230 200 238 120 234 52 Z" fill={C.blush200} stroke={INK} strokeWidth="1.5" />
      <path d="M252 56 C252 130 256 200 250 298 M266 56 C264 130 270 200 264 298" fill="none" stroke={C.blush300} strokeWidth="1.5" />
      <path d="M12 52 H288" stroke={INK} strokeWidth="2.5" />
      <circle cx="12" cy="52" r="4" fill={C.apricot300} stroke={INK} strokeWidth="1.3" />
      <circle cx="288" cy="52" r="4" fill={C.apricot300} stroke={INK} strokeWidth="1.3" />
      <rect x="22" y="298" width="256" height="12" rx="4" fill={C.earth300} stroke={INK} strokeWidth="1.5" />
      {/* sill tray of sprouts */}
      <path d="M64 280 H150 L146 298 H68 Z" fill={C.peri300} stroke={INK} strokeWidth="1.3" />
      <path d="M65 280 H149 V285 H65 Z" fill={C.earth700} />
      {[8, 12, 9, 13, 10, 12, 8, 11, 9].map((h, i) => (
        <Sprout key={i} x={72 + i * 9} y={281} h={h} />
      ))}

      {/* corkboard */}
      <rect x="300" y="60" width="320" height="180" rx="9" fill={C.earth300} stroke={INK} strokeWidth="1.8" />
      <rect x="308" y="68" width="304" height="164" rx="4" fill="#e8c9a0" stroke={INK} strokeWidth="1" />
      {CORK_SPECKS.map((s, i) => (
        <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.r.toFixed(1)} fill={s.dark ? C.earth500 : "#f6e3c6"} opacity="0.7" />
      ))}
      <g transform="rotate(-6 596 214)">
        <rect x="578" y="198" width="34" height="30" fill={C.mint200} stroke={INK} strokeWidth="1" />
        <path d="M586 214 q4 -8 8 0 t8 0" fill="none" stroke={INK} strokeWidth="1" />
      </g>
      <g transform="rotate(5 326 214)">
        <rect x="312" y="200" width="30" height="28" fill={C.apricot200} stroke={INK} strokeWidth="1" />
        <path d="M327 206 l2.5 6 6 .5 -4.6 4 1.5 6 -5.4 -3.3 -5.4 3.3 1.5 -6 -4.6 -4 6 -.5 Z" fill="#fff1d6" stroke={INK} strokeWidth="0.8" />
      </g>

      {/* shelf (the spines are HTML, drawn over this) */}
      <rect x="700" y="215" width="260" height="12" rx="3" fill={C.earth300} stroke={INK} strokeWidth="1.5" />
      <path d="M730 227 V246 L748 227 M912 227 V246 L930 227" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M922 215 H946 L943 196 H925 Z" fill={C.blush300} stroke={INK} strokeWidth="1.3" />
      <path d="M934 196 C926 180 922 176 920 168 M934 196 C936 178 940 172 944 166 M934 196 C944 186 950 184 954 180" fill="none" stroke="#5f9a59" strokeWidth="2" />
      <ellipse cx="920" cy="167" rx="6" ry="3.5" transform="rotate(-50 920 167)" fill={C.grass500} stroke={INK} strokeWidth="1" />
      <ellipse cx="945" cy="165" rx="6" ry="3.5" transform="rotate(50 945 165)" fill={C.grass500} stroke={INK} strokeWidth="1" />
      <ellipse cx="955" cy="180" rx="6" ry="3.5" transform="rotate(20 955 180)" fill={C.grass500} stroke={INK} strokeWidth="1" />

      {/* string for the frame above the bed */}
      <circle cx="845" cy="232" r="2.5" fill={INK} />
      <path d="M845 232 L810 252 M845 232 L880 252" stroke={INK} strokeWidth="1" fill="none" />

      {/* floor plant + beanbag */}
      <path d="M76 548 H122 L117 500 H81 Z" fill={C.apricot300} stroke={INK} strokeWidth="1.5" />
      <g fill={C.grass500} stroke={INK} strokeWidth="1.2">
        <path d="M99 500 C80 470 72 440 84 410 C100 430 104 470 99 500 Z" />
        <path d="M99 500 C120 470 132 440 118 400 C100 428 94 468 99 500 Z" />
        <path d="M99 500 C98 460 98 430 99 380 C108 430 108 466 99 500 Z" />
      </g>
      <path d="M150 548 C142 520 160 498 205 496 C250 494 276 516 268 548 Z" fill={C.lilac300} stroke={INK} strokeWidth="1.5" />
      <path d="M170 512 C190 504 220 504 244 512" fill="none" stroke={C.lilac100} strokeWidth="2.5" />

      {/* books + tiny cactus on the desk */}
      <rect x="306" y="380" width="74" height="12" rx="2" fill={C.peri300} stroke={INK} strokeWidth="1.3" />
      <rect x="312" y="368" width="60" height="12" rx="2" fill={C.mint300} stroke={INK} strokeWidth="1.3" />
      <rect x="308" y="356" width="62" height="12" rx="2" fill={C.apricot300} stroke={INK} strokeWidth="1.3" />
      <path d="M330 356 H350 L348 342 H332 Z" fill={C.blush200} stroke={INK} strokeWidth="1.2" />
      <path d="M340 342 V322 M340 332 H333 V325 M340 328 H347 V322" fill="none" stroke="#5f9a59" strokeWidth="3.5" />

      {/* desk: legs, drawers, the little tower underneath, then the top */}
      <rect x="292" y="406" width="16" height="142" fill={C.earth300} stroke={INK} strokeWidth="1.5" />
      <rect x="590" y="406" width="146" height="138" fill={C.earth300} stroke={INK} strokeWidth="1.5" />
      <rect x="598" y="414" width="130" height="58" rx="4" fill="#ecd3b8" stroke={INK} strokeWidth="1.2" />
      <rect x="598" y="478" width="130" height="58" rx="4" fill="#ecd3b8" stroke={INK} strokeWidth="1.2" />
      <circle cx="663" cy="443" r="4" fill={C.apricot300} stroke={INK} strokeWidth="1.2" />
      <circle cx="663" cy="507" r="4" fill={C.apricot300} stroke={INK} strokeWidth="1.2" />
      <rect x="338" y="426" width="86" height="122" rx="8" fill={C.cloud50} stroke={INK} strokeWidth="1.5" />
      <rect x="346" y="434" width="70" height="106" rx="5" fill={C.peri100} stroke={INK} strokeWidth="1.1" />
      <circle cx="381" cy="466" r="17" fill="none" stroke={C.lilac300} strokeWidth="3" />
      <circle cx="381" cy="466" r="9" fill="none" stroke={C.mint300} strokeWidth="2.5" />
      <circle cx="381" cy="466" r="2.5" fill={INK} />
      <circle cx="381" cy="510" r="17" fill="none" stroke={C.blush300} strokeWidth="3" />
      <circle cx="381" cy="510" r="9" fill="none" stroke={C.apricot300} strokeWidth="2.5" />
      <circle cx="381" cy="510" r="2.5" fill={INK} />
      <rect x="280" y="392" width="470" height="14" rx="4" fill={C.earth300} stroke={INK} strokeWidth="1.5" />

      {/* monitor (the photo sits over the screen) + keyboard */}
      <path d="M495 380 H515 L521 392 H489 Z" fill={C.peri200} stroke={INK} strokeWidth="1.4" />
      <rect x="400" y="255" width="210" height="125" rx="10" fill={C.peri100} stroke={INK} strokeWidth="1.6" />
      <rect x="410" y="263" width="190" height="107" rx="3" fill={INK} />
      <rect x="426" y="384" width="140" height="8" rx="3" fill={C.cloud50} stroke={INK} strokeWidth="1.2" />

      {/* mug with steam */}
      <path d="M628 368 H652 V386 Q652 392 646 392 H634 Q628 392 628 386 Z" fill={C.blush300} stroke={INK} strokeWidth="1.4" />
      <path d="M652 372 C662 372 662 384 652 384" fill="none" stroke={INK} strokeWidth="1.4" />
      <path d="M634 362 C630 356 638 352 634 346 M644 362 C640 356 648 352 644 346" fill="none" stroke={INK} strokeWidth="1.1" opacity="0.4" />

      {/* bed */}
      <rect x="770" y="340" width="214" height="130" rx="14" fill={C.lilac200} stroke={INK} strokeWidth="1.5" />
      <rect x="778" y="348" width="198" height="40" rx="8" fill={C.lilac100} opacity="0.7" />
      <rect x="770" y="512" width="14" height="36" fill={C.earth300} stroke={INK} strokeWidth="1.4" />
      <rect x="964" y="512" width="14" height="36" fill={C.earth300} stroke={INK} strokeWidth="1.4" />
      <rect x="762" y="494" width="224" height="20" rx="6" fill={C.earth300} stroke={INK} strokeWidth="1.5" />
      <rect x="762" y="440" width="224" height="58" rx="12" fill={C.cloud50} stroke={INK} strokeWidth="1.5" />
      <rect x="796" y="430" width="190" height="68" rx="12" fill={C.peri200} stroke={INK} strokeWidth="1.5" />
      <path d="M840 430 V498 M886 430 V498 M932 430 V498" stroke={C.peri300} strokeWidth="5" />
      <rect x="780" y="412" width="76" height="36" rx="17" fill={C.blush100} stroke={INK} strokeWidth="1.5" />
      <g>
        <ellipse cx="822" cy="436" rx="22" ry="12" fill={C.cloud50} stroke={INK} strokeWidth="1.3" />
        <path d="M804 430 L808 418 L816 427 M834 427 L842 418 L842 431" fill={C.cloud50} stroke={INK} strokeWidth="1.3" />
      </g>
      <rect x="884" y="400" width="44" height="30" rx="3" fill={C.peri100} stroke={INK} strokeWidth="1.3" />
      <path d="M878 436 H934 L930 442 H882 Z" fill={C.peri300} stroke={INK} strokeWidth="1.2" />

      {/* lamp glow (toggled by the lamp button), then the lamp */}
      <g className={styles.glow}>
        <ellipse cx="692" cy="352" rx="210" ry="170" fill="url(#room-glow)" />
        <path d="M672 342 L712 342 L800 478 L590 478 Z" fill="url(#room-cone)" />
      </g>
      <ellipse cx="692" cy="391" rx="17" ry="4" fill={C.peri300} stroke={INK} strokeWidth="1.4" />
      <path d="M692 388 V344" stroke={INK} strokeWidth="2.5" />
      <path d="M670 346 L680 314 H704 L714 346 Z" className={styles.shade} fill={C.apricot300} stroke={INK} strokeWidth="1.5" />

      {/* fairy lights */}
      <path d={LIGHTS.wire} fill="none" stroke={INK} strokeWidth="1.3" />
      {PINS.map((x) => (
        <circle key={x} cx={x} cy={WIRE_Y} r="2.4" fill={INK} />
      ))}
      {LIGHTS.bulbs.map((b, i) => (
        <g key={i}>
          <circle className={styles.halo} cx={b.x} cy={b.y} r="9" fill={b.color} style={{ animationDelay: `${b.delay}s` }} />
          <circle cx={b.x} cy={b.y} r="4" fill={b.color} stroke={INK} strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}
