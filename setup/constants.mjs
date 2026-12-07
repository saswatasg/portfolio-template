/**
 * Settings shared by the setup plugin and the AI layer (no heavy imports).
 *
 * The wizard drafts content with the AI coding CLI you already use and are signed
 * in to: Claude Code or Codex. It never asks for an API key; whatever plan or
 * account the CLI is logged in with is what it uses.
 */

export const PROVIDERS = {
  claude: {
    label: 'Claude Code',
    bin: 'claude',
    binEnv: 'CLAUDE_BIN',
    vendor: 'Anthropic',
    install: 'npm install -g @anthropic-ai/claude-code',
    signIn: 'Run `claude` once in a terminal and sign in.',
    docs: 'https://code.claude.com/docs',
    // Aliases Claude Code accepts with --model. '' keeps your Claude Code default.
    models: ['', 'opus', 'sonnet', 'haiku'],
  },
  codex: {
    label: 'Codex',
    bin: 'codex',
    binEnv: 'CODEX_BIN',
    vendor: 'OpenAI',
    install: 'npm install -g @openai/codex',
    signIn: 'Run `codex login` once in a terminal.',
    docs: 'https://github.com/openai/codex',
    // '' keeps your Codex default model. Type another name in the wizard if you like.
    models: [''],
  },
};

export const DATA_LAKE_DIR = 'data-lake';
export const TEXT_EXT = new Set(['.md', '.markdown', '.txt', '.csv', '.json', '.html', '.htm', '.yaml', '.yml', '.tsv']);
export const IMAGE_EXT = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };
export const SUPPORTED_EXT = ['.pdf', ...TEXT_EXT, ...Object.keys(IMAGE_EXT)];
