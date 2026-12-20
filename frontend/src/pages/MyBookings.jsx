import { useEffect, useState } from 'react';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import DataTable from '../components/DataTable.jsx';
import { EmptyState, ErrorState, Loader } from '../components/Feedback.jsx';
import Modal from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { notify } from '../utils/axios.js';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadBookings() {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/booking/my');
      setBookings(response.data?.data?.bookings || []);
      if (response.data?.message) notify(response.data.message);
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load your bookings.';
      setError(message);
      notify(message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(loadBookings, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function cancelBooking() {
    if (!selectedBooking) return;
    setSubmitting(true);
    try {
      const response = await api.delete(`/booking/${selectedBooking._id}`);
      setSelectedBooking(null);
      await loadBookings();
      notify(response.data?.message || 'Booking cancelled.');
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to cancel this booking.';
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    { key: 'event', label: 'Event', render: (booking) => booking.eventId?.title || 'Event unavailable' },
    { key: 'date', label: 'Date', render: (booking) => booking.eventId?.date ? new Date(booking.eventId.date).toLocaleDateString('en-IN') : '—' },
    { key: 'seats', label: 'Seats' },
    { key: 'amount', label: 'Amount', render: (booking) => `₹${Number(booking.amount || 0).toLocaleString('en-IN')}` },
    { key: 'status', label: 'Status', render: (booking) => <StatusBadge status={booking.status} paymentStatus={booking.paymentStatus} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (booking) => booking.status === 'cancelled'
        ? '—'
        : <Button variant="secondary" onClick={() => setSelectedBooking(booking)} disabled={submitting}>Cancel booking</Button>,
    },
  ];

  if (loading) return <Loader label="Loading your bookings…" />;
  if (error) return <ErrorState message={error} onRetry={loadBookings} />;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Your plans</p>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">My bookings</h1>
      </div>
      {bookings.length === 0
        ? <EmptyState title="No bookings yet" message="When you request seats, your booking details will appear here." />
        : <DataTable columns={columns} rows={bookings} />}
      <Modal
        isOpen={Boolean(selectedBooking)}
        title="Cancel this booking?"
        onCancel={() => setSelectedBooking(null)}
        onConfirm={cancelBooking}
        confirmText="Cancel booking"
        submitting={submitting}
      >
        This will cancel the booking and return its seats to availability.
      </Modal>
    </section>
  );
}

export default MyBookings;
