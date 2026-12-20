function PlaceholderPage({ title, message = 'This page will be built in a later part of EventIQ.' }) {
  return (
    <section className="glass-panel flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl p-8 text-center">
      <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--text-highlight)]">EventIQ</span>
      <h1 className="text-3xl font-bold text-[var(--text-primary)]">{title}</h1>
      <p className="max-w-lg text-[var(--text-secondary)]">{message}</p>
    </section>
  );
}

export default PlaceholderPage;
