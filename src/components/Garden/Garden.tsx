import { stageMeta, type GardenNote, type LogEntry } from "@/content/site";
import { PixelArt } from "@/components/PixelArt";
import styles from "./Garden.module.css";

export function GardenNotes({ notes }: { notes: readonly GardenNote[] }) {
  return (
    <ul role="list" className={styles.notes}>
      {notes.map((note) => {
        const stage = stageMeta[note.stage];
        return (
          <li key={note.title} className={styles.note} data-stage={note.stage}>
            <div className={styles.noteHead}>
              <PixelArt name={stage.sprite} size={30} />
              <p className={styles.stage}>
                {stage.label}
                <span> · {stage.hint}</span>
              </p>
            </div>
            <h3 className={styles.noteTitle}>{note.title}</h3>
            <p className={styles.noteBody}>{note.body}</p>
            <p className={styles.tags}>
              {note.tags.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function GardenLegend() {
  return (
    <ul role="list" className={styles.legend} aria-label="Growth stages">
      {(Object.keys(stageMeta) as Array<keyof typeof stageMeta>).map((key) => (
        <li key={key}>
          <PixelArt name={stageMeta[key].sprite} size={18} />
          {stageMeta[key].label}
        </li>
      ))}
    </ul>
  );
}

const logDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC", // log dates are plain ISO dates; keep server and browser in agreement
});

export function LogList({ entries }: { entries: readonly LogEntry[] }) {
  return (
    <ol role="list" className={styles.log}>
      {entries.map((e) => (
        <li key={e.date + e.text}>
          <time dateTime={e.date} className={styles.logDate}>
            {logDate.format(new Date(e.date))}
          </time>
          <p>{e.text}</p>
        </li>
      ))}
      <li className={styles.logEnd} aria-hidden="true">
        <span className="px-blink">▍</span>
      </li>
    </ol>
  );
}
