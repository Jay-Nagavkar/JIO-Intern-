import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useShelfDispatch, useShelfState } from '../context/ShelfContext';
import type { ReadingStatus } from '../types/bookvault';
import { buildCoverUrl } from '../utils/openLibrary';

type StatusFilter = 'all' | ReadingStatus;

const STATUS_LABELS: Record<ReadingStatus, string> = {
  'want-to-read': 'Want to Read',
  reading: 'Currently Reading',
  completed: 'Completed'
};

export function ShelfPage() {
  const { entities, orderedIds } = useShelfState();
  const dispatch = useShelfDispatch();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [shelfQuery, setShelfQuery] = useState<string>('');

  const allBooks = orderedIds
    .map((id) => entities[id])
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const readingCount = allBooks.filter((b) => b.status === 'reading').length;
  const completedBooks = allBooks.filter((b) => b.status === 'completed');
  const ratedBooks = allBooks.filter((b) => b.rating !== null);
  const averageRating =
    ratedBooks.length > 0
      ? (
          ratedBooks.reduce((sum, item) => sum + (item.rating ?? 0), 0) / ratedBooks.length
        ).toFixed(1)
      : '—';

  const normalizedSearch = shelfQuery.trim().toLowerCase();
  const visibleBooks = allBooks.filter((book) => {
    const matchesStatus = statusFilter === 'all' || book.status === statusFilter;
    const matchesSearch =
      normalizedSearch.length === 0 ||
      book.title.toLowerCase().includes(normalizedSearch) ||
      book.authors.some((author) => author.toLowerCase().includes(normalizedSearch)) ||
      book.takeaway.toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesSearch;
  });

  return (
    <section aria-labelledby="shelf-heading" className="page-section">
      <div className="section-header-row">
        <div>
          <h2 id="shelf-heading">My Reading &amp; Study Shelf</h2>
          <p>Track active technical reads, log takeaways, and review rated references.</p>
        </div>
        <Link to="/" className="btn-primary">
          + Explore More Books
        </Link>
      </div>

      <div className="stats-grid" aria-label="Reading queue statistics">
        <div className="stat-card">
          <span className="stat-label">Total Shelved</span>
          <strong className="stat-value">{allBooks.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Currently Reading</span>
          <strong className="stat-value">{readingCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value">{completedBooks.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average Rating</span>
          <strong className="stat-value">{averageRating}</strong>
        </div>
      </div>

      {allBooks.length === 0 ? (
        <div className="state-banner">
          <h3>Your reading shelf is empty</h3>
          <p>
            Save books from the catalog to organize your study queue and record key engineering
            notes.
          </p>
          <Link to="/" className="btn-primary">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <>
          <div className="shelf-toolbar">
            <div className="subject-filter-bar" role="group" aria-label="Filter by reading status">
              {(
                [
                  ['all', 'All Saved'],
                  ['want-to-read', 'Want to Read'],
                  ['reading', 'Currently Reading'],
                  ['completed', 'Completed']
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={statusFilter === key ? 'filter-pill active' : 'filter-pill'}
                  aria-pressed={statusFilter === key}
                  onClick={() => setStatusFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="shelf-search-box">
              <label htmlFor="shelf-filter-input" className="sr-only">
                Filter saved books
              </label>
              <input
                id="shelf-filter-input"
                type="search"
                value={shelfQuery}
                onChange={(event) => setShelfQuery(event.target.value)}
                placeholder="Filter shelf by title, author, or takeaway..."
              />
            </div>
          </div>

          {visibleBooks.length === 0 ? (
            <div className="state-banner">
              <h3>No shelved books match your current filter</h3>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setStatusFilter('all');
                  setShelfQuery('');
                }}
              >
                Show All Shelved Books
              </button>
            </div>
          ) : (
            <div className="shelf-list">
              {visibleBooks.map((book) => {
                const coverUrl = buildCoverUrl(book.coverId, 'M');
                return (
                  <article key={book.workId} className="shelf-item-card">
                    <div className="shelf-item-cover">
                      {coverUrl ? (
                        <img src={coverUrl} alt={`Cover of ${book.title}`} />
                      ) : (
                        <div className="book-cover-placeholder" aria-hidden="true">
                          <span>{book.title.slice(0, 2).toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    <div className="shelf-item-content">
                      <div className="shelf-item-top">
                        <span className={`status-badge status-${book.status}`}>
                          {STATUS_LABELS[book.status]}
                        </span>
                        {book.rating !== null && (
                          <span className="rating-pill">Rating: {book.rating}/5</span>
                        )}
                      </div>

                      <h3>
                        <Link to={`/book/${book.workId}`}>{book.title}</Link>
                      </h3>
                      <p className="book-card-authors">{book.authors.join(', ')}</p>

                      {book.takeaway ? (
                        <blockquote className="takeaway-preview">{book.takeaway}</blockquote>
                      ) : (
                        <p className="empty-note-hint">No study takeaways recorded yet.</p>
                      )}

                      <div className="shelf-item-actions">
                        <Link to={`/book/${book.workId}`} className="btn-secondary">
                          Edit Study Log
                        </Link>
                        <button
                          type="button"
                          className="btn-danger"
                          onClick={() =>
                            dispatch({ type: 'REMOVE_BOOK', payload: { workId: book.workId } })
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}