/**
 * Turns plain data into readable JavaScript source (single quotes, unquoted keys,
 * two-space indent) so files written by the setup wizard look hand-written.
 */

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function str(value) {
  const text = String(value).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '');
  // Prefer "It's" over 'It\'s' when the text has an apostrophe but no double quote.
  if (text.includes("'") && !text.includes('"')) return `"${text}"`;
  return `'${text.replace(/'/g, "\\'")}'`;
}

export function toJs(value, indent = 0) {
  const pad = '  '.repeat(indent);
  const inner = '  '.repeat(indent + 1);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return str(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const items = value.map((v) => toJs(v, indent + 1));
    const flat = `[${items.join(', ')}]`;
    if (flat.length <= 90 && !flat.includes('\n') && value.every((v) => typeof v !== 'object' || v === null)) return flat;
    return `[\n${items.map((i) => `${inner}${i},`).join('\n')}\n${pad}]`;
  }
  const entries = Object.entries(value).filter(([, v]) => v !== undefined);
  if (!entries.length) return '{}';
  const parts = entries.map(([k, v]) => `${IDENT.test(k) ? k : str(k)}: ${toJs(v, indent + 1)}`);
  const flat = `{ ${parts.join(', ')} }`;
  if (flat.length <= 90 && !flat.includes('\n')) return flat;
  return `{\n${parts.map((p) => `${inner}${p},`).join('\n')}\n${pad}}`;
}

/** `export const name = value;` blocks joined under a header comment. */
export function moduleSource(header, exportsMap, footer = '') {
  const body = Object.entries(exportsMap)
    .map(([name, value]) => `export const ${name} = ${toJs(value)};`)
    .join('\n\n');
  return `${header.trim()}\n\n${body}\n${footer ? `\n${footer.trim()}\n` : ''}`;
}
