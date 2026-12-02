import Link from "next/link";
import { site } from "@/content/site";
import { PixelArt } from "@/components/PixelArt";
import { NavLinks } from "./NavLinks";
import styles from "./MenuBar.module.css";

/** Sticky top bar, styled like a desktop OS menu bar. */
export function MenuBar() {
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={`${site.domain}, home`}>
          <PixelArt name="sprout2" size={22} />
          <span>{site.domain}</span>
        </Link>
        <NavLinks />
        <p className={styles.status}>
          <span className={styles.dot} aria-hidden="true" />
          <span className="visually-hidden">Status: </span>
          {site.status}
        </p>
      </div>
    </header>
  );
}
