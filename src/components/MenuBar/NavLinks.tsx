"use client";

import { usePathname } from "next/navigation";
import { nav } from "@/content/site";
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
      </ul>
    </nav>
  );
}
