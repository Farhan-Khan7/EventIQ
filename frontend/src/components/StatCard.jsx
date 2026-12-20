function StatCard({ label, value, detail = '' }) {
  return (
    <article className="glass-panel flex min-w-48 flex-1 flex-col gap-2 rounded-2xl p-5">
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
      <p className="text-3xl font-bold text-[var(--accent)]">{value}</p>
      {detail && <p className="text-sm text-[var(--text-muted)]">{detail}</p>}
    </article>
  );
}

export default StatCard;
