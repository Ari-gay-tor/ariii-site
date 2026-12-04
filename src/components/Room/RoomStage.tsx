"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { RoomPhoto } from "@/content/room";
import { cx } from "@/lib/cx";
import { Lightbox } from "./Lightbox";
import { SLOTS, VB, type Placement, type Slot } from "./layout";
import styles from "./Room.module.css";

type Props = {
  photos: readonly RoomPhoto[];
  placements: readonly Placement[];
  /** Indexes of photos that did not fit in the scene (shown in the strip on desktop too). */
  overflow: readonly number[];
  /** The illustration (server-rendered), drawn behind the photos. */
  art: ReactNode;
};

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/** The interactive layer: photo buttons, the lamp, the mobile strip and the lightbox. */
export function RoomStage({ photos, placements, overflow, art }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const [lamp, setLamp] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const openAt = (i: number) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActive(i);
  };

  /** Put focus back on a visible button for the photo that was last shown (or where it started). */
  const closed = () => {
    const last = active;
    setActive(null);
    const candidates = last === null ? [] : Array.from(document.querySelectorAll<HTMLElement>(`[data-photo="${last}"]`));
    const target = candidates.find((el) => el.getClientRects().length > 0) ?? opener.current;
    target?.focus();
  };

  const slotById = new Map<string, Slot>(SLOTS.map((s) => [s.id, s]));

  return (
    <div className={styles.stage} data-lamp={lamp ? "on" : "off"}>
      <div className={styles.scene}>
        {art}

        {placements.map(({ index, slotId }) => {
          const slot = slotById.get(slotId);
          const photo = photos[index];
          if (!slot || !photo) return null;
          const style = {
            left: pct(slot.x, VB.w),
            top: pct(slot.y, VB.h),
            width: pct(slot.w, VB.w),
            "--tilt": `${photo.tilt ?? slot.tilt}deg`,
            "--aspect": String(slot.aspect),
          } as CSSProperties;
          return (
            <button
              key={slotId}
              type="button"
              className={cx(styles.photo, slot.variant === "screen" && styles.screen)}
              style={style}
              data-photo={index}
              aria-label={`Open photo: ${photo.caption}`}
              onClick={() => openAt(index)}
            >
              <span className={styles.frame}>
                <span className={styles.ph}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    loading="lazy"
                    sizes={slot.w > 100 ? "(min-width: 640px) 20vw, 40vw" : "(min-width: 640px) 12vw, 28vw"}
                    className={styles.img}
                  />
                </span>
              </span>
              {slot.deco !== "none" ? <span className={cx(styles.deco, styles[slot.deco])} aria-hidden="true" /> : null}
              <span className={styles.tip} aria-hidden="true">
                {photo.caption}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          className={styles.lamp}
          aria-pressed={lamp}
          aria-label="Desk lamp"
          title="turn the lamp on or off"
          onClick={() => setLamp((v) => !v)}
        />
      </div>

      <p className={styles.hint}>tap the lamp, tap a photo</p>

      <ul className={cx(styles.strip, overflow.length > 0 && styles.hasExtra)} aria-label="All photos">
        {photos.map((photo, i) => (
          <li key={photo.src} className={styles.stripItem} data-extra={overflow.includes(i) ? "" : undefined}>
            <button type="button" className={styles.card} data-photo={i} onClick={() => openAt(i)}>
              <span className={styles.cardPh}>
                <Image src={photo.src} alt={photo.alt} fill loading="lazy" sizes="144px" className={styles.img} />
              </span>
              <span className={styles.cardCap}>{photo.caption}</span>
            </button>
          </li>
        ))}
      </ul>

      <Lightbox photos={photos} index={active} onIndex={setActive} onClosed={closed} />
    </div>
  );
}
