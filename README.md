# ariii.me

Ari's corner of the internet. Next.js 16 (App Router) + TypeScript + CSS Modules. No UI library, no Tailwind.

Design direction and the alternatives considered: [`docs/design/concepts.md`](docs/design/concepts.md).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run typecheck && npm run lint && npm run check:sprites
```

Visit `/system` locally for the living style guide (palette, type, components, every sprite). It is excluded from search engines.

## Where to change things

| I want to… | Edit |
|---|---|
| Change any words, projects, garden notes, log entries | `src/content/site.ts` (the only content file) |
| Add a log entry | `log` in `src/content/site.ts`, newest first |
| Change colours, font sizes, spacing, radii, shadows | `src/styles/tokens.css` (the only place values are defined) |
| Re-theme a section | set `accent="lavender|pink|sky|matcha|butter"` on its `<Window>` |
| Edit or add pixel art | `src/lib/sprites.ts` (text grids), then `npm run check:sprites` |
| Change the homepage / me page layout | `src/app/page.tsx` + `home.module.css`, `src/app/me/page.tsx` + `me.module.css` |

Search the repo for `TODO(ari)` to find content that still needs your input.

## Structure

```
src/
  app/                 routes: / , /me , /system , 404, robots, sitemap, OG image, favicon
  components/          one folder per component (tsx + module.css)
    Window/            the retro window frame every section sits in
    PixelArt.tsx       renders a sprite grid as a crisp SVG
    MenuBar/ Marquee/ Footer/
    DeskClock/         live Kolkata time (client)
    Sprout/            the waterable plant (client)
    Projects/          file-explorer project grid with filters (client)
    Garden/            digital-garden notes + log
    StickyNote/ SectionLabel/ DesktopIcon/
  content/site.ts      all copy and data
  lib/sprites.ts       pixel art + palette
  styles/tokens.css    design tokens
```

Rules of the system:
- Components use **semantic tokens** (`--surface`, `--text-soft`, `--accent-*`), never raw hex.
- Every interactive element works with a keyboard and has a visible focus ring.
- All motion stops under `prefers-reduced-motion`.
- Only the clock, the sprout, the project filter and the nav's active-link state ship JavaScript to the browser.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project →** import the repo. The defaults work.
3. Project **Settings → Domains → add `ariii.me`** and `www.ariii.me` (redirect www → apex).
4. At your domain registrar, set the DNS records Vercel shows (usually `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`).
5. `ariii.shop` is not used yet. Leave it parked, or add it in Vercel and redirect it to `ariii.me`.
