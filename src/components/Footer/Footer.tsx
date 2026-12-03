import { log, site } from "@/content/site";
import { PixelArt } from "@/components/PixelArt";
import styles from "./Footer.module.css";

export function Footer() {
  const planted = log[log.length - 1]?.date;
  // Year of the newest log entry: static at build time (no `new Date()` in a prerendered layout).
  const year = log[0]?.date.slice(0, 4);
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.made}>
          <PixelArt name="heart" size={14} />
          made by hand in {site.location.split(",")[0]}
        </p>
        <p className={styles.meta}>
          {planted ? <>planted {planted} · </> : null}
          <a href={site.links.github} target="_blank" rel="noreferrer">
            github
          </a>{" "}
          ·{" "}
          <a href={site.links.cal} target="_blank" rel="noreferrer">
            book a call
          </a>{" "}
          · © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}
