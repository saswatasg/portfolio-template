import { promises as fs } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { SITE_URL, STATIC_ROUTES, CASE_STUDY_ROUTES, site, caseStudies } from './routes.mjs';

/**
 * Writes the files derived from content: public/sitemap.xml, feed.xml,
 * robots.txt, llms.txt, llms-full.txt and src/generated/postStats.json.
 * Runs before `vite build` and `vite` (dev). Outputs are git-ignored.
 */
const root = process.cwd();

const PAGE_HINTS = {
  '/': { priority: 1.0, changefreq: 'weekly' },
  '/work': { priority: 0.9, changefreq: 'weekly' },
  '/blog': { priority: 0.9, changefreq: 'weekly' },
  '/about': { priority: 0.8, changefreq: 'monthly' },
  '/experience': { priority: 0.8, changefreq: 'monthly' },
  '/contact': { priority: 0.5, changefreq: 'yearly' },
  '/roadmap': { priority: 0.6, changefreq: 'weekly' },
};
const STATIC_PAGES = [...STATIC_ROUTES, '/blog'].map((route) => ({
  path: route,
  ...(PAGE_HINTS[route] || (CASE_STUDY_ROUTES.includes(route) ? { priority: 0.7, changefreq: 'monthly' } : { priority: 0.5, changefreq: 'monthly' })),
}));

const BLOG_DIR = path.join(root, 'content', 'blog');
const PUBLIC_DIR = path.join(root, 'public');

function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function toIsoDate(dateStr) {
  return new Date(dateStr).toISOString().slice(0, 10);
}

// Search engines discount future-dated lastmod/pubDate values.
function clampToToday(isoDate) {
  const today = new Date().toISOString().slice(0, 10);
  return isoDate > today ? today : isoDate;
}

function stripMdxToText(mdx) {
  return mdx
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/^import .*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*\-`|[\]()!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function readPosts() {
  const files = (await fs.readdir(BLOG_DIR).catch(() => [])).filter((f) => f.endsWith('.mdx'));
  const posts = [];
  for (const file of files) {
    const raw = await fs.readFile(path.join(BLOG_DIR, file), 'utf-8');
    const { data, content } = matter(raw);
    if (!data.title || !data.date) continue;
    posts.push({
      slug: data.slug || file.replace(/\.mdx$/, ''),
      title: data.title,
      description: data.description || '',
      date: clampToToday(toIsoDate(data.date)),
      updated: clampToToday(toIsoDate(data.updated || data.date)),
      pillar: data.pillar || 'pm',
      content,
    });
  }
  return posts.sort((a, b) => new Date(b.updated) - new Date(a.updated) || new Date(b.date) - new Date(a.date));
}

async function writeSitemap(posts) {
  const today = clampToToday(new Date().toISOString().slice(0, 10));
  const urlTags = STATIC_PAGES.map(
    (page) => `  <url>
    <loc>${SITE_URL}${page.path === '/' ? '/' : page.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  );
  for (const post of posts) {
    const images = [...post.content.matchAll(/src="(\/blog-assets\/[^"]+)"/g)].map((m) => m[1]);
    const imageTags = images.map((src) => `    <image:image><image:loc>${SITE_URL}${src}</image:loc></image:image>`).join('\n');
    urlTags.push(`  <url>
    <loc>${SITE_URL}/blog/${post.slug}</loc>
    <lastmod>${post.updated}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
${imageTags ? imageTags + '\n' : ''}  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlTags.join('\n')}
</urlset>
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), xml, 'utf-8');
  console.log('[generate-static-files] wrote sitemap.xml');
}

async function writeFeed(posts) {
  const postItems = posts.map(
    (post) => `    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${SITE_URL}/blog/${post.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>
      <description><![CDATA[${post.description}]]></description>
      <category>Blog</category>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    </item>`
  );
  const caseStudyItems = caseStudies.map(
    (cs) => `    <item>
      <title><![CDATA[${cs.title}]]></title>
      <link>${SITE_URL}/case-studies/${cs.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/case-studies/${cs.slug}</guid>
      <description><![CDATA[${cs.description}]]></description>
      <category>Case Study</category>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>`
  );
  const items = [...postItems, ...caseStudyItems].join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}: Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>${escapeXml(site.description)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'feed.xml'), xml, 'utf-8');
  console.log('[generate-static-files] wrote feed.xml');
}

async function writeLlmsTxt(posts) {
  const postLines = posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.description}`).join('\n');

  const caseStudyLines = caseStudies.map((cs) => `- [${cs.title}](${SITE_URL}/case-studies/${cs.slug}): ${cs.description}`).join('\n');

  const llms = `# ${site.name}: ${SITE_URL.replace(/^https?:\/\//, '')}

> ${site.description}

## Key pages
- [Home](${SITE_URL}/): background, highlights, contact
- [About](${SITE_URL}/about): bio, education, skills
- [Experience](${SITE_URL}/experience): roles and results
- [Work](${SITE_URL}/work): case studies, product work and open source
- [Blog](${SITE_URL}/blog): writing
- [Contact](${SITE_URL}/contact): how to get in touch

## Case studies
${caseStudyLines}

## Blog posts
${postLines || '- (none yet)'}
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llms, 'utf-8');
  console.log('[generate-static-files] wrote llms.txt');
}

async function writePostStats(posts) {
  const stats = {};
  for (const post of posts) {
    const words = stripMdxToText(post.content).split(/\s+/).filter(Boolean).length;
    stats[post.slug] = {
      wordCount: words,
      readingMinutes: Math.max(1, Math.round(words / 220)),
    };
  }
  const outDir = path.join(root, 'src', 'generated');
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, 'postStats.json'), `${JSON.stringify(stats, null, 2)}\n`, 'utf-8');
  console.log('[generate-static-files] wrote src/generated/postStats.json');
}

async function writeLlmsFull(posts) {
  const lines = [`# ${site.name}: full content (llms-full.txt)`, ``, `> Source: ${SITE_URL}`, ``];
  for (const post of posts) {
    lines.push(`## ${post.title}`, ``, `URL: ${SITE_URL}/blog/${post.slug}`, ``, post.description, ``, stripMdxToText(post.content), ``, `---`, ``);
  }
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms-full.txt'), lines.join('\n'), 'utf-8');
  console.log('[generate-static-files] wrote llms-full.txt');
}

async function writeRobots() {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf-8');
  console.log('[generate-static-files] wrote robots.txt');
}

const posts = await readPosts();
await writeSitemap(posts);
await writeRobots();
await writeFeed(posts);
await writeLlmsTxt(posts);
await writeLlmsFull(posts);
await writePostStats(posts);
