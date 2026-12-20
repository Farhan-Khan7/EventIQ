import Button from './Button.jsx';

export function Toast({ message, type = 'success', onClose }) {
  const color = type === 'error' ? 'validation-error' : 'validation-success';
  if (!message) return null;

  return (
    <div role="status" className="glass-panel fixed right-4 top-4 z-50 flex items-center gap-4 rounded-xl px-5 py-4">
      <p className={color}>{message}</p>
      {onClose && <button type="button" onClick={onClose} aria-label="Close notification" className="text-[var(--text-secondary)]">×</button>}
    </div>
  );
}

export function Loader({ label = 'Loading', skeleton = false }) {
  if (skeleton) {
    return (
      <div className="glass-panel flex min-w-64 flex-col gap-4 rounded-2xl p-4" aria-label="Loading event">
        <div className="h-40 animate-pulse rounded-xl bg-[var(--surface-soft)]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--surface-soft)]" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--surface-soft)]" />
      </div>
    );
  }

  return <div className="flex items-center justify-center gap-3 py-8" role="status"><span className="loading-spinner" /><span className="text-[var(--text-secondary)]">{label}</span></div>;
}

export function EmptyState({ title = 'Nothing here yet', message = 'Events and updates will appear here.' }) {
  return (
    <div className="glass-panel flex flex-col items-center gap-3 rounded-2xl p-10 text-center">
      <span className="text-4xl text-[var(--accent)]" aria-hidden="true">◇</span>
      <h2 className="text-xl font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="max-w-md text-[var(--text-secondary)]">{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'We could not load this information.', onRetry }) {
  return (
    <div className="glass-panel flex flex-col items-center gap-4 rounded-2xl p-8 text-center">
      <p className="text-[var(--text-secondary)]">{message}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  );
}
