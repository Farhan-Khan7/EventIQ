import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import DataTable from '../components/DataTable.jsx';
import { EmptyState, ErrorState, Loader } from '../components/Feedback.jsx';
import Modal from '../components/Modal.jsx';
import { notify } from '../utils/axios.js';

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadEvents() {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/event');
      setEvents(response.data?.data?.events || []);
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load events.';
      setError(message);
      notify(message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(loadEvents, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function deleteEvent() {
    if (!selectedEvent) return;
    setSubmitting(true);
    try {
      const response = await api.delete(`/event/${selectedEvent._id}`);
      setSelectedEvent(null);
      await loadEvents();
      notify(response.data?.message || 'Event deleted.');
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to delete this event.';
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    { key: 'title', label: 'Event' },
    { key: 'date', label: 'Date', render: (event) => new Date(event.date).toLocaleDateString('en-IN') },
    { key: 'location', label: 'Location' },
    { key: 'availableSeats', label: 'Seats left' },
    { key: 'price', label: 'Price', render: (event) => event.ticketPrice === 0 ? 'Free' : `₹${Number(event.ticketPrice).toLocaleString('en-IN')}` },
    {
      key: 'actions',
      label: 'Actions',
      render: (event) => (
        <div className="flex flex-wrap gap-2">
          <Link to={`/admin/events/${event._id}/edit`} className="secondary-button rounded-xl border px-4 py-2 text-sm">Edit</Link>
          <Button variant="secondary" onClick={() => setSelectedEvent(event)} disabled={submitting}>Delete</Button>
        </div>
      ),
    },
  ];

  if (loading) return <Loader label="Loading events…" />;
  if (error) return <ErrorState message={error} onRetry={loadEvents} />;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Event operations</p>
          <h1 className="text-3xl font-bold text-[var(--text-primary)]">Manage events</h1>
        </div>
        <Link to="/admin/events/new"><Button>Create event</Button></Link>
      </div>
      {events.length === 0 ? <EmptyState title="No events found" message="Create an event to get started." /> : <DataTable columns={columns} rows={events} />}
      <Modal isOpen={Boolean(selectedEvent)} title="Delete this event?" onCancel={() => setSelectedEvent(null)} onConfirm={deleteEvent} confirmText="Delete event" submitting={submitting}>
        This action permanently removes the event.
      </Modal>
    </section>
  );
}

export default AdminEvents;
