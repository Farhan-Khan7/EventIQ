import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import OtpInput from '../components/OtpInput.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { cleanEmail, validateEmail, validateOtp, validatePassword } from '../utils/validators.js';
import { notify } from '../utils/axios.js';

function VerifyAccount({ email: savedEmail, credentials, onVerified, onClearCredentials }) {
  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState(credentials?.password || '');
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [verified, setVerified] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = window.setInterval(() => setSecondsLeft((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const timeLabel = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`;
  const otpError = validateOtp(otp);

  async function handleVerify(event) {
    event.preventDefault();
    setSubmitted(true);
    const cleanAddress = cleanEmail(email);
    if (validateEmail(cleanAddress) || otpError) return;

    setSubmitting(true);
    try {
      const response = await api.post('/auth/verify', { email: cleanAddress, otp });
      const verifiedUser = response.data?.data;
      if (credentials?.password) {
        try {
          const loginResponse = await api.post('/auth/login', credentials);
          onVerified(loginResponse.data?.data || verifiedUser);
          notify(loginResponse.data?.message || response.data?.message || 'Your account is verified.');
        } catch {
          notify('Your account is verified. Please log in to continue.');
        }
      } else {
        notify('Your account is verified. Please log in to continue.');
      }
      setVerified(true);
      onClearCredentials();
    } catch (requestError) {
      notify(requestError.response?.data?.message || requestError.response?.data?.error || 'Invalid or expired OTP', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    const cleanAddress = cleanEmail(email);
    if (validateEmail(cleanAddress)) {
      notify('Enter a valid email address first.', 'error');
      return;
    }
    const resendPassword = credentials?.password || password;
    if (!resendPassword || validatePassword(resendPassword)) {
      notify('Enter your password to request a new verification code.', 'error');
      return;
    }

    setResending(true);
    try {
      const response = await api.post('/auth/login', { email: cleanAddress, password: resendPassword });
      if (response.data?.data) {
        onVerified(response.data.data);
        navigate('/');
        return;
      }
      notify(response.data?.message || 'A new code has been sent to your email.');
      setSecondsLeft(300);
    } catch (requestError) {
      const responseBody = requestError.response?.data;
      if (requestError.response?.status === 400 && responseBody?.error?.toLowerCase().includes('not verified')) {
        notify('A new OTP has been sent to your email.');
        setSecondsLeft(300);
      } else {
        notify(responseBody?.message || responseBody?.error || 'Unable to send a new code. Please try again.', 'error');
      }
    } finally {
      setResending(false);
    }
  }

  return (
    <section className="auth-card glass-panel mx-auto flex w-full flex-col gap-3 rounded-2xl p-4 text-center sm:p-5">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-highlight)]">Email verification</p>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Verify your account</h1>
        <p className="text-sm text-[var(--text-secondary)]">We sent a 6-digit code to your email</p>
      </div>
      {verified ? (
        <div className="flex flex-col items-center gap-3">
          <p className="validation-success">Your account is verified.</p>
          <Button onClick={() => navigate('/')}>Continue to EventIQ</Button>
          <Link to="/login" className="text-sm font-semibold text-[var(--text-highlight)]">Go to login</Link>
        </div>
      ) : (
        <>
          {!credentials && (
            <div className="flex flex-col gap-2 text-left">
              <FormField id="email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} onBlur={(event) => setEmail(cleanEmail(event.target.value))} error={validateEmail(email)} showError={submitted} maxLength={100} autoComplete="email" required />
              <PasswordField id="resend-password" label="Password (needed to resend a code)" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
            </div>
          )}
          <form onSubmit={handleVerify} className="flex flex-col gap-3">
            <OtpInput value={otp} onChange={setOtp} error={otpError} showError={submitted} />
            <p className="text-sm text-[var(--text-muted)]">
              {secondsLeft === 0 ? 'This code may have expired. Request a new one.' : `Code expires in ${timeLabel}`}
            </p>
            <Button type="submit" disabled={submitting || otp.length !== 6}>{submitting ? 'Verifying…' : 'Verify'}</Button>
          </form>
          <Button variant="secondary" onClick={handleResend} disabled={resending || secondsLeft > 0}>
            {resending ? 'Sending…' : 'Resend OTP'}
          </Button>
        </>
      )}
      <Link to="/login" className="text-xs font-semibold text-[var(--text-highlight)]">Return to login</Link>
    </section>
  );
}

export default VerifyAccount;
