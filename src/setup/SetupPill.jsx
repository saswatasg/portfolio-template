/**
 * Dev-only reminder in the corner of every page while setup is unfinished.
 * Layout.jsx loads it behind `import.meta.env.DEV`, after hydration.
 */
import { useEffect, useState } from 'react';
import { api } from './api';

export default function SetupPill() {
  const [left, setLeft] = useState(null);
  const [hidden, setHidden] = useState(() => sessionStorage.getItem('setup:pill') === 'hidden');

  useEffect(() => {
    api('state')
      .then((s) => setLeft({ required: s.checklist.missingRequired, recommended: s.checklist.missingRecommended }))
      .catch(() => setLeft(null));
  }, []);

  if (hidden || !left || left.required + left.recommended === 0) return null;
  const urgent = left.required > 0;
  return (
    <div className="fixed bottom-4 left-4 z-[60] flex items-center gap-1 rounded-full border-2 border-ink bg-white shadow-[3px_3px_0_rgb(var(--c-ink))] text-sm font-bold">
      <a href="/setup" className="flex items-center gap-2 pl-4 pr-2 py-2">
        <span className={`w-2.5 h-2.5 rounded-full ${urgent ? 'bg-red-500' : 'bg-amber-400'}`} aria-hidden="true" />
        Setup: {urgent ? `${left.required} needed` : `${left.recommended} recommended`}
        <span className="text-xs font-medium text-ink/50">(dev only)</span>
      </a>
      <button
        type="button"
        onClick={() => { sessionStorage.setItem('setup:pill', 'hidden'); setHidden(true); }}
        aria-label="Hide setup reminder for this session"
        className="w-8 h-8 mr-1 rounded-full hover:bg-canvas grid place-items-center"
      >
        ×
      </button>
    </div>
  );
}
