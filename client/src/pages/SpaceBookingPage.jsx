import { useState } from 'react';

const SPACES = [
  { id: 'quiet-study-room', name: 'Quiet Study Room' },
  { id: 'group-study-room', name: 'Group Study Room' },
  { id: 'computer-workstation', name: 'Computer Workstation' },
];

function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
    setConfirmation('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (form.endTime <= form.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const spaceName = SPACES.find((space) => space.id === form.space)?.name;
    setConfirmation(
      `Your ${spaceName} request for ${form.date}, ${form.startTime}-${form.endTime} is ready. Booking submission will be connected to the library service soon.`,
    );
  };

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
          Space reservations
        </p>
        <h1 className="mt-1 text-2xl font-bold text-stone-900">Book a library space</h1>
        <p className="mt-2 text-sm text-stone-600">
          Choose a space and time. This form is ready for booking service integration.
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
            name="space"
            required
            value={form.space}
            onChange={handleChange}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
          >
            <option value="">Select a space</option>
            {SPACES.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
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
            className="w-full rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-900"
          >
            Review booking request
          </button>
        </div>
      </form>
    </section>
  );
}

export default SpaceBookingPage;
