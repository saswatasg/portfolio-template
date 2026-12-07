/**
 * Dev-only Vite plugin for first-run setup.
 *
 * - Prints the setup checklist when `npm run dev` starts, and opens /setup in the
 *   browser while required items are missing (set SETUP_OPEN=false to stop that).
 * - Serves the JSON API behind the /setup wizard (/__setup/api/*): reads and writes
 *   site.config.js, .env.local, data-lake/, public/assets/ and src/content/.
 * - Runs the serverless functions in api/ locally, so the contact form and
 *   newsletter work under plain `npm run dev`.
 *
 * Nothing here is part of the production build.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildChecklist, formatChecklist, gatherFacts } from './checks.mjs';
import { readEnvFiles, effectiveEnv, writeEnvLocal, describeEnv, ENV_VARS } from './env.mjs';
import { renderSiteConfig, mergeConfig } from './config-writer.mjs';
import { PROVIDERS, DATA_LAKE_DIR, SUPPORTED_EXT } from './constants.mjs';
import { detectClis } from './ai.mjs';
import { PALETTES } from '../src/lib/palettes.js';

const API = '/__setup/api/';
const MAX_BODY = 40 * 1024 * 1024;

const safeName = (name) => path.basename(String(name || 'file')).replace(/[^\w.\- ]+/g, '_').slice(0, 120);

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(new Error('Upload is too large (40 MB max).')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf-8');
      try { resolve(text ? JSON.parse(text) : {}); } catch { reject(new Error('Invalid JSON body.')); }
    });
    req.on('error', reject);
  });
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

/** Only accept calls from the wizard itself: same machine, same origin, custom header. */
function isTrusted(req) {
  const ip = req.socket?.remoteAddress || '';
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip);
  const origin = req.headers.origin;
  const sameOrigin = !origin || new URL(origin).host === req.headers.host;
  return local && sameOrigin && req.headers['x-portfolio-setup'] === '1';
}

async function loadSiteFresh(root) {
  return (await import(`${pathToFileURL(path.join(root, 'site.config.js')).href}?t=${Date.now()}`)).default;
}

// Vite restarts the dev server (and re-creates this plugin) whenever .env.local
// changes, e.g. when the wizard saves the Resend key. Keep the generation job on
// globalThis so it survives that, and the finished draft on disk so it survives
// a full `npm run dev` restart too.
const store = (globalThis.__portfolioSetup ??= { job: null, draft: undefined, printed: false });
const DRAFT_FILE = path.join('setup', '.cache', 'draft.json');

