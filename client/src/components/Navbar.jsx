import { Link } from 'react-router-dom';
import { useReadingList } from '../context/useReadingList.js';

function Navbar() {
  const { readingList } = useReadingList();

  return (
    <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 text-stone-900 transition-colors hover:text-amber-800"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-800 text-white shadow-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
            </svg>
          </span>
          <span>
            <span className="block text-lg font-semibold leading-none tracking-tight">
              Public Library
            </span>
            <span className="mt-0.5 block text-xs text-stone-500">Patron Catalog</span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
        >
          <Link to="/" className="text-stone-600 transition-colors hover:text-amber-800">
            Browse Catalog
          </Link>
          <Link
            to="/reading-list"
            className="text-stone-600 transition-colors hover:text-amber-800"
          >
            Reading List
            <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
              {readingList.length}
            </span>
          </Link>
          <Link
            to="/space-booking"
            className="text-stone-600 transition-colors hover:text-amber-800"
          >
            Book a Space
          </Link>
          <Link to="/login" className="text-stone-600 transition-colors hover:text-amber-800">
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-amber-800 px-3 py-2 text-white transition-colors hover:bg-amber-900"
          >
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
