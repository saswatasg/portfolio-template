/** Small building blocks shared by the setup wizard steps. */
import React, { useId, useState } from 'react';
import { cn } from '@/lib/utils';

export function Card({ title, description, children, className, actions }) {
  return (
    <section className={cn('bg-white border-2 border-ink rounded-2xl p-5 md:p-6 shadow-[4px_4px_0_rgb(var(--c-ink))]', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            {title && <h2 className="font-display font-black text-lg text-ink">{title}</h2>}
            {description && <p className="text-sm text-ink/70 mt-1 max-w-2xl">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, error, warning, optional, children }) {
  const id = useId();
  const child = React.isValidElement(children) ? React.cloneElement(children, { id, 'aria-invalid': Boolean(error) || undefined, 'aria-describedby': `${id}-hint` }) : children;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-black tracking-widest text-ink/70 uppercase">
        {label} {optional && <span className="font-bold text-ink/40 normal-case tracking-normal">(optional)</span>}
      </label>
      {child}
      <p id={`${id}-hint`} className={cn('text-xs', error ? 'text-red-700 font-bold' : warning ? 'text-amber-800 font-bold' : 'text-ink/60')}>
        {error || warning || hint}
      </p>
    </div>
  );
}

const inputClass = 'w-full rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-1';

export const TextInput = React.forwardRef(function TextInput({ className, ...props }, ref) {
  return <input ref={ref} className={cn(inputClass, className)} {...props} />;
});

export function TextArea({ className, ...props }) {
  return <textarea className={cn(inputClass, 'min-h-[96px]', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return <select className={cn(inputClass, 'pr-8', className)} {...props}>{children}</select>;
}

/** API keys: never shows the saved value. Empty means "keep what is saved". */
export function SecretInput({ saved, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex gap-2">
      <TextInput type={show ? 'text' : 'password'} autoComplete="off" spellCheck={false} placeholder={saved ? 'Saved. Type to replace it.' : 'Paste the key'} {...props} />
      <button type="button" onClick={() => setShow((s) => !s)} className="shrink-0 px-3 rounded-lg border-2 border-ink text-xs font-bold bg-white hover:bg-canvas">
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

export function Btn({ variant = 'primary', busy, className, children, ...props }) {
  const styles = {
    primary: 'bg-ink text-white hover:-translate-y-0.5',
    accent: 'bg-coral text-white hover:-translate-y-0.5',
    outline: 'bg-white text-ink hover:bg-canvas',
    danger: 'bg-white text-red-700 border-red-700 hover:bg-red-50',
  };
  return (
    <button
      type="button"
      disabled={busy || props.disabled}
      className={cn('inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-lg border-2 border-ink text-sm font-bold transition-transform disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2', styles[variant], className)}
      {...props}
    >
      {busy && <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Notice({ tone = 'info', children, className }) {
  const tones = {
    info: 'bg-sky border-ink/20 text-ink',
    success: 'bg-emerald-50 border-emerald-700/30 text-emerald-900',
    warning: 'bg-amber-50 border-amber-700/30 text-amber-900',
    error: 'bg-red-50 border-red-700/30 text-red-900',
  };
  return <div role={tone === 'error' ? 'alert' : 'status'} className={cn('rounded-xl border-2 px-4 py-3 text-sm whitespace-pre-line', tones[tone], className)}>{children}</div>;
}

export function StatusDot({ done, level }) {
  const color = done ? 'bg-emerald-500' : level === 'required' ? 'bg-red-500' : level === 'recommended' ? 'bg-amber-400' : 'bg-ink/25';
  return <span className={cn('inline-block w-2.5 h-2.5 rounded-full shrink-0', color)} aria-hidden="true" />;
}

export const LEVEL_LABEL = { required: 'Needed', recommended: 'Recommended', optional: 'Optional' };

export function Code({ children }) {
  return <code className="px-1.5 py-0.5 rounded bg-canvas border border-ink/15 text-[0.85em] font-mono">{children}</code>;
}

export function ExternalLink({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer noopener" className="font-bold text-coral underline underline-offset-2">{children}</a>;
}

/** Save bar shown at the bottom of each form step. */
export function SaveBar({ dirty, busy, onSave, onReset, saved, error, children }) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <Btn onClick={onSave} busy={busy} disabled={!dirty}>Save</Btn>
      {dirty && <Btn variant="outline" onClick={onReset}>Undo changes</Btn>}
      {saved && !dirty && <span className="text-sm font-bold text-emerald-700" role="status">Saved.</span>}
      {error && <span className="text-sm font-bold text-red-700" role="alert">{error}</span>}
      {children}
    </div>
  );
}
