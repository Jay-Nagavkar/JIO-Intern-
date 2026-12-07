import { Link } from 'react-router-dom';
import { useShelfDispatch, useShelfState } from '../context/ShelfContext';
import type { BookSummary } from '../types/bookvault';
import { buildCoverUrl } from '../utils/openLibrary';

interface BookCardProps {
  book: BookSummary;
}

export function BookCard({ book }: BookCardProps) {
  const { entities } = useShelfState();
  const dispatch = useShelfDispatch();
  const isSaved = Boolean(entities[book.workId]);
  const coverUrl = buildCoverUrl(book.coverId, 'M');

  function handleShelfToggle() {
    if (isSaved) {
      dispatch({ type: 'REMOVE_BOOK', payload: { workId: book.workId } });
    } else {
      dispatch({ type: 'SAVE_BOOK', payload: book });
    }
  }

  return (
    <article className="book-card">
      <div className="book-cover-frame">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`Cover of ${book.title}`}
            className="book-cover-img"
            loading="lazy"
          />
        ) : (
          <div className="book-cover-placeholder" aria-hidden="true">
            <span>{book.title.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
      </div>

      <div className="book-card-body">
        <div className="book-meta-top">
          <span>{book.firstPublishYear ?? 'Year N/A'}</span>
          <span>&bull;</span>
          <span>
            {book.editionCount} {book.editionCount === 1 ? 'edition' : 'editions'}
          </span>
        </div>

        <h3 className="book-card-title">
          <Link to={`/book/${book.workId}`}>{book.title}</Link>
        </h3>

        <p className="book-card-authors">{book.authors.join(', ')}</p>

        {book.subjects.length > 0 && (
          <ul className="subject-chip-list" aria-label="Book subjects">
            {book.subjects.slice(0, 3).map((subject) => (
              <li key={subject} className="subject-chip">
                {subject}
              </li>
            ))}
          </ul>
        )}

        <div className="book-card-actions">
          <Link to={`/book/${book.workId}`} className="btn-secondary">
            Study &amp; Details
          </Link>
          <button
            type="button"
            className={isSaved ? 'btn-saved' : 'btn-primary'}
            onClick={handleShelfToggle}
            aria-pressed={isSaved}
          >
            {isSaved ? 'On Shelf' : '+ Save to Shelf'}
          </button>
        </div>
      </div>
    </article>
  );
}