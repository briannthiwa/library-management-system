import { Link } from 'react-router-dom';
import { useReadingList } from '../context/useReadingList.js';

const ACCENT_PALETTE = [
  'bg-amber-700',
  'bg-emerald-700',
  'bg-sky-700',
  'bg-rose-700',
  'bg-indigo-700',
  'bg-teal-700',
];

function BookCard({ book }) {
  const { readingList, addBook, removeBook } = useReadingList();
  const isSaved = readingList.some((savedBook) => String(savedBook.id) === String(book.id));
  const accentClass = ACCENT_PALETTE[(book.genreId ?? book.id ?? 0) % ACCENT_PALETTE.length];
  const reviews = Array.isArray(book.reviews) ? book.reviews : [];
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
      <div className={`h-2 w-full ${accentClass}`} />

      <Link
        to={`/books/${book.id}`}
        className="flex flex-1 flex-col p-5 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-700/40"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
            {book.genre?.name ?? 'General'}
          </span>
          {book.publishedYear && (
            <span className="text-xs font-medium text-stone-400">
              {book.publishedYear}
            </span>
          )}
        </div>

        <h2 className="mt-3 line-clamp-2 text-lg font-semibold leading-snug text-stone-900 group-hover:text-amber-800 transition-colors">
          {book.title}
        </h2>
        <p className="mt-1 text-sm text-stone-600">by {book.author}</p>

        <div className="mt-auto pt-5 flex items-center justify-between border-t border-stone-100 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              book.copies > 0 ? 'text-emerald-700' : 'text-rose-700'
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

          {averageRating ? (
            <span className="font-medium text-amber-700">
              &#9733; {averageRating} ({reviews.length})
            </span>
          ) : (
            <span className="font-medium text-amber-800 opacity-0 group-hover:opacity-100 transition-opacity">
              Details &rarr;
            </span>
          )}
        </div>
      </Link>
      <button
        type="button"
        onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}
        aria-pressed={isSaved}
        className="border-t border-stone-100 px-5 py-3 text-left text-sm font-medium text-amber-800 transition-colors hover:bg-amber-50"
      >
        {isSaved ? 'Remove from reading list' : 'Add to reading list'}
      </button>
    </article>
  );
}

export default BookCard;
