/*
 * All words on the site live here. Pages and components only render this data.
 *
 * Rule for this file: nothing invented. Facts come from Ari's brief or from the
 * projects' own READMEs. Anything unknown is marked TODO(ari) and either left
 * empty (the UI hides it) or written so it makes no specific claim.
 */

import type { SpriteName } from "@/lib/sprites";

export type Accent = "lavender" | "pink" | "sky" | "matcha" | "butter";

/* ---------------------------------------------------------------- site */

export const site = {
  name: "Ari",
  domain: "ariii.me",
  url: "https://ariii.me",
  location: "Kolkata, India",
  timezone: "Asia/Kolkata",
  tagline: "I build things to find out how they work.",
  description:
    "Ari's corner of the internet: a full-stack engineer in Kolkata who likes building, breaking and understanding real systems. Projects, notes, and what's on the desk.",
  /** Shown as the little status light in the menu bar. */
  status: "tinkering",
  links: {
    github: "https://github.com/Ari-gay-tor",
    /** Booking page for a call. */
    cal: "https://cal.com/clicklyft",
    /** TODO(ari): a public email address. Empty = the email link is hidden. */
    email: "",
  },
  marquee: [
    "hello from kolkata",
    "building · breaking · debugging · learning",
    "currently growing: side projects and a tray of microgreens",
    "try watering the sprout",
    "best viewed with a cup of something warm",
  ],
} as const;

export const nav = [
  { href: "/", label: "home" },
  { href: "/me", label: "me" },
  { href: "/#built", label: "built" },
  { href: "/#garden", label: "garden" },
] as const;

/* ------------------------------------------------------------ projects */

export type ProjectStatus = "work" | "building" | "live" | "experiment";

export type Project = {
  slug: string;
  name: string;
  blurb: string;
  status: ProjectStatus;
  stack: string[];
  links?: { live?: string; code?: string };
};

export const statusMeta: Record<ProjectStatus, { label: string; accent: Accent; folder: SpriteName }> = {
  work: { label: "day job", accent: "sky", folder: "folderSky" },
  building: { label: "building", accent: "pink", folder: "folderPink" },
  live: { label: "live", accent: "matcha", folder: "folderMatcha" },
  experiment: { label: "experiment", accent: "butter", folder: "folderButter" },
};

export const projects: Project[] = [
  {
    slug: "clicklyft",
    name: "ClickLyft",
    blurb:
      "The SaaS platform I help build as a founding engineer: customer acquisition, attribution, conversion funnels, lead routing and revenue intelligence for performance marketers.",
    status: "work",
    stack: ["TypeScript", "Next.js", "Node.js"],
  },
  {
    slug: "anna",
    name: "ANNA",
    blurb:
      "A single-user personal assistant: chat and reminders powered by Gemini, packaged as a desktop app with a Windows installer.",
    status: "building",
    stack: ["Next.js", "TypeScript", "Prisma", "SQLite"],
  },
  {
    slug: "wallflower",
    name: "wallflower",
    blurb:
      "A Discord bot for “what did I miss?”. It reads a server's history and summarises it with Gemini, keeping its memory in SQLite.",
    status: "building",
    stack: ["TypeScript", "discord.js", "Prisma"],
  },
  {
    slug: "dsam",
    name: "DSA Masterclass",
    blurb:
      "A beginner-first way to learn data structures: read the idea, watch it animate, then build it yourself. Starting with linked lists.",
    status: "live",
    stack: ["Next.js", "TypeScript", "C++"],
    links: { live: "https://dsam-three.vercel.app", code: "https://github.com/Ari-gay-tor/DSAM" },
  },
  {
    slug: "interview-ace",
    name: "Interview ACE",
    blurb:
      "Practise interview answers out loud. It records you and sends the answer to a local AI model for feedback.",
    status: "live",
    stack: ["React", "Vite"],
    links: {
      live: "https://interview-ace-red.vercel.app",
      code: "https://github.com/Ari-gay-tor/Interview-ACE",
    },
  },
  {
    slug: "vault",
    name: "Vault",
    blurb:
      "A self-hosted secrets manager: AES-256-GCM encryption, role-based access, an audit log and versioned secrets.",
    status: "experiment",
    stack: ["Next.js", "Prisma", "PostgreSQL"],
    links: { code: "https://github.com/Ari-gay-tor/Vault" },
  },
  {
    slug: "neural-net",
    name: "Neural Net",
    blurb:
      "An experimental “artificial brain” in C++: a graph of neurons whose synapses strengthen, weaken and age over time.",
    status: "experiment",
    stack: ["C++17"],
    links: { code: "https://github.com/Ari-gay-tor/Neural-Net" },
  },
  {
    slug: "val-roast",
    name: "Val-Roast",
    blurb: "Looks up a Valorant player's stats and roasts them. Mean on purpose.",
    status: "experiment",
    stack: ["Express", "React"],
    links: { code: "https://github.com/Ari-gay-tor/Val-Roast" },
  },
  {
    slug: "srims",
    name: "SRIMS",
    blurb:
      "A stationery requisition and inventory system with approvals and issuing. The database and auth are still on the to-do list.",
    status: "experiment",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    links: { code: "https://github.com/Ari-gay-tor/SRIMS" },
  },
];

