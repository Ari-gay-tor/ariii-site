import { friends, site } from "@/content/site";
import { Window } from "@/components/Window/Window";
import styles from "./SayHi.module.css";

type Props = { id?: string };

/** The warm ending of a page: an open invitation to talk, with the calendar link front and centre. */
export function SayHi({ id = "say-hi" }: Props) {
  const titleId = `${id}-title`;
  return (
    <section id={id} className={`container ${styles.section}`} aria-labelledby={titleId}>
      <Window as="div" title="say hi" accent="blush" labelledBy={titleId} className={styles.window}>
        <h2 id={titleId} className={styles.title}>
          {friends.title} <em>{friends.titleEm}</em>
        </h2>
        <p className={styles.lead}>{friends.body}</p>
        <div className={styles.actions}>
          <a href={site.links.cal} className="btn btn--primary" target="_blank" rel="noreferrer">
            {friends.cta} ↗<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <a href={site.links.substack} className="btn" target="_blank" rel="noreferrer">
            substack ↗<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </div>
        <p className={styles.note}>{friends.note}</p>
      </Window>
    </section>
  );
}
