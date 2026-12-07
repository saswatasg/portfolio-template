/**
 * One function, two providers: send the data lake plus an instruction to Claude
 * or GPT and get JSON back. Runs only inside the local dev server; keys come from
 * .env.local and never reach the browser.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { PROVIDERS, DATA_LAKE_DIR, SUPPORTED_EXT, TEXT_EXT, IMAGE_EXT } from './constants.mjs';

export { PROVIDERS, DATA_LAKE_DIR, SUPPORTED_EXT };

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_TEXT_CHARS = 1_500_000;

const stripHtml = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

/** Read every supported file in data-lake/ into provider-neutral parts. */
export async function loadMaterials(root) {
  const dir = path.join(root, DATA_LAKE_DIR);
  const names = (await fs.readdir(dir).catch(() => [])).filter((f) => !f.startsWith('.') && f !== 'README.md').sort();
  const parts = [];
  const skipped = [];
  let textChars = 0;
  for (const name of names) {
    const ext = path.extname(name).toLowerCase();
    const file = path.join(dir, name);
    const stat = await fs.stat(file);
    if (!stat.isFile()) continue;
    if (stat.size > MAX_FILE_BYTES) { skipped.push(`${name} (over 25 MB)`); continue; }
    if (ext === '.pdf') {
      parts.push({ kind: 'pdf', name, data: (await fs.readFile(file)).toString('base64') });
    } else if (IMAGE_EXT[ext]) {
      parts.push({ kind: 'image', name, mediaType: IMAGE_EXT[ext], data: (await fs.readFile(file)).toString('base64') });
    } else if (TEXT_EXT.has(ext)) {
      let text = await fs.readFile(file, 'utf-8');
      if (ext === '.html' || ext === '.htm') text = stripHtml(text);
      textChars += text.length;
      parts.push({ kind: 'text', name, text });
    } else {
      skipped.push(`${name} (unsupported type; export it as PDF or text)`);
    }
  }
  if (textChars > MAX_TEXT_CHARS) {
    throw new Error(`Your text files add up to ${Math.round(textChars / 1000)}k characters, more than fits in one request. Remove some files from data-lake/ and try again.`);
  }
  return { parts, skipped };
}

function anthropicContent(parts) {
  const blocks = parts.map((p) => {
    if (p.kind === 'pdf') return { type: 'document', title: p.name, source: { type: 'base64', media_type: 'application/pdf', data: p.data } };
    if (p.kind === 'image') return { type: 'image', source: { type: 'base64', media_type: p.mediaType, data: p.data } };
    return { type: 'text', text: `<file name="${p.name}">\n${p.text}\n</file>` };
  });
  // The same files go to every section request, so cache them after the first call.
  if (blocks.length) blocks[blocks.length - 1] = { ...blocks[blocks.length - 1], cache_control: { type: 'ephemeral' } };
  return blocks;
}

function openaiContent(parts) {
  return parts.map((p) => {
    if (p.kind === 'pdf') return { type: 'input_file', filename: p.name, file_data: `data:application/pdf;base64,${p.data}` };
    if (p.kind === 'image') return { type: 'input_image', image_url: `data:${p.mediaType};base64,${p.data}`, detail: 'auto' };
    return { type: 'input_text', text: `<file name="${p.name}">\n${p.text}\n</file>` };
  });
}

/** Pull the first JSON object out of a model reply (tolerates code fences). */
export function parseJsonReply(text) {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('The model did not return JSON.');
  return JSON.parse(candidate.slice(start, end + 1));
}

function anthropicErrorMessage(error) {
  if (error instanceof Anthropic.AuthenticationError) return 'Claude rejected the API key. Check ANTHROPIC_API_KEY (or run `ant auth login`).';
  if (error instanceof Anthropic.PermissionDeniedError) return 'This API key cannot use that model.';
  if (error instanceof Anthropic.NotFoundError) return 'Model not found. Pick another Claude model.';
  if (error instanceof Anthropic.RateLimitError) return 'Claude rate limit reached. Wait a minute and try again.';
  if (error instanceof Anthropic.BadRequestError) return `Claude rejected the request: ${error.message}`;
  if (error instanceof Anthropic.APIConnectionError) return 'Could not reach the Claude API. Check your connection.';
  if (error instanceof Anthropic.APIError) return `Claude API error ${error.status}: ${error.message}`;
  return error.message;
}

async function callAnthropic({ apiKey, model, system, parts, task }) {
  // With no key the SDK falls back to an `ant auth login` profile, if there is one.
  const client = apiKey ? new Anthropic({ apiKey }) : new Anthropic();
  const supportsFallback = !model.startsWith('claude-haiku');
  try {
    const stream = client.beta.messages.stream({
      model,
      max_tokens: 64000,
      output_config: { effort: 'high' },
      ...(supportsFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
      system,
      messages: [{ role: 'user', content: [...anthropicContent(parts), { type: 'text', text: task }] }],
    });
    const message = await stream.finalMessage();
    if (message.stop_reason === 'refusal') throw new Error('The model declined this request. Try different files or another model.');
    if (message.stop_reason === 'max_tokens') throw new Error('The reply was cut off. Try again with fewer files.');
    return message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  } catch (error) {
    throw new Error(anthropicErrorMessage(error));
  }
}

async function callOpenAI({ apiKey, model, system, parts, task }) {
  if (!apiKey) throw new Error('Add OPENAI_API_KEY first.');
  const client = new OpenAI({ apiKey });
  try {
    const response = await client.responses.create({
      model,
      instructions: system,
      input: [{ role: 'user', content: [...openaiContent(parts), { type: 'input_text', text: task }] }],
      text: { format: { type: 'json_object' } },
    });
    return response.output_text;
  } catch (error) {
    if (error instanceof OpenAI.AuthenticationError) throw new Error('OpenAI rejected the API key. Check OPENAI_API_KEY.');
    if (error instanceof OpenAI.NotFoundError) throw new Error('Model not found. Pick another GPT model.');
    if (error instanceof OpenAI.RateLimitError) throw new Error('OpenAI rate limit or quota reached.');
    if (error instanceof OpenAI.APIError) throw new Error(`OpenAI API error ${error.status}: ${error.message}`);
    throw error;
  }
}

/** Ask the chosen provider for JSON about the materials. */
export async function generateJson({ provider, apiKey, model, system, parts, task }) {
  const call = provider === 'openai' ? callOpenAI : callAnthropic;
  const text = await call({ apiKey, model: model || PROVIDERS[provider].defaultModel, system, parts, task });
  try {
    return parseJsonReply(text);
  } catch {
    throw new Error('The model replied with something that is not valid JSON. Try again.');
  }
}
