import type { ReactNode } from "react";
import type { Accent } from "@/content/site";
import { cx } from "@/lib/cx";
import styles from "./Window.module.css";

type Props = {
  /** File-name style label in the title bar, e.g. "about-me.md". */
  title: string;
  accent?: Accent;
  /** Small text on the right of the title bar. */
  meta?: ReactNode;
  as?: "section" | "div" | "aside" | "article";
  id?: string;
  labelledBy?: string;
  className?: string;
  bodyClassName?: string;
  /** Remove body padding (for full-bleed content like illustrations). */
  flush?: boolean;
  children: ReactNode;
};

/** The core frame of the site: a retro window with a striped title bar. */
export function Window({
  title,
  accent = "lavender",
  meta,
  as: Tag = "div",
  id,
  labelledBy,
  className,
  bodyClassName,
  flush,
  children,
}: Props) {
  return (
    <Tag id={id} aria-labelledby={labelledBy} className={cx(styles.window, className)} data-accent={accent}>
      <div className={styles.titlebar}>
        <span className={styles.dots} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={styles.title}>{title}</span>
        <span className={styles.stripes} aria-hidden="true" />
        {meta ? <span className={styles.meta}>{meta}</span> : null}
      </div>
      <div className={cx(styles.body, flush && styles.flush, bodyClassName)}>{children}</div>
    </Tag>
  );
}
