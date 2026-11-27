import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-3 text-stone-900 hover:text-amber-800 transition-colors"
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
            <div>
              <span className="block text-lg font-semibold tracking-tight leading-none">
                Public Library
              </span>
              <span className="block text-xs text-stone-500 mt-0.5">
                Patron Catalog
              </span>
            </div>
          </Link>

          <nav aria-label="Main navigation">
            <Link
              to="/"
              className="text-sm font-medium text-stone-600 hover:text-amber-800 transition-colors"
            >
              Browse Catalog
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
                <h1 className="text-2xl font-bold text-stone-900">Page not found</h1>
                <p className="mt-2 text-sm text-stone-600">
                  The catalog page you requested does not exist.
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-flex items-center rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white hover:bg-amber-900 transition-colors"
                >
                  Back to Catalog
                </Link>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="border-t border-stone-200 bg-white py-5 text-center text-xs text-stone-500">
        Public Library Catalog &middot; Browse, search, and explore our collection
      </footer>
    </div>
  );
}

export default App;
