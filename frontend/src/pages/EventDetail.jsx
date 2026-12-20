import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import { EmptyState, ErrorState, Loader } from '../components/Feedback.jsx';
import { notify } from '../utils/axios.js';

function EventDetail({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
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
        const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load this event.';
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

  function continueToBooking() {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/checkout/${id}`);
  }

  if (loading) return <Loader label="Loading event…" />;
  if (error) return <ErrorState message={error} onRetry={retryLoading} />;
  if (!event) return <EmptyState title="Event not found" />;

  return (
    <article className="glass-panel mx-auto flex w-full max-w-4xl flex-col gap-6 overflow-hidden rounded-3xl">
      <img src={event.image} alt={event.title} className="h-64 w-full object-cover sm:h-96" />
      <div className="flex flex-col gap-5 p-6 sm:p-10">
        <span className="w-fit rounded-full bg-[var(--surface-soft)] px-4 py-2 text-sm font-semibold capitalize text-[var(--accent)]">{event.category}</span>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">{event.title}</h1>
        <p className="leading-relaxed text-[var(--text-secondary)]">{event.description}</p>
        <div className="flex flex-wrap gap-6 text-sm text-[var(--text-secondary)]">
          <p>{new Date(event.date).toLocaleString('en-IN')}</p>
          <p>{event.location}</p>
          <p>{event.ticketPrice === 0 ? 'Free' : `₹${Number(event.ticketPrice).toLocaleString('en-IN')}`}</p>
          <p>{event.availableSeats} seats left</p>
        </div>
        <Button onClick={continueToBooking} disabled={event.availableSeats === 0}>
          {event.availableSeats === 0 ? 'Sold out' : 'Book seats'}
        </Button>
      </div>
    </article>
  );
}

export default EventDetail;
