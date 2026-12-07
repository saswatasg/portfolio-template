/**
 * Colour schemes. Pick one with `theme.palette` in site.config.js (or in the
 * setup wizard at /setup during `npm run dev`).
 *
 * Every palette fills the same named slots. The slot names come from the
 * default "Sunset" palette, so in other palettes `coral` simply means
 * "primary accent", `purple` the deep secondary accent, and so on:
 *
 *   canvas   page background                 ink      text, borders, dark cards
 *   coral    primary accent (buttons, links)  purple   deep secondary accent (white text on it)
 *   lemon    warm highlight (ink text on it)  mint     success / positive numbers
 *   blush    light tint of the primary        sky      light tint of the secondary
 *   popLemon / popPurple / popMint           bright colours for the offset card shadows
 *
 * This file is plain JavaScript with no imports, so the Vite plugin, the OG
 * image generator and the browser can all read it.
 */

export const PALETTES = {
  sunset: {
    label: 'Sunset',
    description: 'Warm coral on cream. The original look.',
    colors: {
      canvas: '#F5F2EC', ink: '#0A0A0A', coral: '#E85D3A', purple: '#6D28D9',
      lemon: '#F59E0B', mint: '#059669', blush: '#FFF4ED', sky: '#EEF2FF',
      popLemon: '#F4EC4A', popPurple: '#625BF6', popMint: '#3DDC91',
    },
  },
  ocean: {
    label: 'Ocean',
    description: 'Electric blue with teal and sunny yellow.',
    colors: {
      canvas: '#F0F4F8', ink: '#0B1526', coral: '#2563EB', purple: '#0E7490',
      lemon: '#FBBF24', mint: '#10B981', blush: '#EFF6FF', sky: '#ECFEFF',
      popLemon: '#FDE047', popPurple: '#38BDF8', popMint: '#34D399',
    },
  },
  forest: {
    label: 'Forest',
    description: 'Moss green and navy on warm paper.',
    colors: {
      canvas: '#F2F0E6', ink: '#13221A', coral: '#5B8F1C', purple: '#1E3A8A',
      lemon: '#EAB308', mint: '#2DB38A', blush: '#F1F5E9', sky: '#EAF2F8',
      popLemon: '#D9F99D', popPurple: '#93C5FD', popMint: '#5EEAD4',
    },
  },
  berry: {
    label: 'Berry',
    description: 'Hot pink and violet. Loud and playful.',
    colors: {
      canvas: '#FBF4F6', ink: '#1A0B14', coral: '#DB2777', purple: '#7C3AED',
      lemon: '#F59E0B', mint: '#0D9488', blush: '#FDF2F8', sky: '#F5F3FF',
      popLemon: '#FDE047', popPurple: '#A78BFA', popMint: '#5EEAD4',
    },
  },
  citrus: {
    label: 'Citrus',
    description: 'Bright orange and sky blue on lemon cream.',
    colors: {
      canvas: '#FFFBEB', ink: '#111111', coral: '#EA580C', purple: '#0369A1',
      lemon: '#FACC15', mint: '#16A34A', blush: '#FFF7ED', sky: '#F0F9FF',
      popLemon: '#FDE047', popPurple: '#38BDF8', popMint: '#86EFAC',
    },
  },
  graphite: {
    label: 'Graphite',
    description: 'Monochrome with a single red accent.',
    colors: {
      canvas: '#F4F4F5', ink: '#09090B', coral: '#DC2626', purple: '#27272A',
      lemon: '#E4E4E7', mint: '#A1A1AA', blush: '#FEF2F2', sky: '#FAFAFA',
      popLemon: '#D4D4D8', popPurple: '#DC2626', popMint: '#A1A1AA',
    },
  },
};

export const DEFAULT_PALETTE = 'sunset';

/** Slot name → CSS custom property name. */
export const SLOT_VARS = {
  canvas: '--c-canvas', ink: '--c-ink', coral: '--c-coral', purple: '--c-purple',
  lemon: '--c-lemon', mint: '--c-mint', blush: '--c-blush', sky: '--c-sky',
  popLemon: '--c-pop-lemon', popPurple: '--c-pop-purple', popMint: '--c-pop-mint',
};

const HEX = /^#?([0-9a-f]{6})$/i;

export function hexToRgb(hex) {
  const m = HEX.exec(String(hex).trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

/** Mix a colour with white. amount 0 = unchanged, 1 = white. */
export function tint(hex, amount) {
  const rgb = hexToRgb(hex);
  return rgb ? toHex(rgb.map((v) => v + (255 - v) * amount)) : hex;
}

/** WCAG relative luminance (0–1). */
export function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Resolve the colours for a `theme` config: a named palette, optionally with a
 * custom primary accent (`theme.accent`, e.g. '#0EA5E9'). A custom accent also
 * recolours its light tint (`blush`).
 */
export function resolvePalette(theme = {}) {
  const base = PALETTES[theme.palette] || PALETTES[DEFAULT_PALETTE];
  const colors = { ...base.colors };
  if (theme.accent && hexToRgb(theme.accent)) {
    colors.coral = toHex(hexToRgb(theme.accent));
    colors.blush = tint(colors.coral, 0.92);
  }
  return colors;
}

/** `:root { --c-coral: 232 93 58; … }`: channels only, so Tailwind's /opacity modifiers work. */
export function paletteCss(colors) {
  const lines = Object.entries(SLOT_VARS)
    .filter(([slot]) => colors[slot])
    .map(([slot, name]) => `${name}:${hexToRgb(colors[slot]).join(' ')}`);
  return `:root{${lines.join(';')}}`;
}

/** Apply a palette to the current document (used for live preview in the setup wizard). */
export function applyPaletteToDocument(colors, el = typeof document !== 'undefined' ? document.documentElement : null) {
  if (!el) return;
  for (const [slot, name] of Object.entries(SLOT_VARS)) {
    if (colors[slot]) el.style.setProperty(name, hexToRgb(colors[slot]).join(' '));
  }
}
