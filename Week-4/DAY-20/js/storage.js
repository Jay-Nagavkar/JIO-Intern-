const BOOKMARKS_KEY = "repopulse_bookmarks_v1";

export function loadBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(bookmarks) {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
}

export function toggleBookmarkRecord(bookmarks, repo) {
  const exists = bookmarks.some(item => item.id === repo.id);
  const updated = exists
    ? bookmarks.filter(item => item.id !== repo.id)
    : [repo, ...bookmarks];
  saveBookmarks(updated);
  return updated;
}