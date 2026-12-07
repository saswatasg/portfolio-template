/**
 * Drafting runs through the AI coding CLI already on your machine: Claude Code
 * (`claude -p`) or Codex (`codex exec`). Whatever account the CLI is signed in
 * with is what it uses, so the wizard never asks for an API key.
 *
 * The data lake is turned into plain text here (PDFs through pdf.js) and piped
 * to the CLI on stdin. Images are handed over as file paths. Tools are switched
 * off or limited to reading, so the CLI only reads and answers; it never edits
 * your project. The wizard writes the files itself after you review the draft.
 */
import { promises as fs, constants as fsc } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { PROVIDERS, DATA_LAKE_DIR, SUPPORTED_EXT, TEXT_EXT, IMAGE_EXT } from './constants.mjs';

export { PROVIDERS, DATA_LAKE_DIR, SUPPORTED_EXT };

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_TEXT_CHARS = 1_500_000;
const TIMEOUT_MS = 20 * 60 * 1000;

const stripHtml = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// ── Finding the CLIs ─────────────────────────────────────────────────────────

const EXTRA_DIRS = [
  path.join(os.homedir(), '.local', 'bin'),
  path.join(os.homedir(), '.claude', 'local'),
  path.join(os.homedir(), '.npm-global', 'bin'),
  path.join(os.homedir(), '.bun', 'bin'),
  path.join(os.homedir(), '.volta', 'bin'),
  '/opt/homebrew/bin',
  '/usr/local/bin',
];

async function findBin(provider) {
  const p = PROVIDERS[provider];
  if (process.env[p.binEnv]) return process.env[p.binEnv];
  const names = process.platform === 'win32' ? [`${p.bin}.cmd`, `${p.bin}.exe`, p.bin] : [p.bin];
  const dirs = [...(process.env.PATH || '').split(path.delimiter), ...EXTRA_DIRS].filter(Boolean);
  for (const dir of dirs) {
    for (const name of names) {
      const file = path.join(dir, name);
      if (await fs.access(file, fsc.X_OK).then(() => true, () => false)) return file;
    }
  }
  return null;
}

function run(bin, args, { input = '', cwd, timeout = TIMEOUT_MS } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { cwd, env: process.env, shell: process.platform === 'win32', windowsHide: true });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error('The CLI took longer than 20 minutes and was stopped.')); }, timeout);
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (error) => { clearTimeout(timer); reject(error); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
    child.stdin.on('error', () => {}); // the CLI may exit before reading everything
    child.stdin.end(input);
  });
}

let detected = null;
/** Which CLIs are installed, with their versions. Cached for 30 s (the wizard polls). */
export async function detectClis({ fresh = false } = {}) {
  if (!fresh && detected && Date.now() - detected.at < 30_000) return detected.result;
  const result = {};
  for (const id of Object.keys(PROVIDERS)) {
    const bin = await findBin(id);
    let version = '';
    if (bin) {
      const out = await run(bin, ['--version'], { timeout: 15_000 }).catch(() => null);
      version = out?.code === 0 ? out.stdout.trim().split('\n')[0] : '';
    }
    result[id] = { installed: Boolean(bin && version), path: bin || '', version };
  }
  detected = { at: Date.now(), result };
  return result;
}

// ── Reading the data lake ────────────────────────────────────────────────────

async function pdfText(buffer) {
  // pdf.js warns about canvas features it does not need for text; keep the dev console clean.
  const { warn, log } = console;
  console.warn = () => {};
  console.log = () => {};
  try {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer), isEvalSupported: false, verbosity: 0 }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i += 1) {
      const content = await (await doc.getPage(i)).getTextContent();
      pages.push(content.items.map((it) => it.str + (it.hasEOL ? '\n' : ' ')).join(''));
    }
    await doc.destroy();
    return pages.join('\n\n').replace(/[ \t]+\n/g, '\n').trim();
  } finally {
    console.warn = warn;
    console.log = log;
  }
}

