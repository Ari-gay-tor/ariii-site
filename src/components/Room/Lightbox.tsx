"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import type { RoomPhoto } from "@/content/room";
import styles from "./Room.module.css";

type Props = {
  photos: readonly RoomPhoto[];
  /** null = closed. */
  index: number | null;
  onIndex: (i: number) => void;
  /** Called after the dialog has closed (Esc, backdrop, close button). */
  onClosed: () => void;
};

/** A soft lightbox on a native modal <dialog>: Esc, backdrop click and arrow keys all work. */
export function Lightbox({ photos, index, onIndex, onClosed }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = index !== null;
  const count = photos.length;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const go = (delta: number) => {
    if (index === null || count === 0) return;
    onIndex((index + delta + count) % count);
  };

  const photo = index === null ? null : photos[index];

  return (
    <dialog
      ref={ref}
      className={styles.lightbox}
      aria-label="Photo viewer"
      onClose={onClosed}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
    >
      {photo ? (
        <div className={styles.lbCard}>
          <button type="button" className={styles.lbClose} onClick={() => ref.current?.close()} aria-label="Close">
            <span aria-hidden="true">×</span>
          </button>
          <figure className={styles.lbFigure}>
            <Image
              key={photo.src}
              className={styles.lbImg}
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              sizes="(min-width: 900px) 60rem, 92vw"
              style={{ "--ar": photo.width / photo.height } as CSSProperties}
            />
            <figcaption className={styles.lbCaption}>{photo.caption}</figcaption>
          </figure>
          <div className={styles.lbNav}>
            <button type="button" className={styles.navBtn} onClick={() => go(-1)} aria-label="Previous photo">
              <span aria-hidden="true">‹</span>
            </button>
            <span className={styles.lbCount} aria-live="polite">
              {(index ?? 0) + 1} / {count}
            </span>
            <button type="button" className={styles.navBtn} onClick={() => go(1)} aria-label="Next photo">
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
