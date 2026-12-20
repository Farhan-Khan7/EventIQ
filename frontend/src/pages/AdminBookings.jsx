import { useEffect, useState } from 'react';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import DataTable from '../components/DataTable.jsx';
import { EmptyState, ErrorState, Loader } from '../components/Feedback.jsx';
import Modal from '../components/Modal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { notify } from '../utils/axios.js';

function AdminBookings() {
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
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load bookings.';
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

  async function confirmBooking(booking, paymentStatus) {
    setSubmitting(true);
    try {
      const response = await api.put(`/booking/${booking._id}/confirm`, { paymentStatus });
      await loadBookings();
      notify(response.data?.message || 'Booking confirmed.');
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to confirm this booking.';
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function rejectBooking() {
    if (!selectedBooking) return;
    setSubmitting(true);
    try {
      const response = await api.delete(`/booking/${selectedBooking._id}`);
      setSelectedBooking(null);
      await loadBookings();
      notify(response.data?.message || 'Booking rejected.');
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to reject this booking.';
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    { key: 'customer', label: 'Attendee', render: (booking) => booking.userId?.username || booking.userId?.email || 'Attendee unavailable' },
    { key: 'event', label: 'Event', render: (booking) => booking.eventId?.title || 'Event unavailable' },
    { key: 'seats', label: 'Seats' },
    { key: 'amount', label: 'Amount', render: (booking) => `₹${Number(booking.amount || 0).toLocaleString('en-IN')}` },
    { key: 'status', label: 'Status', render: (booking) => <StatusBadge status={booking.status} paymentStatus={booking.paymentStatus} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (booking) => booking.status !== 'pending'
        ? '—'
        : (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => confirmBooking(booking, 'paid')} disabled={submitting}>Approve (Paid)</Button>
            <Button variant="secondary" onClick={() => confirmBooking(booking, 'not_paid')} disabled={submitting}>Approve (Not Paid)</Button>
            <Button variant="secondary" onClick={() => setSelectedBooking(booking)} disabled={submitting}>Reject</Button>
          </div>
        ),
    },
  ];

  if (loading) return <Loader label="Loading bookings…" />;
  if (error) return <ErrorState message={error} onRetry={loadBookings} />;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Event operations</p>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">Booking requests</h1>
      </div>
      {bookings.length === 0 ? <EmptyState title="No bookings found" /> : <DataTable columns={columns} rows={bookings} />}
      <Modal
        isOpen={Boolean(selectedBooking)}
        title="Reject this booking?"
        onCancel={() => setSelectedBooking(null)}
        onConfirm={rejectBooking}
        confirmText="Reject booking"
        submitting={submitting}
      >
        The booking will be cancelled and its seats will be returned to availability.
      </Modal>
    </section>
  );
}

export default AdminBookings;