/* -------------------------------------------------------------- garden */

export type GardenStage = "seedling" | "budding" | "evergreen";

export const stageMeta: Record<GardenStage, { label: string; hint: string; sprite: SpriteName }> = {
  seedling: { label: "seedling", hint: "just planted", sprite: "sprout1" },
  budding: { label: "budding", hint: "growing", sprite: "sprout2" },
  evergreen: { label: "evergreen", hint: "fairly settled", sprite: "sprout3" },
};

export type GardenNote = { title: string; body: string; stage: GardenStage; tags: string[] };

// TODO(ari): these are drawn from your brief. Edit freely.
export const garden: GardenNote[] = [
  {
    title: "Local LLMs",
    body: "Running models on my own machine to learn what they're actually good at, and where they quietly fall over.",
    stage: "seedling",
    tags: ["ai", "local-first"],
  },
  {
    title: "Self-hosting small tools",
    body: "Moving the little things I use every day onto hardware I control.",
    stage: "seedling",
    tags: ["infra", "docker"],
  },
  {
    title: "Microgreens",
    body: "Trays on the windowsill. A much slower feedback loop than code, which is the point.",
    stage: "budding",
    tags: ["garden", "offline"],
  },
];

/* ----------------------------------------------------------------- log */

export type LogEntry = { date: string; text: string };

/** Newest first. ISO dates. */
export const log: LogEntry[] = [
  { date: "2026-12-02", text: "Planted this site. Watering it slowly." },
];

/* ------------------------------------------------------------------ me */

export const me = {
  intro: [
    "I live in Kolkata and I build software, both for a living and for fun.",
    "I like understanding how things work a layer deeper than I need to: how the parts of a system fit together, where the data actually goes, and why the simple-looking bit is never simple. Most of what I know came from building something, breaking it, and then working out why it broke.",
    "I'm not an expert at everything, and this site isn't pretending I am. It's a record of what I've made and what I'm still figuring out.",
  ],
  facts: [
    { label: "based in", value: "Kolkata, India" },
    { label: "studied", value: "Computer Science & Systems Engineering, KIIT" },
    { label: "day job", value: "Founding engineer, ClickLyft" },
    { label: "likes", value: "systems, side projects, atmospheric horror games" },
  ],
  dayJob: {
    title: "The day job",
    body: [
      "I'm a founding engineer at ClickLyft, a small SaaS team in performance marketing and lead generation. The product covers customer acquisition, attribution, conversion funnels, lead routing, monetisation and revenue intelligence.",
      "Being early means I work across the whole thing: product architecture, the implementation itself, and the technical decisions in between. It's a good place to learn how a real system holds together.",
    ],
    covers: ["acquisition", "attribution", "conversion funnels", "lead routing", "monetisation", "revenue intelligence"],
  },
  approach: [
    "I want to get better by doing the real thing: building, breaking, debugging, and understanding systems end to end rather than stopping at the part I was asked to touch.",
    "I like clean architecture and boring, maintainable code. I also like weird ideas, and turning a random thought into something that actually runs.",
  ],
  stack: {
    reachesFor: ["TypeScript", "React", "Next.js", "Node.js", "Prisma"],
    comfortableWith: ["JavaScript", "MySQL", "SQL", "Docker", "Docker Compose", "Vercel"],
    thinksAbout: ["API design", "system architecture", "product engineering"],
  },
  interests: [
    "systems design",
    "full-stack engineering",
    "developer tooling",
    "AI & local LLMs",
    "infrastructure & self-hosting",
    "databases & backends",
    "experimental side projects",
  ],
  games: {
    note: "I'm drawn to atmospheric horror and quiet, immersive worlds: games that are more about where you are than what you're shooting.",
    shelf: [
      { title: "SOMA", accent: "sky" as Accent },
      { title: "Alien: Isolation", accent: "matcha" as Accent },
      { title: "Observation", accent: "lavender" as Accent },
      { title: "Firewatch", accent: "pink" as Accent },
    ],
  },
  room: [
    {
      icon: "chip" as SpriteName,
      title: "PC building",
      body: "I like knowing what's inside the box, and I like building the box.",
      accent: "matcha" as Accent,
    },
    {
      icon: "monitor" as SpriteName,
      title: "Local AI",
      body: "Running models on my own hardware to see what they can really do.",
      accent: "lavender" as Accent,
    },
    {
      icon: "bike" as SpriteName,
      title: "Riding",
      body: "Motorcycles, and the culture around them.",
      accent: "sky" as Accent,
    },
    {
      icon: "sprout2" as SpriteName,
      title: "Microgreens",
      body: "A small windowsill garden. Things grow whether or not my code compiles.",
      accent: "matcha" as Accent,
    },
    {
      icon: "note" as SpriteName,
      title: "Indie software",
      body: "Small, useful tools made by one person. I'd like to make more of them.",
      accent: "butter" as Accent,
    },
    {
      icon: "magnifier" as SpriteName,
      title: "Rabbit holes",
      body: "Wikipedia at 2am, old forum threads, how things are made.",
      accent: "pink" as Accent,
    },
  ],
  sayHi:
    "I'm happy to talk about systems, side projects, local models or a good horror game. Book a call, or find me on GitHub.",
} as const;
