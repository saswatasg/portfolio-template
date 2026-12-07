import { useEffect } from 'react';
import { applyPaletteToDocument, contrast, hexToRgb, resolvePalette, DEFAULT_PALETTE } from '@/lib/palettes';
import { useConfigForm } from '../useConfigForm';
import { Card, Field, TextInput, SaveBar, Notice } from '../ui';
import { cn } from '@/lib/utils';

const SWATCHES = ['canvas', 'ink', 'coral', 'purple', 'lemon', 'mint'];

const pick = (c) => ({ palette: c.theme?.palette || '', accent: c.theme?.accent || '' });
const toRequests = (v) => ({ patch: { theme: { palette: v.palette, accent: v.accent.trim() } } });

export default function ColorsStep({ state, onState }) {
  const form = useConfigForm(state, onState, pick, toRequests);
  const { values: v, set } = form;
  const palettes = state.palettes;
  const savedTheme = state.config.theme;
  const validAccent = !v.accent || Boolean(hexToRgb(v.accent));
  const colors = resolvePalette({ palette: v.palette, accent: validAccent ? v.accent : '' });

  // Live preview on this whole page; put the saved scheme back when leaving the step.
  useEffect(() => { applyPaletteToDocument(colors); }, [JSON.stringify(colors)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => applyPaletteToDocument(resolvePalette(savedTheme)), [savedTheme]);

  const whiteOnAccent = contrast(colors.coral, '#FFFFFF');
  return (
    <div className="space-y-6">
      <Card
        title="Pick a colour scheme"
        description="Every copy of this template starts on Sunset. Choose a palette so yours looks like you. The whole wizard previews it as you click."
      >
        {!savedTheme?.palette && <Notice tone="warning" className="mb-4">No palette chosen yet. The site is using the default, {palettes[DEFAULT_PALETTE].label}.</Notice>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" role="radiogroup" aria-label="Palette">
          {Object.entries(palettes).map(([id, p]) => {
            const active = (v.palette || '') === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => set('palette', id)}
                className={cn('text-left rounded-2xl border-2 overflow-hidden transition-transform', active ? 'border-ink shadow-[4px_4px_0_rgb(var(--c-ink))] -translate-y-0.5' : 'border-ink/20 hover:border-ink/60')}
              >
                <div className="flex h-14" aria-hidden="true">
                  {SWATCHES.map((slot) => <span key={slot} className="flex-1" style={{ background: p.colors[slot] }} />)}
                </div>
                <div className="p-3 bg-white">
                  <p className="font-black text-ink flex items-center gap-2">{p.label}{active && <span className="text-[10px] uppercase tracking-widest text-coral">Selected</span>}</p>
                  <p className="text-xs text-ink/65 mt-0.5">{p.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="Custom accent" description="Optional. Replaces the palette's primary colour (buttons, links, highlights), e.g. your brand colour.">
        <div className="flex flex-wrap items-end gap-4">
          <input
            type="color"
            aria-label="Accent colour picker"
            value={colors.coral.toLowerCase()}
            onChange={(e) => set('accent', e.target.value.toUpperCase())}
            className="h-11 w-16 rounded-lg border-2 border-ink bg-white p-1 cursor-pointer"
          />
          <div className="w-48">
            <Field label="Hex" optional error={!validAccent ? 'Use a hex colour like #0EA5E9.' : ''}>
              <TextInput value={v.accent} onChange={(e) => set('accent', e.target.value)} placeholder="#0EA5E9" />
            </Field>
          </div>
          {v.accent && <button type="button" onClick={() => set('accent', '')} className="mb-6 text-sm font-bold underline">Use the palette's own</button>}
        </div>
        {whiteOnAccent < 3 && (
          <Notice tone="warning" className="mt-3">
            White text on this accent has a contrast of {whiteOnAccent.toFixed(1)}:1, below the 3:1 minimum for buttons. Pick a darker shade.
          </Notice>
        )}
      </Card>

      <Card title="Preview">
        <div className="rounded-2xl border-2 border-ink bg-canvas p-6 space-y-4">
          <p className="text-xs font-black tracking-widest uppercase text-coral">Case study</p>
          <h3 className="font-display font-black text-2xl text-ink">Cut checkout abandonment by a third</h3>
          <p className="text-sm text-ink/70 max-w-lg">Body text on the page background, with a <a className="text-coral font-bold underline" href="#preview" onClick={(e) => e.preventDefault()}>link</a> and the buttons below.</p>
          <div className="flex flex-wrap gap-3">
            <span className="px-4 py-2 rounded-lg border-2 border-ink bg-coral text-white font-bold text-sm">Let's talk</span>
            <span className="px-4 py-2 rounded-lg border-2 border-ink bg-ink text-white font-bold text-sm">See the work</span>
            <span className="px-4 py-2 rounded-lg border-2 border-ink bg-lemon text-ink font-bold text-sm">Highlight</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Tile className="bg-purple text-white shadow-[4px_4px_0_rgb(var(--c-pop-lemon))]" value="$410K" label="revenue" />
            <Tile className="bg-white text-ink shadow-[4px_4px_0_rgb(var(--c-coral))]" value="52%" label="abandonment" />
            <Tile className="bg-mint text-ink shadow-[4px_4px_0_rgb(var(--c-pop-purple))]" value="60+" label="shipped" />
          </div>
        </div>
      </Card>

      <SaveBar {...form} onSave={form.save} onReset={form.reset} />
    </div>
  );
}

function Tile({ className, value, label }) {
  return (
    <div className={cn('rounded-xl border-2 border-ink p-3', className)}>
      <p className="font-display font-black text-xl">{value}</p>
      <p className="text-xs font-bold opacity-80">{label}</p>
    </div>
  );
}
