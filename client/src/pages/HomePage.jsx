import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genresError, setGenresError] = useState(null);
  const [selectedGenreId, setSelectedGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [page, setPage] = useState(1);
  const [searchResetKey, setSearchResetKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get(`${API_URL}/genres`, { signal: controller.signal })
      .then((res) => {
        setGenres(Array.isArray(res.data) ? res.data : []);
        setGenresError(null);
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
          return;
        }
        setGenresError('Unable to load genres');
      });

    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch((prev) => {
      if (prev === value) return prev;
      setPage(1);
      return value;
    });
  }, []);

  const handleGenreChange = (genreId) => {
    setSelectedGenreId(genreId);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedGenreId('');
    setSearch('');
    setSortBy('default');
    setPage(1);
    setSearchResetKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
            Explore the Library Catalog
          </h1>
          <p className="mt-2 text-base text-stone-600">
            Search by title or author, filter by genre, and check live copy availability across our collection.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SearchBar key={searchResetKey} onSearch={handleSearch} initialValue={search} />
          </div>

          <div className="flex items-center gap-2 sm:w-56">
            <label htmlFor="sort-select" className="text-xs font-medium uppercase tracking-wide text-stone-500 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-800 shadow-xs focus:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-700/20"
            >
              <option value="default">Recently Added</option>
              <option value="title-asc">Title (A–Z)</option>
              <option value="title-desc">Title (Z–A)</option>
              <option value="author-asc">Author (A–Z)</option>
              <option value="author-desc">Author (Z–A)</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by genre">
            <button
              type="button"
              onClick={() => handleGenreChange('')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedGenreId === ''
                  ? 'bg-amber-800 text-white shadow-xs'
                  : 'border border-stone-200 bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              All Genres
            </button>

            {genres.map((genre) => {
              const isActive = String(selectedGenreId) === String(genre.id);
              const count = genre._count?.books;
              return (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => handleGenreChange(String(genre.id))}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-amber-800 text-white shadow-xs'
                      : 'border border-stone-200 bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {genre.name}
                  {typeof count === 'number' && (
                    <span className={`ml-1.5 ${isActive ? 'text-amber-200' : 'text-stone-400'}`}>
                      ({count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {genresError && (
            <p className="mt-2 text-xs text-rose-600">{genresError}</p>
          )}
        </div>
      </section>

      <section>
        <BookGrid
          genreId={selectedGenreId}
          search={search}
          sortBy={sortBy}
          page={page}
          onPageChange={setPage}
          onResetFilters={handleResetFilters}
        />
      </section>
    </div>
  );
}

export default HomePage;
