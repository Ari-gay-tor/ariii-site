import Link from "next/link";
import { PixelArt } from "@/components/PixelArt";
import { Window } from "@/components/Window/Window";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.wrap}>
      <Window title="404.txt" accent="pink" bodyClassName={styles.body}>
        <h1 className={styles.heading}>This file wandered off.</h1>
        <p className={styles.command}>{"ls: cannot access 'that-page': No such file or directory"}</p>
        <PixelArt name="magnifier" size={96} className={styles.art} />
        <Link href="/" className="btn btn--primary">
          take me home
        </Link>
      </Window>
    </div>
  );
}
