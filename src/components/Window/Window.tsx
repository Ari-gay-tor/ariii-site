import type { ReactNode } from "react";
import type { Accent } from "@/content/site";
import { cx } from "@/lib/cx";
import { Reveal } from "@/components/motion/Reveal";
import { ScrambleText } from "@/components/motion/ScrambleText";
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
    <Reveal>
      <Tag id={id} aria-labelledby={labelledBy} className={cx(styles.window, className)} data-accent={accent}>
        <div className={styles.titlebar}>
          <span className={styles.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <ScrambleText as="span" className={styles.title} text={title} />
          <span className={styles.stripes} aria-hidden="true" />
          {meta ? <span className={styles.meta}>{meta}</span> : null}
        </div>
        <div className={cx(styles.body, flush && styles.flush, bodyClassName)}>{children}</div>
        <span className={styles.zoom} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </Tag>
    </Reveal>
  );
}
