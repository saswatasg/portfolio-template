/**
 * Blog data layer: loads every /content/blog/*.mdx file at build time and
 * merges in reading stats computed by tools/generate-static-files.mjs.
 */
import { PILLARS } from '@/content/blog';

const postModules = import.meta.glob('/content/blog/*.mdx', { eager: true });
// Generated before each build/dev run; may be absent on a fresh clone.
const statsModules = import.meta.glob('/src/generated/postStats.json', { eager: true, import: 'default' });
const postStats = Object.values(statsModules)[0] || {};

export const PILLAR_META = PILLARS;
export const pillarMeta = (pillar) => PILLARS[pillar] || Object.values(PILLARS)[0];

export const posts = Object.entries(postModules)
  .map(([filePath, mod]) => {
    const slug = filePath.split('/').pop().replace(/\.mdx$/, '');
    const stats = postStats[slug] || {};
    return {
      slug,
      ...(mod.frontmatter || {}),
      readingMinutes: stats.readingMinutes ?? mod.frontmatter?.readingMinutes ?? 1,
      wordCount: stats.wordCount ?? 0,
    };
  })
  .filter((post) => post.title && post.date)
  .sort((a, b) => new Date(b.updated || b.date) - new Date(a.updated || a.date) || new Date(b.date) - new Date(a.date));

export const postsBySlug = Object.fromEntries(posts.map((post) => [post.slug, post]));

/** Load a post's compiled MDX component. */
export const postComponent = (slug) => postModules[`/content/blog/${slug}.mdx`]?.default;

export function relatedPosts(post, limit = 3) {
  return posts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const score = (p) => (p.pillar === post.pillar ? 1 : 0) + (p.anchorProject === post.anchorProject ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, limit);
}

export function toIsoDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return d.toISOString().slice(0, 10);
}

export function formatDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
