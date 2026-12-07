/**
 * Drafts src/content/* from the files in data-lake/ with Claude Code or Codex, then
 * writes them back as readable JavaScript.
 *
 * Flow: generateDraft() → (owner reviews in /setup) → applyDraft().
 * Phase 1 writes identity, case studies and projects; phase 2 writes the pages
 * that link to them, given the real slugs, so cross-references always resolve.
 * applyDraft() backs up the current files, writes the new ones, runs the content
 * tests and the post validator, and restores everything if either fails.
 */
import { renderSiteConfig, mergeConfig } from './config-writer.mjs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { generateJson, loadMaterials } from './ai.mjs';
import { moduleSource, toJs } from './serialize.mjs';

const run = promisify(execFile);

export const SYSTEM = `You turn a person's own career material (resume, LinkedIn export, performance reviews, project notes, case-study drafts) into structured content for their personal portfolio website.

Rules:
- Use only facts found in the material. Never invent employers, job titles, dates, metrics, clients, awards, quotes, people or links.
- When the material gives no number for an outcome, describe it in words instead of making a number up. Where a field needs a short value (a stat, a quick fact), use a real fact from the material: team size, duration, scope, volume.
- If the material has nothing for a list, return an empty list. Leave a string empty ("") rather than guessing.
- Write in the person's own voice: first person for bios and intros, plain and confident, no buzzword padding, no exclamation marks.
- Keep the exact JSON shape of the example you are given: the same keys, nesting and value types. Fields with a fixed set of allowed values (theme, tone, shadow, badge, icon, layout, block type) must use only the values listed in the task.
- Reply with one JSON object and nothing else.`;

export const SECTION_TITLES = {
  identity: 'Name, role and links',
  caseStudies: 'Case studies',
  projects: 'Companies, shipped work and side projects',
  profile: 'Home and About pages',
  experience: 'Experience page',
  testimonials: 'Testimonials',
  pages: 'Page descriptions and copy',
};

const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60);

function clip(text, max) {
  const s = String(text || '').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).replace(/[\s,;:.–-]+$/, '')}…`;
}

/** The leading /** … *\/ comment of a source file: field docs for the prompt. */
const headerComment = (src) => (/^\s*\/\*\*[\s\S]*?\*\//.exec(src) || [''])[0];

async function readText(root, rel) {
  return fs.readFile(path.join(root, rel), 'utf-8');
}

/** Everything the prompts and the normaliser need, loaded fresh through Vite. */
export async function loadContext(root, load) {
  const [site, theme, icons, caseStudiesMod, projects, profile, experience, testimonials, contact, blog, seo] = await Promise.all([
    load('/site.config.js'), load('/src/lib/theme.js'), load('/src/lib/icons.jsx'), load('/src/content/caseStudies.js'),
    load('/src/content/projects.js'), load('/src/content/profile.js'), load('/src/content/experience.js'),
    load('/src/content/testimonials.js'), load('/src/content/contact.js'), load('/src/content/blog.js'), load('/src/content/seo.js'),
  ]);
  const docs = {};
  for (const name of ['caseStudies', 'projects', 'profile', 'experience', 'testimonials']) {
    docs[name] = headerComment(await readText(root, `src/content/${name}.js`));
  }
  const postSlugs = (await fs.readdir(path.join(root, 'content', 'blog')).catch(() => []))
    .filter((f) => f.endsWith('.mdx')).map((f) => f.replace(/\.mdx$/, ''));
  return {
    site: site.default,
    enums: {
      cardThemes: Object.keys(theme.CARD_THEMES),
      shadows: Object.keys(theme.SHADOW_HEX),
      blockBg: Object.keys(theme.BLOCK_BG),
      tileTones: Object.keys(theme.TILE_TONES),
      badges: Object.keys(theme.BADGE),
      icons: Object.keys(icons.ICONS),
      blockTypes: ['text', 'callout', 'steps', 'list', 'tiles', 'kpis', 'highlight', 'retro'],
    },
    current: {
      caseStudies: caseStudiesMod.default,
      projects: { companies: projects.companies, productWork: projects.productWork, openSourceProjects: projects.openSourceProjects },
      profile: { statusBanner: profile.statusBanner, hero: profile.hero, heroSlides: profile.heroSlides, marqueeTags: profile.marqueeTags, howIWork: profile.howIWork, about: profile.about },
      experience: { experiencePage: experience.experiencePage, timeline: experience.timeline, roles: experience.roles, earlierRoles: experience.earlierRoles },
      testimonials: testimonials.default,
      pages: {
        seo: Object.fromEntries(['/about', '/experience', '/work', '/contact', '/blog', '/roadmap'].map((r) => [r.slice(1), seo.pageSeo[r]?.description || ''])),
        contactPage: contact.contactPage,
        blogPage: blog.blogPage,
        authorBio: blog.authorBio,
      },
    },
    docs,
    postSlugs,
  };
}

const block = (title, body) => `## ${title}\n${body}`;
const example = (value) => `\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\``;

