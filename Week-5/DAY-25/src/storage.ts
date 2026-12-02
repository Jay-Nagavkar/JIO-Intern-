import type { Repository } from "./types.ts";

const BOOKMARKS_KEY = "repopulse_bookmarks_ts_v1";

function isRepository(value: unknown): value is Repository {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.fullName === "string" &&
    typeof candidate.url === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.language === "string" &&
    typeof candidate.stars === "number"
  );
}

export function loadBookmarks(): Repository[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (raw === null) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isRepository);
  } catch {
    return [];
  }
}

export function saveBookmarks(bookmarks: readonly Repository[]): void {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
}

export function toggleBookmarkRecord(
  bookmarks: readonly Repository[],
  repo: Repository
): Repository[] {
  const exists = bookmarks.some(item => item.id === repo.id);
  const updated = exists
    ? bookmarks.filter(item => item.id !== repo.id)
    : [repo, ...bookmarks];

  saveBookmarks(updated);
  return updated;
}