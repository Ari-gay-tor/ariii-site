"use client";

import { useEffect, useState, type ReactNode } from "react";
import { watchInView } from "./useInView";
import styles from "./Reveal.module.css";

/**
 * Wraps a Window so its open animation can run. Sets `data-inview` on the wrapper the first
 * time the window scrolls into view; Window.module.css keys the animation off that attribute.
 * The wrapper is `display: contents`, so layout is unchanged. It watches the child element,
 * because a display: contents box has no geometry to observe.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const [wrapper, setWrapper] = useState<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const child = wrapper?.firstElementChild;
    if (!child) return;
    return watchInView(child, setInView);
  }, [wrapper]);

  return (
    <div ref={setWrapper} className={styles.reveal} data-reveal="" data-inview={inView ? "" : undefined}>
      {children}
    </div>
  );
}
