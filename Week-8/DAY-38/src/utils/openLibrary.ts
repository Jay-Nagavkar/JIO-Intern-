import type { BookDetail, BookSummary } from '../types/bookvault';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractWorkId(rawKey: unknown): string | null {
  if (typeof rawKey !== 'string') {
    return null;
  }
  const cleaned = rawKey.replace(/^\/works\//, '').trim();
  return cleaned.length > 0 ? cleaned : null;
}

function extractStringArray(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: string[] = [];
  for (const entry of value) {
    if (typeof entry === 'string' && entry.trim().length > 0) {
      items.push(entry.trim());
    }
    if (items.length >= limit) {
      break;
    }
  }
  return items;
}

function extractDescription(rawDescription: unknown): string {
  if (typeof rawDescription === 'string' && rawDescription.trim().length > 0) {
    return rawDescription.trim();
  }
  if (
    isRecord(rawDescription) &&
    typeof rawDescription.value === 'string' &&
    rawDescription.value.trim().length > 0
  ) {
    return rawDescription.value.trim();
  }
  return 'No publisher synopsis is available for this work yet. Add your own technical summary in the study log below.';
}

export function buildCoverUrl(coverId: number | null, size: 'M' | 'L' = 'M'): string | null {
  if (typeof coverId !== 'number' || coverId <= 0) {
    return null;
  }
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export function normalizeSearchResponse(payload: unknown): BookSummary[] {
  if (!isRecord(payload) || !Array.isArray(payload.docs)) {
    return [];
  }

  const seenIds = new Set<string>();
  const books: BookSummary[] = [];

  for (const rawDoc of payload.docs) {
    if (!isRecord(rawDoc)) {
      continue;
    }

    const workId = extractWorkId(rawDoc.key);
    const title = typeof rawDoc.title === 'string' ? rawDoc.title.trim() : '';

    if (!workId || !title || seenIds.has(workId)) {
      continue;
    }

    seenIds.add(workId);

    const authors = extractStringArray(rawDoc.author_name, 3);
    const subjects = extractStringArray(rawDoc.subject, 4);
    const firstPublishYear =
      typeof rawDoc.first_publish_year === 'number' ? rawDoc.first_publish_year : null;
    const coverId =
      typeof rawDoc.cover_i === 'number' && rawDoc.cover_i > 0 ? rawDoc.cover_i : null;
    const editionCount =
      typeof rawDoc.edition_count === 'number' && rawDoc.edition_count > 0
        ? rawDoc.edition_count
        : 1;

    books.push({
      workId,
      title,
      authors: authors.length > 0 ? authors : ['Author Unlisted'],
      firstPublishYear,
      coverId,
      subjects,
      editionCount
    });
  }

  return books;
}

export function extractPrimaryAuthorKey(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.authors) || payload.authors.length === 0) {
    return null;
  }

  const firstEntry = payload.authors[0];
  if (!isRecord(firstEntry) || !isRecord(firstEntry.author)) {
    return null;
  }

  const key = firstEntry.author.key;
  return typeof key === 'string' && key.startsWith('/authors/') ? key : null;
}

export function normalizeAuthorName(payload: unknown): string | null {
  if (!isRecord(payload) || typeof payload.name !== 'string') {
    return null;
  }
  const trimmed = payload.name.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeWorkDetailResponse(
  payload: unknown,
  fallbackWorkId: string,
  resolvedAuthor: string | null,
  cachedSummary?: BookSummary
): BookDetail {
  if (!isRecord(payload)) {
    throw new Error('Received an invalid book detail payload from Open Library.');
  }

  const workId = extractWorkId(payload.key) ?? fallbackWorkId;
  const title =
    typeof payload.title === 'string' && payload.title.trim().length > 0
      ? payload.title.trim()
      : cachedSummary?.title ?? 'Untitled Technical Work';

  let coverId: number | null = cachedSummary?.coverId ?? null;
  if (Array.isArray(payload.covers)) {
    const validCover = payload.covers.find(
      (item): item is number => typeof item === 'number' && item > 0
    );
    if (validCover !== undefined) {
      coverId = validCover;
    }
  }

  const subjects = extractStringArray(payload.subjects, 8);
  const firstPublishDate =
    typeof payload.first_publish_date === 'string' && payload.first_publish_date.trim().length > 0
      ? payload.first_publish_date.trim()
      : cachedSummary?.firstPublishYear
        ? String(cachedSummary.firstPublishYear)
        : 'Unknown publication date';

  const authors = resolvedAuthor
    ? [resolvedAuthor]
    : cachedSummary?.authors && cachedSummary.authors.length > 0
      ? cachedSummary.authors
      : ['Author Unlisted'];

  return {
    workId,
    title,
    authors,
    firstPublishYear: cachedSummary?.firstPublishYear ?? null,
    coverId,
    subjects: subjects.length > 0 ? subjects : cachedSummary?.subjects ?? [],
    editionCount: cachedSummary?.editionCount ?? 1,
    description: extractDescription(payload.description),
    firstPublishDate
  };
}