import { getCollection } from 'astro:content';
import { getWikiEntries, hrefOf, slugOf } from '../../lib/wiki';

export const GET = async () => {
    const blog = await getCollection('blog');
    
    let searchIndex: any[] = [];
    
    // Strip markdown formatting brutally and aggressively truncate generic bodies
    const stripMd = (text: string) => text.replace(/[#*`~>[\]()-]/g, ' ').replace(/\s+/g, ' ').substring(0, 150) + '...';

    // Process Blogs
    const uniqueTags = new Set();
    blog.forEach(post => {
        searchIndex.push({
            title: post.data.title,
            slug: `/blog/${post.id}`,
            type: 'TERMINAL_LOG',
            body: post.body ? stripMd(post.body) : '',
            tags: post.data.tags || []
        });
        
        if (post.data.tags) {
            post.data.tags.forEach(tag => uniqueTags.add(tag));
        }
    });
    
    // Wiki pages: section headings go in `tags` so they're searchable too
    const wiki = await getWikiEntries();
    wiki.forEach(page => {
        const slug = slugOf(page);
        const headings = [...(page.body ?? '').matchAll(/^#{2,3}\s+(.+)$/gm)].map(m => m[1].replace(/[`*_]/g, '').trim());
        searchIndex.push({
            title: page.data.title,
            slug: hrefOf(slug),
            type: 'WIKI',
            body: page.data.description ?? (page.body ? stripMd(page.body) : ''),
            tags: headings
        });
    });

    searchIndex.push({
        title: 'Changelog',
        slug: '/wiki/changelog',
        type: 'WIKI',
        body: 'Every change to the packages, the ISOs and the docs, newest first.',
        tags: ['changes', 'release notes', 'updates', 'history']
    });

    // Process Tags natively as standalone search entries
    Array.from(uniqueTags).forEach(tag => {
        searchIndex.push({
            title: `TAG // ${tag}`,
            slug: `/blog/tags/${tag}`,
            type: 'TAG',
            body: `Index of all terminal logs tagged mathematically with the [${tag}] structure.`,
            tags: [tag]
        });
    });
    
    return new Response(JSON.stringify(searchIndex), {
        status: 200,
        headers: {
            'Content-Type': 'application/json'
        }
    });
}
