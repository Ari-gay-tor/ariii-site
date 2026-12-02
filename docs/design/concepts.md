# ariii.me: three visual concepts

All three use the same base palette (warm ivory, lavender, pale pink, sky blue, a little matcha). They differ in **what the site is pretending to be**, which drives layout, type and interaction.

---

## Concept A: Desk OS

**What it pretends to be:** a pastel operating system that Ari customised over several years. You don't scroll a page; you look around a desktop.

**Moodboard in words**
- A late-90s Mac OS 8 window with pinstriped title bars, repainted in lavender and ivory
- A Tamagotchi-sized pixel sprout on a windowsill
- A tiny desk clock with chunky pixel digits showing Kolkata time
- File names as labels: `about-me.md`, `~/built`, `log.txt`
- Sticky notes held on with washi tape, a status light that says what Ari is up to
- Soft, dotted graph-paper desktop wallpaper

**Sample layout (home)**
```
┌ menubar: ✿ ariii.me   home  me  built  garden      ●  tinkering     ┐
│ ~~~ marquee ribbon: hello from kolkata ✿ building · breaking · ... ~~~│
│                                                                      │
│  hi, i'm ari                         ┌ desk.png ─────────┐  [▣]built │
│  I build things                      │  pixel desk scene │  [≡]now   │
│  to find out how they work.          └───────────────────┘  [♥]me    │
│  [see what I've built] [about me]     [ 14:22 IST ] [sprout.exe ✿]   │
│                                                                      │
│ ┌ ~/built ───────────────────────────────────────── filter: all ▾ ┐ │
│ │ [folder] anna   [folder] wallflower   [folder] vault  ...         │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│ ┌ garden/ ───────────────────┐ ┌ log.txt ──────┐                     │
└──────────────────────────────────────────────────────────────────────┘
```

**Typography**
- Display: **Fraunces**, soft axis maxed and italic for warmth (editorial, never corporate)
- Body: **DM Sans**, friendly and very readable
- Code/labels: **JetBrains Mono**
- Tiny UI labels only: **Silkscreen**, a pixel font used sparingly (title bars, clock)

**Palette**
| Role | Colour |
|---|---|
| Wallpaper | ivory `#FBF8F1` with lavender dot grid |
| Windows | ivory `#FFFDF8`, outline `#B4A9CF` |
| Primary accent | lavender `#CBBDF1` / ink `#6A52B8` |
| Secondary | pink `#F9D9E5`, sky `#D2E8F7` |
| Rare accent | matcha `#B7D196` (garden, "live" states) |
| Text | plum-ink `#2A2538` |

**Interaction ideas**
- Water the pixel sprout; it grows through four stages, then gets replanted
- Live Kolkata clock with a blinking colon
- Windows lift on a hard "pixel" shadow when hovered, then press down when clicked, like a physical button
- Desktop icons in the hero jump to sections
- Project explorer filters (all / building / live / experiments)

**Risk:** if overdone it turns into a novelty OS clone that's annoying to navigate. Mitigation: it is still a normal scrolling page with real headings; windows are just the visual frame.

---

## Concept B: Field Notes

**What it pretends to be:** Ari's printed notebook, a zine-like journal that slowly fills up.

**Moodboard in words**
- Cream dot-grid notebook paper and a lavender fountain-pen headline
- A pink highlighter stroke across key phrases
- Pressed-flower stickers redrawn as pixel art
- Margin notes in mono type ("← this broke three times")
- Rubber-stamp dates in matcha green
- Digital-garden growth stages: seedling, budding, evergreen

**Sample layout (home)**
```
│ ariii.me                                  index · me · notes │
│                                                              │
│ No. 01 — Kolkata, Dec 2026                                    │
│ Ari is building things                │ margin:               │
│ to see how they work.                 │ ← currently: anna     │
│ ─────────────────────────────────────  │ ← growing microgreens │
│ Entry 1. Things I made   (2-col list with stamps)             │
│ Entry 2. Seedlings       (garden cards w/ growth stages)      │
```

**Typography:** Instrument Serif (headlines), Inter (body), IBM Plex Mono (margin notes).

**Palette:** paper ivory, lavender ink, pink highlighter, matcha stamp, sky for links.

**Interaction ideas:** the highlighter sweeps in as you scroll to a line; margin notes slide out on hover; stamp "thunk" on dates.

**Risk:** beautiful but quiet. It reads "writer" more than "developer who tinkers with hardware". The technical side gets lost.

---

## Concept C: The Room

**What it pretends to be:** one big pixel-art bedroom-studio at dusk. The room *is* the navigation.

**Moodboard in words**
- An isometric pixel room in lavender twilight, fairy lights, a glowing monitor
- Click the monitor → projects; the plant → garden; the helmet → riding; the shelf → games
- A window whose sky follows real Kolkata time (day / dusk / night)
- Lo-fi game menu UI

**Sample layout:** a full-viewport scene with hotspots, plus a text-only fallback menu.

**Typography:** Pixelify Sans headings, Nunito body.

**Palette:** dusk lavender `#8F7FD1` base, ivory light, pink and sky highlights.

**Interaction ideas:** hover objects glow and show a label; day/night sky; hidden easter eggs.

**Risk:** heavy custom art (days of pixel work to look premium), weak on mobile, hard for screen readers and SEO, slow to update. It looks great in screenshots and is a chore to maintain.

---

## Recommendation: A (Desk OS), set like B (editorial)

Go with **Desk OS** as the structure and borrow **Field Notes'** editorial typography and digital-garden idea. Fold a little of **The Room** into a single pixel desk illustration in the hero.

Why:
1. It matches your references most closely (window sections, widgets, pixel motifs, an updates log).
2. It is the only one that shows *both* sides of you: the engineer (file names, explorer, terminal labels) and the person (sprout, games shelf, garden).
3. It is still a scrolling page with semantic headings, so it is accessible, fast, SEO-friendly and easy to update.
4. Each piece (Window, widget, sticky note, pixel sprite) is a reusable component, so new pages reuse the same parts.

Pages in this direction:
- **`/` home:** the desktop. Intro, desk scene and widgets, selected projects, the garden, and a log.
- **`/me`:** "a tour of my desk". Who I am in my own words, what's on the desk (stack), what's on the shelf (games), what's on the windowsill (microgreens), the garage (riding), the rabbit holes, and how to say hi. No job timeline, no skill bars.
