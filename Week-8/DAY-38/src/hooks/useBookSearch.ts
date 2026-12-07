import { useCallback, useEffect, useState } from 'react';
import type { BookSummary } from '../types/bookvault';
import { normalizeSearchResponse } from '../utils/openLibrary';

interface UseBookSearchResult {
  books: BookSummary[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useBookSearch(query: string, subject: string): UseBookSearchResult {
  const [books, setBooks] = useState<BookSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const trimmedQuery = query.trim();
    const effectiveQuery = trimmedQuery.length > 0 ? trimmedQuery : 'software architecture';

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: effectiveQuery,
          limit: '18',
          fields: 'key,title,author_name,first_publish_year,cover_i,subject,edition_count'
        });

        if (subject && subject !== 'all') {
          params.set('subject', subject);
        }

        const response = await fetch(
          `https://openlibrary.org/search.json?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Open Library responded with status ${response.status}.`);
        }

        const data: unknown = await response.json();
        const normalized = normalizeSearchResponse(data);
        setBooks(normalized);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Open Library. Check your connection and try again.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchBooks();

    return () => {
      controller.abort();
    };
  }, [query, subject, attempt]);

  return { books, loading, error, retry };
}