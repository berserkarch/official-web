# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The official Berserk Arch website (https://berserkarch.org). It is Astro 7 (Vite 8, Rust compiler) with React, Tailwind v4 and shadcn, deployed on Vercel. The workspace-level `../../CLAUDE.md` covers the rest of the distro. The README is the unchanged Astro starter.

**Division of labor:** the maintainer owns logic (API routes, data flow, behavior). Claude owns design and UI/UX, and makes those calls itself without asking the maintainer to choose between visual options.

## Commands

```sh
npm run dev        # astro dev --host (localhost:4321, also exposed on LAN)
npm run build      # → dist/ (Vercel adapter output)
npm run preview
```

There is no lint, test or type-check setup: `astro check` would need `@astrojs/check`, which isn't installed. `npm run build` is the verification step.

Requires Node ≥ 22.23.4 (Astro 7). Vercel runs the API functions on its own Node version (26 at the time of the upgrade). `/api/downloads` needs `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis, provided by Vercel KV) in `.env`. Without them the Redis reads fail, so GET returns only the SourceForge count, and POST errors.

## Architecture

- **Astro 7 settings to keep** (`astro.config.mjs`):
  - `markdown.processor: unified({...})` from `@astrojs/markdown-remark`: Astro 7's default Markdown processor (Sätteri) can't run remark plugins, and the wiki callouts need one.
  - `compressHTML: true`: the v7 default `'jsx'` strips whitespace between inline elements and glues words together.
  - `vite.build.cssTarget`: Vite's usual browser list, so Lightning CSS keeps `-webkit-` prefixes (Safari's `backdrop-filter`).
  - The Rust compiler doesn't decode HTML entities in component props: write `title="A & B"`, not `title="A &amp; B"` (which renders literally).

- **Pages are composed of "Block" components.** `src/pages/index.astro` is just `Home*Block` components stacked inside `Layout`. `gallery.astro` uses the `Gallery*Block` ones, and `GlobalGalleryBlock` is shared. Every page goes through `src/layouts/Layout.astro`, which holds SEO/OG meta, Google Fonts (Space Grotesk, JetBrains Mono), `Navbar`, `Footer`, `SearchModal` and the Ko-fi overlay script.
- **Interactivity is in inline `<script>` tags, not React islands.** No component uses `client:*`. React (`FooterIcons.tsx`, `components/ui/*` shadcn) only renders static HTML. Client behavior (search modal, download progress animation, the download counter) is plain DOM scripts inside the `.astro` files. Server values reach those scripts through `define:vars`.
- **ISO download flow.** `download.astro` and `torrent.astro` are thin wrappers around `components/IsoDownload.astro` (props `file` = `latest`/`torrent`, `source` = `direct`/`torrent`). At runtime they fetch `https://iso.berserkarch.org/<file>.txt`, which holds the real download URL as plain text, play a fake progress animation, send a beacon to `/api/downloads`, then redirect. To change where downloads point, update that txt file, not this repo.
- **Download counting** (`src/pages/api/downloads.ts`, `prerender = false`). POST `{source}` increments `dl:<source>` in Redis, where `source` is one of `direct | gdrive | torrent`. GET adds those counters to SourceForge's all-time stats JSON and is CDN-cached for 60s. The hero shows the total in `#dl-count`. Tracking for the home hero's mirror links works through `data-track="<source>"` attributes. The SourceForge link carries no tag because SourceForge counts its own downloads. A new mirror needs to be added to `VALID_SOURCES`, given a Redis key in GET, and tagged in the markup.
- **Blog.** A content collection (`src/content.config.ts`) of MD/MDX in `src/content/blog/`, using the frontmatter `title, description, pubDate, author?, tags?, draft?`. Routes: paginated `blog/[...page]`, `blog/[...slug]`, `blog/tags/[tag]/[...page]`, plus `rss.xml.js`. `api/search.json.ts` builds the `SearchModal` index from blog posts and tags at build time.
- **SEO** lives in `Layout.astro`'s props and `src/lib/seo.ts`.
  - Pass a plain `title` (Layout appends " · Berserk Arch"; omit it on the home page) and a real `description`. Wiki pages come out as "<Page> · Wiki · Berserk Arch".
  - `noindex` for pages that shouldn't be in search (404, download, torrent); those are also excluded by the sitemap `filter` in `astro.config.mjs`.
  - `jsonLd` takes schema.org nodes from `seo.ts`: Organization, WebSite and SoftwareApplication on home, BlogPosting on posts, TechArticle on wiki pages, BreadcrumbList on most.
  - Blog posts pass `type="article"`, `publishedTime`, `author` and `tags` for the `article:*` tags.
  - Default share image `public/og-image.png` (1200×630) and `public/apple-touch-icon.png` (180×180) were rendered from the site's fonts and the white dragon (`public/favicon.svg`); regenerate them if the branding changes.
- **Wiki** (`/wiki`, formerly `wiki.berserkarch.org` / `berserk-web/berserkarch-wiki`). Built here from scratch, not Starlight.
  - Pages are the `wiki` content collection in `src/content/wiki/` (frontmatter `title, description?, sidebar?: {label?, order?}, draft?`), served at `/wiki/<path>` by `pages/wiki/[...slug].astro`; `/wiki` itself is `pages/wiki/index.astro`. Old `/docs/*` URLs 301 to `/wiki/*`.
  - **Sidebar order, labels and grouping live in `src/lib/wiki.ts` (`SIDEBAR`).** A new page must be listed there; routes built in `pages/wiki/` rather than the collection (the changelog) go in its `PAGES`. Prev/next follows sidebar order.
  - Each sidebar section has its own faint header engraving (`SECTION_ART` in `WikiLayout.astro`); a new section needs one added there.
  - `layouts/WikiLayout.astro`: sidebar (a `Menu` disclosure below `lg`), article, "On this page" (`xl`, only with 2+ headings), edit-on-GitHub and prev/next links; its script adds heading anchors, code copy buttons and the TOC highlight.
  - Callouts: `:::note|tip|caution|danger` (optionally `:::tip[Title]`) in Markdown via `remark-directive` + `src/lib/remark-asides.mjs` (unhandled `:name` directives are turned back into text), or `<Aside type="…">` in MDX (passed in as a component, no import needed). Styled as `.aside*` in `global.css`.
  - Wiki pages are in the search index (`type: 'WIKI'`, headings as `tags`).
  - **Changelog** (`/wiki/changelog`, `pages/wiki/changelog.astro`): one merged timeline built by `src/lib/changelog.ts` from every chglgen file in `src/data/changelogs/` (not wiki pages; drop a new one in and it's picked up; repo → display name in `SOURCES`). It drops commits mentioning "changelog", folds repeats within a month, and filters by source client-side. Those files are generated by the maintainer's scripts; don't hand-edit them. The old per-repo `/wiki/changelogs/*` URLs redirect here (`astro.config.mjs`).

## Design system

- **Dark-only.** `<html class="dark">`, and there is no light theme.
- **Palette is the berserker shell's panel colours** (the maintainer picked these from their desktop). Tokens are in `src/styles/global.css`:
  - Deep navy-black surfaces: page `#191a25`, cards `surface-container` `#20222d`, raised `surface-container-high` `#272937`, terminals `surface-container-lowest` `#13141c`.
  - Blue-grey text: `on-surface` for primary text, `on-surface-variant` (`#9aa1bd`) for secondary, `subtle` for tertiary.
  - Accent is Eclipse crimson: `primary` (`#e0625a`) for text, links and markers, `blood` (`#b3302b`) for filled buttons with `on-blood` text. `bone` (`#e9e2d6`) is for display headings. (`dev` had periwinkle `#87abf8` before the berserk-flare branch.)
  - No neon glows or gradient text. The only red light allowed is the hero eclipse and the CTA's faint blood glow. Status colours are `danger`, `error` and `warning`.
- **Berserk (manga) flair**, evoked rather than copied. Don't use Miura's artwork, characters or the Brand of Sacrifice symbol.
  - Big headings use `font-display` (Cinzel, an inscriptional serif) in `text-bone`. Body text and UI stay in Geist.
  - Textures: `screentone` (halftone fade), `SpeedLines.astro` (seeded manga focus lines), `BrushStroke.astro` (ink underline under `section-title`), and a page-wide paper grain (`body::after`).
  - The hero logo stays the original dragon as a faint mark, with focus lines around it. Don't recolour or recompose the logo (an eclipse treatment was tried and rejected).
  - **Images: never use actual Berserk manga art.** It's copyrighted, and the maintainer's OK doesn't cover it. Use public-domain engravings that fit the mood instead, rendered as dim duotones remapped into the site's darks and faded with a radial mask. Keep them minimal and in backgrounds only. Current ones live in `src/assets/art/`, with their source noted in a code comment where they're imported: Dürer's *Knight, Death and the Devil* (CC0, NGA) behind the home CTA, Dürer's *St. Michael Fighting the Dragon* (PD, LoC) behind the gallery header, Dürer's *Four Horsemen* (CC0, NGA) behind the blog header, Doré *Orlando Furioso* plates (PD) behind the download card, the home Install section (forest riders) and blog posts (sea monster), Doré's *Inferno* Charon plate (PD) behind the 404, and Doré *Paradise Lost* plates (PD): the fall of the rebel angels (home Features), a lone warrior above the host (home Gallery), Satan in the burning lake (blog tag pages) the flying host (footer, every page), the dark battle and Satan on the crag (in the side margins of blog articles), the demon host (blog index), the serpents (gallery grid) the pillared hall (inside the search modal), Dürer's *Melencolia I* (CC0, NGA) behind the wiki overview header, and one per wiki section header: *Paradise Lost*'s Pandemonium (Installation) and Satan's descent (Keyboard shortcuts), Doré's *Ancient Mariner* ship in the ice (Containers), Dürer's *St. Jerome in His Study* (Tools) and *Seven Trumpets* (Changelog), both CC0 from the NGA. For art in a narrow `max-w-*` column's side margins, wrap it in a full-width clip layer (`absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden`) so it can't cause horizontal scroll.
  - **Adding one:** convert it with `python3 scripts/make-duotone.py <in> src/assets/art/<name>-duo.webp --tone red|slate [--crop L,T,R,B]`, then place it with `<BgArt src={img} class="<position/size>" />` (`src/components/BgArt.astro`: faded mask, decorative, hidden below `md` unless `mobile`; props `opacity`, `widths`, `sizes`). The parent needs `relative` and usually `overflow-hidden`. The maintainer has asked for Guts / manga panels several times, and the answer stays no (copyright).
  - Rejected along the way: neon cyan, near-black `#0b0c0e` (too dark), slate `#222431` (too blue/light), and charcoal + lavender.
- **Type:** Geist (sans) and Geist Mono, self-hosted through `@fontsource-variable` and imported in `Layout.astro` (there are no Google Fonts).
  - Headings are `font-semibold` with tight negative tracking and sentence case. Don't use all-caps `font-black`.
  - Buttons and nav use plain sentence-case words.
  - Terminal flavour (uppercase snake_case, mono) is limited to small labels like `eyebrow` and `chip`, terminal windows, and the download and 404 status lines.
- **Shapes are soft:**
  - Corners are rounded: cards `rounded-2xl`/`rounded-3xl`, big panels `rounded-[2rem]`, and buttons and chips are pills.
  - Borders are neutral hairlines (`border-hairline`, `border-hairline-strong`).
  - Don't reintroduce sharp boxes, corner-bracket decorations or thick left-border accent bars.
- **Layout:** sections use `container-site`, whose edges line up with the navbar's contents. Full-width panels use `gutter-site` + `container-box`, which match the navbar's outer edges.
- **Reuse the shared classes in `global.css` (`@layer components`)** before writing long utility strings: `btn-primary`, `btn-outline` (+ `btn-sm`), `icon-btn`, `card`, `card-interactive`, `icon-badge`, `eyebrow` (pill label above headings), `chip`/`chip-active`, `kbd`, `section-title`, `container-site`, `terminal`/`terminal-bar`/`terminal-dots`, `shot` (screenshot tile, dimmed until hover), `glass-pill`, `menu-panel`/`menu-item`. Tailwind v4 can't `@apply` these classes inside one another.
- **Icons are `lucide-react`**, rendered statically in `.astro` files (`<Icon className="size-4" aria-hidden="true" />`). The Material Symbols font was removed. `HomeBerserkBlock`, `ImageCard` and `DownloadInfo` are unused leftovers that still reference old styles.
- **shadcn** is the `base-nova` style on `@base-ui/react`, with lucide icons and the `@/` → `src/` alias. Add components with `npx shadcn add <name>` (they go to `src/components/ui/`).
- **Images:** installer screenshots are in `src/assets/install/` (optimized via `astro:assets`). Desktop-edition gallery shots are in `public/images/`. Openbox is a dropped edition, so don't add it back to galleries or copy.
