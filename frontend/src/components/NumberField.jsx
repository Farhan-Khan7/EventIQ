function NumberField({ id, label, value, onChange, onBlur, error, showError = false, min, max, autoComplete = 'off', placeholder = '' }) {
  function handleChange(event) {
    event.target.value = event.target.value.replace(/\D/g, '');
    onChange(event);
  }

  function handleBlur(event) {
    event.target.value = event.target.value.trim();
    if (onChange) onChange(event);
    if (onBlur) onBlur(event);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">{label}</label>
      <input
        id={id}
        name={id}
        type="text"
        inputMode="numeric"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        minLength={min === 0 ? 1 : undefined}
        maxLength={String(max || 100000).length}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={showError && Boolean(error)}
        aria-describedby={showError && error ? `${id}-error` : undefined}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
      />
      {showError && error && <p id={`${id}-error`} className="validation-error text-sm">{error}</p>}
    </div>
  );
}

export default NumberField;
