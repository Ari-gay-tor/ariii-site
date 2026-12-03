import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { ScrambleText } from "@/components/motion/ScrambleText";
import styles from "./SectionLabel.module.css";

type Props = {
  /** Terminal-style command shown above the heading, e.g. "ls ~/built". */
  command: string;
  id: string;
  level?: 2 | 3;
  className?: string;
  children: ReactNode;
};

/**
 * A section heading with a small shell-prompt line above it. Plain-text headings decode
 * once when they scroll into view; anything with markup renders as before.
 */
export function SectionLabel({ command, id, level = 2, className, children }: Props) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className={cx(styles.wrap, className)}>
      <p className={styles.prompt} aria-hidden="true">
        <span className={styles.user}>ari@kolkata</span>
        <span className={styles.path}>~</span>
        <span className={styles.dollar}>$</span> {command}
      </p>
      {typeof children === "string" ? (
        <ScrambleText as={Heading} id={id} className={styles.heading} text={children} />
      ) : (
        <Heading id={id} className={styles.heading}>
          {children}
        </Heading>
      )}
    </div>
  );
}
