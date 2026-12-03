import { site } from "@/content/site";
import styles from "./Footer.module.css";

/** Where each sprout stands along the hill: left offset (%), size (px), sway delay (s). */
const SPROUTS = [
  { left: 8, size: 34, delay: 0 },
  { left: 21, size: 26, delay: -1.4 },
  { left: 47, size: 40, delay: -0.6 },
  { left: 63, size: 24, delay: -2.1 },
  { left: 86, size: 32, delay: -1 },
] as const;

function Sprout({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 31 C16 24 16.5 20 16 14" fill="none" stroke="#2f7451" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 17 C9 17 5 13 5 7 C12 7 16 11 16 17 Z" fill="#a8d9bc" stroke="#2b2a4a" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M16 14 C16 8 20 4 27 4 C27 10 23 14 16 14 Z" fill="#cfebd9" stroke="#2b2a4a" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** The ground the sky page lands on: a soft hill with a few sprouts, then the made-by line. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.hill} aria-hidden="true">
        <svg className={styles.back} viewBox="0 0 1440 160" preserveAspectRatio="none">
          <path d="M0 90 C 180 20, 380 30, 560 80 S 960 150, 1180 70 S 1380 30, 1440 60 L1440 160 L0 160 Z" />
        </svg>
        <svg className={styles.front} viewBox="0 0 1440 160" preserveAspectRatio="none">
          <path className={styles.fill} d="M0 110 C 220 60, 420 70, 640 105 S 1040 150, 1240 100 S 1400 80, 1440 95 L1440 160 L0 160 Z" />
          <path className={styles.ridge} d="M0 110 C 220 60, 420 70, 640 105 S 1040 150, 1240 100 S 1400 80, 1440 95" />
        </svg>
        {SPROUTS.map((s) => (
          <span key={s.left} className={styles.sprout} style={{ left: `${s.left}%`, animationDelay: `${s.delay}s` }}>
            <Sprout size={s.size} />
          </span>
        ))}
      </div>
      <div className={styles.ground}>
        <div className={styles.inner}>
          <p className={styles.made}>made by hand in {site.location.split(",")[0]}, by {site.name}.</p>
          <ul role="list" className={styles.links}>
            <li>
              <a href={site.links.github} target="_blank" rel="noreferrer">
                github<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={site.links.substack} target="_blank" rel="noreferrer">
                substack<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={site.links.cal} target="_blank" rel="noreferrer">
                book a call<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
