import { cacheLife } from "next/cache";
import { site } from "@/content/site";

export type Post = {
  title: string;
  /** Substack's subtitle (the feed's <description>). Empty when the post has none. */
  subtitle: string;
  url: string;
  /** ISO 8601, from <pubDate>. */
  date: string;
  /** Cover image URL from <enclosure>, if the post has one. */
  cover?: string;
};

const FEED_URL = `${site.links.substack}/feed`;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** Decodes the XML/HTML entities that show up in feed text: named, decimal and hex. */
function decodeEntities(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

/**
 * Text of the first `<tag>` in `xml`. CDATA content is taken literally; anything else has its
 * entities decoded. A CDATA section may be surrounded by whitespace.
 */
function readTag(xml: string, tag: string): string {
  const match = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i").exec(xml);
  if (!match) return "";
  const raw = match[1].trim();
  const cdata = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(raw);
  return (cdata ? cdata[1] : decodeEntities(raw)).trim();
}

function readEnclosureUrl(xml: string): string | undefined {
  const match = /<enclosure\b[^>]*?\burl\s*=\s*"([^"]+)"/i.exec(xml);
  const url = match ? decodeEntities(match[1]) : "";
  return /^https?:\/\//.test(url) ? url : undefined;
}

/** Parses RSS 2.0 text into posts, newest first. Items without a title or link are skipped. */
export function parseFeed(xml: string): Post[] {
  const posts: Post[] = [];
  for (const item of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const body = item[1];
    const title = readTag(body, "title");
    const url = readTag(body, "link");
    if (!title || !/^https?:\/\//.test(url)) continue;
    const time = Date.parse(readTag(body, "pubDate"));
    if (Number.isNaN(time)) continue;
    posts.push({
      title,
      subtitle: readTag(body, "description"),
      url,
      date: new Date(time).toISOString(),
      cover: readEnclosureUrl(body),
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Ari's Substack posts, newest first. Cached for static rendering (revalidates hourly-ish).
 * Any fetch or parse failure resolves to [] so the page can show a plain link instead; a
 * failure is only cached for a short while so a hiccup does not stick for hours.
 */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  try {
    const response = await fetch(FEED_URL, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Substack feed responded ${response.status}`);
    return parseFeed(await response.text());
  } catch {
    cacheLife("minutes");
    return [];
  }
}
