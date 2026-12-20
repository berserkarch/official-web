// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import vercel from '@astrojs/vercel';
import remarkDirective from 'remark-directive';
import remarkAsides from './src/lib/remark-asides.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://berserkarch.org',

  vite: {
    plugins: [tailwindcss()]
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
    // `:::note|tip|caution|danger` callouts in Markdown (used by the wiki)
    remarkPlugins: [remarkDirective, remarkAsides],
  },

  integrations: [react(), mdx(), sitemap()],
  adapter: vercel()
});