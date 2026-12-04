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
  tagline: "Hobbies, writing and a few things made.",
  description:
    "Ari's corner of the internet: bikes, PC builds, quiet horror games, microgreens, rabbit holes and writing. Always up for new friends.",
  links: {
    github: "https://github.com/Ari-gay-tor",
    /** Booking page for a call (Google Calendar appointment schedule). */
    cal: "https://calendar.app.google/sPCU7cpneEbdLDRB9",
    substack: "https://ariririr.substack.com",
    /** TODO(ari): a public email address. Empty = the email link is hidden. */
    email: "",
  },
} as const;

export const nav = [
  { href: "/", label: "home" },
  { href: "/#room", label: "room" },
  { href: "/#writing", label: "writing" },
  { href: "/#into", label: "into" },
  { href: "/me", label: "me" },
] as const;

/* ---------------------------------------------------------------- hero */

export const hero = {
  greeting: "Ari",
  intro: "software dev, kolkata",
  where: "Mostly here for bikes, PC builds, quiet horror games, microgreens, and the odd 2am rabbit hole. Always up for new friends.",
} as const;

/* ------------------------------------------------------------- passions */

export type PassionSlug =
  | "riding"
  | "pc-building"
  | "games"
  | "microgreens"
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
    blurb: "Bikes, and the culture around them.",
    accent: "apricot",
    detail: "tiny bike",
  },
  {
    slug: "pc-building",
    title: "PC building",
    blurb: "Knowing what’s inside the box, and building the box.",
    accent: "mint",
    detail: "open case",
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
    slug: "rabbit-holes",
    title: "rabbit holes",
    blurb: "Wikipedia at 2am, old forum threads, how things are made.",
    accent: "blush",
    detail: "a hole, a thread",
  },
];

/* ------------------------------------------------------------------ me */

export const me = {
  intro: [
    "Software dev by day. The rest of the time: bikes, quiet horror games, a windowsill of microgreens, and long 2am rabbit holes.",
    "Writes things down on Substack now and then, and is always happy to make a new friend.",
  ],
  facts: [
    { label: "based in", value: "Kolkata" },
    { label: "day job", value: "software dev" },
    { label: "into", value: "bikes, horror games, plants" },
    { label: "looking for", value: "new friends" },
  ],
  games: {
    note: "Atmospheric horror and quiet, immersive worlds: games more about where you are than what you’re shooting.",
    shelf: [
      { title: "SOMA", accent: "periwinkle" as Accent },
      { title: "Alien: Isolation", accent: "mint" as Accent },
      { title: "Observation", accent: "lilac" as Accent },
      { title: "Firewatch", accent: "apricot" as Accent },
    ],
  },
} as const;

/* ------------------------------------------------------------- friends */

/** The "say hi" invitation at the bottom of home and /me. */
export const friends = {
  title: "Up for new",
  titleEm: "friends",
  body: "Bikes, horror games, plants, a good rabbit hole, or nothing in particular. If any of it sounds like your kind of conversation, grab a slot and hop on a call.",
  cta: "pick a time to chat",
  note: "no agenda needed",
} as const;
