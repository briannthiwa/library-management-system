import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import BookDetail from './pages/BookDetail.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';

function App() {
  return (
    <ReadingListProvider>
      <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
        <Navbar />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/space-booking"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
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
                    className="mt-6 inline-flex items-center rounded-lg bg-amber-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-900"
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
    </ReadingListProvider>
  );
}

export default App;