export function buildTask(section, ctx, prior = {}) {
  const { enums, current, site, docs } = ctx;
  const allowed = (label, values) => `- ${label}: ${values.map((v) => `"${v}"`).join(', ')}`;
  const linkContext = prior.caseStudies
    ? block('Case studies already written (link to these slugs only)', prior.caseStudies.map((cs) => `- ${cs.slug}: ${cs.title} (${cs.company})`).join('\n') || '- none')
      + '\n\n' + block('Company ids already defined', (prior.projects?.companies || []).map((c) => `- ${c.id}: ${c.name}`).join('\n') || '- none')
      + (prior.identity ? `\n\n${block('Who this is', `${prior.identity.name}, ${prior.identity.role}`)}` : '')
    : '';

  const tasks = {
    identity: {
      instructions: `Extract the person's identity for the site settings.
Return { "identity": { name, shortName (first name), initial (one letter), role (current or target job title, short), tagline (one line, at most 70 characters), description (at most 155 characters, third person, written for search engines), location: { city, country, countryCode (ISO 3166 alpha-2), timezone (like "CET (UTC+1)") }, email, phone (digits with country code, no spaces, or ""), social: { linkedin, github, x, instagram } (full URLs that appear in the material, else ""), resumeLabel ("Title, Company" of the current role) } }.`,
      example: { identity: { name: site.name, shortName: site.shortName, initial: site.initial, role: site.role, tagline: site.tagline, description: site.description, location: site.location, email: site.email, phone: site.whatsapp, social: site.social, resumeLabel: site.resumeLabel } },
    },
    caseStudies: {
      instructions: `Write 2 to 5 case studies from the projects in the material that have the clearest problem → action → result story. Order them best first.
- slug: lowercase words joined by hyphens.
- featured: true for at most the best 3.
- stats: 4 items of { value, label } when the material has 4 real numbers, otherwise as many as it has (at least 1); values are short ("−27%", "6 weeks", "3 teams"). Never make a number up.
- page.seoTitle at most 60 characters; page.seoDescription at most 155.
- page.sections: 3 to 6 sections (for example Context, The problem, What I did, Results, What I'd do differently), each with 1 to 4 blocks.
- Do not include page.relatedPost.
Field and block documentation from the source file:
${docs.caseStudies}
Return { "caseStudies": [ … ] }.`,
      allowed: [allowed('theme', enums.cardThemes), allowed('shadow', enums.shadows), allowed('block type', enums.blockTypes), allowed('callout tone / tiles and kpis item tone', enums.blockBg)],
      example: { caseStudies: current.caseStudies.slice(0, 2).map(({ page: { relatedPost: _r, ...page }, ...cs }) => ({ ...cs, page })) },
    },
    projects: {
      instructions: `List the companies the person worked for or with, shipped product highlights, and any side or open-source projects.
- companies: one per employer or client that appears in productWork; id is a short lowercase slug.
- productWork: 4 to 10 concrete things the person shipped, each with a result in a few words.
- openSourceProjects: only projects the person built themselves that appear in the material, with their real links. Otherwise [].
- Leave out productWork.caseStudy (it is linked later).
${docs.projects}
Return { "companies": […], "productWork": […], "openSourceProjects": […] }.`,
      allowed: [allowed('company badge', enums.badges), allowed('statusTone', enums.badges)],
      example: { ...current.projects, productWork: current.projects.productWork.map(({ caseStudy: _c, ...p }) => p) },
    },
    profile: {
      instructions: `Write the Home and About page content.
- hero.intro: two short paragraphs. Do not include hero.portrait or hero.portraitAlt.
- heroSlides: 2 or 3 slides showing the strongest results; follow the example layouts exactly.
- marqueeTags: 10 to 16 skills or domains.
- about.storyLinks: link only to the case-study slugs listed below.
- about.education, certifications, achievements: only what the material states.
${docs.profile}
Return { "statusBanner", "hero", "heroSlides", "marqueeTags", "howIWork", "about" }.`,
      allowed: [allowed('slide theme', enums.cardThemes), allowed('slide tile tone', enums.tileTones), allowed('slide layout', ['metric', 'grid']), allowed('icon', enums.icons)],
      example: (() => { const { portrait: _p, portraitAlt: _a, ...hero } = current.profile.hero; return { ...current.profile, hero }; })(),
    },
    experience: {
      instructions: `Write the Experience page: a short timeline, detailed recent roles and a list of earlier roles.
- roles[].caseStudies: only slugs listed below.
- Dates exactly as the material gives them.
${docs.experience}
Return { "experiencePage", "timeline", "roles", "earlierRoles" }.`,
      allowed: [allowed('icon', enums.icons), allowed('tone', enums.blockBg)],
      example: current.experience,
    },
    testimonials: {
      instructions: `Collect testimonials: only recommendations or quotes about the person that appear word for word in the material (for example LinkedIn recommendations). Copy the text exactly; you may shorten it with "…" but never add or reword. Name and title exactly as given. "link" is "" unless the material has a URL for it. If there are none, return { "testimonials": [] }.`,
      example: { testimonials: current.testimonials.slice(0, 1) },
    },
    pages: {
      instructions: `Write short page copy.
- seo: one meta description per page, each at most 155 characters, specific to this person.
- contactPage, blogPage and authorBio: follow the example; authorBio.short is one line, authorBio.long two sentences.
Return { "seo", "contactPage", "blogPage", "authorBio" }.`,
      example: current.pages,
    },
  };

  const t = tasks[section];
  return [
    block(`Task: ${SECTION_TITLES[section]}`, t.instructions),
    t.allowed ? block('Allowed values', t.allowed.join('\n')) : '',
    linkContext,
    block('Example of the exact shape (demo data for a fictional person; replace all of it)', example(t.example)),
  ].filter(Boolean).join('\n\n');
}

