"use client";

import { useState } from "react";
import { statusMeta, type Project, type ProjectStatus } from "@/content/site";
import { ProjectCard } from "./ProjectCard";
import styles from "./Projects.module.css";

type Filter = "all" | ProjectStatus;
const FILTERS: Filter[] = ["all", "building", "live", "experiment", "work"];

/** File-explorer view of projects with a status filter. */
export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? projects : projects.filter((p) => p.status === filter);
  const count = (f: Filter) => (f === "all" ? projects.length : projects.filter((p) => p.status === f).length);

  return (
    <div>
      <div className={styles.toolbar}>
        <p className={styles.path}>
          <span aria-hidden="true">📁</span> ~/ari/built
          <span className={styles.pathCount}>
            {shown.length} item{shown.length === 1 ? "" : "s"}
          </span>
        </p>
        <div className={styles.filters} role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={styles.filter}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "all" : statusMeta[f].label}
              <span className={styles.filterCount}>{count(f)}</span>
            </button>
          ))}
        </div>
      </div>
      <ul role="list" className={styles.grid}>
        {shown.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
