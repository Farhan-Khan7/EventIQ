import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import { ErrorState, Loader } from '../components/Feedback.jsx';
import NumberField from '../components/NumberField.jsx';
import { validateSeats } from '../utils/validators.js';
import { notify } from '../utils/axios.js';

function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState('1');
  const [loading, setLoading] = useState(true);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    async function fetchEvent() {
      setLoading(true);
      setError('');
      try {
        const response = await api.get(`/event/${id}`);
        if (!active) return;
        setEvent(response.data?.data?.event || null);
        if (response.data?.message) notify(response.data.message);
      } catch (requestError) {
        if (!active) return;
        const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load the event.';
        setError(message);
        notify(message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchEvent();
    return () => { active = false; };
  }, [id, retryCount]);

  function retryLoading() {
    setRetryCount((count) => count + 1);
  }

  async function sendOtp(eventSubmit) {
    eventSubmit.preventDefault();
    setSubmitted(true);
    const cleanSeats = seats.trim();
    if (validateSeats(cleanSeats)) return;
    if (event && Number(cleanSeats) > event.availableSeats) {
      notify('There are not enough seats available.', 'error');
      return;
    }

    setSendingOtp(true);
    try {
      const response = await api.post('/booking/send-otp');
      notify(response.data?.message || 'A verification code has been sent to your email.');
      navigate('/verify-booking', { state: { eventId: id, seats: cleanSeats, message: response.data?.message } });
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to send a booking code.';
      notify(message, 'error');
    } finally {
      setSendingOtp(false);
    }
  }

  if (loading) return <Loader label="Loading checkout…" />;
  if (error) return <ErrorState message={error} onRetry={retryLoading} />;
  if (!event) return <ErrorState message="Event not found." onRetry={retryLoading} />;

  return (
    <section className="glass-panel mx-auto flex w-full max-w-xl flex-col gap-6 rounded-3xl p-6 sm:p-10">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Booking request</p>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">{event.title}</h1>
        <p className="text-[var(--text-secondary)]">{event.location} · {new Date(event.date).toLocaleDateString('en-IN')}</p>
        <p className="font-semibold text-[var(--text-primary)]">{event.ticketPrice === 0 ? 'Free' : `₹${Number(event.ticketPrice).toLocaleString('en-IN')} per seat`}</p>
      </div>
      <form className="flex flex-col gap-5" onSubmit={sendOtp} noValidate>
        <NumberField id="seats" label="Seats to book" value={seats} onChange={(eventChange) => setSeats(eventChange.target.value)} onBlur={(eventChange) => setSeats(eventChange.target.value.trim())} error={validateSeats(seats)} showError={submitted} min={1} max={10} />
        <Button type="submit" disabled={sendingOtp || event.availableSeats === 0}>{sendingOtp ? 'Sending code…' : 'Send email verification code'}</Button>
      </form>
    </section>
  );
}

export default Checkout;