// ── Normalisation: make model output safe for the templates ────────────────

function oneOf(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

function fixIcons(node, icons) {
  if (Array.isArray(node)) return node.map((n) => fixIcons(n, icons));
  if (node && typeof node === 'object') {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, k === 'icon' && typeof v === 'string' ? oneOf(v, icons, 'sparkles') : fixIcons(v, icons)]));
  }
  return node;
}

function normaliseCaseStudies(list, ctx) {
  const { enums, postSlugs } = ctx;
  const seen = new Set();
  let featured = 0;
  const hasNumbers = (cs) => (cs.stats || []).some((s) => s?.value && s?.label);
  // A case study needs at least one real number; drop any the model could not back up.
  return (Array.isArray(list) ? list : []).filter((cs) => cs && cs.title && cs.page && hasNumbers(cs)).map((cs, i) => {
    let slug = slugify(cs.slug || cs.title) || `case-study-${i + 1}`;
    while (seen.has(slug)) slug = `${slug}-${i + 1}`;
    seen.add(slug);
    const isFeatured = Boolean(cs.featured) && featured < 3;
    if (isFeatured) featured += 1;
    const sections = (cs.page.sections || []).map((s) => ({
      label: s.label || 'Notes',
      blocks: (s.blocks || []).filter((b) => enums.blockTypes.includes(b?.type)).map((b) => ({
        ...b,
        ...(b.tone !== undefined ? { tone: oneOf(b.tone, enums.blockBg, 'white') } : {}),
        ...(b.type === 'tiles' || b.type === 'kpis' ? { items: (b.items || []).map((it) => ({ ...it, tone: oneOf(it.tone, enums.blockBg, 'white') })) } : {}),
      })),
    })).filter((s) => s.blocks.length);
    const { relatedPost, ...page } = cs.page;
    return {
      ...cs,
      slug,
      featured: isFeatured,
      navLabel: cs.navLabel || clip(cs.title, 24),
      stats: (cs.stats || []).filter((s) => s?.value && s?.label).slice(0, 4),
      tags: (cs.tags || []).slice(0, 6),
      theme: oneOf(cs.theme, enums.cardThemes, enums.cardThemes[i % enums.cardThemes.length]),
      shadow: oneOf(cs.shadow, enums.shadows, 'ink'),
      page: {
        ...page,
        seoTitle: clip(page.seoTitle || cs.title, 60),
        seoDescription: clip(page.seoDescription || cs.description, 155),
        sections,
        ...(relatedPost?.slug && postSlugs.includes(relatedPost.slug) ? { relatedPost } : {}),
      },
    };
  });
}

