import Image from "next/image";
import { site } from "@/content/site";
import { getPosts, type Post } from "@/lib/substack";
import { SectionHead } from "@/components/SectionHead/SectionHead";
import { Window } from "@/components/Window/Window";
import styles from "./Writing.module.css";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

/** The newest post, as a big letter: cover, title, subtitle, date and a link out. */
function Letter({ post }: { post: Post }) {
  return (
    <Window as="article" title="latest letter" accent="blush" labelledBy="letter-title" flush>
      <div className={styles.letter}>
        {post.cover ? (
          <div className={styles.cover}>
            <Image src={post.cover} alt="" width={548} height={290} sizes="(min-width: 60rem) 28rem, 90vw" />
          </div>
        ) : null}
        <div className={styles.letterBody}>
          <p className={styles.kicker}>
            <time dateTime={post.date}>{formatDate(post.date)}</time> · on Substack
          </p>
          <h3 id="letter-title" className={styles.letterTitle}>
            {post.title}
          </h3>
          {post.subtitle ? <p className={styles.subtitle}>{post.subtitle}</p> : null}
          <p>
            <a className="btn btn--primary" href={post.url} target="_blank" rel="noreferrer">
              read on Substack ↗<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </Window>
  );
}

/** Writing: the latest Substack post large, older ones as a list, and a way to subscribe. */
export async function Writing() {
  const posts = await getPosts();
  const [latest, ...older] = posts;

  return (
    <section id="writing" className={`container ${styles.section}`} aria-labelledby="writing-title">
      <SectionHead
        id="writing-title"
        eyebrow="writing"
        title={
          <>
            Things I&apos;ve <em>written</em>
          </>
        }
        lede="Longer thoughts live on my Substack."
      />

      {latest ? (
        <div className={styles.stack}>
          <Letter post={latest} />
          {older.length > 0 ? (
            <Window as="aside" title="earlier letters" accent="lilac" labelledBy="earlier-title" className={styles.earlier}>
              <h3 id="earlier-title" className={styles.earlierTitle}>
                Earlier
              </h3>
              <ul role="list" className={styles.list}>
                {older.map((post) => (
                  <li key={post.url}>
                    <External href={post.url}>{post.title}</External>
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </li>
                ))}
              </ul>
            </Window>
          ) : null}
          <p className={styles.subscribe}>
            <External href={`${site.links.substack}/subscribe`}>subscribe on Substack ↗</External>
          </p>
        </div>
      ) : (
        <Window title="writing" accent="blush" className={styles.empty}>
          <p className={styles.emptyText}>
            I write on Substack. The latest post didn&apos;t load just now, but the whole archive is one click away.
          </p>
          <p>
            <a className="btn btn--primary" href={site.links.substack} target="_blank" rel="noreferrer">
              open my Substack ↗<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </Window>
      )}
    </section>
  );
}
