/**
 * Design tokens for content-driven cards.
 *
 * Content files (src/content/*) refer to colours by name ("blush", "ink", "coral" …)
 * so you never have to write Tailwind classes in your data. Full class strings
 * live here so Tailwind's JIT compiler can see them.
 */

export const SHADOW_HEX = {
  ink: 'rgb(var(--c-ink))',
  coral: 'rgb(var(--c-coral))',
  lemon: 'rgb(var(--c-pop-lemon))',
  purple: 'rgb(var(--c-pop-purple))',
  mint: 'rgb(var(--c-pop-mint))',
};

/** Card surfaces used by case studies, popups and hero slides. */
export const CARD_THEMES = {
  ink: { bg: 'bg-ink', accent: 'bg-white/10', text: 'text-white', muted: 'text-white/60', dark: true },
  blush: { bg: 'bg-blush', accent: 'bg-coral/30', text: 'text-ink', muted: 'text-ink/60' },
  lemon: { bg: 'bg-lemon', accent: 'bg-white/50', text: 'text-ink', muted: 'text-ink/60' },
  sky: { bg: 'bg-sky', accent: 'bg-white/50', text: 'text-ink', muted: 'text-ink/60' },
  mint: { bg: 'bg-mint', accent: 'bg-white/50', text: 'text-ink', muted: 'text-ink/60' },
  white: { bg: 'bg-white', accent: 'bg-canvas', text: 'text-ink', muted: 'text-ink/60' },
};

export function cardTheme(name = 'white', shadow = 'ink') {
  const t = CARD_THEMES[name] || CARD_THEMES.white;
  return { ...t, shadowColor: SHADOW_HEX[shadow] || shadow || SHADOW_HEX.ink };
}

/** Soft fills for small stat tiles (hero slides, case-study metrics). */
export const TILE_TONES = {
  coral: 'bg-coral/30',
  lemon: 'bg-lemon/40',
  purple: 'bg-purple/20',
  indigo: 'bg-indigo-500/20',
  mint: 'bg-mint/30',
  blush: 'bg-blush/40',
  sky: 'bg-sky',
  white: 'bg-white',
};

/** Solid block backgrounds for KPI grids and callouts. */
export const BLOCK_BG = {
  blush: 'bg-blush',
  sky: 'bg-sky',
  mint: 'bg-mint',
  lemon: 'bg-lemon',
  white: 'bg-white',
  canvas: 'bg-canvas',
  coral: 'bg-coral/20',
  ink: 'bg-ink',
};

/** Rotating palette for grids of equal cards (skills, stats, project cards). */
export const ROTATING_CARDS = [
  { bg: 'bg-blush', shadow: '6px 6px 0px 0px rgb(var(--c-pop-lemon))' },
  { bg: 'bg-sky', shadow: '6px 6px 0px 0px rgb(var(--c-coral))' },
  { bg: 'bg-mint', shadow: '6px 6px 0px 0px rgb(var(--c-pop-purple))' },
  { bg: 'bg-lemon', shadow: '6px 6px 0px 0px rgb(var(--c-pop-mint))' },
];

export const rotatingCard = (index) => ROTATING_CARDS[index % ROTATING_CARDS.length];

/** Small badge colours (company chips, status pills). */
export const BADGE = {
  ink: 'bg-ink text-white',
  lemon: 'bg-lemon text-ink',
  sky: 'bg-sky text-ink',
  coral: 'bg-coral text-ink',
  mint: 'bg-mint text-ink',
  purple: 'bg-purple text-white',
  blush: 'bg-blush text-ink',
  white: 'bg-white text-ink/60',
};

/**
 * Flatten a case study's `theme` / `shadow` names into the class names the
 * Work grid and preview popup use.
 */
export function caseStudyStyle(cs) {
  const t = cardTheme(cs.theme, cs.shadow);
  return {
    bg: t.bg,
    shadowColor: t.shadowColor,
    accentClass: t.accent,
    textColor: t.text,
    textColorMuted: t.muted,
    isDark: Boolean(t.dark),
  };
}
