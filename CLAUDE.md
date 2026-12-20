# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The official Berserk Arch website (https://berserkarch.org). It is Astro 6 with React, Tailwind v4 and shadcn, deployed on Vercel. The workspace-level `../../CLAUDE.md` covers the rest of the distro. The README is the unchanged Astro starter.

**Division of labor:** the maintainer owns logic (API routes, data flow, behavior). Claude owns design and UI/UX, and makes those calls itself without asking the maintainer to choose between visual options.

## Commands

```sh
npm run dev        # astro dev --host (localhost:4321, also exposed on LAN)
npm run build      # → dist/ (Vercel adapter output)
npm run preview
```

There is no lint, test or type-check setup: `astro check` would need `@astrojs/check`, which isn't installed. `npm run build` is the verification step.

Requires Node ≥ 22.12. `/api/downloads` needs `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis, provided by Vercel KV) in `.env`. Without them the Redis reads fail, so GET returns only the SourceForge count, and POST errors.

## Architecture

- **Pages are composed of "Block" components.** `src/pages/index.astro` is just `Home*Block` components stacked inside `Layout`. `gallery.astro` uses the `Gallery*Block` ones, and `GlobalGalleryBlock` is shared. Every page goes through `src/layouts/Layout.astro`, which holds SEO/OG meta, Google Fonts (Space Grotesk, JetBrains Mono), `Navbar`, `Footer`, `SearchModal` and the Ko-fi overlay script.
- **Interactivity is in inline `<script>` tags, not React islands.** No component uses `client:*`. React (`FooterIcons.tsx`, `components/ui/*` shadcn) only renders static HTML. Client behavior (search modal, download progress animation, the download counter) is plain DOM scripts inside the `.astro` files. Server values reach those scripts through `define:vars`.
- **ISO download flow.** `download.astro` and `torrent.astro` are thin wrappers around `components/IsoDownload.astro` (props `file` = `latest`/`torrent`, `source` = `direct`/`torrent`). At runtime they fetch `https://iso.berserkarch.org/<file>.txt`, which holds the real download URL as plain text, play a fake progress animation, send a beacon to `/api/downloads`, then redirect. To change where downloads point, update that txt file, not this repo.
- **Download counting** (`src/pages/api/downloads.ts`, `prerender = false`). POST `{source}` increments `dl:<source>` in Redis, where `source` is one of `direct | gdrive | torrent`. GET adds those counters to SourceForge's all-time stats JSON and is CDN-cached for 60s. The hero shows the total in `#dl-count`. Tracking for the home hero's mirror links works through `data-track="<source>"` attributes. The SourceForge link carries no tag because SourceForge counts its own downloads. A new mirror needs to be added to `VALID_SOURCES`, given a Redis key in GET, and tagged in the markup.
- **Blog.** A content collection (`src/content.config.ts`) of MD/MDX in `src/content/blog/`, using the frontmatter `title, description, pubDate, author?, tags?, draft?`. Routes: paginated `blog/[...page]`, `blog/[...slug]`, `blog/tags/[tag]/[...page]`, plus `rss.xml.js`. `api/search.json.ts` builds the `SearchModal` index from blog posts and tags at build time.
- **Docs live on the wiki.** `/docs` and `/docs/*` 301-redirect to `wiki.berserkarch.org` (`berserk-web/berserkarch-wiki`). Don't add documentation content here.

## Design system

- **Dark-only.** `<html class="dark">`, and there is no light theme.
- **Tokens are in `src/styles/global.css`.** It keeps shadcn's core variables plus a Material-3-style palette (`surface-container-*`, `on-surface`, `primary` = `#8be9fd` cyan, `outline-variant`, …) exposed as Tailwind colors. Use these tokens rather than raw hex values. 
- **Visual language: "soft terminal".** Keep the terminal identity (uppercase snake-case copy like `DIRECT_ISO`, mono labels, cyan glow), but with soft shapes. Don't reintroduce sharp boxes, corner-bracket decorations or thick left-border accent bars.
  - Corners are rounded: cards `rounded-2xl`/`rounded-3xl`, big panels `rounded-[2rem]`, and buttons, chips and badges are pills.
  - Borders are neutral hairlines (`border-hairline`, `border-hairline-strong`). Cyan borders are only for hover, focus and active states.
  - Decoration is light, not lines: `glow-orb` (blurred cyan light) and `dot-grid` (a dot pattern that fades out).
- **Reuse the shared classes in `global.css` (`@layer components`)** before writing long utility strings: `btn-primary`, `btn-outline` (+ `btn-sm`), `icon-btn`, `card`, `card-interactive`, `icon-badge`, `eyebrow` (pill label above headings), `chip`/`chip-active`, `kbd`, `section-title`, `terminal`/`terminal-bar`/`terminal-dots`, `shot` (screenshot tile, dimmed until hover), `glass-pill`, `menu-panel`/`menu-item`. Tailwind v4 can't `@apply` these classes inside one another.
- **Icons are `lucide-react`**, rendered statically in `.astro` files (`<Icon className="size-4" aria-hidden="true" />`). The Material Symbols font was removed. `HomeBerserkBlock`, `ImageCard` and `DownloadInfo` are unused leftovers that still reference old styles.
- **shadcn** is the `base-nova` style on `@base-ui/react`, with lucide icons and the `@/` → `src/` alias. Add components with `npx shadcn add <name>` (they go to `src/components/ui/`).
- **Images:** installer screenshots are in `src/assets/install/` (optimized via `astro:assets`). Desktop-edition gallery shots are in `public/images/`. Openbox is a dropped edition, so don't add it back to galleries or copy.
