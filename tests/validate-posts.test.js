import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { PILLARS } from '../src/content/blog.js';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

async function readPosts() {
  const files = (await fs.readdir(BLOG_DIR).catch(() => [])).filter((f) => f.endsWith('.mdx'));
  return Promise.all(
    files.map(async (file) => ({ file, ...matter(await fs.readFile(path.join(BLOG_DIR, file), 'utf-8')) })),
  );
}

describe('blog posts', () => {
  it('pass tools/validate-posts.mjs', () => {
    expect(() => execFileSync('node', ['tools/validate-posts.mjs'], { stdio: 'pipe' })).not.toThrow();
  });

  it('have valid frontmatter', async () => {
    for (const { file, data } of await readPosts()) {
      expect(data.title, `${file} title`).toBeTruthy();
      expect(data.title.length, `${file} title ≤ 60`).toBeLessThanOrEqual(60);
      expect(data.description.length, `${file} description ≤ 155`).toBeLessThanOrEqual(155);
      expect(Object.keys(PILLARS), `${file} pillar`).toContain(data.pillar);
      expect(data.slug, `${file} slug`).toBe(file.replace(/\.mdx$/, ''));
    }
  });

  it('are not dated in the future', async () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const { file, data } of await readPosts()) {
      const iso = new Date(data.date).toISOString().slice(0, 10);
      expect(iso <= today, `${file} future date ${iso} > ${today}`).toBe(true);
    }
  });
});
