import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { cleanEmail, validateEmail, validatePassword } from '../utils/validators.js';
import { notify } from '../utils/axios.js';

function Login({ onLoginSuccess, onUnverified }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const errors = {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };

  function updateValue(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function markTouched(event) {
    setTouched({ ...touched, [event.target.name]: true });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    const credentials = { email: cleanEmail(values.email), password: values.password };
    const nextErrors = { email: validateEmail(credentials.email), password: validatePassword(credentials.password) };
    setValues(credentials);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    setNeedsVerification(false);
    try {
      const response = await api.post('/auth/login', credentials);
      onLoginSuccess(response.data?.data);
      notify(response.data?.message || 'Login successful.');
    } catch (requestError) {
      const backendError = requestError.response?.data?.error || '';
      if (requestError.response?.status === 400 && backendError.toLowerCase().includes('not verified')) {
        setNeedsVerification(true);
        onUnverified(credentials);
        notify('Account not verified. A new OTP has been sent to your email.', 'error');
      } else {
        notify('Invalid email or password', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function showError(field) {
    return submitted || touched[field];
  }

  return (
    <section className="auth-card glass-panel mx-auto flex w-full flex-col gap-3 rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-highlight)]">Welcome back</p>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Log in to EventIQ</h1>
      </div>
      <form className="flex flex-col gap-3" onSubmit={handleSubmit} noValidate>
        <FormField id="email" label="Email" type="email" value={values.email} onChange={updateValue} onBlur={markTouched} error={errors.email} showError={showError('email')} maxLength={100} autoComplete="email" required />
        <PasswordField id="password" value={values.password} onChange={updateValue} onBlur={markTouched} error={errors.password} showError={showError('password')} autoComplete="current-password" />
        {needsVerification && (
          <div className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] p-3">
            <p className="text-sm text-[var(--text-secondary)]">Account not verified. A new OTP has been sent to your email.</p>
            <Link to="/verify-account" className="font-semibold text-[var(--text-highlight)]">Verify your email</Link>
          </div>
        )}
        <Button type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</Button>
      </form>
      <p className="text-center text-sm text-[var(--text-secondary)]">New to EventIQ? <Link to="/signup" className="font-semibold text-[var(--text-highlight)]">Create an account</Link></p>
    </section>
  );
}

export default Login;
