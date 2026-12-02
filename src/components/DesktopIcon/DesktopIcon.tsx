import Link from "next/link";
import { PixelArt } from "@/components/PixelArt";
import type { SpriteName } from "@/lib/sprites";
import styles from "./DesktopIcon.module.css";

type Props = { href: string; icon: SpriteName; label: string };

/** A desktop shortcut: pixel icon with a label that highlights like a selected file. */
export function DesktopIcon({ href, icon, label }: Props) {
  return (
    <Link href={href} className={styles.icon}>
      <span className={styles.art}>
        <PixelArt name={icon} size={38} />
      </span>
      <span className={styles.label}>{label}</span>
    </Link>
  );
}
