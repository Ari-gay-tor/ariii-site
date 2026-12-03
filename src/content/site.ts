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
  tagline: "Hobbies, writing and a few things made, from Kolkata.",
  description:
    "Ari's corner of the internet: motorcycles, PC builds, local AI, quiet horror games, microgreens, rabbit holes and writing. Software engineer in Kolkata.",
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
  greeting: "Ari",
  intro: "Software engineer in Kolkata.",
  where: "Off the clock: motorcycles, PC builds, local AI, quiet horror games, microgreens, and the odd 2am rabbit hole.",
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
    blurb: "Knowing what’s inside the box, and building the box.",
    accent: "mint",
    detail: "open case",
  },
  {
    slug: "local-ai",
    title: "local AI",
    blurb: "Models running on home hardware, to see what they can really do.",
    accent: "lilac",
    detail: "glowing orb",
  },
  {
    slug: "games",
    title: "atmospheric horror games",
    blurb:
      "Atmospheric horror and quiet, immersive worlds: games more about where you are than what you’re shooting.",
    accent: "blush",
    detail: "lantern, dark doorway",
    shelf: ["SOMA", "Alien: Isolation", "Observation", "Firewatch"],
  },
  {
    slug: "microgreens",
    title: "microgreens",
    blurb: "A small windowsill garden. Things grow whether or not the code compiles.",
    accent: "mint",
    detail: "sprouting trays",
  },
  {
    slug: "indie-software",
    title: "indie software",
    blurb: "Small, useful tools made by one person. The plan is to make more of them.",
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
    "Lives in Kolkata. Builds software for a living and for fun.",
    "Likes understanding how things work a layer deeper than needed. Most of it learned by building something, breaking it, and working out why it broke.",
  ],
  facts: [
    { label: "based in", value: "Kolkata, India" },
    { label: "studied", value: "Computer Science & Systems Engineering, KIIT" },
    { label: "day job", value: "Founding engineer, ClickLyft" },
    { label: "likes", value: "systems, side projects, atmospheric horror games" },
  ],
  dayJob: [
    "Founding engineer at ClickLyft, a small SaaS team in performance marketing and lead generation. Being early means working across the whole thing: architecture, implementation and the decisions in between.",
  ],
  approach: [
    "Building, breaking, debugging, and understanding systems end to end.",
    "Clean architecture and boring, maintainable code, plus weird ideas turned into something that actually runs.",
  ],
  stack: ["TypeScript", "React", "Next.js", "Node.js", "Prisma", "SQL", "Docker"],
  games: {
    note: "Atmospheric horror and quiet, immersive worlds: games more about where you are than what you’re shooting.",
    shelf: [
      { title: "SOMA", accent: "periwinkle" as Accent },
      { title: "Alien: Isolation", accent: "mint" as Accent },
      { title: "Observation", accent: "lilac" as Accent },
      { title: "Firewatch", accent: "apricot" as Accent },
    ],
  },
  sayHi:
    "Always up for talking motorcycles, PC builds, local models or a good horror game. Book a call, or say hi on GitHub.",
} as const;
