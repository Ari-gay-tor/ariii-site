import type { ReactNode } from "react";
import type { Accent } from "@/content/site";
import { cx } from "@/lib/cx";
import { Reveal } from "@/components/motion/Reveal";
import styles from "./Window.module.css";

type Props = {
  /** Short label in the title bar, e.g. "hello". */
  title: string;
  accent?: Accent;
  /** Small text on the right of the title bar. */
  meta?: ReactNode;
  as?: "section" | "div" | "aside" | "article";
  id?: string;
  labelledBy?: string;
  className?: string;
  bodyClassName?: string;
  /** Remove body padding (for full-bleed content). */
  flush?: boolean;
  /** Play the open animation when scrolled into view. Turn off for above-the-fold content. */
  reveal?: boolean;
  children: ReactNode;
};

/** The core frame of the site: a soft rounded window with a hand-drawn feel. */
export function Window({
  title,
  accent = "periwinkle",
  meta,
  as: Tag = "div",
  id,
  labelledBy,
  className,
  bodyClassName,
  flush,
  reveal = true,
  children,
}: Props) {
  const frame = (
    <Tag id={id} aria-labelledby={labelledBy} className={cx(styles.window, className)} data-accent={accent}>
        <div className={styles.titlebar}>
          <span className={styles.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className={styles.title}>{title}</span>
          <svg className={styles.squiggle} viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1 4 C 8 0.5, 14 7.5, 21 4 S 35 0.5, 42 4 S 56 7.5, 63 4 S 77 0.5, 84 4 S 98 7.5, 105 4 S 114 2, 119 4" />
          </svg>
          {meta ? <span className={styles.meta}>{meta}</span> : null}
        </div>
        <div className={cx(styles.body, flush && styles.flush, bodyClassName)}>{children}</div>
    </Tag>
  );
  return reveal ? <Reveal>{frame}</Reveal> : frame;
}
