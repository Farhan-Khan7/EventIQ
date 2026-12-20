import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import OtpInput from '../components/OtpInput.jsx';
import { validateOtp } from '../utils/validators.js';
import { notify } from '../utils/axios.js';

function VerifyBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingDetails = location.state;
  const [otp, setOtp] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  async function submitBooking(event) {
    event.preventDefault();
    setSubmitted(true);
    if (!bookingDetails?.eventId || validateOtp(otp)) return;
    setSubmitting(true);
    try {
      const response = await api.post('/booking', {
        eventId: bookingDetails.eventId,
        seats: Number(bookingDetails.seats),
        otp: otp.trim(),
      });
      notify(response.data?.message || 'Your booking request was submitted.');
      setComplete(true);
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to submit your booking.';
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (!bookingDetails?.eventId) {
    return (
      <section className="glass-panel mx-auto flex w-full max-w-xl flex-col items-center gap-5 rounded-3xl p-8 text-center">
        <p className="text-[var(--text-secondary)]">Start a booking first to request an email code.</p>
        <Link to="/"><Button>Browse events</Button></Link>
      </section>
    );
  }

  if (complete) {
    return (
      <section className="glass-panel mx-auto flex w-full max-w-xl flex-col items-center gap-5 rounded-3xl p-8 text-center">
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">Request received</h1>
        <p className="text-[var(--text-secondary)]">Your booking is waiting for the event organiser to review.</p>
        <Button onClick={() => navigate('/my-bookings')}>View my bookings</Button>
      </section>
    );
  }

  return (
    <section className="glass-panel mx-auto flex w-full max-w-xl flex-col gap-6 rounded-3xl p-6 text-center sm:p-10">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Booking verification</p>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">Enter your 6-digit email code</h1>
        <p className="text-[var(--text-secondary)]">Confirm your email to request {bookingDetails.seats} seat(s).</p>
      </div>
      <form className="flex flex-col gap-5" onSubmit={submitBooking}>
        <OtpInput value={otp} onChange={setOtp} error={validateOtp(otp)} showError={submitted} />
        <Button type="submit" disabled={submitting || otp.length !== 6}>{submitting ? 'Submitting…' : 'Submit booking request'}</Button>
      </form>
      <Link to={`/checkout/${bookingDetails.eventId}`} className="text-sm text-[var(--text-highlight)]">Change seat quantity</Link>
    </section>
  );
}

export default VerifyBooking;
