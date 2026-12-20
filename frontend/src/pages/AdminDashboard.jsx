import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import { EmptyState, ErrorState, Loader } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import { notify } from '../utils/axios.js';

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const [eventResponse, bookingResponse] = await Promise.all([
        api.get('/event'),
        api.get('/booking/my'),
      ]);
      const eventList = eventResponse.data?.data?.events || [];
      const bookingList = bookingResponse.data?.data?.bookings || [];
      setEvents(eventList);
      setBookings(bookingList);
      notify(bookingResponse.data?.message || eventResponse.data?.message || '');
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load dashboard data.';
      setError(message);
      notify(message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(loadDashboard, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (loading) return <Loader label="Loading dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;
  if (events.length === 0 && bookings.length === 0) {
    return <EmptyState title="Your dashboard is ready" message="Create an event or review booking requests to get started." />;
  }

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;
  const confirmedCount = bookings.filter((booking) => booking.status === 'confirmed').length;
  const availableSeats = events.reduce((total, event) => total + Number(event.availableSeats || 0), 0);

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Event operations</p>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Admin dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/events"><Button variant="secondary">Manage events</Button></Link>
          <Link to="/admin/bookings"><Button>Review bookings</Button></Link>
        </div>
      </div>
      <div className="flex flex-wrap gap-5">
        <StatCard label="Events" value={events.length} />
        <StatCard label="Pending bookings" value={pendingCount} />
        <StatCard label="Confirmed bookings" value={confirmedCount} />
        <StatCard label="Seats available" value={availableSeats} />
      </div>
      {bookings.length === 0 && <p className="text-sm text-[var(--text-secondary)]">There are no booking requests yet.</p>}
    </section>
  );
}

export default AdminDashboard;
