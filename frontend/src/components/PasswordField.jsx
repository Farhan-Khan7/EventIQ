import { useState } from 'react';

function PasswordField({ id, label = 'Password', value, onChange, onBlur, error, showError = false, autoComplete = 'new-password' }) {
  const [visible, setVisible] = useState(false);

  function handleChange(event) {
    event.target.value = event.target.value.replace(/\s/g, '');
    onChange(event);
  }

  function handleBlur(event) {
    if (onBlur) onBlur(event);
  }

  return (
    <div className="auth-field flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-[var(--text-primary)]">{label}</label>
      <div className="flex gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] pr-3 focus-within:border-[var(--accent)]">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          maxLength={64}
          autoComplete={autoComplete}
          aria-invalid={showError && Boolean(error)}
          aria-describedby={showError && error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
        />
        <button type="button" onClick={() => setVisible(!visible)} className="text-sm text-[var(--text-secondary)]">
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {showError && error && <p id={`${id}-error`} className="validation-error text-xs">{error}</p>}
    </div>
  );
}

export default PasswordField;
