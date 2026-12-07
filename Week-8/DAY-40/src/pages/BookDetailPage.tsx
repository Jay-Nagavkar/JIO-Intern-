import { Link, useParams } from 'react-router-dom';
import { StudyLogForm } from '../components/StudyLogForm';
import { useShelfDispatch, useShelfState } from '../context/ShelfContext';
import { useBookDetail } from '../hooks/useBookDetail';
import { buildCoverUrl } from '../utils/openLibrary';

export function BookDetailPage() {
  const { workId } = useParams<{ workId: string }>();
  const { entities } = useShelfState();
  const dispatch = useShelfDispatch();

  const shelvedBook = workId ? entities[workId] : undefined;
  const { book, loading, error, retry } = useBookDetail(workId, shelvedBook);

  if (loading) {
    return (
      <section className="page-section" aria-busy="true" aria-label="Loading book details">
        <div className="detail-skeleton" />
      </section>
    );
  }

  if (error || !book) {
    return (
      <section className="page-section">
        <div className="state-banner error" role="alert">
          <h2>Unable to Load Book</h2>
          <p>{error ?? 'Requested work could not be found.'}</p>
          <div className="banner-actions">
            <button type="button" className="btn-primary" onClick={retry}>
              Try Again
            </button>
            <Link to="/" className="btn-secondary">
              Back to Catalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const coverUrl = buildCoverUrl(book.coverId, 'L');

  return (
    <section aria-labelledby="book-detail-title" className="page-section">
      <nav aria-label="Breadcrumb" className="breadcrumb-nav">
        <Link to="/">&larr; Back to Catalog</Link>
      </nav>

      <article className="detail-layout">
        <div className="detail-cover-column">
          {coverUrl ? (
            <img src={coverUrl} alt={`Cover of ${book.title}`} className="detail-cover-img" />
          ) : (
            <div className="detail-cover-placeholder" aria-hidden="true">
              <span>{book.title.slice(0, 2).toUpperCase()}</span>
            </div>
          )}

          {shelvedBook ? (
            <button
              type="button"
              className="btn-danger full-width"
              onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: { workId: book.workId } })}
            >
              Remove from Shelf
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary full-width"
              onClick={() => dispatch({ type: 'SAVE_BOOK', payload: book })}
            >
              + Add to Reading Shelf
            </button>
          )}
        </div>

        <div className="detail-info-column">
          <span className="work-id-pill">Work ID: {book.workId}</span>
          <h2 id="book-detail-title">{book.title}</h2>
          <p className="detail-authors">By {book.authors.join(', ')}</p>
          <p className="detail-publish-meta">First published: {book.firstPublishDate}</p>

          <div className="detail-description">
            <h3>Overview</h3>
            <p>{book.description}</p>
          </div>

          {book.subjects.length > 0 && (
            <div className="detail-subjects">
              <h3>Subjects &amp; Domains</h3>
              <ul className="subject-chip-list">
                {book.subjects.map((subject) => (
                  <li key={subject} className="subject-chip">
                    {subject}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {shelvedBook ? (
            <StudyLogForm
              shelvedBook={shelvedBook}
              onSaveLog={(payload) => dispatch({ type: 'UPDATE_STUDY_LOG', payload })}
            />
          ) : (
            <div className="callout-box">
              <h3>Track Your Study Notes</h3>
              <p>
                Add this book to your reading shelf to record your reading status, usefulness
                rating, and engineering takeaways.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => dispatch({ type: 'SAVE_BOOK', payload: book })}
              >
                + Save Book to Unlock Study Log
              </button>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}