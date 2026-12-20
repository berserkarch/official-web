import { defineCollection, z } from "astro:content";
import { glob } from 'astro/loaders';

const blogCollection = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
    schema: z.object({
        title: z.string(),
        description: z.string(),
        pubDate: z.date(),
        author: z.string().default("SYS_ADMIN"),
        tags: z.array(z.string()).optional(),
        draft: z.boolean().default(false),
    }),
});

// The wiki (formerly wiki.berserkarch.org). Page order and grouping live in src/lib/wiki.ts.
const wikiCollection = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/wiki" }),
    schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        sidebar: z
            .object({
                label: z.string().optional(),
                order: z.number().optional(),
            })
            .optional(),
        draft: z.boolean().default(false),
    }),
});

export const collections = {
    'blog': blogCollection,
    'wiki': wikiCollection,
};
