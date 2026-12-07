/**
 * /setup: the first-run wizard. Dev only: App.jsx loads it behind
 * `import.meta.env.DEV`, so it is never part of the production bundle.
 * It talks to setup/plugin.mjs, which reads and writes the project files.
 */
import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { api } from './api';
import { Notice, StatusDot } from './ui';
import { cn } from '@/lib/utils';
import OverviewStep from './steps/OverviewStep';
import ContentStep from './steps/ContentStep';
import IdentityStep from './steps/IdentityStep';
import ContactStep from './steps/ContactStep';
import ColorsStep from './steps/ColorsStep';
import IntegrationsStep from './steps/IntegrationsStep';
import FinishStep from './steps/FinishStep';

const STEPS = [
  { id: 'overview', label: 'Overview', component: OverviewStep },
  { id: 'content', label: 'Your data + AI', component: ContentStep },
  { id: 'identity', label: 'Identity', component: IdentityStep },
  { id: 'contact', label: 'Contact & booking', component: ContactStep },
  { id: 'colors', label: 'Colours', component: ColorsStep },
  { id: 'integrations', label: 'Integrations', component: IntegrationsStep },
  { id: 'finish', label: 'Launch', component: FinishStep },
];

// Saving a key restarts the dev server and saving config can reload the page,
// so remember the current step for this tab.
const STEP_KEY = 'setup:step';
const initialStep = () => {
  const fromHash = window.location.hash.slice(1);
  if (STEPS.some((s) => s.id === fromHash)) return fromHash;
  return sessionStorage.getItem(STEP_KEY) || 'overview';
};

export default function SetupWizard() {
  const [state, setState] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState(initialStep);

  const refresh = useCallback(async () => {
    try {
      setState(await api('state'));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  // Links like /setup#colors (from the terminal checklist or the README) jump to a step.
  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (STEPS.some((s) => s.id === id)) { setStep(id); sessionStorage.setItem(STEP_KEY, id); }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Poll while a generation runs.
  const running = state?.job?.status === 'running';
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(refresh, 2000);
    return () => clearInterval(t);
  }, [running, refresh]);

  const goTo = useCallback((id) => {
    setStep(id);
    sessionStorage.setItem(STEP_KEY, id);
    window.history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const current = STEPS.find((s) => s.id === step) || STEPS[0];
  const Step = current.component;
  const index = STEPS.indexOf(current);
  const status = (id) => {
    const items = state?.checklist.items.filter((i) => i.step === id && i.level !== 'optional') || [];
    if (!items.length) return null;
    if (items.every((i) => i.done)) return 'done';
    return items.some((i) => !i.done && i.level === 'required') ? 'required' : 'recommended';
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Helmet><title>Setup · Portfolio</title><meta name="robots" content="noindex" /></Helmet>
      <header className="border-b-2 border-ink bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center gap-4">
          <span className="w-9 h-9 rounded-lg bg-coral border-2 border-ink grid place-items-center font-black text-white" aria-hidden="true">{state?.config.initial || 'P'}</span>
          <div className="flex-1 min-w-0">
            <p className="font-display font-black leading-tight">Portfolio setup</p>
            <p className="text-xs text-ink/60 leading-tight">Local only · edits your project files</p>
          </div>
          {state && (
            <span className={cn('hidden sm:inline text-xs font-bold px-3 py-1 rounded-full border-2', state.checklist.missingRequired ? 'border-red-700/30 text-red-800 bg-red-50' : 'border-emerald-700/30 text-emerald-800 bg-emerald-50')}>
              {state.checklist.missingRequired ? `${state.checklist.missingRequired} needed` : 'Ready to launch'}
            </span>
          )}
          <a href="/" target="_blank" rel="noreferrer" className="text-sm font-bold underline underline-offset-2">View site ↗</a>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 grid md:grid-cols-[220px_1fr] gap-6 md:gap-10">
        <nav aria-label="Setup steps" className="md:sticky md:top-6 self-start">
          <ol className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
            {STEPS.map((s, i) => {
              const st = status(s.id);
              const active = s.id === current.id;
              return (
                <li key={s.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => goTo(s.id)}
                    aria-current={active ? 'step' : undefined}
                    className={cn('w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold text-left border-2', active ? 'bg-ink text-white border-ink' : 'border-transparent hover:bg-white hover:border-ink/20')}
                  >
                    <span className={cn('w-5 text-xs', active ? 'text-white/60' : 'text-ink/40')}>{i + 1}</span>
                    <span className="flex-1 whitespace-nowrap">{s.label}</span>
                    {st && <StatusDot done={st === 'done'} level={st} />}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <main className="min-w-0">
          {error && <Notice tone="error" className="mb-6">{error}</Notice>}
          {!state && !error && <p className="text-sm text-ink/60" role="status">Reading your project…</p>}
          {state && (
            <>
              <h1 className="sr-only">{current.label}</h1>
              <Step state={state} onState={setState} refresh={refresh} goTo={goTo} steps={STEPS} />
              <div className="flex justify-between mt-8 pt-6 border-t-2 border-ink/10">
                {index > 0 ? <button type="button" className="text-sm font-bold underline" onClick={() => goTo(STEPS[index - 1].id)}>← {STEPS[index - 1].label}</button> : <span />}
                {index < STEPS.length - 1 && <button type="button" className="text-sm font-bold underline" onClick={() => goTo(STEPS[index + 1].id)}>{STEPS[index + 1].label} →</button>}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
