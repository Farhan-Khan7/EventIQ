import { Link } from 'react-router-dom';
function EventCard({ event }) {
  const eventDate = new Date(event.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="glass-panel flex min-w-64 flex-1 flex-col overflow-hidden rounded-2xl">
      <img src={event.image} alt={event.title} className="h-48 w-full object-cover" loading="lazy" />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1 text-xs font-semibold capitalize text-[var(--accent)]">{event.category}</span>
          {event.availableSeats === 0 && <span className="text-xs font-semibold text-[var(--text-muted)]">Sold out</span>}
        </div>
        <h3 className="text-xl font-bold text-[var(--text-primary)]">{event.title}</h3>
        <div className="flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
          <p>{eventDate}</p>
          <p>{event.location}</p>
          <p className="font-semibold text-[var(--text-primary)]">{event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice.toLocaleString('en-IN')}`}</p>
          <p>{event.availableSeats === 0 ? 'No seats left' : `${event.availableSeats} seats left`}</p>
        </div>
        {event.availableSeats === 0
          ? <span className="mt-auto rounded-xl border border-[var(--border)] px-5 py-3 text-center text-sm font-semibold text-[var(--text-muted)]">Sold out</span>
          : <Link to={`/events/${event._id}`} className="primary-button mt-auto rounded-xl px-5 py-3 text-center font-semibold shadow-lg transition hover:brightness-110">View details</Link>}
      </div>
    </article>
  );
}

export default EventCard;
