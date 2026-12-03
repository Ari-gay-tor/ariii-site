# v2: the pixel room

Ari picked **"3D pixel room"** and **"whole site"** (2026-12-03). This doc is the spec
for that redesign. Content and copy stay as they are in `src/content/site.ts`; nothing
new gets invented. If the room needs an object that implies a fact, it must come from
`site.ts` (PC building, local AI, riding, microgreens, the four games, Kolkata).

## The idea in one paragraph

The homepage opens on Ari's room as a small voxel diorama (isometric, cut-away walls),
rendered with three.js and pushed through a **dither + palette-quantise + ink-outline**
post-process so it reads as moving pixel art in the site's own colours. The cursor
tilts the camera a little. Objects are hoverable and clickable. Scrolling pins the room
and dollies the camera into the monitor, the screen boots "ariii OS", then the whole
canvas dissolves in a Bayer-dither pattern into the page, landing on `~/built`. The
rest of the site picks up the same language: sprites that assemble pixel by pixel,
headings that decode, windows that open with a classic zoom-rect, and a pixel-wipe
page transition.

## Non-negotiables

- **The text is HTML.** The h1, lede and buttons are server-rendered DOM above the
  canvas. The h1 stays the LCP element. No preloader that blocks content.
- **No layout shift.** Until the 3D chunk is ready, the existing 2D `desk` sprite sits
  in the canvas slot as a poster. The 3D fades in over it with a dither dissolve.
- **Fallbacks.** No WebGL2, `saveData`, or `navigator.deviceMemory < 4` → keep the poster
  and a normal (unpinned) hero. `prefers-reduced-motion: reduce` → render the 3D room
  as a still frame, no pin, no scrub, no parallax, no idle animation; clicks still work
  but change state instantly.
- **Accessible.** The canvas is `aria-hidden`. Every clickable object also exists as a
  real `<button>`/`<a>` in a DOM "desk items" list; hovering or focusing a list item
  highlights the object in 3D and vice versa. Plant watering announces via `aria-live`.
- **Tokens stay the source of truth.** Voxel colours and the dither palette are read
  from CSS custom properties at runtime (`getComputedStyle`). New colours go in
  `src/styles/tokens.css`, never hard-coded in TS.
- **Performance budget.**
  - Homepage JS before idle grows by ≤ 15 KB gz. The three.js code is a dynamic
    import, started after first paint (`requestIdleCallback`, fallback `setTimeout`).
  - Room chunk ≤ 180 KB gz. Import from `three` only what is used.
  - Render loop runs only while the hero is in the viewport and the tab is visible.
    Idle animation (steam, PC light, clock) at ≤ 30 fps; full rate only while
    scrolling or the pointer moves. Dispose everything on unmount.
  - Internal render size = viewport / pixel size (3 CSS px desktop, 2 on narrow
    screens), upscaled with nearest filtering, so DPR doesn't matter.
- Every route stays static (`npm run build` shows `○` for all routes).

## Room contents (all from site.ts)

| Object | Click / activate | Why it's there |
|---|---|---|
| Desk + monitor (screen is a live canvas texture) | scroll to `#built` | the work |
| Keyboard, chair, lavender rug | none | room dressing |
| PC tower with a soft matcha light strip that pulses | go to `/me` | PC building |
| Microgreens tray on the windowsill, 4 growth stages | water it: next stage, 4th resets; `aria-live` | microgreens |
| Window with sky and a drifting cloud | none | |
| Shelf with 4 game spines (colours from `me.games.shelf`) | go to `/me#games` | games |
| Motorcycle helmet on the shelf | go to `/me` | riding |
| Wall clock with hands on Kolkata time | none (tooltip shows time) | Kolkata |
| Desk lamp | toggle night mode (darker palette, warm lamp pool) | |
| Pink mug with rising steam voxels | none | cosy |

## Scroll choreography (hero section, progress p from 0 to 1)

Hero section is ~260vh tall with a sticky 100svh stage.

| p | What happens |
|---|---|
| 0 – 0.25 | Overview. Gentle idle sway. Hero copy visible. |
| 0.2 – 0.45 | Copy fades and lifts away. Camera turns slightly and pushes toward the desk. |
| 0.45 – 0.85 | Camera swings to face the monitor head-on until the screen fills the stage. Screen shows the boot sequence: `ariii OS` → `loading ~/built` progress bar. |
| 0.85 – 1 | Dither-dissolve: the canvas breaks into the page background in Bayer order, revealing the `~/built` window that follows. |

All camera values are damped, never set straight from scroll.

## Site-wide motion language

- **Smooth scroll:** Lenis, off for reduced motion. Hash links (`#built`, `#garden`) go
  through Lenis with an offset for the sticky menu bar.
- **Sprite assemble:** `PixelArt` can opt in to `assemble`; when it enters the viewport its
  pixels appear in a deterministic shuffled order over ~600 ms, in steps.
- **Decode headings:** section headings and window titles scramble through `▓▒░/\_#`
  and settle left to right once, when first in view. Real text is SSR'd and stays the
  accessible name; the scramble layer is `aria-hidden`.
- **Window open:** windows entering the viewport play a classic zoom-rect (3 expanding
  outlines) then appear. Once per page load.
- **Page transition:** between `/` and `/me` (and `/system`), a fixed overlay fills with
  square cells in Bayer order (cover ~350 ms), navigates, then clears the same way.
- **Pixel cursor:** CSS `cursor: url(...)` pixel arrow and hand (pointer: fine only).
  No JS cursor.
- **/me extras:** game spines pull out on hover/focus (CSS 3D), room tiles' sprites
  assemble on view.

## Ownership while building

- Room (3D, hero, `tokens.css` pixel/night colours): `src/components/Room/**`,
  `src/lib/voxels/**`, the hero `<section>` in `src/app/page.tsx`, hero rules in
  `src/app/home.module.css`, `src/styles/tokens.css`.
- Motion system: `src/components/motion/**`, `src/lib/cursors.ts`, `PixelArt.tsx`,
  `Window/*`, `SectionLabel/*`, `MenuBar/NavLinks.tsx`, `src/app/layout.tsx`,
  `src/app/globals.css`, `src/app/me/*`.
