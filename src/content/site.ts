/*
 * All words on the site live here. Pages and components only render this data.
 *
 * Rule for this file: nothing invented. Facts come from Ari's brief, from the projects' own
 * READMEs, or (for writing) from the Substack feed. Anything unknown is left out.
 */

export type Accent = "periwinkle" | "lilac" | "blush" | "apricot" | "mint";

/* ---------------------------------------------------------------- site */

export const site = {
  name: "Ari",
  domain: "ariii.me",
  url: "https://ariii.me",
  location: "Kolkata, India",
  timezone: "Asia/Kolkata",
  tagline: "I build things to find out how they work.",
  description:
    "Ari's corner of the internet: writing, the things he's into, and a few things he's made. Lives in Kolkata, builds software for a living and for fun.",
  links: {
    github: "https://github.com/Ari-gay-tor",
    /** Booking page for a call. */
    cal: "https://cal.com/clicklyft",
    substack: "https://ariririr.substack.com",
    /** TODO(ari): a public email address. Empty = the email link is hidden. */
    email: "",
  },
} as const;

export const nav = [
  { href: "/", label: "home" },
  { href: "/#writing", label: "writing" },
  { href: "/#into", label: "into" },
  { href: "/me", label: "me" },
] as const;

/* ---------------------------------------------------------------- hero */

export const hero = {
  greeting: "Hi, I’m Ari.",
  intro:
    "I live in Kolkata and I build software, both for a living and for fun. I like understanding how things work a layer deeper than I need to.",
  where: "This is where I keep what I’m into: the things I write, the things I tinker with, and the rabbit holes I fall down.",
} as const;

/* ------------------------------------------------------------- passions */

export type PassionSlug =
  | "riding"
  | "pc-building"
  | "local-ai"
  | "games"
  | "microgreens"
  | "indie-software"
  | "rabbit-holes";

export type Passion = {
  slug: PassionSlug;
  title: string;
  /** One line, in Ari's own wording. */
  blurb: string;
  accent: Accent;
  /** What is drawn on the island: the short field-guide label for its main detail. */
  detail: string;
  /** Extra line, only for games: the titles. */
  shelf?: readonly string[];
};

export const passions: readonly Passion[] = [
  {
    slug: "riding",
    title: "riding",
    blurb: "Motorcycles, and the culture around them.",
    accent: "apricot",
    detail: "tiny motorcycle",
  },
  {
    slug: "pc-building",
    title: "PC building",
    blurb: "I like knowing what’s inside the box, and I like building the box.",
    accent: "mint",
    detail: "open case",
  },
  {
    slug: "local-ai",
    title: "local AI",
    blurb: "Running models on my own hardware to see what they can really do.",
    accent: "lilac",
    detail: "glowing orb",
  },
  {
    slug: "games",
    title: "atmospheric horror games",
    blurb:
      "I’m drawn to atmospheric horror and quiet, immersive worlds: games that are more about where you are than what you’re shooting.",
    accent: "blush",
    detail: "lantern, dark doorway",
    shelf: ["SOMA", "Alien: Isolation", "Observation", "Firewatch"],
  },
  {
    slug: "microgreens",
    title: "microgreens",
    blurb: "A small windowsill garden. Things grow whether or not my code compiles.",
    accent: "mint",
    detail: "sprouting trays",
  },
  {
    slug: "indie-software",
    title: "indie software",
    blurb: "Small, useful tools made by one person. I’d like to make more of them.",
    accent: "periwinkle",
    detail: "workbench",
  },
  {
    slug: "rabbit-holes",
    title: "rabbit holes",
    blurb: "Wikipedia at 2am, old forum threads, how things are made.",
    accent: "blush",
    detail: "a hole, a thread",
  },
];

/* ---------------------------------------------------------------- work */

export type WorkProject = { name: string; line: string; href?: string };

export const work = {
  line: "By day: founding engineer at ClickLyft.",
  /** A few things made. Links only where a public page exists. */
  projects: [
    {
      name: "ANNA",
      line: "A single-user personal assistant: chat and reminders powered by Gemini, as a desktop app.",
    },
    {
      name: "wallflower",
      line: "A Discord bot for “what did I miss?”. It reads a server’s history and summarises it.",
    },
    {
      name: "DSA Masterclass",
      line: "A beginner-first way to learn data structures: read it, watch it animate, build it.",
      href: "https://dsam-three.vercel.app",
    },
    {
      name: "Vault",
      line: "A self-hosted secrets manager with role-based access, an audit log and versioned secrets.",
      href: "https://github.com/Ari-gay-tor/Vault",
    },
    {
      name: "Neural Net",
      line: "An experimental “artificial brain” in C++ where synapses strengthen, weaken and age.",
      href: "https://github.com/Ari-gay-tor/Neural-Net",
    },
  ] satisfies WorkProject[],
} as const;

/* ------------------------------------------------------------------ me */

export const me = {
  intro: [
    "I live in Kolkata and I build software, both for a living and for fun.",
    "I like understanding how things work a layer deeper than I need to: how the parts of a system fit together, where the data actually goes, and why the simple-looking bit is never simple. Most of what I know came from building something, breaking it, and then working out why it broke.",
    "I’m not an expert at everything, and this site isn’t pretending I am. It’s a record of what I’ve made and what I’m still figuring out.",
  ],
  facts: [
    { label: "based in", value: "Kolkata, India" },
    { label: "studied", value: "Computer Science & Systems Engineering, KIIT" },
    { label: "day job", value: "Founding engineer, ClickLyft" },
    { label: "likes", value: "systems, side projects, atmospheric horror games" },
  ],
  dayJob: [
    "I’m a founding engineer at ClickLyft, a small SaaS team in performance marketing and lead generation. The product covers customer acquisition, attribution, conversion funnels, lead routing, monetisation and revenue intelligence.",
    "Being early means I work across the whole thing: product architecture, the implementation itself, and the technical decisions in between. It’s a good place to learn how a real system holds together.",
  ],
  approach: [
    "I want to get better by doing the real thing: building, breaking, debugging, and understanding systems end to end rather than stopping at the part I was asked to touch.",
    "I like clean architecture and boring, maintainable code. I also like weird ideas, and turning a random thought into something that actually runs.",
  ],
  stack: ["TypeScript", "React", "Next.js", "Node.js", "Prisma", "SQL", "Docker"],
  games: {
    note: "I’m drawn to atmospheric horror and quiet, immersive worlds: games that are more about where you are than what you’re shooting.",
    shelf: [
      { title: "SOMA", accent: "periwinkle" as Accent },
      { title: "Alien: Isolation", accent: "mint" as Accent },
      { title: "Observation", accent: "lilac" as Accent },
      { title: "Firewatch", accent: "apricot" as Accent },
    ],
  },
  sayHi:
    "I’m happy to talk about systems, side projects, local models or a good horror game. Book a call, or find me on GitHub.",
} as const;