export default function setupPlugin() {
  let root = process.cwd();
  let server = null;

  const draftPath = () => path.join(root, DRAFT_FILE);
  async function getDraft() {
    if (store.draft === undefined) store.draft = JSON.parse(await fs.readFile(draftPath(), 'utf-8').catch(() => 'null'));
    return store.draft;
  }
  async function setDraft(value) {
    store.draft = value;
    if (value) {
      await fs.mkdir(path.dirname(draftPath()), { recursive: true });
      await fs.writeFile(draftPath(), JSON.stringify(value, null, 2));
    } else {
      await fs.rm(draftPath(), { force: true });
    }
  }

  const load = async (id) => server.ssrLoadModule(id, { fixStacktrace: true });
  // Drafting code loads only when the wizard needs it, never during `vite build`.
  const generator = () => import('./generate.mjs');
  const site = async () => (await load('/site.config.js')).default;

  async function providerState(fresh = false) {
    const found = await detectClis({ fresh });
    return Object.fromEntries(Object.entries(PROVIDERS).map(([id, p]) => [id, { ...p, ...found[id] }]));
  }

  async function state() {
    const [config, env, facts] = await Promise.all([site(), effectiveEnv(root), gatherFacts(root)]);
    const lakeDir = path.join(root, DATA_LAKE_DIR);
    const names = (await fs.readdir(lakeDir).catch(() => [])).filter((f) => !f.startsWith('.') && f !== 'README.md');
    const dataLake = await Promise.all(names.map(async (name) => ({
      name,
      size: (await fs.stat(path.join(lakeDir, name))).size,
      supported: SUPPORTED_EXT.includes(path.extname(name).toLowerCase()),
    })));
    return {
      config,
      env: describeEnv(env),
      checklist: buildChecklist(config, env, facts),
      facts,
      palettes: PALETTES,
      providers: await providerState(),
      dataLake,
      job: store.job && { status: store.job.status, sections: store.job.sections, error: store.job.error, startedAt: store.job.startedAt },
      draft: await getDraft(),
      hasBackup: Boolean(await (await generator()).latestBackup(root)),
    };
  }

  async function writeConfig(patch) {
    const next = mergeConfig(await site(), patch);
    await fs.writeFile(path.join(root, 'site.config.js'), renderSiteConfig(next));
  }

  async function setPortrait(file, name) {
    const profilePath = path.join(root, 'src', 'content', 'profile.js');
    const profile = await fs.readFile(profilePath, 'utf-8');
    const config = await site();
    const next = profile
      .replace(/portrait:\s*(['"])[^'"]*\1/, `portrait: '/assets/${file}'`)
      .replace(/portraitAlt:\s*(['"])(?:\\.|(?!\1).)*\1/, `portraitAlt: 'Photo of ${String(name || config.name).replace(/'/g, "\\'")}'`);
    await fs.writeFile(profilePath, next);
  }

  const routes = {
    'GET state': async () => state(),

    'POST config': async ({ patch }) => { await writeConfig(patch); return state(); },

    'POST env': async ({ updates }) => {
      const clean = Object.fromEntries(Object.entries(updates || {}).filter(([k]) => k in ENV_VARS).map(([k, v]) => [k, String(v ?? '').trim()]));
      await writeEnvLocal(root, clean);
      // IndexNow proves ownership with public/<key>.txt containing the key.
      if (/^[A-Za-z0-9-]{8,128}$/.test(clean.INDEXNOW_KEY || '')) {
        await fs.writeFile(path.join(root, 'public', `${clean.INDEXNOW_KEY}.txt`), clean.INDEXNOW_KEY);
      }
      return state();
    },

    'POST upload': async ({ target, name, data }) => {
      const buffer = Buffer.from(String(data || ''), 'base64');
      if (!buffer.length) throw new Error('Empty file.');
      const ext = path.extname(safeName(name)).toLowerCase();
      if (target === 'data-lake') {
        await fs.mkdir(path.join(root, DATA_LAKE_DIR), { recursive: true });
        await fs.writeFile(path.join(root, DATA_LAKE_DIR, safeName(name)), buffer);
      } else if (target === 'portrait') {
        if (!['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif'].includes(ext)) throw new Error('Use a JPG, PNG, WebP, AVIF or SVG image.');
        const file = `me${ext === '.jpeg' ? '.jpg' : ext}`; // never overwrites the demo portrait.svg
        await fs.writeFile(path.join(root, 'public', 'assets', file), buffer);
        await setPortrait(file);
      } else if (target === 'resume') {
        if (ext !== '.pdf') throw new Error('The resume must be a PDF.');
        await fs.writeFile(path.join(root, 'public', 'assets', 'resume.pdf'), buffer);
        await writeConfig({ resumeUrl: '/assets/resume.pdf' });
      } else {
        throw new Error('Unknown upload target.');
      }
      return state();
    },

    'POST note': async ({ title, text }) => {
      if (!String(text || '').trim()) throw new Error('The note is empty.');
      await fs.mkdir(path.join(root, DATA_LAKE_DIR), { recursive: true });
      const file = `${safeName(title || 'notes').replace(/\.\w+$/, '').replace(/\s+/g, '-').toLowerCase() || 'notes'}-${Date.now()}.md`;
      await fs.writeFile(path.join(root, DATA_LAKE_DIR, file), `# ${title || 'Notes'}\n\n${text}\n`);
      return state();
    },

    'POST delete-file': async ({ name }) => {
      await fs.rm(path.join(root, DATA_LAKE_DIR, safeName(name)), { force: true });
      return state();
    },

    'POST detect-cli': async () => { await providerState(true); return state(); },

    'POST generate': async ({ provider = 'claude', model = '' }) => {
      if (store.job?.status === 'running') throw new Error('A generation is already running.');
      if (!PROVIDERS[provider]) throw new Error('Unknown provider.');
      const cli = (await providerState(true))[provider];
      if (!cli.installed) throw new Error(`${cli.label} is not installed. Run \`${cli.install}\` in a terminal, then ${cli.signIn.toLowerCase()}`);
      const current = { status: 'running', sections: {}, error: null, startedAt: Date.now() };
      store.job = current;
      const { generateDraft } = await generator();
      generateDraft({
        root, load, provider, model: String(model || '').trim(),
        onProgress: (section, status, message) => { current.sections[section] = { status, message }; },
      })
        .then(async (result) => { await setDraft(result); current.status = 'done'; })
        .catch((error) => { current.status = 'error'; current.error = error.message; });
      return state();
    },

    'POST discard-draft': async () => { await setDraft(null); store.job = null; return state(); },

    'POST apply': async ({ removeDemoPosts = true }) => {
      const draft = await getDraft();
      if (!draft) throw new Error('Nothing to apply. Generate a draft first.');
      const { applyDraft } = await generator();
      const result = await applyDraft({ root, draft, site: await site(), removeDemoPosts });
      await setDraft(null);
      store.job = null;
      return { ...(await state()), applied: result };
    },

    'POST undo': async () => {
      const { latestBackup, restoreBackup } = await generator();
      const dir = await latestBackup(root);
      if (!dir) throw new Error('No backup to restore.');
      await restoreBackup(root, dir);
      await fs.rm(dir, { recursive: true, force: true });
      return state();
    },

    'POST test-email': async () => {
      const { resendConfig, sendEmail } = await load('/api/_resend.js');
      const config = resendConfig(await effectiveEnv(root));
      await sendEmail({
        ...config,
        subject: 'Test email from your portfolio setup',
        text: 'Your contact form is connected. Messages from visitors will arrive here.',
        html: '<p style="font-family:sans-serif">Your contact form is connected. Messages from visitors will arrive here.</p>',
      });
      return { ok: true, to: config.to, from: config.from };
    },
  };

  async function apiShim(req, res, next) {
    const match = /^\/api\/([a-z0-9-]+)\/?(?:\?.*)?$/.exec(req.url || '');
    if (!match || match[1].startsWith('_')) return next();
    const file = path.join(root, 'api', `${match[1]}.js`);
    if (!(await fs.stat(file).catch(() => null))) return next();
    try {
      const body = req.method === 'POST' ? await readBody(req) : undefined;
      const handler = (await load(`/api/${match[1]}.js`)).default;
      const shimRes = {
        status(code) { res.statusCode = code; return shimRes; },
        json(data) { send(res, res.statusCode || 200, data); return shimRes; },
        setHeader: (...args) => res.setHeader(...args),
        end: (...args) => res.end(...args),
      };
      req.body = body;
      await handler(req, shimRes);
    } catch (error) {
      send(res, 500, { error: error.message });
    }
  }

  return {
    name: 'portfolio-setup',
    apply: 'serve',

    async config(_config, { command }) {
      if (command !== 'serve') return undefined;
      // Load .env/.env.local into process.env for the api/ handlers (Vite only exposes VITE_ vars).
      for (const [key, value] of Object.entries(await readEnvFiles(root))) if (!(key in process.env)) process.env[key] = value;
      if (process.env.CI || process.env.SETUP_OPEN === 'false') return undefined;
      try {
        const checklist = buildChecklist(await loadSiteFresh(root), await effectiveEnv(root), await gatherFacts(root));
        if (checklist.missingRequired > 0) return { server: { open: '/setup' } };
      } catch {
        // A broken config shows up as a normal Vite error instead.
      }
      return undefined;
    },

    configResolved(config) {
      root = config.root;
    },

    configureServer(devServer) {
      server = devServer;

      devServer.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith(API)) return apiShim(req, res, next);
        const key = `${req.method} ${req.url.slice(API.length).split('?')[0]}`;
        const route = routes[key];
        if (!route) return send(res, 404, { error: 'Unknown setup endpoint.' });
        if (!isTrusted(req)) return send(res, 403, { error: 'The setup API only answers the local wizard.' });
        try {
          const body = req.method === 'POST' ? await readBody(req) : {};
          send(res, 200, await route(body));
        } catch (error) {
          send(res, 400, { error: error.message });
        }
      });

      devServer.httpServer?.once('listening', async () => {
        try {
          const address = devServer.httpServer.address();
          const port = typeof address === 'object' && address ? address.port : 3000;
          const checklist = buildChecklist(await site(), await effectiveEnv(root), await gatherFacts(root));
          // Full checklist once per `npm run dev`; one line after the restarts that saving settings causes.
          const left = checklist.missingRequired + checklist.missingRecommended;
          // eslint-disable-next-line no-console
          console.log(store.printed
            ? `  Setup: ${checklist.missingRequired} needed, ${checklist.missingRecommended} recommended left${left ? ` → http://localhost:${port}/setup` : ''}`
            : formatChecklist(checklist, `http://localhost:${port}/setup`));
          store.printed = true;
        } catch {
          // Never block the dev server on the checklist.
        }
      });
    },
  };
}