function normaliseProjects(data, slugs, ctx) {
  const { enums } = ctx;
  const companies = (data.companies || []).filter((c) => c?.name).map((c) => ({ id: slugify(c.id || c.name), name: c.name, badge: oneOf(c.badge, enums.badges, 'white') }));
  const ids = new Set(companies.map((c) => c.id));
  const productWork = (data.productWork || []).filter((p) => p?.title && ids.has(slugify(p.company))).map((p) => {
    const { caseStudy, ...rest } = p;
    return { ...rest, company: slugify(p.company), ...(caseStudy && slugs.has(caseStudy) ? { caseStudy } : {}) };
  });
  const openSourceProjects = (data.openSourceProjects || []).filter((p) => p?.name).map((p) => ({
    ...p, id: slugify(p.id || p.name), statusTone: oneOf(p.statusTone, enums.badges, 'white'), links: Array.isArray(p.links) ? p.links : [], code: p.code || null,
  }));
  return { companies, productWork, openSourceProjects };
}

function normaliseProfile(data, slugs, ctx) {
  const { enums, current } = ctx;
  const profile = fixIcons(data, enums.icons);
  return {
    statusBanner: profile.statusBanner || '',
    hero: { ...profile.hero, portrait: current.profile.hero.portrait, portraitAlt: current.profile.hero.portraitAlt },
    heroSlides: (profile.heroSlides || []).map((slide, i) => ({
      ...slide,
      id: slugify(slide.id || slide.title) || `slide-${i + 1}`,
      theme: oneOf(slide.theme, enums.cardThemes, 'white'),
      layout: oneOf(slide.layout, ['metric', 'grid'], 'grid'),
      ...(slide.breakdown ? { breakdown: slide.breakdown.map((t) => ({ ...t, tone: oneOf(t.tone, enums.tileTones, 'white') })) } : {}),
      ...(slide.grid ? { grid: slide.grid.map((t) => ({ ...t, tone: oneOf(t.tone, enums.tileTones, 'white') })) } : {}),
    })),
    marqueeTags: profile.marqueeTags || [],
    howIWork: profile.howIWork,
    about: { ...profile.about, storyLinks: (profile.about?.storyLinks || []).filter((l) => slugs.has(l.slug)) },
  };
}

function normaliseExperience(data, slugs, ctx) {
  const exp = fixIcons(data, ctx.enums.icons);
  const fixRole = (role) => ({ ...role, caseStudies: (role.caseStudies || []).filter((s) => slugs.has(s)) });
  return { ...exp, roles: (exp.roles || []).map(fixRole), earlierRoles: (exp.earlierRoles || []).map(fixRole) };
}

function normalisePages(data, ctx) {
  const seo = {};
  for (const [page, fallback] of Object.entries(ctx.current.pages.seo)) seo[page] = clip(data.seo?.[page] || fallback, 155);
  return {
    seo,
    contactPage: { ...ctx.current.pages.contactPage, ...(data.contactPage || {}) },
    blogPage: { ...ctx.current.pages.blogPage, ...(data.blogPage || {}) },
    authorBio: { ...ctx.current.pages.authorBio, ...(data.authorBio || {}) },
  };
}

