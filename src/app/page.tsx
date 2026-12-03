import { hero, site } from "@/content/site";
import { getPosts } from "@/lib/substack";
import { Window } from "@/components/Window/Window";
import { DeskClock } from "@/components/DeskClock/DeskClock";
import { TransitionLink } from "@/components/motion/TransitionLink";
import { Writing } from "@/components/Writing/Writing";
import { Islands } from "@/components/Islands/Islands";
import { Workbench } from "@/components/Workbench/Workbench";
import styles from "./home.module.css";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Founding Engineer",
  worksFor: { "@type": "Organization", name: "ClickLyft" },
  homeLocation: { "@type": "Place", name: site.location },
  sameAs: [site.links.github, site.links.substack],
};

export default async function Home() {
  const [latest] = await getPosts();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />

      {/* ------------------------------------------------------------ hero */}
      <section className={`container ${styles.hero}`} aria-labelledby="hero-title">
        <div className={`${styles.heroMain} ${styles.floatA}`}>
          <Window title="hello" accent="periwinkle" reveal={false} meta={site.domain}>
            <h1 id="hero-title" className={styles.title}>
              {hero.greeting}
            </h1>
            <p className={styles.lede}>{hero.intro}</p>
            <p className={styles.where}>{hero.where}</p>
            <div className={styles.actions}>
              <a href="#writing" className="btn btn--primary">
                read the latest
              </a>
              <a href="#into" className="btn">
                what I&apos;m into
              </a>
              <TransitionLink href="/me" className="btn">
                more about me →
              </TransitionLink>
            </div>
          </Window>
        </div>

        <div className={styles.side}>
          <div className={`${styles.clock} ${styles.floatB}`}>
            <Window title={site.location.split(",")[0].toLowerCase()} accent="lilac" reveal={false}>
              <DeskClock />
            </Window>
          </div>
          <div className={`${styles.essay} ${styles.floatC}`}>
            <Window title="latest essay" accent="blush" reveal={false}>
              {latest ? (
                <a href="#writing" className={styles.essayLink}>
                  <span className={styles.essayTitle}>{latest.title}</span>
                  <span className={styles.essayGo}>read it below ↓</span>
                </a>
              ) : (
                <a href={site.links.substack} className={styles.essayLink} target="_blank" rel="noreferrer">
                  <span className={styles.essayTitle}>I write on Substack</span>
                  <span className={styles.essayGo}>
                    open it ↗<span className="visually-hidden"> (opens in a new tab)</span>
                  </span>
                </a>
              )}
            </Window>
          </div>
        </div>
      </section>

      <Writing />
      <Islands />
      <Workbench />
    </>
  );
}
