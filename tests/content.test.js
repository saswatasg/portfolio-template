/**
 * Integrity checks for src/content/*: catches broken cross-references
 * (e.g. a role pointing at a case study you renamed) before they ship.
 */
import { describe, it, expect } from 'vitest';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import site from '../site.config.js';
import caseStudies from '../src/content/caseStudies.js';
import { roles, earlierRoles } from '../src/content/experience.js';
import { about, heroSlides } from '../src/content/profile.js';
import { productWork, companies, openSourceProjects } from '../src/content/projects.js';
import { pageSeo } from '../src/content/seo.js';
import { CARD_THEMES, SHADOW_HEX, BLOCK_BG, TILE_TONES, BADGE } from '../src/lib/theme.js';
import { PALETTES, SLOT_VARS, hexToRgb } from '../src/lib/palettes.js';

const BLOCK_TYPES = ['text', 'callout', 'steps', 'list', 'tiles', 'kpis', 'highlight', 'retro'];
const slugs = new Set(caseStudies.map((cs) => cs.slug));
const postSlugs = async () =>
  new Set((await fs.readdir(path.join(process.cwd(), 'content', 'blog')).catch(() => []))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, '')));

describe('site.config.js', () => {
  it('has a valid production URL without a trailing slash', () => {
    expect(site.url).toMatch(/^https:\/\/[^/]+$/);
  });
  it('has the required identity fields', () => {
    for (const key of ['name', 'shortName', 'initial', 'role', 'description', 'email']) {
      expect(site[key], key).toBeTruthy();
    }
    expect(['demo', 'formsubmit', 'resend']).toContain(site.contactForm.provider);
  });
  it('uses a known palette and a valid accent', () => {
    expect(PALETTES, 'theme.palette').toHaveProperty(site.theme?.palette || 'sunset');
    if (site.theme?.accent) expect(hexToRgb(site.theme.accent), 'theme.accent').not.toBeNull();
  });
});

describe('palettes', () => {
  it('fill every colour slot with a valid hex', () => {
    for (const [name, palette] of Object.entries(PALETTES)) {
      for (const slot of Object.keys(SLOT_VARS)) expect(hexToRgb(palette.colors[slot]), `${name}.${slot}`).not.toBeNull();
    }
  });
});

describe('case studies', () => {
  it('have unique, URL-safe slugs', () => {
    expect(slugs.size).toBe(caseStudies.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
  });

  it('use known themes, shadows and block types', () => {
    for (const cs of caseStudies) {
      expect(CARD_THEMES, `${cs.slug} theme`).toHaveProperty(cs.theme);
      expect(SHADOW_HEX, `${cs.slug} shadow`).toHaveProperty(cs.shadow);
      // Cards are designed for 4 stats; fewer is allowed when there are no more real numbers.
      expect(cs.stats.length, `${cs.slug} stats`).toBeGreaterThanOrEqual(1);
      expect(cs.stats.length, `${cs.slug} stats`).toBeLessThanOrEqual(4);
      for (const section of cs.page.sections) {
        for (const block of section.blocks) {
          expect(BLOCK_TYPES, `${cs.slug} / ${section.label}`).toContain(block.type);
          if (block.tone) expect(BLOCK_BG, `${cs.slug} callout tone`).toHaveProperty(block.tone);
          for (const item of block.type === 'kpis' || block.type === 'tiles' ? block.items : []) {
            expect(BLOCK_BG, `${cs.slug} tile tone`).toHaveProperty(item.tone);
          }
        }
      }
    }
  });

  it('fit SEO length limits', () => {
    for (const cs of caseStudies) {
      expect(cs.page.seoTitle.length, `${cs.slug} seoTitle`).toBeLessThanOrEqual(60);
      expect(cs.page.seoDescription.length, `${cs.slug} seoDescription`).toBeLessThanOrEqual(155);
    }
  });

  it('link only to blog posts that exist', async () => {
    const posts = await postSlugs();
    for (const cs of caseStudies) {
      if (cs.page.relatedPost) expect(posts.has(cs.page.relatedPost.slug), `${cs.slug} relatedPost`).toBe(true);
    }
  });
});

describe('cross-references', () => {
  it('experience roles point at existing case studies', () => {
    for (const role of [...roles, ...earlierRoles]) {
      for (const slug of role.caseStudies || []) expect(slugs.has(slug), `${role.company}: ${slug}`).toBe(true);
    }
  });

  it('about story links point at existing case studies', () => {
    for (const link of about.storyLinks || []) expect(slugs.has(link.slug), link.slug).toBe(true);
  });

  it('product work uses known companies and case studies', () => {
    const ids = new Set(companies.map((c) => c.id));
    for (const p of productWork) {
      expect(ids.has(p.company), `${p.title} company`).toBe(true);
      if (p.caseStudy) expect(slugs.has(p.caseStudy), `${p.title} caseStudy`).toBe(true);
    }
    for (const c of companies) expect(BADGE, `${c.id} badge`).toHaveProperty(c.badge);
    for (const p of openSourceProjects) expect(BADGE, `${p.name} statusTone`).toHaveProperty(p.statusTone);
  });

  it('hero slides use known themes and tones', () => {
    for (const slide of heroSlides) {
      expect(CARD_THEMES).toHaveProperty(slide.theme);
      for (const t of [...(slide.breakdown || []), ...(slide.grid || [])]) expect(TILE_TONES, slide.id).toHaveProperty(t.tone);
    }
  });
});

describe('page SEO', () => {
  it('fits length limits', () => {
    for (const [route, seo] of Object.entries(pageSeo)) {
      expect(seo.title.length, `${route} title`).toBeLessThanOrEqual(60);
      expect(seo.description.length, `${route} description`).toBeLessThanOrEqual(155);
    }
  });
});
