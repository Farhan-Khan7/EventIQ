import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { cleanEmail, cleanWords, validateEmail, validatePassword, validateUsername } from '../utils/validators.js';
import { notify } from '../utils/axios.js';

function Register({ onSignup }) {
  const [values, setValues] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [signupComplete, setSignupComplete] = useState(false);

  const errors = {
    username: validateUsername(values.username),
    email: validateEmail(values.email),
    password: validatePassword(values.password),
    confirmPassword: values.confirmPassword === values.password ? '' : 'Passwords do not match.',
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
    const cleanValues = {
      username: cleanWords(values.username),
      email: cleanEmail(values.email),
      password: values.password,
      confirmPassword: values.confirmPassword,
    };
    const cleanErrors = {
      username: validateUsername(cleanValues.username),
      email: validateEmail(cleanValues.email),
      password: validatePassword(cleanValues.password),
      confirmPassword: cleanValues.password === cleanValues.confirmPassword ? '' : 'Passwords do not match.',
    };
    setValues(cleanValues);
    if (Object.values(cleanErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const response = await api.post('/auth/register', {
        username: cleanValues.username,
        email: cleanValues.email,
        password: cleanValues.password,
      });
      notify(response.data?.message || 'Account created. Check your email for a verification code.');
      setSignupComplete(true);
      window.setTimeout(() => onSignup({ email: cleanValues.email, password: cleanValues.password }), 900);
    } catch {
      const message = 'Unable to create your account. Check your details and try again.';
      notify(message, 'error');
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
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-highlight)]">Join EventIQ</p>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Create your account</h1>
      </div>
      <form className="flex flex-col gap-2" onSubmit={handleSubmit} noValidate>
        <FormField id="username" label="Username" value={values.username} onChange={updateValue} onBlur={markTouched} normalizeSpaces error={errors.username} showError={showError('username')} maxLength={30} autoComplete="username" required />
        <FormField id="email" label="Email" type="email" value={values.email} onChange={updateValue} onBlur={markTouched} error={errors.email} showError={showError('email')} maxLength={100} autoComplete="email" required />
        <PasswordField id="password" value={values.password} onChange={updateValue} onBlur={markTouched} error={errors.password} showError={showError('password')} autoComplete="new-password" />
        <PasswordField id="confirmPassword" label="Confirm password" value={values.confirmPassword} onChange={updateValue} onBlur={markTouched} error={errors.confirmPassword} showError={showError('confirmPassword')} autoComplete="new-password" />
        <Button type="submit" disabled={submitting || signupComplete}>{submitting ? 'Creating account…' : signupComplete ? 'Account created' : 'Sign up'}</Button>
      </form>
      <p className="text-center text-xs text-[var(--text-secondary)]">Already have an account? <Link to="/login" className="font-semibold text-[var(--text-highlight)]">Log in</Link></p>
    </section>
  );
}

export default Register;
