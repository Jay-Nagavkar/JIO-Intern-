import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { useBookSearch } from '../hooks/useBookSearch';

const SUBJECT_FILTERS = [
  { id: 'all', label: 'All Topics' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'system design', label: 'System Design' },
  { id: 'software engineering', label: 'Software Engineering' },
  { id: 'algorithms', label: 'Algorithms' }
] as const;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeQuery = searchParams.get('q') ?? '';
  const activeSubject = searchParams.get('subject') ?? 'all';
  const [draftQuery, setDraftQuery] = useState<string>(activeQuery);

  const { books, loading, error, retry } = useBookSearch(activeQuery, activeSubject);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    const trimmed = draftQuery.trim();
    if (trimmed) {
      next.set('q', trimmed);
    } else {
      next.delete('q');
    }
    setSearchParams(next);
  }

  function handleSubjectSelect(subjectId: string) {
    const next = new URLSearchParams(searchParams);
    if (subjectId === 'all') {
      next.delete('subject');
    } else {
      next.set('subject', subjectId);
    }
    setSearchParams(next);
  }

  function handleClearFilters() {
    setDraftQuery('');
    setSearchParams({});
  }

  return (
    <section aria-labelledby="catalog-heading" className="page-section">
      <div className="hero-panel">
        <h2 id="catalog-heading">Discover Technical Books</h2>
        <p>
          Search Open Library works by title, author, or engineering domain and curate your
          personal study queue.
        </p>

        <form className="search-bar" onSubmit={handleSearchSubmit} role="search">
          <label htmlFor="catalog-search-input" className="sr-only">
            Search technical books
          </label>
          <input
            id="catalog-search-input"
            type="search"
            value={draftQuery}
            onChange={(event) => setDraftQuery(event.target.value)}
            placeholder="Search e.g. Clean Architecture, Designing Data-Intensive Applications..."
          />
          <button type="submit" className="btn-primary">
            Search Catalog
          </button>
        </form>

        <div className="subject-filter-bar" role="group" aria-label="Filter by engineering topic">
          {SUBJECT_FILTERS.map((item) => {
            const isActive = activeSubject === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={isActive ? 'filter-pill active' : 'filter-pill'}
                aria-pressed={isActive}
                onClick={() => handleSubjectSelect(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <div className="book-grid" aria-busy="true" aria-label="Loading books">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton-card" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="state-banner error" role="alert">
          <h3>Catalog Request Failed</h3>
          <p>{error}</p>
          <button type="button" className="btn-primary" onClick={retry}>
            Retry Search
          </button>
        </div>
      )}

      {!loading && !error && books.length === 0 && (
        <div className="state-banner">
          <h3>No matching technical works found</h3>
          <p>Try broadening your search keywords or resetting the active topic filter.</p>
          <button type="button" className="btn-secondary" onClick={handleClearFilters}>
            Reset Filters
          </button>
        </div>
      )}

      {!loading && !error && books.length > 0 && (
        <>
          <div className="results-bar">
            <p>
              Showing <strong>{books.length}</strong> results
              {activeQuery ? ` for "${activeQuery}"` : ' in Software Architecture'}
            </p>
            {(activeQuery || activeSubject !== 'all') && (
              <button type="button" className="btn-link" onClick={handleClearFilters}>
                Clear filters
              </button>
            )}
          </div>

          <div className="book-grid">
            {books.map((book) => (
              <BookCard key={book.workId} book={book} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}