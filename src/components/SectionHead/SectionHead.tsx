import type { ReactNode } from "react";
import styles from "./SectionHead.module.css";

type Props = {
  id: string;
  /** Small mono line above the heading. */
  eyebrow: string;
  title: ReactNode;
  lede?: string;
};

/** A section heading that sits directly on the sky, so it uses the sky's ink colour. */
export function SectionHead({ id, eyebrow, title, lede }: Props) {
  return (
    <header className={styles.head}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {lede ? <p className={styles.lede}>{lede}</p> : null}
    </header>
  );
}
