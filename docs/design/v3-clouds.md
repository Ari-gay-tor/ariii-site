# v3: up in the clouds

Ari (2026-12-03): drop the pixel look. The site is **personal, not professional**.
It's mostly passions and writing (Substack); GitHub and ClickLyft get a mention.
Wanted: soft pastel, aesthetic, genuinely interesting and impressive, not generic.
"Surprise me."

## What the references share
Six Pinterest pins: a mint retro-OS portfolio with clouds; a periwinkle
"windows floating in a dreamy sky" illustration; a pink lace personal site
(guestbook, updates, a "virtual room"); a watercolour storybook landing page;
an indigo illustrated space scene; and an editorial page with fine technical
callouts drawn around a floating 3D object (an island, a flower).
Common threads: **pastel skies and clouds, soft rounded OS windows, personal-web
warmth, illustrated scenery, and delicate annotation lines around a hero object.**

## The concept
The site is a sky you drift down through.

1. **A live sky (WebGL).** Full-viewport painted sky behind everything: soft,
   painterly (not pixel) clouds, slowly moving. It follows **the real time of day
   in Kolkata**: dawn peach, day periwinkle, dusk pink/apricot, night indigo with
   stars and a moon. The cursor gently parts nearby clouds. Scrolling descends:
   the camera sinks through cloud layers, so the sky changes as you read.
2. **Soft windows.** Content sits in rounded, line-drawn "OS windows": a
   title bar with three soft buttons, 1.5px periwinkle-ink outline, a frosted
   ivory pane. They feel hand-drawn and calm, not pixelated, not glassmorphism
   cliché. Windows stay light at every time of day, so text contrast never
   depends on the sky.
3. **Floating islands with annotations.** Each passion is a small illustrated
   island floating in the sky (SVG, flat pastel shapes, gentle bob). Thin
   leader lines run from details on the island to small mono captions, like
   figure annotations in a field guide ("fig. 02 — riding").
4. **Order of the page (home):** hero window (who Ari is, in one breath) →
   writing (latest Substack posts, auto-fetched) → passions (islands) →
   a small "workbench" (day job one-liner, a few things made, GitHub,
   book a call) → footer that lands on the ground (a little garden strip).

## Content rules
- Nothing invented. All facts come from `src/content/site.ts` or the Substack feed.
- Passions (from site.ts): riding (motorcycles and the culture), PC building,
  local AI, atmospheric horror games (SOMA, Alien: Isolation, Observation,
  Firewatch), microgreens, indie software, rabbit holes.
- Work: "founding engineer at ClickLyft", GitHub, and Ari's Google Calendar booking link (never cal.com/clicklyft, which is not Ari's).
  Projects shrink to a short list; no big portfolio grid.
- Substack: https://ariririr.substack.com/feed (RSS). Show title, subtitle,
  date, cover image, link out. Handle 0, 1 and many posts gracefully (today: 1).

## Contract between the sky and the UI
The sky owns `<html>` attributes/vars; the UI only reads them.
- `html[data-daypart="dawn|day|dusk|night"]` (server render: `day`; the client
  sets the real value after hydration, with a 1.2s CSS transition so nothing flashes).
- CSS vars on `:root`: `--sky-top`, `--sky-bottom`, `--sky-glow` (sun/moon tint),
  `--sky-ink` (a readable ink for text placed directly on the sky).
- QA override: `?time=dawn|day|dusk|night` (and `?time=HH:MM`).

## Non-negotiables
- Text is HTML and server-rendered; the hero heading is the LCP element.
- Fallbacks: no WebGL2 → CSS gradient sky using the same vars; reduced motion →
  one still frame of the sky, no drift, no parallax, no bobbing.
- Performance: sky renders at ≤ half resolution, ≤ 30 fps when idle, pauses when
  the tab is hidden. Total homepage JS must be **lower** than v2 (three.js is removed).
- Every route static (Substack fetch is cached at build/revalidate, never per request).
- Accessible: islands' annotations are real text; decorative art is `aria-hidden`.
