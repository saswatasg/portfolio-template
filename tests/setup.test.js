/**
 * The setup wizard's file writers and checks. These run against temp folders
 * and in-memory data, never against your real site.config.js or .env.local.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import site from '../site.config.js';
import { renderSiteConfig, mergeConfig } from '../setup/config-writer.mjs';
import { toJs } from '../setup/serialize.mjs';
import { buildChecklist } from '../setup/checks.mjs';
import { readEnvFiles, writeEnvLocal, describeEnv } from '../setup/env.mjs';
import { identityPatch, replaceExport, normaliseDraft } from '../setup/generate.mjs';
import { checkBookingUrl, checkSiteUrl } from '../src/setup/api.js';

const tmp = () => fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-setup-'));
const importFresh = (file) => import(`${pathToFileURL(file).href}?t=${Date.now()}`);

const demoFacts = { demoContentFiles: ['profile.js'], demoPosts: ['a.mdx'], postCount: 1, portraitIsDemo: true, resumeIsDemo: true, dataLakeFiles: 0, publicFiles: [] };
const doneFacts = { demoContentFiles: [], demoPosts: [], postCount: 0, portraitIsDemo: false, resumeIsDemo: false, dataLakeFiles: 0, publicFiles: [] };

describe('site.config.js writer', () => {
  it('round-trips the current config without losing anything', async () => {
    const dir = await tmp();
    const file = path.join(dir, 'site.config.mjs');
    await fs.writeFile(file, renderSiteConfig(site));
    expect((await importFresh(file)).default).toEqual(site);
  });

  it('writes strings with quotes and newlines as valid JavaScript', async () => {
    const value = { a: "It's here", b: 'Say "hi"', c: `both ' and "`, d: 'line\nbreak', e: 'back\\slash' };
    const dir = await tmp();
    const file = path.join(dir, 'v.mjs');
    await fs.writeFile(file, `export default ${toJs(value)};\n`);
    expect((await importFresh(file)).default).toEqual(value);
  });

  it('deep-merges patches and replaces arrays', () => {
    const merged = mergeConfig({ a: { b: 1, c: 2 }, list: [1, 2] }, { a: { c: 3 }, list: [9] });
    expect(merged).toEqual({ a: { b: 1, c: 3 }, list: [9] });
  });
});

describe('setup checklist', () => {
  it('flags the demo identity, domain, email and contact delivery as needed', () => {
    const { items, missingRequired } = buildChecklist(site, {}, demoFacts);
    expect(missingRequired).toBe(4);
    expect(items.filter((i) => i.level === 'required' && !i.done).map((i) => i.id)).toEqual(['identity', 'url', 'email', 'contact-delivery']);
  });

  it('asks for a palette until one is chosen', () => {
    const palette = (theme) => buildChecklist({ ...site, theme }, {}, demoFacts).items.find((i) => i.id === 'palette');
    expect(palette({ palette: '', accent: '' }).done).toBe(false);
    expect(palette({ palette: 'forest', accent: '' }).done).toBe(true);
  });

  it('is complete for a filled-in config', () => {
    const mine = mergeConfig(site, {
      name: 'Jordan Rivers', url: 'https://jordan.dev', email: 'hi@jordan.dev', bookingUrl: 'https://cal.com/jordan',
      contactForm: { provider: 'resend', email: 'hi@jordan.dev' },
      social: { linkedin: 'https://www.linkedin.com/in/jordan', github: '', x: '', instagram: '' },
      theme: { palette: 'ocean', accent: '' },
    });
    const { missingRequired, missingRecommended } = buildChecklist(mine, { RESEND_API_KEY: 're_test' }, doneFacts);
    expect(missingRequired).toBe(0);
    expect(missingRecommended).toBe(0);
  });

  it('does not count Resend as done when messages would go to example.com', () => {
    const item = buildChecklist(mergeConfig(site, { contactForm: { provider: 'resend' } }), { RESEND_API_KEY: 're_test' }, demoFacts).items.find((i) => i.id === 'contact-delivery');
    expect(item.done).toBe(false);
  });
});

describe('.env.local writer', () => {
  const touched = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL'];
  const saved = Object.fromEntries(touched.map((k) => [k, process.env[k]]));
  afterEach(() => { for (const k of touched) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });

  it('updates keys in place, keeps comments and other lines, and is private to the owner', async () => {
    const dir = await tmp();
    await fs.writeFile(path.join(dir, '.env.local'), '# mine\nOTHER=1\nRESEND_API_KEY=old\n');
    await writeEnvLocal(dir, { RESEND_API_KEY: 're_new', CONTACT_TO_EMAIL: 'me@x.dev' });
    const text = await fs.readFile(path.join(dir, '.env.local'), 'utf-8');
    expect(text).toContain('# mine');
    expect(text).toContain('OTHER=1');
    expect(text.match(/RESEND_API_KEY=/g)).toHaveLength(1);
    expect((await readEnvFiles(dir)).RESEND_API_KEY).toBe('re_new');
    if (process.platform !== 'win32') expect((await fs.stat(path.join(dir, '.env.local'))).mode & 0o077).toBe(0);
  });

  it('never returns secret values to the browser', () => {
    const described = describeEnv({ RESEND_API_KEY: 're_secret', CONTACT_TO_EMAIL: 'me@x.dev' });
    expect(described.RESEND_API_KEY).toMatchObject({ set: true, value: '' });
    expect(described.CONTACT_TO_EMAIL).toMatchObject({ set: true, value: 'me@x.dev' });
    expect(JSON.stringify(described)).not.toContain('re_secret');
  });
});

describe('AI draft helpers', () => {
  it('copies only non-empty identity fields and blanks unknown socials', () => {
    const patch = identityPatch({
      name: 'Jordan Rivers', initial: 'j', role: '', email: 'hi@jordan.dev',
      location: { city: 'Pune', country: 'India' },
      social: { linkedin: 'https://www.linkedin.com/in/jordan', github: '', x: 'not a url' },
    });
    expect(patch).toEqual({
      name: 'Jordan Rivers', initial: 'J', email: 'hi@jordan.dev',
      location: { city: 'Pune', country: 'India', countryCode: '', timezone: '' },
      social: { linkedin: 'https://www.linkedin.com/in/jordan', github: '', x: '' },
      contactForm: { email: 'hi@jordan.dev' },
    });
  });

  it('keeps only case studies with a real number and only links that resolve', () => {
    const ctx = {
      enums: { cardThemes: ['white'], shadows: ['ink'], blockBg: ['white'], tileTones: ['white'], badges: ['white'], icons: ['sparkles'], blockTypes: ['text'] },
      postSlugs: [],
      current: { profile: { hero: { portrait: '/assets/me.jpg', portraitAlt: 'Me' } }, pages: { seo: { about: 'About' }, contactPage: {}, blogPage: {}, authorBio: {} } },
    };
    const draft = normaliseDraft({
      caseStudies: [
        { title: 'Real', slug: 'real', stats: [{ value: '-27%', label: 'churn' }], page: { sections: [{ label: 'A', blocks: [{ type: 'text', text: 'x' }, { type: 'bogus' }] }] } },
        { title: 'No numbers', stats: [], page: { sections: [] } },
      ],
      projects: { companies: [{ id: 'acme', name: 'Acme', badge: 'purple' }], productWork: [{ title: 'Thing', company: 'acme', caseStudy: 'missing' }] },
      experience: { roles: [{ title: 'PM', caseStudies: ['real', 'missing'] }] },
      testimonials: [{ name: 'Sam', text: 'Great.' }, { name: '', text: 'No name' }],
    }, ctx);
    expect(draft.caseStudies.map((c) => c.slug)).toEqual(['real']);
    expect(draft.caseStudies[0].page.sections[0].blocks).toHaveLength(1);
    expect(draft.projects.companies[0].badge).toBe('white');
    expect(draft.projects.productWork[0].caseStudy).toBeUndefined();
    expect(draft.experience.roles[0].caseStudies).toEqual(['real']);
    expect(draft.profile.hero.portrait).toBe('/assets/me.jpg');
    expect(draft.testimonials).toHaveLength(1);
  });

  it('replaces one export and leaves the rest of the file alone', () => {
    const src = "// keep\nexport const a = { s: 'x; }', n: 1 };\nexport const b = 2;\n";
    const out = replaceExport(src, 'a', { s: 'new' });
    expect(out).toContain('// keep');
    expect(out).toContain('export const b = 2;');
    expect(out).toContain("export const a = { s: 'new' };");
  });
});

describe('wizard input checks', () => {
  it('accepts Google, Calendly and Cal.com booking links and warns about others', () => {
    expect(checkBookingUrl('https://calendar.app.google/AbC123')).toEqual({ ok: true });
    expect(checkBookingUrl('https://calendly.com/me/30min')).toEqual({ ok: true });
    expect(checkBookingUrl('https://zcal.co/me').warning).toMatch(/frame-src/);
    expect(checkBookingUrl('calendar.app.google/x').ok).toBe(false);
  });

  it('wants a real https origin for the site URL', () => {
    expect(checkSiteUrl('https://www.jordan.dev').ok).toBe(true);
    expect(checkSiteUrl('https://www.example.com').ok).toBe(false);
    expect(checkSiteUrl('http://jordan.dev').ok).toBe(false);
    expect(checkSiteUrl('https://jordan.dev/blog').ok).toBe(false);
  });
});

describe('drafting through the local CLI', () => {
  it('reads PDFs and notes from the data lake as text', async () => {
    const { loadMaterials } = await import('../setup/ai.mjs');
    const dir = await tmp();
    await fs.mkdir(path.join(dir, 'data-lake'));
    await fs.copyFile(path.join(process.cwd(), 'public', 'assets', 'resume.pdf'), path.join(dir, 'data-lake', 'resume.pdf'));
    await fs.writeFile(path.join(dir, 'data-lake', 'notes.md'), 'Cut load time by 40%.');
    await fs.writeFile(path.join(dir, 'data-lake', 'deck.key'), 'binary');
    const m = await loadMaterials(dir);
    expect(m.text).toContain('Product Manager');
    expect(m.text).toContain('Cut load time by 40%.');
    expect(m.skipped.join()).toContain('deck.key');
  });

  it.skipIf(process.platform === 'win32')('runs Claude Code read-only and parses its JSON reply, with no API key', async () => {
    const { generateJson } = await import('../setup/ai.mjs');
    const dir = await tmp();
    const stub = path.join(dir, 'claude');
    const log = path.join(dir, 'args.json');
    await fs.writeFile(stub, `#!/usr/bin/env node
let input = ''; process.stdin.on('data', (d) => { input += d; });
process.stdin.on('end', () => {
  require('fs').writeFileSync(${JSON.stringify(log)}, JSON.stringify({ args: process.argv.slice(2), input }));
  process.stdout.write(JSON.stringify({ result: 'Sure:\\n\`\`\`json\\n{"identity":{"name":"Jo"}}\\n\`\`\`' }));
});`, { mode: 0o755 });
    process.env.CLAUDE_BIN = stub;
    try {
      const out = await generateJson({ provider: 'claude', model: 'sonnet', system: 'SYS', materials: { text: 'FACTS', images: [] }, task: 'TASK', root: dir });
      expect(out).toEqual({ identity: { name: 'Jo' } });
      const { args, input } = JSON.parse(await fs.readFile(log, 'utf-8'));
      expect(args).toEqual(expect.arrayContaining(['-p', '--output-format', 'json', '--disallowedTools', '*', '--model', 'sonnet']));
      expect(input).toContain('FACTS');
      expect(input).toContain('TASK');
    } finally {
      delete process.env.CLAUDE_BIN;
    }
  });
});
