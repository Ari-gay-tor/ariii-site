"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { cx } from "@/lib/cx";
import styles from "./DeskClock.module.css";

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timezone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timezone,
  weekday: "short",
  day: "numeric",
  month: "short",
});

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

/** Snapshot is a plain string, so React only re-renders when the minute changes. */
function getSnapshot() {
  const now = new Date();
  return `${timeFmt.format(now)}|${dateFmt.format(now)}`;
}

function getServerSnapshot() {
  return null;
}

function partOfDay(hour: number) {
  if (hour < 5) return "up late";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

/** A little desk clock showing Ari's local time in Kolkata. */
export function DeskClock({ className }: { className?: string }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [time, date] = snapshot ? snapshot.split("|") : ["--:--", ""];
  const [hh, mm] = time.split(":");
  const hour = Number(hh);

  return (
    <div className={cx(styles.clock, className)}>
      <p className={styles.label}>
        <span>kolkata</span>
        <span>{snapshot && !Number.isNaN(hour) ? partOfDay(hour) : "ist"}</span>
      </p>
      <p className={styles.time}>
        <span className="visually-hidden">Ari&apos;s local time: </span>
        <time suppressHydrationWarning>
          {hh}
          <span className={styles.colon} aria-hidden="true">
            :
          </span>
          {mm}
        </time>
      </p>
      <p className={styles.date}>{date || " "}</p>
    </div>
  );
}
