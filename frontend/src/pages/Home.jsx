import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import EventCard from '../components/EventCard.jsx';
import { EmptyState, ErrorState, Loader } from '../components/Feedback.jsx';
import FormField from '../components/FormField.jsx';
import { categories } from '../utils/dummyData.js';
import { notify } from '../utils/axios.js';
import { trimLeadingSpaces, validateSearch } from '../utils/validators.js';

const eventTypes = ['Hackathons', 'Meetups', 'Workshops', 'Concerts', 'Sports', 'Food'];

function Home() {
  const [events, setEvents] = useState([]);
  const [loadedAt, setLoadedAt] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchError, setSearchError] = useState('');

  async function loadEvents() {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/event');
      setEvents(response.data?.data?.events || []);
      setLoadedAt(Date.now());
      if (response.data?.message) notify(response.data.message);
    } catch (requestError) {
      console.error('Failed to load events:', requestError);
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to load events.';
      setError(message);
      notify(message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(loadEvents, 250);
    return () => window.clearTimeout(timer);
  }, []);

  function handleSearchChange(event) {
    const value = trimLeadingSpaces(event.target.value).slice(0, 50);
    setSearch(value);
    setSearchError(validateSearch(value));
  }

  function handleSearchBlur() {
    setSearch(search.trim());
    setSearchError(validateSearch(search.trim()));
  }

  const visibleEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = category === 'all' || event.category === category;
    const matchesDate = dateFilter !== 'upcoming' || new Date(event.date).getTime() > loadedAt;
    return matchesSearch && matchesCategory && matchesDate;
  });

  return (
    <div className="flex flex-col gap-14">
      <section className="glass-panel relative flex flex-col items-start gap-7 overflow-hidden rounded-3xl px-7 py-12 sm:px-12 sm:py-16">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[var(--glow)] blur-3xl" aria-hidden="true" />
        <p className="relative text-sm font-semibold uppercase tracking-[0.24em] text-[var(--text-highlight)]">Make room for something memorable</p>
        <h1 className="relative max-w-4xl text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-6xl">Find the event you&apos;ll talk about for years</h1>
        <p className="relative max-w-3xl text-lg leading-relaxed text-[var(--text-secondary)]">Hackathons, startup meetups, concerts, workshops, sports, food fests and more. Discover and book events near you.</p>
        <a href="#featured-events"><Button>Explore events</Button></a>
        <FormField
          id="event-search"
          label="Search events"
          value={search}
          onChange={handleSearchChange}
          onBlur={handleSearchBlur}
          error={searchError}
          showError={Boolean(searchError)}
          maxLength={50}
          placeholder="Search by event title"
        />
      </section>

      <section className="flex flex-col gap-6" aria-label="Event filters">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setCategory('all')} className={`rounded-full border px-4 py-2 text-sm ${category === 'all' ? 'primary-button border-transparent' : 'border-[var(--border)] text-[var(--text-secondary)]'}`}>All</button>
          {categories.map((item) => (
            <button key={item.value} type="button" onClick={() => setCategory(item.value)} className={`rounded-full border px-4 py-2 text-sm ${category === item.value ? 'primary-button border-transparent' : 'border-[var(--border)] text-[var(--text-secondary)]'}`}>
              {item.label}
            </button>
          ))}
          <label htmlFor="event-date-filter" className="sr-only">Event dates</label>
          <select id="event-date-filter" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="rounded-full border border-[var(--border)] bg-[var(--surface-strong)] px-4 py-2 text-sm text-[var(--text-primary)]">
            <option value="upcoming">Upcoming only</option>
            <option value="all">All dates</option>
          </select>
        </div>
        {loading && <div className="flex flex-wrap gap-5"><Loader skeleton /><Loader skeleton /><Loader skeleton /></div>}
        {!loading && error && <ErrorState message={error} onRetry={loadEvents} />}
        {!loading && !error && visibleEvents.length === 0 && <EmptyState title="No events found, try another category or search" />}
        {!loading && !error && visibleEvents.length > 0 && (
          <div className="flex flex-wrap gap-5">{visibleEvents.map((event) => <EventCard key={event._id} event={event} />)}</div>
        )}
      </section>

      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Your next step is simple</p>
          <h2 className="text-3xl font-bold text-[var(--text-primary)]">How it works</h2>
        </div>
        <div className="flex flex-wrap gap-5">
          {[
            ['01', 'Find an event', 'Explore events across interests and locations.'],
            ['02', 'Verify and request seats', 'Confirm your email with a one-time code and request your seats.'],
            ['03', 'Get confirmed', 'The event organiser reviews and confirms your booking.'],
          ].map(([number, title, description]) => (
            <article key={number} className="glass-panel flex min-w-64 flex-1 flex-col gap-3 rounded-2xl p-6">
              <span className="text-sm font-bold text-[var(--accent)]">{number}</span>
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">{title}</h3>
              <p className="text-sm text-[var(--text-secondary)]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Explore every kind of gathering</h2>
        <div className="flex flex-wrap gap-3">
          {eventTypes.map((type) => <div key={type} className="glass-panel flex min-w-36 flex-1 items-center justify-center rounded-xl px-4 py-5 text-sm font-medium text-[var(--text-secondary)]">{type}</div>)}
        </div>
        <Link to="#featured-events" className="text-sm text-[var(--text-highlight)]">Browse events above</Link>
      </section>
    </div>
  );
}

export default Home;
