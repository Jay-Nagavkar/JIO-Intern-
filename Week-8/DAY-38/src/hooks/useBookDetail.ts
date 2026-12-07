import { useCallback, useEffect, useState } from 'react';
import type { BookDetail, BookSummary } from '../types/bookvault';
import {
  extractPrimaryAuthorKey,
  normalizeAuthorName,
  normalizeWorkDetailResponse
} from '../utils/openLibrary';

interface UseBookDetailResult {
  book: BookDetail | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useBookDetail(
  workId: string | undefined,
  cachedSummary?: BookSummary
): UseBookDetailResult {
  const [book, setBook] = useState<BookDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!workId) {
      setLoading(false);
      setError('Missing book identifier in route.');
      return;
    }

    const validWorkId = workId;
    const controller = new AbortController();

    async function fetchDetail() {
      setLoading(true);
      setError(null);

      try {
        const workResponse = await fetch(
          `https://openlibrary.org/works/${encodeURIComponent(validWorkId)}.json`,
          { signal: controller.signal }
        );

        if (workResponse.status === 404) {
          throw new Error('Book record was not found in Open Library.');
        }

        if (!workResponse.ok) {
          throw new Error(`Open Library returned status ${workResponse.status}.`);
        }

        const workJson: unknown = await workResponse.json();
        let resolvedAuthor: string | null = null;

        const authorKey = extractPrimaryAuthorKey(workJson);
        if (authorKey && !cachedSummary) {
          try {
            const authorRes = await fetch(`https://openlibrary.org${authorKey}.json`, {
              signal: controller.signal
            });
            if (authorRes.ok) {
              const authorJson: unknown = await authorRes.json();
              resolvedAuthor = normalizeAuthorName(authorJson);
            }
          } catch {
            resolvedAuthor = null;
          }
        }

        const normalized = normalizeWorkDetailResponse(
          workJson,
          validWorkId,
          resolvedAuthor,
          cachedSummary
        );
        setBook(normalized);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Failed to load technical book details.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchDetail();

    return () => {
      controller.abort();
    };
  }, [workId, cachedSummary, attempt]);

  return { book, loading, error, retry };
}