import type { Metadata } from "next";
import { me, passions, site } from "@/content/site";
import { Window } from "@/components/Window/Window";
import { SectionHead } from "@/components/SectionHead/SectionHead";
import styles from "./me.module.css";

export const metadata: Metadata = {
  title: "me",
  description: "Who Ari is, the games on his shelf, what he does away from the keyboard, and how to say hi.",
  alternates: { canonical: "/me" },
};

const SPINE_HEIGHTS = [92, 100, 86, 96] as const;

export default function MePage() {
  const roomPassions = passions.filter((p) => p.slug !== "games");

  return (
    <div className="container">
      {/* --------------------------------------------------------- intro */}
      <section className={styles.intro} aria-labelledby="me-title">
        <Window title="about me" accent="periwinkle" reveal={false} className={styles.about} meta={site.domain}>
          <h1 id="me-title" className={styles.title}>
            Hi, I&apos;m <em>Ari</em>.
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

      {/* ------------------------------------------------------ how I work */}
      <section className={styles.block} aria-labelledby="work-title">
        <div className={styles.pair}>
          <Window title="how I work" accent="mint">
            <h2 id="work-title" className={styles.h2}>
              How I work
            </h2>
            <div className={styles.prose}>
              {me.approach.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul role="list" className={styles.chips} data-accent="mint" aria-label="Tools I reach for">
              {me.stack.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
          </Window>
          <Window title="the day job" accent="apricot" meta="founding engineer">
            <h2 className={styles.h2}>The day job</h2>
            <div className={styles.prose}>
              {me.dayJob.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Window>
        </div>
      </section>

      {/* ------------------------------------------------------- shelf */}
      <section id="games" className={styles.block} aria-labelledby="shelf-title">
        <SectionHead id="shelf-title" eyebrow="on the shelf" title={<>Games I <em>keep</em></>} lede={me.games.note} />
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

      {/* ------------------------------------------------------ say hi */}
      <section id="say-hi" className={styles.block} aria-labelledby="hi-title">
        <Window title="say hi" accent="blush" className={styles.hi}>
          <h2 id="hi-title" className={styles.hiTitle}>
            Say hi
          </h2>
          <p className={styles.lead}>{me.sayHi}</p>
          <div className={styles.hiLinks}>
            <a href={site.links.cal} className="btn btn--primary" target="_blank" rel="noreferrer">
              book a call ↗<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <a href={site.links.github} className="btn" target="_blank" rel="noreferrer">
              github ↗<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <a href={site.links.substack} className="btn" target="_blank" rel="noreferrer">
              substack ↗<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            {site.links.email ? (
              <a href={`mailto:${site.links.email}`} className="btn">
                {site.links.email}
              </a>
            ) : null}
          </div>
        </Window>
      </section>
    </div>
  );
}
