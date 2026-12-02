import { statusMeta, type Project } from "@/content/site";
import { PixelArt } from "@/components/PixelArt";
import styles from "./Projects.module.css";

export function ProjectCard({ project }: { project: Project }) {
  const meta = statusMeta[project.status];
  const { live, code } = project.links ?? {};

  return (
    <article className={styles.card} data-accent={meta.accent} aria-labelledby={`p-${project.slug}`}>
      <div className={styles.cardTop}>
        <PixelArt name={meta.folder} size={34} />
        <span className={styles.badge}>{meta.label}</span>
      </div>
      <h3 id={`p-${project.slug}`} className={styles.name}>
        {project.name}
      </h3>
      <p className={styles.blurb}>{project.blurb}</p>
      <ul role="list" className={styles.stack} aria-label="Built with">
        {project.stack.map((s) => (
          <li key={s} className="chip">
            {s}
          </li>
        ))}
      </ul>
      <div className={styles.links}>
        {live ? (
          <a href={live} target="_blank" rel="noreferrer">
            open it ↗<span className="visually-hidden"> ({project.name}, opens in a new tab)</span>
          </a>
        ) : null}
        {code ? (
          <a href={code} target="_blank" rel="noreferrer">
            source ↗<span className="visually-hidden"> ({project.name} on GitHub, opens in a new tab)</span>
          </a>
        ) : null}
        {!live && !code ? <span className={styles.private}>private for now</span> : null}
      </div>
    </article>
  );
}
