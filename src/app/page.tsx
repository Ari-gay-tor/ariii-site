import Link from "next/link";
import { garden, log, projects, site } from "@/content/site";
import { Window } from "@/components/Window/Window";
import { PixelArt } from "@/components/PixelArt";
import { DeskClock } from "@/components/DeskClock/DeskClock";
import { Sprout } from "@/components/Sprout/Sprout";
import { DesktopIcon } from "@/components/DesktopIcon/DesktopIcon";
import { StickyNote } from "@/components/StickyNote/StickyNote";
import { SectionLabel } from "@/components/SectionLabel/SectionLabel";
import { ProjectExplorer } from "@/components/Projects/ProjectExplorer";
import { GardenLegend, GardenNotes, LogList } from "@/components/Garden/Garden";
import styles from "./home.module.css";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Founding Engineer",
  worksFor: { "@type": "Organization", name: "ClickLyft" },
  homeLocation: { "@type": "Place", name: site.location },
  sameAs: [site.links.github],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* ------------------------------------------------------------ hero */}
      <section className={`container ${styles.hero}`} aria-labelledby="hero-title">
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span className={styles.hello}>
              <PixelArt name="heart" size={13} /> hi, i&apos;m ari
            </span>
            <span className={styles.where}>{site.location}</span>
          </p>
          <h1 id="hero-title" className={styles.title}>
            I build things <em>to find out</em> how they work.
          </h1>
          <p className={styles.lede}>
            I&apos;m a full-stack engineer and a founding engineer at ClickLyft. I like systems, side projects, and
            taking things apart to see what&apos;s inside. This is my little corner of the internet.
          </p>
          <div className={styles.actions}>
            <a href="#built" className="btn btn--primary">
              see what I&apos;ve built
            </a>
            <Link href="/me" className="btn">
              more about me →
            </Link>
          </div>
          <dl className={styles.now}>
            <div>
              <dt>building</dt>
              <dd>ANNA and wallflower, on and off</dd>
            </div>
            <div>
              <dt>poking at</dt>
              <dd>local LLMs and self-hosting</dd>
            </div>
            <div>
              <dt>growing</dt>
              <dd>microgreens, slowly</dd>
            </div>
          </dl>
        </div>

        <div className={styles.board}>
          <Window title="desk.png" accent="sky" flush className={styles.desk} meta="36×22">
            <div className={styles.scene}>
              <PixelArt
                name="desk"
                label="Pixel art of a cosy desk: a lavender monitor with code on screen, a keyboard, a pink mug and a potted plant."
              />
            </div>
          </Window>

          <StickyNote accent="butter" tilt={3} className={styles.todo}>
            <p className={styles.todoTitle}>todo.txt</p>
            <ul role="list" className={styles.todoList}>
              <li data-done="true">plant this site</li>
              <li>water the sprout (you can help)</li>
              <li>plant more in the garden</li>
            </ul>
          </StickyNote>

          <DeskClock className={styles.clock} />
          <Sprout className={styles.sprout} />

          <nav aria-label="Shortcuts" className={styles.icons}>
            <DesktopIcon href="#built" icon="folder" label="built" />
            <DesktopIcon href="#garden" icon="note" label="garden" />
            <DesktopIcon href="/me" icon="gamepad" label="me" />
            <DesktopIcon href="/me#say-hi" icon="mail" label="say hi" />
          </nav>
        </div>
      </section>

      {/* ----------------------------------------------------------- built */}
      <div className={`container ${styles.section}`}>
        <Window
          as="section"
          id="built"
          labelledBy="built-title"
          title="~/built"
          accent="lavender"
          meta={`${projects.length} items`}
        >
          <SectionLabel id="built-title" command="ls ~/built">
            Things I&apos;ve built
          </SectionLabel>
          <p className={styles.intro}>
            Some shipped, some are still growing, and some were just to see if I could.
          </p>
          <ProjectExplorer projects={projects} />
        </Window>
      </div>

      {/* ---------------------------------------------------------- garden */}
      <div className={`container ${styles.section} ${styles.gardenRow}`}>
        <Window as="section" id="garden" labelledBy="garden-title" title="garden/" accent="matcha">
          <SectionLabel id="garden-title" command="cat garden/README">
            What I&apos;m exploring
          </SectionLabel>
          <p className={styles.intro}>
            A small digital garden: notes that grow as I learn. Seedlings are fresh; evergreens are things I&apos;m
            fairly sure about.
          </p>
          <GardenLegend />
          <div className={styles.gardenNotes}>
            <GardenNotes notes={garden} />
          </div>
        </Window>

        <Window as="aside" labelledBy="log-title" title="log.txt" accent="butter" className={styles.log}>
          <h2 id="log-title" className={styles.logTitle}>
            Log
          </h2>
          <p className={styles.logSub}>small updates, newest first</p>
          <LogList entries={log} />
        </Window>
      </div>

      {/* ------------------------------------------------------- me teaser */}
      <div className={`container ${styles.section}`}>
        <Window title="me.lnk" accent="pink" bodyClassName={styles.teaser}>
          <div>
            <h2 className={styles.teaserTitle}>
              There&apos;s a person behind the <em>commits</em>.
            </h2>
            <p className={styles.intro}>
              What&apos;s on my desk, the games on my shelf, and what I do when I&apos;m away from the keyboard.
            </p>
            <Link href="/me" className="btn btn--primary">
              open /me
            </Link>
          </div>
          <div className={styles.teaserArt} aria-hidden="true">
            <PixelArt name="gamepad" size={56} />
            <PixelArt name="bike" size={64} />
            <PixelArt name="chip" size={48} />
            <PixelArt name="sprout3" size={48} />
          </div>
        </Window>
      </div>
    </>
  );
}