/** Run phase 1 and phase 2 and return a normalised draft. `onProgress(section, state)` reports status. */
export async function generateDraft({ root, load, provider, model, onProgress = () => {} }) {
  const materials = await loadMaterials(root);
  const { skipped } = materials;
  if (!materials.count) throw new Error(`Nothing usable in data-lake/. Upload your resume, LinkedIn export or notes first.${skipped.length ? ` Skipped: ${skipped.join('; ')}` : ''}`);
  const ctx = await loadContext(root, load);

  const ask = async (section, prior) => {
    onProgress(section, 'running');
    try {
      const out = await generateJson({ provider, model, system: SYSTEM, materials, task: buildTask(section, ctx, prior), root });
      onProgress(section, 'done');
      return out;
    } catch (error) {
      onProgress(section, 'error', error.message);
      throw new Error(`${SECTION_TITLES[section]}: ${error.message}`);
    }
  };

  const [identityOut, caseOut, projectsOut] = await Promise.all([ask('identity'), ask('caseStudies'), ask('projects')]);
  const caseStudies = normaliseCaseStudies(caseOut.caseStudies, ctx);
  const slugs = new Set(caseStudies.map((cs) => cs.slug));
  const prior = { caseStudies, projects: normaliseProjects(projectsOut, slugs, ctx), identity: identityOut.identity };

  const [profileOut, experienceOut, testimonialsOut, pagesOut] = await Promise.all([
    ask('profile', prior), ask('experience', prior), ask('testimonials', prior), ask('pages', prior),
  ]);

  return {
    createdAt: new Date().toISOString(),
    provider,
    model,
    skipped,
    ...normaliseDraft({
      identity: identityOut.identity,
      caseStudies: caseOut.caseStudies,
      projects: projectsOut,
      profile: profileOut,
      experience: experienceOut,
      testimonials: testimonialsOut.testimonials,
      pages: pagesOut,
    }, ctx),
  };
}

/**
 * Make a raw draft (from the wizard's CLI calls, or written directly by an agent
 * following AGENTS.md) safe for the templates: allowed values only, real
 * cross-links only, case studies without a single real number dropped.
 */
export function normaliseDraft(raw, ctx) {
  const caseStudies = normaliseCaseStudies(raw.caseStudies, ctx);
  const slugs = new Set(caseStudies.map((cs) => cs.slug));
  const testimonials = Array.isArray(raw.testimonials) ? raw.testimonials : raw.testimonials?.testimonials;
  return {
    identity: raw.identity || {},
    caseStudies,
    projects: normaliseProjects(raw.projects || {}, slugs, ctx),
    profile: normaliseProfile(raw.profile || {}, slugs, ctx),
    experience: normaliseExperience(raw.experience || {}, slugs, ctx),
    testimonials: (testimonials || []).filter((t) => t?.name && t?.text).map((t) => ({ name: t.name, title: t.title || '', relation: t.relation || '', text: t.text, link: t.link || '' })),
    pages: normalisePages(raw.pages || {}, ctx),
  };
}

// ── Writing files ──────────────────────────────────────────────────────────

const stamp = (date) => `Generated by the setup wizard from data-lake/ on ${date.slice(0, 10)}. Review it, then edit freely.`;

/** Replace `export const name = …;` in a source file, skipping over strings and template literals. */
export function replaceExport(source, name, value) {
  const start = source.indexOf(`export const ${name} = `);
  if (start === -1) return source;
  let i = start + `export const ${name} = `.length;
  let depth = 0;
  let quote = null;
  for (; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') quote = ch;
    else if (ch === '{' || ch === '[' || ch === '(') depth += 1;
    else if (ch === '}' || ch === ']' || ch === ')') depth -= 1;
    else if (ch === ';' && depth === 0) break;
  }
  return `${source.slice(0, start)}export const ${name} = ${toJs(value)}${source.slice(i)}`;
}

const withoutDemoLine = (header) => header.split('\n').filter((l) => !/DEMO DATA/.test(l)).join('\n');

