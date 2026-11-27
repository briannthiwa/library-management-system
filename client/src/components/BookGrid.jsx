import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const SKELETON_ITEMS = Array.from({ length: 8 }, (_, index) => index);

function BookGrid({
  genreId,
  search,
  sortBy = 'default',
  page = 1,
  onPageChange,
  onResetFilters,
}) {
  const [retryTick, setRetryTick] = useState(0);
  const requestKey = `${genreId}|${search}|${page}|${retryTick}`;
  const [state, setState] = useState({
    resolvedKey: null,
    books: [],
    meta: { total: 0, page: 1, limit: 24, totalPages: 1 },
    error: null,
  });

  const loading = state.resolvedKey !== requestKey;
  const { books, meta, error } = state;

  useEffect(() => {
    const controller = new AbortController();

    const params = {
      page,
      limit: 24,
      ...(genreId ? { genreId } : {}),
      ...(search ? { search } : {}),
    };

    axios
      .get(`${API_URL}/books`, { params, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const payload = res.data;
        setState({
          resolvedKey: requestKey,
          books: Array.isArray(payload?.data) ? payload.data : [],
          meta: payload?.meta ?? { total: 0, page: 1, limit: 24, totalPages: 1 },
          error: null,
        });
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.code === 'ERR_CANCELED' || controller.signal.aborted) {
          return;
        }
        const message =
          err.response?.data?.message ||
          err.message ||
          'Unable to load the library catalog.';
        setState({
          resolvedKey: requestKey,
          books: [],
          meta: { total: 0, page: 1, limit: 24, totalPages: 1 },
          error: Array.isArray(message) ? message.join(', ') : message,
        });
      });

    return () => controller.abort();
  }, [genreId, search, page, requestKey]);

  const sortedBooks = useMemo(() => {
    const copy = [...books];
    switch (sortBy) {
      case 'title-asc':
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return copy.sort((a, b) => b.title.localeCompare(a.title));
      case 'author-asc':
        return copy.sort((a, b) => a.author.localeCompare(b.author));
      case 'author-desc':
        return copy.sort((a, b) => b.author.localeCompare(a.author));
      default:
        return copy;
    }
  }, [books, sortBy]);

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Loading books">
        <div className="mb-4 h-5 w-40 animate-pulse rounded bg-stone-200" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SKELETON_ITEMS.map((item) => (
            <div
              key={item}
              className="flex h-56 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-24 animate-pulse rounded-full bg-stone-200" />
                <div className="h-4 w-10 animate-pulse rounded bg-stone-200" />
              </div>
              <div className="mt-4 h-6 w-4/5 animate-pulse rounded bg-stone-200" />
              <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-stone-200" />
              <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4">
                <div className="h-4 w-28 animate-pulse rounded bg-stone-200" />
                <div className="h-4 w-14 animate-pulse rounded bg-stone-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"
      >
        <h2 className="text-lg font-semibold text-rose-900">
          Could not load books
        </h2>
        <p className="mt-2 text-sm text-rose-700">{error}</p>
        <button
          type="button"
          onClick={() => setRetryTick((tick) => tick + 1)}
          className="mt-5 inline-flex items-center rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    const hasActiveFilters = Boolean(genreId || search);
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-stone-900">
          No books found
        </h2>
        <p className="mt-1.5 text-sm text-stone-600">
          {hasActiveFilters
            ? 'No titles or authors matched your current search or genre filter.'
            : 'There are currently no books in the catalog.'}
        </p>
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex items-center rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900 transition-colors"
          >
            Clear All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm text-stone-600">
        <span>
          Showing <strong className="text-stone-900">{sortedBooks.length}</strong> of{' '}
          <strong className="text-stone-900">{meta.total}</strong>{' '}
          {meta.total === 1 ? 'book' : 'books'}
        </span>
        {meta.totalPages > 1 && (
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {meta.totalPages > 1 && onPageChange && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={meta.page <= 1}
            onClick={() => onPageChange(meta.page - 1)}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            Previous
          </button>
          <span className="text-sm text-stone-600">
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPageChange(meta.page + 1)}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default BookGrid;
