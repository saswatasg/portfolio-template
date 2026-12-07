/** Provider and file-type settings shared by the setup plugin and the AI layer (no heavy imports). */

export const PROVIDERS = {
  anthropic: {
    label: 'Claude (Anthropic)',
    envKey: 'ANTHROPIC_API_KEY',
    defaultModel: 'claude-opus-5-5',
    models: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-fable-5-2'],
    keyUrl: 'https://console.anthropic.com/settings/keys',
  },
  openai: {
    label: 'GPT (OpenAI)',
    envKey: 'OPENAI_API_KEY',
    defaultModel: 'gpt-5.5',
    models: ['gpt-5.5', 'gpt-5.4', 'gpt-5.4-mini'],
    keyUrl: 'https://platform.openai.com/api-keys',
  },
};

export const DATA_LAKE_DIR = 'data-lake';
export const TEXT_EXT = new Set(['.md', '.markdown', '.txt', '.csv', '.json', '.html', '.htm', '.yaml', '.yml', '.tsv']);
export const IMAGE_EXT = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };
export const SUPPORTED_EXT = ['.pdf', ...TEXT_EXT, ...Object.keys(IMAGE_EXT)];