function renderSeo(pages) {
  const d = (key) => toJs(pages.seo[key]);
  return `/**
 * seo.js: <title> and meta description for each static page.
 * Keep titles ≤ 60 characters and descriptions ≤ 155; scripts/verify-prerender.mjs fails the build otherwise.
 * Case-study and blog pages take their SEO text from caseStudies.js and post frontmatter.
 */
import site from '../../site.config.js';

export const defaultSeo = {
  title: \`\${site.name} | \${site.role}\`,
  description: site.description,
};

export const pageSeo = {
  '/': defaultSeo,
  '/about': { title: \`About | \${site.name}\`, description: ${d('about')} },
  '/experience': { title: \`Experience | \${site.name}\`, description: ${d('experience')} },
  '/work': { title: \`Work | \${site.name}\`, description: ${d('work')} },
  '/contact': { title: \`Contact | \${site.name}\`, description: ${d('contact')} },
  '/blog': { title: \`Blog | \${site.name}\`, description: ${d('blog')} },
  '/roadmap': { title: \`Roadmap | \${site.name}\`, description: ${d('roadmap')} },
};
`;
}

const TOUCHED = ['profile.js', 'experience.js', 'caseStudies.js', 'projects.js', 'testimonials.js', 'contact.js', 'seo.js', 'blog.js'];

async function backup(root, extra = []) {
  const dir = path.join(root, 'setup', '.backups', new Date().toISOString().replace(/[:.]/g, '-'));
  await fs.mkdir(path.join(dir, 'content'), { recursive: true });
  for (const f of TOUCHED) await fs.copyFile(path.join(root, 'src', 'content', f), path.join(dir, 'content', f));
  if (extra.length) await fs.mkdir(path.join(dir, 'blog'), { recursive: true });
  for (const f of extra) await fs.copyFile(path.join(root, 'content', 'blog', f), path.join(dir, 'blog', f));
  await fs.copyFile(path.join(root, 'site.config.js'), path.join(dir, 'site.config.js'));
  return dir;
}

export async function restoreBackup(root, dir) {
  for (const f of await fs.readdir(path.join(dir, 'content'))) await fs.copyFile(path.join(dir, 'content', f), path.join(root, 'src', 'content', f));
  for (const f of await fs.readdir(path.join(dir, 'blog')).catch(() => [])) await fs.copyFile(path.join(dir, 'blog', f), path.join(root, 'content', 'blog', f));
  await fs.copyFile(path.join(dir, 'site.config.js'), path.join(root, 'site.config.js')).catch(() => {});
}

export async function latestBackup(root) {
  const base = path.join(root, 'setup', '.backups');
  const dirs = (await fs.readdir(base).catch(() => [])).sort();
  return dirs.length ? path.join(base, dirs[dirs.length - 1]) : null;
}

async function verify(root) {
  const bin = (name) => path.join(root, 'node_modules', '.bin', name);
  try {
    await run(process.execPath, [path.join(root, 'tools', 'validate-posts.mjs')], { cwd: root });
    await run(bin('vitest'), ['run', 'tests/content.test.js'], { cwd: root, env: { ...process.env, CI: '1' } });
  } catch (error) {
    const out = `${error.stdout || ''}\n${error.stderr || ''}`;
    const lines = out.split('\n').filter((l) => /✗|×|FAIL|Error|error|expected/i.test(l)).slice(0, 12);
    throw new Error(`The generated content did not pass the checks, so nothing was changed.\n${lines.join('\n') || out.slice(0, 1500)}`);
  }
}

/**
 * Write a draft into src/content/. Options:
 *   removeDemoPosts: move demo blog posts into the backup folder (they link to demo case studies).
 */
