"use client";

import { usePathname } from "next/navigation";
import { nav, site } from "@/content/site";
import { TransitionLink } from "@/components/motion/TransitionLink";
import styles from "./MenuBar.module.css";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={styles.nav}>
      <ul role="list">
        {nav.map((item) => {
          const current = !item.href.includes("#") && item.href === pathname;
          return (
            <li key={item.href}>
              <TransitionLink href={item.href} aria-current={current ? "page" : undefined} className={styles.link}>
                {item.label}
              </TransitionLink>
            </li>
          );
        })}
        <li>
          <a href={site.links.cal} className={`${styles.link} ${styles.call}`} target="_blank" rel="noreferrer">
            <span className={styles.callLong}>book a </span>call ↗
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
