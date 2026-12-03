import type { Metadata } from "next";
import { me, site } from "@/content/site";
import { Window } from "@/components/Window/Window";
import { PixelArt } from "@/components/PixelArt";
import { StickyNote } from "@/components/StickyNote/StickyNote";
import { SectionLabel } from "@/components/SectionLabel/SectionLabel";
import styles from "./me.module.css";

export const metadata: Metadata = {
  title: "me",
  description: "A tour of Ari's desk: who I am, what I work on, the games on my shelf and what I do away from the keyboard.",
  alternates: { canonical: "/me" },
};

/** Renders the stack as a syntax-coloured JSON file. */
function StackJson() {
  const entries = [
    ["reaches_for", me.stack.reachesFor],
    ["comfortable_with", me.stack.comfortableWith],
    ["thinks_about", me.stack.thinksAbout],
  ] as const;

  return (
    <pre className={styles.json}>
      <code>
        <span className={styles.punct}>{"{"}</span>
        {"\n"}
        {entries.map(([key, values], i) => (
          <span key={key}>
            {"  "}
            <span className={styles.key}>&quot;{key}&quot;</span>
            <span className={styles.punct}>: [</span>
            {"\n"}
            {values.map((v, j) => (
              <span key={v}>
                {"    "}
                <span className={styles.str}>&quot;{v}&quot;</span>
                {j < values.length - 1 ? <span className={styles.punct}>,</span> : null}
                {"\n"}
              </span>
            ))}
            {"  "}
            <span className={styles.punct}>]{i < entries.length - 1 ? "," : ""}</span>
            {"\n"}
          </span>
        ))}
        <span className={styles.punct}>{"}"}</span>
      </code>
    </pre>
  );
}

export default function MePage() {
  return (
    <div className="container">
      {/* --------------------------------------------------------- intro */}
      <section className={styles.intro} aria-labelledby="me-title">
        <div className={styles.introCopy}>
          <p className={styles.prompt} aria-hidden="true">
            <span>ari@kolkata</span> ~ <b>$</b> whoami
          </p>
          <h1 id="me-title" className={styles.title}>
            Hi, I&apos;m <em>Ari</em>.
          </h1>
          <div className={styles.prose}>
            {me.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        <div className={styles.introSide}>
          {/* TODO(ari): swap the plant for a photo if you'd like one here. */}
          <figure className={styles.polaroid}>
            <div className={styles.photo}>
              <PixelArt name="sprout3" size="58%" assemble />
            </div>
            <figcaption>no photo yet, so here&apos;s a plant</figcaption>
          </figure>

          <Window title="id.card" accent="lavender" className={styles.idCard}>
            <dl className={styles.facts}>
              {me.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </Window>
        </div>
      </section>

      {/* ------------------------------------------------------ the desk */}
      <section className={styles.block} aria-labelledby="desk-title">
        <SectionLabel id="desk-title" command="ls ~/desk">
          On the desk
        </SectionLabel>
        <div className={styles.deskGrid}>
          <Window title="how-i-work.md" accent="lavender">
            <div className={styles.prose}>
              {me.approach.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className={styles.subhead}>things I keep coming back to</p>
            <ul role="list" className={styles.chips} data-accent="lavender">
              {me.interests.map((i) => (
                <li key={i} className="chip">
                  {i}
                </li>
              ))}
            </ul>
          </Window>
          <Window title="stack.json" accent="sky" meta="read-only" flush>
            <StackJson />
          </Window>
        </div>
      </section>

      {/* ------------------------------------------------------- day job */}
      <section className={styles.block} aria-labelledby="job-title">
        <Window title="clicklyft/" accent="pink" meta="founding engineer" bodyClassName={styles.job}>
          <div>
            <SectionLabel id="job-title" command="cd ~/work">
              {me.dayJob.title}
            </SectionLabel>
            <div className={styles.prose}>
              {me.dayJob.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <div className={styles.covers}>
            <p className={styles.subhead}>the product covers</p>
            <ol role="list" className={styles.flow} data-accent="pink">
              {me.dayJob.covers.map((c, i) => (
                <li key={c}>
                  <span className={styles.flowStep}>{String(i + 1).padStart(2, "0")}</span>
                  {c}
                </li>
              ))}
            </ol>
          </div>
        </Window>
      </section>

      {/* ------------------------------------------------------- shelf */}
      <section id="games" className={styles.block} aria-labelledby="shelf-title">
        <div className={styles.shelfRow}>
          <div>
            <SectionLabel id="shelf-title" command="ls ~/shelf/games">
              On the shelf
            </SectionLabel>
            <p className={styles.lead}>{me.games.note}</p>
          </div>
          <div className={styles.shelf}>
            <ul role="list" className={styles.spines} aria-label="Favourite games">
              {me.games.shelf.map((g, i) => (
                <li
                  key={g.title}
                  className={styles.spine}
                  data-accent={g.accent}
                  style={{ height: `${[92, 100, 86, 96][i % 4]}%` }}
                >
                  <span>{g.title}</span>
                </li>
              ))}
            </ul>
            <div className={styles.shelfProps} aria-hidden="true">
              <PixelArt name="gamepad" size={52} />
              <PixelArt name="sprout1" size={34} />
            </div>
            <div className={styles.plank} aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- room */}
      <section className={styles.block} aria-labelledby="room-title">
        <SectionLabel id="room-title" command="ls ~/room">
          Around the room
        </SectionLabel>
        <ul role="list" className={styles.room}>
          {me.room.map((r) => (
            <li key={r.title} className={styles.tile} data-accent={r.accent}>
              <span className={styles.tileArt}>
                <PixelArt name={r.icon} size={40} assemble />
              </span>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------ say hi */}
      <section id="say-hi" className={styles.block} aria-labelledby="hi-title">
        <Window title="say-hi.eml" accent="sky" bodyClassName={styles.hi}>
          <PixelArt name="mail" size={72} className={styles.hiArt} />
          <div>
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
              {site.links.email ? (
                <a href={`mailto:${site.links.email}`} className="btn">
                  {site.links.email}
                </a>
              ) : null}
            </div>
          </div>
          <StickyNote accent="pink" tilt={2} className={styles.ps}>
            <p>
              p.s. this site is a work in progress. Check the log on the home page to see what changed.
            </p>
          </StickyNote>
        </Window>
      </section>
    </div>
  );
}
