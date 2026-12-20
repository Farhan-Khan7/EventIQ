function OtpInput({ value = '', onChange, error, showError = false }) {
  const digits = value.padEnd(6, ' ').slice(0, 6).split('');
  const inputId = (index) => `otp-digit-${index}`;

  function updateDigit(index, digit) {
    const nextDigits = digits.map((item) => item.trim());
    nextDigits[index] = digit;
    onChange(nextDigits.join(''));
    if (digit && index < 5) document.getElementById(inputId(index + 1))?.focus();
  }

  function handleChange(index, event) {
    const cleanValue = event.target.value.replace(/\D/g, '');
    if (cleanValue.length > 1) {
      const pastedDigits = cleanValue.slice(0, 6);
      onChange(pastedDigits);
      document.getElementById(inputId(Math.min(pastedDigits.length, 5)))?.focus();
      return;
    }
    updateDigit(index, cleanValue);
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index].trim() && index > 0) {
      document.getElementById(inputId(index - 1))?.focus();
    }
  }

  function handlePaste(event) {
    event.preventDefault();
    const pastedDigits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    onChange(pastedDigits);
    document.getElementById(inputId(Math.min(pastedDigits.length, 5)))?.focus();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-center gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            id={inputId(index)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={digit.trim()}
            maxLength={6}
            aria-label={`Code digit ${index + 1}`}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            className="h-12 w-10 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] text-center text-lg text-[var(--text-primary)] outline-none focus:border-[var(--accent)] sm:h-14 sm:w-12"
          />
        ))}
      </div>
      {showError && error && <p className="validation-error text-center text-sm">{error}</p>}
    </div>
  );
}

export default OtpInput;
