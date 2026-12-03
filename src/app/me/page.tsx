import type { Metadata } from "next";
import { me, passions, site } from "@/content/site";
import { Window } from "@/components/Window/Window";
import { SectionHead } from "@/components/SectionHead/SectionHead";
import { SayHi } from "@/components/SayHi/SayHi";
import styles from "./me.module.css";

export const metadata: Metadata = {
  title: "me",
  description: "About Ari: the games on the shelf, life away from the keyboard, and an open invite to say hi.",
  alternates: { canonical: "/me" },
};

const SPINE_HEIGHTS = [92, 100, 86, 96] as const;

export default function MePage() {
  const roomPassions = passions.filter((p) => p.slug !== "games");

  return (
    <div className="container">
      {/* --------------------------------------------------------- intro */}
      <section className={styles.intro} aria-labelledby="me-title">
        <Window title="about" accent="periwinkle" reveal={false} className={styles.about} meta={site.domain}>
          <h1 id="me-title" className={styles.title}>
            <em>Ari</em>
          </h1>
          <div className={styles.prose}>
            {me.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Window>

        <Window title="id card" accent="lilac" reveal={false} className={styles.card}>
          <dl className={styles.facts}>
            {me.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Window>
      </section>

      {/* ------------------------------------------------------- shelf */}
      <section id="games" className={styles.block} aria-labelledby="shelf-title">
        <SectionHead id="shelf-title" eyebrow="on the shelf" title={<>Games on the <em>shelf</em></>} lede={me.games.note} />
        <div className={styles.shelf}>
          <ul role="list" className={styles.spines} aria-label="Favourite games">
            {me.games.shelf.map((g, i) => (
              <li
                key={g.title}
                className={styles.spine}
                data-accent={g.accent}
                style={{ height: `${SPINE_HEIGHTS[i % SPINE_HEIGHTS.length]}%` }}
              >
                <span>{g.title}</span>
              </li>
            ))}
          </ul>
          <div className={styles.plank} aria-hidden="true" />
        </div>
      </section>

      {/* -------------------------------------------------------- room */}
      <section className={styles.block} aria-labelledby="room-title">
        <SectionHead id="room-title" eyebrow="around the room" title={<>Away from the <em>keyboard</em></>} />
        <ul role="list" className={styles.room}>
          {roomPassions.map((p) => (
            <li key={p.slug}>
              <Window title={p.title} accent={p.accent} className={styles.tile}>
                <p>{p.blurb}</p>
              </Window>
            </li>
          ))}
        </ul>
      </section>

      <SayHi />
    </div>
  );
}
