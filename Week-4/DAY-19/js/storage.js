const STORAGE_KEY = "jay_sprint_notes_v1";

const DEFAULT_NOTES = [
  {
    id: 1,
    title: "ES Module Separation",
    tag: "JavaScript",
    body: "Split storage, DOM rendering, and event orchestration into focused files using export and import.",
    createdAt: "Dec 1, 2026"
  },
  {
    id: 2,
    title: "localStorage Serialization",
    tag: "Architecture",
    body: "Use JSON.stringify before saving arrays and JSON.parse inside try/catch when reading.",
    createdAt: "Dec 1, 2026"
  }
];

export function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveNotes(DEFAULT_NOTES);
      return [...DEFAULT_NOTES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_NOTES];
  } catch {
    return [...DEFAULT_NOTES];
  }
}

export function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function clearNotes() {
  localStorage.removeItem(STORAGE_KEY);
}