/** Everything in data-lake/: text (PDFs extracted), image paths, and what was skipped. */
export async function loadMaterials(root) {
  const dir = path.join(root, DATA_LAKE_DIR);
  const names = (await fs.readdir(dir).catch(() => [])).filter((f) => !f.startsWith('.') && f !== 'README.md').sort();
  const texts = [];
  const images = [];
  const skipped = [];
  for (const name of names) {
    const ext = path.extname(name).toLowerCase();
    const file = path.join(dir, name);
    const stat = await fs.stat(file);
    if (!stat.isFile()) continue;
    if (stat.size > MAX_FILE_BYTES) { skipped.push(`${name} (over 25 MB)`); continue; }
    try {
      if (ext === '.pdf') {
        const text = await pdfText(await fs.readFile(file));
        if (text.length < 40) skipped.push(`${name} (no text layer; looks scanned. Export it with selectable text, or add it as images)`);
        else texts.push({ name, text });
      } else if (IMAGE_EXT[ext]) {
        images.push(file);
      } else if (TEXT_EXT.has(ext)) {
        let text = await fs.readFile(file, 'utf-8');
        if (ext === '.html' || ext === '.htm') text = stripHtml(text);
        texts.push({ name, text });
      } else {
        skipped.push(`${name} (unsupported type; export it as PDF or text)`);
      }
    } catch (error) {
      skipped.push(`${name} (could not be read: ${error.message})`);
    }
  }
  const chars = texts.reduce((n, t) => n + t.text.length, 0);
  if (chars > MAX_TEXT_CHARS) {
    throw new Error(`Your files add up to ${Math.round(chars / 1000)}k characters of text, more than fits in one request. Remove some files from data-lake/ and try again.`);
  }
  const text = texts.map((t) => `<file name="${t.name}">\n${t.text}\n</file>`).join('\n\n');
  return { text, images, skipped, count: texts.length + images.length };
}

// ── Calling the CLIs ─────────────────────────────────────────────────────────

/** Pull the first JSON object out of a reply (tolerates code fences and chatter). */
export function parseJsonReply(text) {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('The model did not return JSON.');
  return JSON.parse(candidate.slice(start, end + 1));
}

const SIGN_IN_HINT = /log ?in|sign ?in|authenticat|unauthori[sz]ed|401|credentials|api key/i;

function cliError(provider, output) {
  const p = PROVIDERS[provider];
  const text = String(output || '').trim().split('\n').slice(-6).join('\n');
  if (SIGN_IN_HINT.test(text)) return `${p.label} is not signed in. ${p.signIn} Then try again.\n${text}`;
  return `${p.label} failed:\n${text || 'no output'}`;
}

function buildInput({ system, materials, task, imageNote }) {
  return [
    system,
    '<materials>',
    materials.text || '(no text files)',
    '</materials>',
    imageNote,
    '<task>',
    task,
    '</task>',
    'Reply with the JSON object only.',
  ].filter(Boolean).join('\n\n');
}

async function callClaude({ bin, model, system, materials, task, root }) {
  const hasImages = materials.images.length > 0;
  const imageNote = hasImages ? `Also read these image files from the person's data lake with the Read tool before answering:\n${materials.images.join('\n')}` : '';
  const args = [
    '-p', 'Follow the <task> in the input, using only the <materials>. Reply with one JSON object and nothing else.',
    '--output-format', 'json',
    '--no-session-persistence',
    '--append-system-prompt', system,
    // Read-only: no tools at all, or just Read for the images.
    ...(hasImages ? ['--allowedTools', 'Read', '--max-turns', '20'] : ['--disallowedTools', '*', '--max-turns', '2']),
    ...(model ? ['--model', model] : []),
  ];
  const { code, stdout, stderr } = await run(bin, args, { input: buildInput({ system: '', materials, task, imageNote }), cwd: root });
  let reply;
  try { reply = JSON.parse(stdout); } catch { throw new Error(cliError('claude', stderr || stdout)); }
  if (code !== 0 || reply.is_error || typeof reply.result !== 'string') throw new Error(cliError('claude', reply.result || stderr || stdout));
  return reply.result;
}

async function callCodex({ bin, model, system, materials, task, root }) {
  const out = path.join(await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-codex-')), 'reply.txt');
  const args = [
    'exec',
    '--sandbox', 'read-only',
    '--skip-git-repo-check',
    '--ephemeral',
    '--color', 'never',
    '-C', root,
    '-o', out,
    ...(model ? ['-m', model] : []),
    ...materials.images.flatMap((img) => ['-i', img]),
    '-',
  ];
  const { code, stdout, stderr } = await run(bin, args, { input: buildInput({ system, materials, task }), cwd: root });
  const reply = await fs.readFile(out, 'utf-8').catch(() => '');
  await fs.rm(path.dirname(out), { recursive: true, force: true });
  if (code !== 0 || !reply.trim()) throw new Error(cliError('codex', stderr || stdout));
  return reply;
}

/** Ask the chosen CLI for JSON about the materials. */
export async function generateJson({ provider, model, system, materials, task, root }) {
  const p = PROVIDERS[provider];
  if (!p) throw new Error('Unknown provider.');
  const bin = await findBin(provider);
  if (!bin) throw new Error(`${p.label} is not installed. Install it with \`${p.install}\`, then ${p.signIn.charAt(0).toLowerCase()}${p.signIn.slice(1)}`);
  const call = provider === 'codex' ? callCodex : callClaude;
  const text = await call({ bin, model, system, materials, task, root });
  try {
    return parseJsonReply(text);
  } catch {
    throw new Error(`${p.label} replied with something that is not valid JSON. Try again.`);
  }
}
