import { site } from "@/content/site";
import { Cloud } from "@/components/Cloud/Cloud";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { NavLinks } from "./NavLinks";
import styles from "./MenuBar.module.css";

/** Sticky floating pill at the top: the one header that sits directly in <body>. */
export function MenuBar() {
  return (
    <header className={styles.bar}>
      <div className={styles.pill}>
        <TransitionLink href="/" className={styles.brand} aria-label={`${site.domain}, home`}>
          <Cloud size={30} />
          <span>{site.domain}</span>
        </TransitionLink>
        <NavLinks />
      </div>
    </header>
  );
}
