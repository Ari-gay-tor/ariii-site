# ariii.me

Ari's corner of the internet. Next.js 16 (App Router) + TypeScript + CSS Modules. No UI library, no Tailwind.

Design direction: [`docs/design/v3-clouds.md`](docs/design/v3-clouds.md) ("up in the clouds").

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run typecheck && npm run lint
```

Force a time of day for the sky: add `?time=dawn`, `?time=day`, `?time=dusk`, `?time=night` or `?time=HH:MM` to any URL.

## Where to change things

| I want to… | Edit |
|---|---|
| Change any words, passions, projects, links | `src/content/site.ts` (the only content file) |
| Publish writing | Post on Substack. The homepage pulls the feed and refreshes it every hour. |
| Change colours, type, spacing, radii, shadows | `src/styles/tokens.css` (the only place values are defined) |
| Change the sky's colours per time of day | `src/components/Sky/palette.ts` |
| Add a photo to the room | drop it in `public/room/`, add a line to `src/content/room.ts` |
| Edit an island illustration | `src/components/Islands/<Name>Island.tsx` |
| Change the homepage / me page layout | `src/app/page.tsx` + `home.module.css`, `src/app/me/page.tsx` + `me.module.css` |

## Structure

```
src/
  app/                 routes: / , /me , 404, robots, sitemap, OG image, favicon
  components/
    Sky/               live WebGL sky (Kolkata time of day, clouds, scroll descent)
    Window/            the soft window frame every section sits in
    Writing/           Substack posts
    Islands/           one illustrated floating island per passion
    Workbench/         day job, links, a few things I've made
    MenuBar/ Footer/ DeskClock/ Cloud/ SectionHead/
    motion/            smooth scroll, reveal, cloud page transition
  content/site.ts      all copy and data
  lib/substack.ts      RSS fetch + parse (cached, static)
  styles/tokens.css    design tokens
```

Rules of the system:
- Components use **semantic tokens**, never raw hex.
- Windows stay light at every time of day; text placed straight on the sky uses `var(--sky-ink)`.
- Every interactive element works with a keyboard and has a visible focus ring.
- All motion stops under `prefers-reduced-motion`; the sky becomes a still frame.

## Deploy

Vercel (Hobby). Every push to `main` deploys to https://ariii.me.
