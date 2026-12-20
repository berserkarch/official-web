// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import vercel from '@astrojs/vercel';
import { unified } from '@astrojs/markdown-remark';
import remarkDirective from 'remark-directive';
import remarkAsides from './src/lib/remark-asides.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://berserkarch.org',

  // Astro 7 defaults to 'jsx', which strips whitespace between inline elements
  // ("Press <kbd>Ctrl K</kbd> to" → "Press<kbd>…"). Keep the v6 behaviour.
  compressHTML: true,

  vite: {
    plugins: [tailwindcss()],
    build: {
      // Vite's default browser targets, so Lightning CSS keeps the vendor
      // prefixes they need (e.g. -webkit-backdrop-filter on Safari)
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },

  // The changelog used to be one page per repository
  redirects: {
    '/wiki/changelogs': '/wiki/changelog',
    '/wiki/changelogs/isos/vms': '/wiki/changelog',
    '/wiki/changelogs/isos/vms/main': '/wiki/changelog',
    '/wiki/changelogs/package-mirrors/berserkarch-core': '/wiki/changelog',
    '/wiki/changelogs/package-mirrors/berserkarch-extra': '/wiki/changelog',
    '/wiki/changelogs/package-mirrors/berserkarch-aur': '/wiki/changelog',
  },

  markdown: {
    // The remark/rehype pipeline (Astro 7's default is Sätteri, which can't run
    // remark plugins). `:::note|tip|caution|danger` callouts are used by the wiki.
    processor: unified({
      remarkPlugins: [remarkDirective, remarkAsides],
    }),
  },

  integrations: [
    react(),
    mdx(),
    // Redirect-only and download-starting pages stay out of the sitemap (they're noindex too)
    sitemap({
      filter: (page) => !/\/(docs|download|torrent|404)\/?$/.test(new URL(page).pathname),
    }),
  ],
  adapter: vercel()
});