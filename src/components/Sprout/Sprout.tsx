"use client";

import { useState } from "react";
import { PixelArt } from "@/components/PixelArt";
import type { SpriteName } from "@/lib/sprites";
import { cx } from "@/lib/cx";
import styles from "./Sprout.module.css";

const STAGES: { sprite: SpriteName; name: string }[] = [
  { sprite: "sprout0", name: "a seed" },
  { sprite: "sprout1", name: "a sprout" },
  { sprite: "sprout2", name: "leafy" },
  { sprite: "sprout3", name: "blooming" },
];

/** A tiny interactive plant. Each watering grows it a stage; after blooming it is replanted. */
export function Sprout({ className }: { className?: string }) {
  const [waterings, setWaterings] = useState(0);
  const stage = waterings % STAGES.length;
  const current = STAGES[stage];
  const replanted = waterings > 0 && stage === 0;

  return (
    <div className={cx(styles.widget, className)}>
      <p className={styles.head}>
        <span>sprout.exe</span>
        <span>{waterings} 💧</span>
      </p>
      <div className={styles.pot}>
        <PixelArt key={waterings} name={current.sprite} size={64} className={styles.plant} />
      </div>
      <button type="button" className={styles.button} onClick={() => setWaterings((n) => n + 1)}>
        water it
      </button>
      <p className={styles.caption} aria-live="polite">
        {replanted ? "bloomed, so I replanted it" : `it's ${current.name}`}
      </p>
    </div>
  );
}
