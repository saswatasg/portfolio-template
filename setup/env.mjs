/**
 * Reads and writes .env.local, where the setup wizard keeps API keys and secrets.
 * .env.local is gitignored (see .gitignore), so keys never reach your repository.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';

export const ENV_FILE = '.env.local';

/**
 * Every variable the template understands. `secret` values are never sent to the
 * browser: the wizard only learns whether they are set.
 */
export const ENV_VARS = {
  ANTHROPIC_API_KEY: { secret: true, group: 'ai', help: 'Optional if you ran `ant auth login`. Otherwise a Claude API key (console.anthropic.com), used to draft content from your files.' },
  OPENAI_API_KEY: { secret: true, group: 'ai', help: 'OpenAI API key, if you prefer GPT (platform.openai.com).' },
  RESEND_API_KEY: { secret: true, group: 'email', help: 'Resend API key for contact-form emails (resend.com → API Keys).' },
  CONTACT_FROM_EMAIL: { secret: false, group: 'email', help: "Sender address on a domain you verified in Resend, e.g. 'Portfolio <hello@yourdomain.com>'." },
  CONTACT_TO_EMAIL: { secret: false, group: 'email', help: 'Where contact messages go. Defaults to contactForm.email in site.config.js.' },
  VITE_SUPABASE_URL: { secret: false, group: 'supabase', help: 'Supabase project URL, to also store contact messages.' },
  VITE_SUPABASE_ANON_KEY: { secret: true, group: 'supabase', help: 'Supabase anon key (public, protected by row-level security).' },
  SUPABASE_URL: { secret: false, group: 'newsletter', help: 'Supabase project URL for newsletter sign-ups (server).' },
  SUPABASE_ANON_KEY: { secret: true, group: 'newsletter', help: 'Supabase anon key for newsletter sign-ups (server).' },
  INDEXNOW_KEY: { secret: true, group: 'seo', help: 'IndexNow key; also add public/<key>.txt containing it.' },
};

function parse(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m) continue;
    let value = m[2];
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    out[m[1]] = value;
  }
  return out;
}

const quote = (value) => (/[\s#'"=]/.test(value) ? JSON.stringify(value) : value);

/** Values from .env and .env.local (later files win), without touching process.env. */
export async function readEnvFiles(root) {
  let merged = {};
  for (const name of ['.env', ENV_FILE]) {
    const text = await fs.readFile(path.join(root, name), 'utf-8').catch(() => '');
    merged = { ...merged, ...parse(text) };
  }
  return merged;
}

/** process.env wins over files, matching how Vite and Vercel resolve variables. */
export async function effectiveEnv(root) {
  return { ...(await readEnvFiles(root)), ...pick(process.env) };
}

function pick(env) {
  return Object.fromEntries(Object.keys(ENV_VARS).filter((k) => env[k]).map((k) => [k, env[k]]));
}

/**
 * Update .env.local in place: changes existing lines, appends new ones, keeps
 * comments and unknown variables. An empty string removes the variable.
 */
export async function writeEnvLocal(root, updates) {
  const file = path.join(root, ENV_FILE);
  const text = await fs.readFile(file, 'utf-8').catch(() => '# Local secrets for this site. Gitignored: never commit this file.\n');
  const lines = text.split(/\r?\n/);
  const remaining = { ...updates };
  const next = [];
  for (const line of lines) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line);
    if (m && m[1] in remaining) {
      const value = remaining[m[1]];
      delete remaining[m[1]];
      if (value) next.push(`${m[1]}=${quote(value)}`);
      continue;
    }
    next.push(line);
  }
  while (next.length && next[next.length - 1] === '') next.pop();
  for (const [key, value] of Object.entries(remaining)) if (value) next.push(`${key}=${quote(value)}`);
  await fs.writeFile(file, `${next.join('\n')}\n`, { mode: 0o600 });
  // `mode` only applies when the file is created; tighten an existing file too.
  await fs.chmod(file, 0o600).catch(() => {});
  // Make new values visible to the dev server's /api handlers immediately.
  for (const [key, value] of Object.entries(updates)) {
    if (value) process.env[key] = value;
    else delete process.env[key];
  }
}

/** For the browser: which variables are set, plus non-secret values. */
export function describeEnv(env) {
  return Object.fromEntries(
    Object.entries(ENV_VARS).map(([key, meta]) => [
      key,
      { set: Boolean(env[key]), value: meta.secret ? '' : env[key] || '', secret: meta.secret, group: meta.group, help: meta.help },
    ]),
  );
}
