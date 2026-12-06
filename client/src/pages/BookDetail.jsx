import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import BookReviewForm from '../components/BookReviewForm.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function BookDetail() {
  const { id } = useParams();
  const [retryTick, setRetryTick] = useState(0);
  const refreshBook = useCallback(() => setRetryTick((tick) => tick + 1), []);
  const requestKey = `${id}|${retryTick}`;
  const [state, setState] = useState({
    resolvedKey: null,
    book: null,
    error: null,
    notFound: false,
  });

  const loading = state.resolvedKey !== requestKey;
  const { book, error, notFound } = state;

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          resolvedKey: requestKey,
          book: res.data,
          error: null,
          notFound: false,
        });
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.code === 'ERR_CANCELED' || controller.signal.aborted) {
          return;
        }
        const message =
          err.response?.data?.message ||
          err.message ||
          'Unable to load book details.';
        setState({
          resolvedKey: requestKey,
          book: null,
          error: Array.isArray(message) ? message.join(', ') : message,
          notFound: err.response?.status === 404,
        });
      });

    return () => controller.abort();
  }, [id, requestKey]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6" aria-busy="true" aria-label="Loading book details">
        <div className="h-5 w-32 animate-pulse rounded bg-stone-200" />
        <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-xs">
          <div className="h-6 w-28 animate-pulse rounded-full bg-stone-200" />
          <div className="mt-4 h-9 w-3/4 animate-pulse rounded bg-stone-200" />
          <div className="mt-2 h-5 w-1/3 animate-pulse rounded bg-stone-200" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className="h-20 animate-pulse rounded-xl bg-stone-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-xs">
        <h1 className="text-xl font-bold text-stone-900">
          {notFound ? 'Book Not Found' : 'Unable to Load Book'}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {error || 'We could not find details for this book.'}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors"
          >
            &larr; Back to Catalog
          </Link>
          {!notFound && (
            <button
              type="button"
              onClick={() => setRetryTick((tick) => tick + 1)}
              className="inline-flex items-center rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900 transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  const reviews = Array.isArray(book.reviews) ? book.reviews : [];
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-amber-800 transition-colors"
      >
        &larr; Back to Catalog
      </Link>

      <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="h-2.5 w-full bg-amber-800" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
              {book.genre?.name ?? 'General'}
            </span>

            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                book.copies > 0
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                  : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  book.copies > 0 ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              {book.copies > 0
                ? `${book.copies} ${book.copies === 1 ? 'copy' : 'copies'} available`
                : 'Currently unavailable'}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            {book.title}
          </h1>
          <p className="mt-1.5 text-lg text-stone-600">by {book.author}</p>

          <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Published Year
              </dt>
              <dd className="mt-1 text-base font-semibold text-stone-900">
                {book.publishedYear ?? 'Not listed'}
              </dd>
            </div>

            <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
                ISBN
              </dt>
              <dd className="mt-1 text-base font-semibold text-stone-900 break-all">
                {book.isbn ?? 'Not listed'}
              </dd>
            </div>

            <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Copies on Shelf
              </dt>
              <dd className="mt-1 text-base font-semibold text-stone-900">
                {book.copies}
              </dd>
            </div>

            <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Patron Rating
              </dt>
              <dd className="mt-1 text-base font-semibold text-stone-900">
                {averageRating ? `${averageRating} / 5 (${reviews.length})` : 'No reviews yet'}
              </dd>
            </div>
          </dl>
        </div>
      </article>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-lg font-semibold text-stone-900">
          Patron Reviews ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">
            No patron reviews have been posted for this book yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-100">
            {reviews.map((review) => (
              <li key={review.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-stone-900">
                    {review.user?.name ?? 'Library Patron'}
                  </span>
                  <span className="text-sm font-medium text-amber-700">
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(Math.max(0, 5 - review.rating))}
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-1.5 text-sm text-stone-600">{review.comment}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        <BookReviewForm
          bookId={id}
          refreshKey={retryTick}
          onReviewSubmitted={refreshBook}
        />
      </section>
    </div>
  );
}

export default BookDetail;
