// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SpaceBookingPage from './SpaceBookingPage.jsx';

vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    isCancel: vi.fn(() => false),
  },
}));

describe('SpaceBookingPage', () => {
  let browserStorage;

  beforeEach(() => {
    const values = new Map();
    browserStorage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
      clear: () => values.clear(),
    };
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: browserStorage,
    });
    browserStorage.setItem('access_token', 'test-access-token');
    axios.get.mockResolvedValue({
      data: [{ id: 4, name: 'Quiet Study Room' }],
    });
    axios.post.mockResolvedValue({
      data: { id: 10, space: { name: 'Quiet Study Room' } },
    });
  });

  afterEach(() => {
    cleanup();
    browserStorage.clear();
    vi.clearAllMocks();
  });

  async function fillBookingForm() {
    await screen.findByRole('option', { name: 'Quiet Study Room' });
    fireEvent.change(screen.getByLabelText('Space'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2030-07-14' },
    });
    fireEvent.change(screen.getByLabelText('Start time'), {
      target: { value: '10:00' },
    });
    fireEvent.change(screen.getByLabelText('End time'), {
      target: { value: '11:00' },
    });
  }

  it('submits the selected space, ISO time range, and bearer token', async () => {
    render(<SpaceBookingPage />);
    await fillBookingForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit booking request' }));

    await screen.findByRole('status');

    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/bookings$/),
      {
        spaceId: 4,
        startTime: new Date('2030-07-14T10:00').toISOString(),
        endTime: new Date('2030-07-14T11:00').toISOString(),
      },
      { headers: { Authorization: 'Bearer test-access-token' } },
    );
    expect(screen.getByRole('status').textContent).toContain('pending confirmation');
  });

  it('shows the server conflict when the selected time is already booked', async () => {
    axios.post.mockRejectedValue({
      response: { data: { message: 'The selected space is already booked for that time.' } },
    });
    render(<SpaceBookingPage />);
    await fillBookingForm();
    fireEvent.click(screen.getByRole('button', { name: 'Submit booking request' }));

    const errorMessage = await screen.findByText(
      'The selected space is already booked for that time.',
    );
    expect(errorMessage.textContent).toContain('already booked');
    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it('does not call the API for an invalid time range', async () => {
    render(<SpaceBookingPage />);
    await fillBookingForm();
    fireEvent.change(screen.getByLabelText('End time'), {
      target: { value: '09:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit booking request' }));

    expect((await screen.findByRole('alert')).textContent).toContain(
      'End time must be later than start time.',
    );
    expect(axios.post).not.toHaveBeenCalled();
  });
});
