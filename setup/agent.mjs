#!/usr/bin/env node
/**
 * The setup commands an AI coding agent (Claude Code, Codex) uses while it
 * follows AGENTS.md. Every command is non-interactive, prints plain text or
 * JSON, and writes files the same way the /setup wizard does: with backups,
 * validation and rollback, and with secrets kept in .env.local only.
 *
 *   node setup/agent.mjs status                    what is still demo or missing (JSON)
 *   node setup/agent.mjs add-material <path...>    copy files or folders into data-lake/
 *   node setup/agent.mjs materials                 extract all text from data-lake/ (PDFs too)
 *   node setup/agent.mjs brief                     the exact content schema to write (Markdown)
 *   node setup/agent.mjs apply <draft.json> [--keep-demo-posts] [--dry-run]
 *   node setup/agent.mjs undo                      restore the files from before the last apply
 *   node setup/agent.mjs config '<json patch>'     merge into site.config.js (or JSON on stdin)
 *   node setup/agent.mjs env < lines               KEY=VALUE lines on stdin → .env.local
 *   node setup/agent.mjs photo <image>             set the home-page photo
 *   node setup/agent.mjs resume <pdf>              set the downloadable resume
 *   node setup/agent.mjs test-email                send a test email through Resend
 *   node setup/agent.mjs push-env                  copy the keys in .env.local to the linked Vercel project
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildChecklist, gatherFacts } from './checks.mjs';
import { effectiveEnv, describeEnv, writeEnvLocal, readEnvFiles, ENV_VARS } from './env.mjs';
import { renderSiteConfig, mergeConfig } from './config-writer.mjs';
import { DATA_LAKE_DIR, SUPPORTED_EXT } from './constants.mjs';
import { savePortrait, saveResume, saveIndexNowKey } from './files.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cacheDir = path.join(root, 'setup', '.cache');
const [command, ...args] = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const params = args.filter((a) => !a.startsWith('--'));

// Content modules import .jsx and the @ alias, so they load through Vite.
let vite;
async function load(id) {
  if (!vite) {
    const { createServer } = await import('vite');
    vite = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      appType: 'custom',
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true, include: [] },
      resolve: { alias: { '@site': path.join(root, 'site.config.js'), '@': path.join(root, 'src') } },
    });
  }
  return vite.ssrLoadModule(id);
}
const site = async () => (await load('/site.config.js')).default;
const generator = () => import('./generate.mjs');

async function readStdin() {
  if (process.stdin.isTTY) return '';
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  return text;
}

const print = (value) => console.log(typeof value === 'string' ? value : JSON.stringify(value, null, 2));
const writeConfig = async (patch) => fs.writeFile(path.join(root, 'site.config.js'), renderSiteConfig(mergeConfig(await site(), patch)));

async function copyInto(dir, source, out) {
  const stat = await fs.stat(source);
  if (stat.isDirectory()) {
    for (const name of await fs.readdir(source)) if (!name.startsWith('.')) await copyInto(dir, path.join(source, name), out);
    return;
  }
  const ext = path.extname(source).toLowerCase();
  if (!SUPPORTED_EXT.includes(ext)) { out.skipped.push(`${source} (unsupported type; export it as PDF or text)`); return; }
  const name = path.basename(source).replace(/[^\w.\- ]+/g, '_');
  await fs.copyFile(source, path.join(dir, name));
  out.copied.push(name);
}

const commands = {
  async status() {
    const [config, env, facts] = await Promise.all([site(), effectiveEnv(root), gatherFacts(root)]);
    const { PALETTES } = await import('../src/lib/palettes.js');
    const checklist = buildChecklist(config, env, facts);
    print({
      node: process.version,
      todo: checklist.items.filter((i) => !i.done && i.level !== 'optional').map(({ id, level, title, detail }) => ({ id, level, title, detail })),
      done: checklist.items.filter((i) => i.done).map((i) => i.id),
      env: Object.fromEntries(Object.entries(describeEnv(env)).map(([k, v]) => [k, v.set ? 'set' : 'missing'])),
      dataLake: facts.dataLakeFiles,
      palettes: Object.fromEntries(Object.entries(PALETTES).map(([id, p]) => [id, p.description])),
      config: { name: config.name, url: config.url, email: config.email, bookingUrl: config.bookingUrl, contactForm: config.contactForm, theme: config.theme, features: config.features },
    });
  },

  async 'add-material'() {
    if (!params.length) throw new Error('Usage: add-material <file or folder> [...]');
    const dir = path.join(root, DATA_LAKE_DIR);
    await fs.mkdir(dir, { recursive: true });
    const out = { copied: [], skipped: [] };
    for (const p of params) await copyInto(dir, path.resolve(p), out);
    print(out);
  },

  async materials() {
    const { loadMaterials } = await import('./ai.mjs');
    const m = await loadMaterials(root);
    await fs.mkdir(cacheDir, { recursive: true });
    const file = path.join(cacheDir, 'materials.md');
    await fs.writeFile(file, m.text);
    print({ textFile: path.relative(root, file), characters: m.text.length, images: m.images.map((i) => path.relative(root, i)), skipped: m.skipped });
  },

  async brief() {
    const { SYSTEM, SECTION_TITLES, buildTask, loadContext } = await generator();
    const ctx = await loadContext(root, load);
    const sections = Object.keys(SECTION_TITLES).map((s) => buildTask(s, ctx));
    const text = [
      '# Content brief',
      'Write ONE JSON file with these top-level keys, each holding what its task below asks for:',
      '`identity`, `caseStudies`, `projects` ({ companies, productWork, openSourceProjects }), `profile`, `experience`, `testimonials` (array), `pages`.',
      'Write caseStudies and projects first, then link to their real slugs and company ids from the other sections. Then run `node setup/agent.mjs apply <file>`.',
      '## Rules', SYSTEM.replace(/- Reply with one JSON object and nothing else\.\n?/, '').replace(/^You turn/, 'You are turning'),
      ...sections,
    ].join('\n\n');
    await fs.mkdir(cacheDir, { recursive: true });
    const file = path.join(cacheDir, 'brief.md');
    await fs.writeFile(file, text);
    print({ briefFile: path.relative(root, file), characters: text.length, next: 'Read the whole brief file, then write setup/.cache/draft-agent.json.' });
  },

  async apply() {
    if (!params[0]) throw new Error('Usage: apply <draft.json> [--keep-demo-posts] [--dry-run]');
    const raw = JSON.parse(await fs.readFile(path.resolve(params[0]), 'utf-8'));
    const { normaliseDraft, loadContext, applyDraft } = await generator();
    const ctx = await loadContext(root, load);
    const draft = { createdAt: new Date().toISOString(), ...normaliseDraft(raw, ctx) };
    const dropped = (raw.caseStudies || []).length - draft.caseStudies.length;
    const summary = {
      name: draft.identity.name || '(none)',
      caseStudies: draft.caseStudies.map((cs) => cs.slug),
      droppedCaseStudies: dropped ? `${dropped} dropped: each case study needs a page and at least one stat with a value and label` : 0,
      companies: draft.projects.companies.map((c) => c.id),
      productWork: draft.projects.productWork.length,
      roles: (draft.experience.roles || []).length,
      testimonials: draft.testimonials.length,
    };
    if (flags.has('--dry-run')) { print({ dryRun: true, ...summary }); return; }
    const result = await applyDraft({ root, draft, site: await site(), removeDemoPosts: !flags.has('--keep-demo-posts') });
    print({ applied: true, ...summary, ...result, undo: 'node setup/agent.mjs undo' });
  },

  async undo() {
    const { latestBackup, restoreBackup } = await generator();
    const dir = await latestBackup(root);
    if (!dir) throw new Error('No backup to restore.');
    await restoreBackup(root, dir);
    await fs.rm(dir, { recursive: true, force: true });
    print({ restored: path.relative(root, dir) });
  },

  async config() {
    const text = params[0] || (await readStdin());
    if (!text.trim()) throw new Error("Usage: config '<json patch>' (or JSON on stdin)");
    const patch = JSON.parse(text);
    if (patch.contactForm?.provider && !['resend', 'formsubmit', 'demo'].includes(patch.contactForm.provider)) throw new Error('contactForm.provider must be resend, formsubmit or demo.');
    await writeConfig(patch);
    print({ updated: Object.keys(patch) });
  },

  async env() {
    // Values come on stdin so secrets never appear in the command line or shell history.
    const updates = {};
    for (const line of (await readStdin()).split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (!m) continue;
      if (!(m[1] in ENV_VARS)) throw new Error(`Unknown variable ${m[1]}. Known: ${Object.keys(ENV_VARS).join(', ')}`);
      updates[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
    if (!Object.keys(updates).length) throw new Error('Pass KEY=VALUE lines on stdin.');
    await writeEnvLocal(root, updates);
    const indexNow = await saveIndexNowKey(root, updates.INDEXNOW_KEY);
    print({ saved: Object.keys(updates), file: '.env.local (gitignored, readable only by you)', ...(indexNow ? { indexNowFile: indexNow } : {}) });
  },

  async photo() {
    if (!params[0]) throw new Error('Usage: photo <image>');
    const file = await savePortrait(root, await fs.readFile(path.resolve(params[0])), path.extname(params[0]), (await site()).name);
    print({ saved: file });
  },

  async resume() {
    if (!params[0]) throw new Error('Usage: resume <pdf>');
    const file = await saveResume(root, await fs.readFile(path.resolve(params[0])));
    await writeConfig({ resumeUrl: '/assets/resume.pdf' });
    print({ saved: file });
  },

  async 'test-email'() {
    const { resendConfig, sendEmail } = await load('/api/_resend.js');
    const config = resendConfig(await effectiveEnv(root));
    await sendEmail({
      ...config,
      subject: 'Test email from your portfolio setup',
      text: 'Your contact form is connected. Messages from visitors will arrive here.',
      html: '<p style="font-family:sans-serif">Your contact form is connected. Messages from visitors will arrive here.</p>',
    });
    print({ sent: true, to: config.to, from: config.from });
  },

  // Values go to the Vercel CLI on stdin, never on the command line or in the agent's output.
  async 'push-env'() {
    if (!(await fs.stat(path.join(root, '.vercel', 'project.json')).catch(() => null))) {
      throw new Error('This folder is not linked to a Vercel project yet. Run `npx vercel@latest link --yes` first.');
    }
    const env = await readEnvFiles(root);
    const keys = Object.keys(ENV_VARS).filter((k) => env[k]);
    if (!keys.length) { print({ pushed: [], note: 'Nothing in .env.local to copy.' }); return; }
    const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
    const vercel = (cliArgs, input) => spawnSync(npx, ['--yes', 'vercel@latest', ...cliArgs], { cwd: root, input, encoding: 'utf-8', shell: process.platform === 'win32' });
    const pushed = [];
    const failed = [];
    for (const key of keys) {
      vercel(['env', 'rm', key, 'production', '--yes']); // replace an older value; fails harmlessly if absent
      const out = vercel(['env', 'add', key, 'production'], env[key]);
      if (out.status === 0) pushed.push(key);
      else failed.push(`${key}: ${String(out.stderr || out.stdout).trim().split('\n').pop()}`);
    }
    print({ pushed, failed, next: failed.length ? 'Fix the errors above and run push-env again.' : 'Deploy again so the live site picks them up: npx vercel@latest deploy --prod --yes' });
    if (failed.length) process.exitCode = 1;
  },
};

const run = commands[command];
if (!run) {
  console.log((await fs.readFile(fileURLToPath(import.meta.url), 'utf-8')).match(/\/\*\*[\s\S]*?\*\//)[0]);
  process.exit(command ? 1 : 0);
}
try {
  await run();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
} finally {
  await vite?.close().catch(() => {});
}
// Vite can leave handles open (esbuild, watchers); exit explicitly.
process.exit(process.exitCode ?? 0);
