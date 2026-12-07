import { useEffect, useState, type FormEvent } from 'react';
import type {
  ReadingStatus,
  ShelvedBook,
  StudyFormErrors,
  StudyFormValues
} from '../types/bookvault';

interface StudyLogFormProps {
  shelvedBook: ShelvedBook;
  onSaveLog: (payload: {
    workId: string;
    status: ReadingStatus;
    rating: number | null;
    takeaway: string;
  }) => void;
}

const MAX_TAKEAWAY_LENGTH = 500;
const MIN_COMPLETED_TAKEAWAY = 20;

export function validateStudyForm(values: StudyFormValues): StudyFormErrors {
  const errors: StudyFormErrors = {};
  const trimmedTakeaway = values.takeaway.trim();

  if (values.rating !== '') {
    const numericRating = Number(values.rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      errors.rating = 'Rating must be a whole number between 1 and 5.';
    }
  } else if (values.status === 'completed') {
    errors.rating = 'Please select a 1–5 usefulness rating when marking a book completed.';
  }

  if (trimmedTakeaway.length > MAX_TAKEAWAY_LENGTH) {
    errors.takeaway = `Takeaway notes cannot exceed ${MAX_TAKEAWAY_LENGTH} characters.`;
  } else if (
    values.status === 'completed' &&
    trimmedTakeaway.length < MIN_COMPLETED_TAKEAWAY
  ) {
    errors.takeaway = `Completed books require at least ${MIN_COMPLETED_TAKEAWAY} characters of key takeaways.`;
  }

  return errors;
}

export function StudyLogForm({ shelvedBook, onSaveLog }: StudyLogFormProps) {
  const [values, setValues] = useState<StudyFormValues>({
    status: shelvedBook.status,
    rating: shelvedBook.rating !== null ? String(shelvedBook.rating) : '',
    takeaway: shelvedBook.takeaway
  });
  const [errors, setErrors] = useState<StudyFormErrors>({});
  const [savedNotice, setSavedNotice] = useState<string>('');

  useEffect(() => {
    setValues({
      status: shelvedBook.status,
      rating: shelvedBook.rating !== null ? String(shelvedBook.rating) : '',
      takeaway: shelvedBook.takeaway
    });
    setErrors({});
  }, [shelvedBook.workId, shelvedBook.status, shelvedBook.rating, shelvedBook.takeaway]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateStudyForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSavedNotice('');
      return;
    }

    onSaveLog({
      workId: shelvedBook.workId,
      status: values.status,
      rating: values.rating === '' ? null : Number(values.rating),
      takeaway: values.takeaway
    });
    setSavedNotice('Study progress and notes saved to your shelf.');
  }

  return (
    <form className="study-form" onSubmit={handleSubmit} noValidate>
      <div className="study-form-header">
        <h3>Study Progress &amp; Takeaway Log</h3>
        <span className="last-updated-tag">
          Updated {new Date(shelvedBook.updatedAt).toLocaleDateString()}
        </span>
      </div>

      <div className="form-grid-two">
        <div className="form-field">
          <label htmlFor="reading-status">Reading Status</label>
          <select
            id="reading-status"
            value={values.status}
            onChange={(event) => {
              setSavedNotice('');
              setValues((prev) => ({
                ...prev,
                status: event.target.value as ReadingStatus
              }));
            }}
          >
            <option value="want-to-read">Want to Read</option>
            <option value="reading">Currently Reading</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="usefulness-rating">Usefulness Rating (1–5)</label>
          <select
            id="usefulness-rating"
            value={values.rating}
            aria-invalid={Boolean(errors.rating)}
            aria-describedby={errors.rating ? 'rating-error' : undefined}
            onChange={(event) => {
              setSavedNotice('');
              setValues((prev) => ({ ...prev, rating: event.target.value }));
            }}
          >
            <option value="">Not rated yet</option>
            <option value="5">5 — Essential Reference</option>
            <option value="4">4 — Strong Practical Value</option>
            <option value="3">3 — Solid Overview</option>
            <option value="2">2 — Niche / Dated</option>
            <option value="1">1 — Skip</option>
          </select>
          {errors.rating && (
            <p id="rating-error" className="field-error" role="alert">
              {errors.rating}
            </p>
          )}
        </div>
      </div>

      <div className="form-field">
        <div className="label-row">
          <label htmlFor="study-takeaway">Key Engineering Takeaways</label>
          <span className="char-counter">
            {values.takeaway.trim().length}/{MAX_TAKEAWAY_LENGTH}
          </span>
        </div>
        <textarea
          id="study-takeaway"
          rows={4}
          placeholder="Summarize core architectural patterns, mental models, or chapters to revisit..."
          value={values.takeaway}
          aria-invalid={Boolean(errors.takeaway)}
          aria-describedby={errors.takeaway ? 'takeaway-error' : 'takeaway-hint'}
          onChange={(event) => {
            setSavedNotice('');
            setValues((prev) => ({ ...prev, takeaway: event.target.value }));
          }}
        />
        <p id="takeaway-hint" className="field-hint">
          Required (minimum 20 characters) when status is set to Completed.
        </p>
        {errors.takeaway && (
          <p id="takeaway-error" className="field-error" role="alert">
            {errors.takeaway}
          </p>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary">
          Save Study Log
        </button>
        {savedNotice && (
          <p className="save-confirmation" role="status">
            {savedNotice}
          </p>
        )}
      </div>
    </form>
  );
}