/** The identity fields from a draft that are safe to copy into site.config.js (non-empty only). */
export function identityPatch(identity = {}) {
  const patch = {};
  for (const key of ['name', 'shortName', 'initial', 'role', 'tagline', 'description', 'email', 'resumeLabel']) {
    if (typeof identity[key] === 'string' && identity[key].trim()) patch[key] = identity[key].trim();
  }
  if (patch.initial) patch.initial = patch.initial.slice(0, 1).toUpperCase();
  const loc = identity.location || {};
  // Replace the whole location so no demo country code or timezone is left behind.
  if (loc.city || loc.country) patch.location = Object.fromEntries(['city', 'country', 'countryCode', 'timezone'].map((k) => [k, String(loc[k] || '').trim()]));
  // Keep the profiles the material names; blank the rest so no your-handle placeholders survive.
  const social = Object.fromEntries(Object.entries(identity.social || {}).map(([k, v]) => [k, /^https?:\/\//.test(String(v || '')) ? v : '']));
  if (Object.values(social).some(Boolean)) patch.social = social;
  if (patch.email) patch.contactForm = { email: patch.email };
  return patch;
}

export async function applyDraft({ root, draft, site, removeDemoPosts = true }) {
  const contentDir = path.join(root, 'src', 'content');
  const blogDir = path.join(root, 'content', 'blog');
  const posts = (await fs.readdir(blogDir).catch(() => [])).filter((f) => f.endsWith('.mdx'));
  const demoPosts = [];
  for (const f of posts) if ((await fs.readFile(path.join(blogDir, f), 'utf-8')).includes('This is a **demo post**')) demoPosts.push(f);
  const dir = await backup(root, removeDemoPosts ? demoPosts : []);
  const date = draft.createdAt || new Date().toISOString();
  // Case studies must not link to the demo posts this apply deletes.
  const removed = new Set(removeDemoPosts ? demoPosts.map((f) => f.replace(/\.mdx$/, '')) : []);
  const caseStudies = draft.caseStudies.map((cs) => {
    if (!removed.has(cs.page?.relatedPost?.slug)) return cs;
    const { relatedPost: _dropped, ...page } = cs.page;
    return { ...cs, page };
  });
  const src = async (f) => fs.readFile(path.join(contentDir, f), 'utf-8');

  try {
    const write = (f, text) => fs.writeFile(path.join(contentDir, f), text);
    await write('profile.js', moduleSource(`${withoutDemoLine(headerComment(await src('profile.js'))).replace(/\*\/$/, ` * ${stamp(date)}\n */`)}`, draft.profile));
    await write('experience.js', moduleSource(`${withoutDemoLine(headerComment(await src('experience.js'))).replace(/\*\/$/, ` * ${stamp(date)}\n */`)}`, draft.experience));
    await write('projects.js', moduleSource(`${withoutDemoLine(headerComment(await src('projects.js'))).replace(/\*\/$/, ` * ${stamp(date)}\n */`)}`, draft.projects));
    await write('caseStudies.js', `${withoutDemoLine(headerComment(await src('caseStudies.js'))).replace(/\*\/$/, ` * ${stamp(date)}\n */`)}\n\nconst caseStudies = ${toJs(caseStudies)};\n\nexport default caseStudies;\n\nexport const caseStudiesBySlug = Object.fromEntries(caseStudies.map((cs) => [cs.slug, cs]));\n`);
    await write('testimonials.js', `/**\n * testimonials.js: the rotating quotes on Home. Only real recommendations, copied word for word.\n * Empty the array to hide the section. \`link\` is optional (for example a LinkedIn recommendation URL).\n * ${stamp(date)}\n */\nconst testimonials = ${toJs(draft.testimonials)};\n\nexport default testimonials;\n`);
    await write('contact.js', moduleSource(headerComment(await src('contact.js')), { contactPage: draft.pages.contactPage }));
    await write('seo.js', renderSeo(draft.pages));
    let blog = await src('blog.js');
    blog = replaceExport(blog, 'blogPage', draft.pages.blogPage);
    blog = replaceExport(blog, 'authorBio', draft.pages.authorBio);
    await write('blog.js', blog);
    if (site) await fs.writeFile(path.join(root, 'site.config.js'), renderSiteConfig(mergeConfig(site, identityPatch(draft.identity))));
    if (removeDemoPosts) for (const f of demoPosts) await fs.rm(path.join(blogDir, f));
    await verify(root);
  } catch (error) {
    await restoreBackup(root, dir);
    throw error;
  }
  return { backup: path.relative(root, dir), removedPosts: removeDemoPosts ? demoPosts : [] };
}
