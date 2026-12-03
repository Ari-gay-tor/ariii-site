import { site, work } from "@/content/site";
import { Window } from "@/components/Window/Window";
import styles from "./Workbench.module.css";

/** A small window: the day job in one line, GitHub, a call, and a short list of things made. */
export function Workbench() {
  return (
    <section id="workbench" className={`container ${styles.section}`} aria-labelledby="workbench-title">
      <Window as="div" title="workbench" accent="apricot" labelledBy="workbench-title" className={styles.window}>
        <h2 id="workbench-title" className={styles.title}>
          {work.line}
        </h2>
        <div className={styles.actions}>
          <a href={site.links.github} className="btn" target="_blank" rel="noreferrer">
            github ↗<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <a href={site.links.cal} className="btn btn--primary" target="_blank" rel="noreferrer">
            book a call ↗<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
        <p className={styles.sub}>A few things I&apos;ve made</p>
        <ul role="list" className={styles.list}>
          {work.projects.map((p) => (
            <li key={p.name}>
              {"href" in p && p.href ? (
                <a href={p.href} target="_blank" rel="noreferrer" className={styles.name}>
                  {p.name}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              ) : (
                <span className={styles.name}>{p.name}</span>
              )}
              <span className={styles.line}>{p.line}</span>
            </li>
          ))}
        </ul>
      </Window>
    </section>
  );
}
