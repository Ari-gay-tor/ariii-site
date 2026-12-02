import type { CSSProperties, ReactNode } from "react";
import type { Accent } from "@/content/site";
import { cx } from "@/lib/cx";
import styles from "./StickyNote.module.css";

type Props = {
  accent?: Accent;
  /** Degrees. Keep it small (-3 to 3) so it reads as placed, not thrown. */
  tilt?: number;
  className?: string;
  children: ReactNode;
};

/** A paper note held on with a strip of washi tape. */
export function StickyNote({ accent = "butter", tilt = -1.5, className, children }: Props) {
  return (
    <div
      className={cx(styles.note, className)}
      data-accent={accent}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
    >
      <span className={styles.tape} aria-hidden="true" />
      {children}
    </div>
  );
}
