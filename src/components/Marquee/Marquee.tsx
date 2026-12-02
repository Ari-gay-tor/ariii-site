import styles from "./Marquee.module.css";

type Props = { items: readonly string[] };

/** A slow ribbon of status lines. The second copy is decorative (for the loop). */
export function Marquee({ items }: Props) {
  const line = (
    <>
      {items.map((item) => (
        <span key={item} className={styles.item}>
          {item}
          <span className={styles.sep} aria-hidden="true">
            ✿
          </span>
        </span>
      ))}
    </>
  );

  return (
    <div className={styles.ribbon}>
      <div className={styles.track}>
        <p className={styles.group}>{line}</p>
        <p className={styles.group} aria-hidden="true">
          {line}
        </p>
      </div>
    </div>
  );
}
