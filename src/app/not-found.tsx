import { Window } from "@/components/Window/Window";
import { TransitionLink } from "@/components/motion/TransitionLink";
import styles from "./not-found.module.css";

/** A lost little cloud drifting on its own. */
function LostCloud() {
  return (
    <svg className={styles.cloud} width="168" height="112" viewBox="0 0 168 112" aria-hidden="true" focusable="false">
      <g className={styles.drift}>
        <path
          d="M40 90 C18 90 8 74 14 60 C18 50 30 46 38 49 C40 28 58 16 76 20 C86 6 112 8 120 28 C140 24 158 38 154 60 C152 78 140 90 124 90 Z"
          fill="#fffdf8"
          stroke="#2b2a4a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* a small puzzled face */}
        <circle cx="68" cy="60" r="3.4" fill="#2b2a4a" />
        <circle cx="100" cy="60" r="3.4" fill="#2b2a4a" />
        <path d="M76 74 C82 70 90 70 94 74" fill="none" stroke="#2b2a4a" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="56" cy="70" r="5" fill="#f2b6c9" opacity="0.7" />
        <circle cx="112" cy="70" r="5" fill="#f2b6c9" opacity="0.7" />
        <path d="M60 94 C64 100 62 106 66 110" fill="none" stroke="#b9c6f2" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <div className={styles.wrap}>
      <Window title="404" accent="periwinkle" reveal={false} bodyClassName={styles.body}>
        <LostCloud />
        <h1 className={styles.heading}>This cloud got lost.</h1>
        <p className={styles.text}>The page you were after isn&apos;t up here. Let&apos;s float back to somewhere that is.</p>
        <TransitionLink href="/" className="btn btn--primary">
          take me home
        </TransitionLink>
      </Window>
    </div>
  );
}
