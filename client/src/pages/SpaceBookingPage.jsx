import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function getLocalDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getErrorMessage(error, fallback) {
  const message = error.response?.data?.message || error.message || fallback;
  return Array.isArray(message) ? message.join(', ') : message;
}

function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [isLoadingSpaces, setIsLoadingSpaces] = useState(true);
  const [spacesError, setSpacesError] = useState('');
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get(`${API_URL}/spaces`, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) {
          setSpaces(Array.isArray(response.data) ? response.data : []);
          setSpacesError('');
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted && !axios.isCancel(requestError)) {
          setSpacesError(getErrorMessage(requestError, 'Unable to load library spaces.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingSpaces(false);
        }
      });

    return () => controller.abort();
  }, []);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
    setConfirmation('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setConfirmation('');

    const startTime = new Date(`${form.date}T${form.startTime}`);
    const endTime = new Date(`${form.date}T${form.endTime}`);
    if (
      !Number.isFinite(startTime.getTime()) ||
      !Number.isFinite(endTime.getTime()) ||
      endTime <= startTime
    ) {
      setError('End time must be later than start time.');
      return;
    }

    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
      setError('Your session has expired. Log in again to book a space.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/bookings`,
        {
          spaceId: Number(form.spaceId),
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      const spaceName = response.data?.space?.name || 'library space';
      setConfirmation(
        `Your booking request for ${spaceName} on ${form.date}, ${form.startTime}-${form.endTime} was submitted and is pending confirmation.`,
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Unable to submit your booking request.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
          Space reservations
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">Book a library space</h1>
        <p className="mt-2 text-sm text-stone-600">
          Choose an available space and time. Overlapping reservations are rejected.
        </p>
      </div>

      <form className="mt-6 grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
        <div className="sm:col-span-2">
          <label
            htmlFor="booking-space"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Space
          </label>
          <select
            id="booking-space"
            name="spaceId"
            required
            disabled={isLoadingSpaces || spaces.length === 0}
            value={form.spaceId}
            onChange={handleChange}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20 disabled:bg-stone-100"
          >
            <option value="">
              {isLoadingSpaces ? 'Loading spaces...' : 'Select a space'}
            </option>
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
          {spacesError && (
            <p role="alert" className="mt-2 text-sm text-rose-700">
              {spacesError}
            </p>
          )}
          {!isLoadingSpaces && !spacesError && spaces.length === 0 && (
            <p className="mt-2 text-sm text-stone-600">No spaces are currently available.</p>
          )}
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="booking-date"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Date
          </label>
          <input
            id="booking-date"
            name="date"
            type="date"
            min={getLocalDateValue()}
            required
            value={form.date}
            onChange={handleChange}
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
          />
        </div>
        <div>
          <label
            htmlFor="booking-start-time"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Start time
          </label>
          <input
            id="booking-start-time"
            name="startTime"
            type="time"
            required
            value={form.startTime}
            onChange={handleChange}
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
          />
        </div>
        <div>
          <label
            htmlFor="booking-end-time"
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            End time
          </label>
          <input
            id="booking-end-time"
            name="endTime"
            type="time"
            required
            value={form.endTime}
            onChange={handleChange}
            className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
          />
        </div>
        {error && (
          <p role="alert" className="sm:col-span-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        {confirmation && (
          <p
            role="status"
            className="sm:col-span-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
          >
            {confirmation}
          </p>
        )}
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isLoadingSpaces || spaces.length === 0 || isSubmitting}
            className="w-full rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-900 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Submitting...' : 'Submit booking request'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default SpaceBookingPage;
