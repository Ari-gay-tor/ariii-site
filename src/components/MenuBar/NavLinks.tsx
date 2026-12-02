"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav } from "@/content/site";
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
              <Link href={item.href} aria-current={current ? "page" : undefined} className={styles.link}>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
