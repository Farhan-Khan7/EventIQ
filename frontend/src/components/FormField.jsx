import { cleanEmail, cleanWords, trimLeadingSpaces } from '../utils/validators.js';

function FormField({
  id,
  name = id,
  label,
  value,
  onChange,
  onBlur,
  error,
  showError = false,
  type = 'text',
  maxLength,
  autoComplete,
  placeholder = '',
  required = false,
  normalizeSpaces = false,
  min,
}) {
  function handleChange(event) {
    if (type === 'email') {
      event.target.value = trimLeadingSpaces(event.target.value).toLowerCase();
    } else if (normalizeSpaces) {
      event.target.value = trimLeadingSpaces(event.target.value).replace(/\s{2,}/g, ' ');
    } else {
      event.target.value = trimLeadingSpaces(event.target.value);
    }
    onChange(event);
  }

  function handleBlur(event) {
    if (type === 'email') {
      event.target.value = cleanEmail(event.target.value);
    } else if (normalizeSpaces) {
      event.target.value = cleanWords(event.target.value);
    } else {
      event.target.value = event.target.value.trim();
    }
    if (onChange) onChange(event);
    if (onBlur) onBlur(event);
  }

  function getDateMinimum() {
    if (min) return min;
    if (type !== 'date' && type !== 'datetime-local') return undefined;
    const minimumDate = new Date();
    if (type === 'date') minimumDate.setDate(minimumDate.getDate() + 1);
    const localDate = new Date(minimumDate.getTime() - minimumDate.getTimezoneOffset() * 60000);
    return type === 'date' ? localDate.toISOString().slice(0, 10) : localDate.toISOString().slice(0, 16);
  }

  return (
    <div className="auth-field flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-[var(--text-primary)]">{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        maxLength={maxLength || (type === 'email' ? 100 : undefined)}
        autoComplete={autoComplete || (type === 'email' ? 'email' : 'off')}
        min={getDateMinimum()}
        placeholder={placeholder}
        required={required}
        aria-invalid={showError && Boolean(error)}
        aria-describedby={showError && error ? `${id}-error` : undefined}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
      />
      {showError && error && <p id={`${id}-error`} className="validation-error text-xs">{error}</p>}
    </div>
  );
}

export default FormField;
