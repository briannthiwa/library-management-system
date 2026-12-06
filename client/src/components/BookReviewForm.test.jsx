// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import BookReviewForm from './BookReviewForm.jsx';

vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    isCancel: vi.fn(() => false),
  },
}));

describe('BookReviewForm', () => {
  let browserStorage;

  beforeEach(() => {
    const values = new Map([['access_token', 'patron-token']]);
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
    axios.get.mockResolvedValue({ data: null });
    axios.post.mockResolvedValue({
      data: {
        id: 17,
        bookId: 3,
        userId: 7,
        rating: 3,
        comment: 'Enjoyed it',
        user: { id: 7, name: 'Patron' },
      },
    });
  });

  afterEach(() => {
    cleanup();
    browserStorage.clear();
    vi.clearAllMocks();
  });

  it('submits the rating and optional comment for the authenticated patron', async () => {
    const onReviewSubmitted = vi.fn();
    render(
      <MemoryRouter>
        <BookReviewForm bookId="3" refreshKey={0} onReviewSubmitted={onReviewSubmitted} />
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByRole('button', { name: '3 stars' }));
    fireEvent.change(screen.getByLabelText(/Comment/), {
      target: { value: 'Enjoyed it' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));

    const confirmation = await screen.findByRole('status');
    expect(confirmation.textContent).toContain('Thank you for sharing your thoughts');
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/books\/3\/reviews$/),
      { rating: 3, comment: 'Enjoyed it' },
      { headers: { Authorization: 'Bearer patron-token' } },
    );
    expect(onReviewSubmitted).toHaveBeenCalledOnce();
  });

  it('does not show the submission form when the patron already reviewed the book', async () => {
    axios.get.mockResolvedValue({
      data: { review: { id: 17, rating: 5, comment: 'Already reviewed' } },
    });
    render(
      <MemoryRouter>
        <BookReviewForm bookId="3" refreshKey={0} onReviewSubmitted={vi.fn()} />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText('You have reviewed this book. Thank you for sharing your thoughts.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Submit review' })).toBeNull();
  });
});
