import { Link } from 'react-router-dom';
import { useReadingList } from '../context/useReadingList.js';

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Your saved books
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900">
            Reading List
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved on this device.
          </p>
        </div>
        {readingList.length > 0 && (
          <button
            type="button"
            onClick={clearList}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
          >
            Clear list
          </button>
        )}
      </div>

      {readingList.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-xs">
          <h2 className="text-lg font-semibold text-stone-900">Your list is empty</h2>
          <p className="mt-1 text-sm text-stone-600">
            Save a book from the catalog to keep it here.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-900"
          >
            Browse catalog
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {readingList.map((book) => (
            <li
              key={book.id}
              className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <span className="text-xs font-medium text-stone-500">
                {book.genre?.name ?? 'General'}
              </span>
              <Link to={`/books/${book.id}`} className="mt-2 hover:text-amber-800">
                <h2 className="text-lg font-semibold text-stone-900">{book.title}</h2>
              </Link>
              <p className="mt-1 text-sm text-stone-600">by {book.author}</p>
              <button
                type="button"
                onClick={() => removeBook(book.id)}
                className="mt-5 self-start text-sm font-medium text-rose-700 hover:text-rose-900"
              >
                Remove from list
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ReadingListPage;
