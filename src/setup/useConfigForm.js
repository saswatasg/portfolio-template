import { useEffect, useMemo, useState } from 'react';
import { api } from './api';

/**
 * Form state for one wizard step. `pick(config, env)` returns the editable values;
 * `toRequests(values)` returns `{ patch, env }`: the site.config.js patch and the
 * .env.local updates to save.
 */
export function useConfigForm(state, onState, pick, toRequests) {
  const initial = useMemo(() => pick(state.config, state.env), [state.config, state.env]); // eslint-disable-line react-hooks/exhaustive-deps
  const initialKey = JSON.stringify(initial);
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  // When the saved config changes (after a save or a reload), start from it again.
  useEffect(() => { setValues(JSON.parse(initialKey)); }, [initialKey]);

  const dirty = JSON.stringify(values) !== initialKey;
  const set = (key, value) => { setSaved(false); setValues((v) => ({ ...v, [key]: value })); };

  async function save() {
    setBusy(true);
    setError('');
    try {
      const { patch, env } = toRequests(values);
      let next = null;
      // Env first: Vite restarts the dev server when .env.local changes, and the
      // config write afterwards then lands on the fresh server.
      if (env && Object.keys(env).length) next = await api('env', { updates: env });
      if (patch && Object.keys(patch).length) next = await api('config', { patch });
      if (next) onState(next);
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return { values, set, setValues, dirty, busy, error, saved, save, reset: () => setValues(JSON.parse(initialKey)) };
}
