import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/axios.js';
import Button from '../components/Button.jsx';
import { ErrorState, Loader } from '../components/Feedback.jsx';
import FormField from '../components/FormField.jsx';
import NumberField from '../components/NumberField.jsx';
import { categories } from '../utils/dummyData.js';
import {
  cleanWords,
  validateDescription,
  validateEventTitle,
  validateFutureDate,
  validateImageUrl,
  validateLocation,
  validateTicketPrice,
  validateTotalSeats,
} from '../utils/validators.js';
import { notify } from '../utils/axios.js';

const emptyValues = {
  title: '',
  description: '',
  date: '',
  location: '',
  category: 'tech',
  totalSeats: '',
  ticketPrice: '0',
  image: '',
};

function AdminEventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [values, setValues] = useState(emptyValues);
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState('');
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const errors = {
    title: validateEventTitle(values.title),
    description: validateDescription(values.description),
    date: validateFutureDate(values.date),
    location: validateLocation(values.location),
    totalSeats: validateTotalSeats(values.totalSeats),
    ticketPrice: validateTicketPrice(values.ticketPrice),
    image: validateImageUrl(values.image),
  };

  useEffect(() => {
    let active = true;
    async function fetchEvent() {
      if (!id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setLoadError('');
      try {
        const response = await api.get(`/event/${id}`);
        const event = response.data?.data?.event;
        if (!event) throw new Error('Event was not found.');
        if (!active) return;
        const eventDate = event.date ? new Date(event.date) : null;
        const localDate = eventDate
          ? new Date(eventDate.getTime() - eventDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
          : '';
        setValues({
          title: event.title || '',
          description: event.description || '',
          date: localDate,
          location: event.location || '',
          category: event.category || 'tech',
          totalSeats: String(event.totalSeats ?? ''),
          ticketPrice: String(event.ticketPrice ?? 0),
          image: event.image || '',
        });
      } catch (requestError) {
        if (!active) return;
        const message = requestError.response?.data?.message || requestError.message || 'Unable to load this event.';
        setLoadError(message);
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

  function updateValue(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function markTouched(event) {
    setTouched({ ...touched, [event.target.name]: true });
  }

  async function submitEvent(event) {
    event.preventDefault();
    setSubmitted(true);
    const cleanValues = {
      ...values,
      title: cleanWords(values.title),
      description: values.description.trim(),
      location: cleanWords(values.location),
      image: values.image.trim(),
      date: values.date.trim(),
    };
    setValues(cleanValues);
    const cleanErrors = {
      title: validateEventTitle(cleanValues.title),
      description: validateDescription(cleanValues.description),
      date: validateFutureDate(cleanValues.date),
      location: validateLocation(cleanValues.location),
      totalSeats: validateTotalSeats(cleanValues.totalSeats),
      ticketPrice: validateTicketPrice(cleanValues.ticketPrice),
      image: validateImageUrl(cleanValues.image),
    };
    if (Object.values(cleanErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const body = {
        ...cleanValues,
        date: new Date(cleanValues.date).toISOString(),
        totalSeats: Number(cleanValues.totalSeats),
        ticketPrice: Number(cleanValues.ticketPrice),
      };
      const response = isEditing
        ? await api.put(`/event/${id}`, body)
        : await api.post('/event/create-events', body);
      notify(response.data?.message || (isEditing ? 'Event updated.' : 'Event created.'));
      navigate('/admin/events');
    } catch (requestError) {
      const message = requestError.response?.data?.message || requestError.response?.data?.error || 'Unable to save this event.';
      notify(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function showError(field) {
    return submitted || touched[field];
  }

  if (loading) return <Loader label="Loading event…" />;
  if (loadError) return <ErrorState message={loadError} onRetry={retryLoading} />;

  return (
    <section className="glass-panel mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-3xl p-6 sm:p-10">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--text-highlight)]">Event management</p>
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">{isEditing ? 'Edit event' : 'Create an event'}</h1>
      </div>
      <form className="flex flex-col gap-5" onSubmit={submitEvent} noValidate>
        <FormField id="title" label="Event title" value={values.title} onChange={updateValue} onBlur={markTouched} normalizeSpaces error={errors.title} showError={showError('title')} maxLength={100} required />
        <div className="flex flex-col gap-2">
          <label htmlFor="description" className="text-sm font-medium text-[var(--text-primary)]">Description</label>
          <textarea id="description" name="description" value={values.description} onChange={(event) => {
            event.target.value = event.target.value.replace(/^\s+/, '');
            updateValue(event);
          }} onBlur={(event) => {
            event.target.value = event.target.value.trim();
            setValues({ ...values, description: event.target.value });
            markTouched(event);
          }} maxLength={1000} autoComplete="off" rows={5} aria-invalid={showError('description') && Boolean(errors.description)} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-4 py-3 text-[var(--text-primary)] outline-none focus:border-[var(--accent)]" />
          {showError('description') && errors.description && <p className="validation-error text-sm">{errors.description}</p>}
        </div>
        <FormField id="date" label="Event date and time" type="datetime-local" value={values.date} onChange={updateValue} onBlur={markTouched} error={errors.date} showError={showError('date')} required />
        <FormField id="location" label="Location" value={values.location} onChange={updateValue} onBlur={markTouched} normalizeSpaces error={errors.location} showError={showError('location')} maxLength={100} required />
        <div className="flex flex-col gap-2">
          <label htmlFor="category" className="text-sm font-medium text-[var(--text-primary)]">Category</label>
          <select id="category" name="category" value={values.category} onChange={updateValue} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-strong)] px-4 py-3 text-[var(--text-primary)]">
            {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
          </select>
        </div>
        <NumberField id="totalSeats" label="Total seats" value={values.totalSeats} onChange={updateValue} onBlur={markTouched} error={errors.totalSeats} showError={showError('totalSeats')} min={1} max={10000} />
        <NumberField id="ticketPrice" label="Ticket price (₹)" value={values.ticketPrice} onChange={updateValue} onBlur={markTouched} error={errors.ticketPrice} showError={showError('ticketPrice')} min={0} max={100000} />
        <FormField id="image" label="Image URL" type="url" value={values.image} onChange={updateValue} onBlur={markTouched} error={errors.image} showError={showError('image')} maxLength={500} autoComplete="url" required />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : isEditing ? 'Save changes' : 'Create event'}</Button>
          <Button variant="secondary" onClick={() => navigate('/admin/events')}>Back to events</Button>
        </div>
      </form>
    </section>
  );
}

export default AdminEventForm;
