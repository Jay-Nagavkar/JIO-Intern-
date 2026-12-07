import { useState } from "react";
import { NetworkBanner } from "./components/NetworkBanner.tsx";
import { NoteEditorForm } from "./components/NoteEditorForm.tsx";
import { NoteList } from "./components/NoteList.tsx";
import { useLocalStorageState } from "./hooks/useLocalStorageState.ts";
import type { EngineeringNote, NoteTag, TagFilter } from "./types.ts";

const STORAGE_KEY = "dev_scratchpad_notes_v1";
const TAG_OPTIONS: readonly TagFilter[] = [
  "All",
  "Hooks",
  "Architecture",
  "Performance",
  "Debugging"
];

const SEED_NOTES: readonly EngineeringNote[] = [
  {
    id: "NT-101",
    title: "Calculate derived state directly during render",
    content: "Never mirror filtered arrays or totals in separate useState + useEffect pairs when they can be computed directly from existing state.",
    tag: "Performance",
    updatedAt: "2026-12-07"
  },
  {
    id: "NT-102",
    title: "Extract browser subscriptions into custom hooks",
    content: "Encapsulate window event listeners like online/offline or localStorage sync inside reusable hooks with clean teardown functions.",
    tag: "Hooks",
    updatedAt: "2026-12-07"
  },
  {
    id: "NT-103",
    title: "Handle user events in event handlers, not Effects",
    content: "Form validation and state resets belong inside onSubmit handlers rather than watching state changes with useEffect.",
    tag: "Architecture",
    updatedAt: "2026-12-07"
  }
];

function isNoteArray(value: unknown): value is readonly EngineeringNote[] {
  if (!Array.isArray(value)) return false;
  return value.every(item => {
    if (typeof item !== "object" || item === null) return false;
    const record = item as Record<string, unknown>;
    return (
      typeof record.id === "string" &&
      typeof record.title === "string" &&
      typeof record.content === "string" &&
      typeof record.tag === "string" &&
      typeof record.updatedAt === "string"
    );
  });
}

export function App() {
  const [notes, setNotes] = useLocalStorageState<readonly EngineeringNote[]>(
    STORAGE_KEY,
    SEED_NOTES,
    isNoteArray
  );
  const [selectedTag, setSelectedTag] = useState<TagFilter>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  function handleCreateNote(title: string, content: string, tag: NoteTag): void {
    const newNote: EngineeringNote = {
      id: `NT-${String(Date.now()).slice(-4)}`,
      title,
      content,
      tag,
      updatedAt: new Date().toISOString().slice(0, 10)
    };

    setNotes(prev => [newNote, ...prev]);
    setSelectedTag("All");
    setSearchQuery("");
  }

  function handleDeleteNote(id: string): void {
    setNotes(prev => prev.filter(note => note.id !== id));
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleNotes = notes.filter(note => {
    const matchesTag = selectedTag === "All" || note.tag === selectedTag;
    const matchesSearch =
      normalizedQuery === "" ||
      note.title.toLowerCase().includes(normalizedQuery) ||
      note.content.toLowerCase().includes(normalizedQuery);
    return matchesTag && matchesSearch;
  });

  const totalWords = visibleNotes.reduce((sum, note) => {
    const count = note.content.trim().split(/\s+/).filter(Boolean).length;
    return sum + count;
  }, 0);

  return (
    <main className="app-container">
      <NetworkBanner />

      <NoteEditorForm onCreateNote={handleCreateNote} />

      <section className="card-surface" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="section-title">Saved Engineering Notes</h2>

        <div className="toolbar-row">
          <div className="tag-filters" role="group" aria-label="Filter notes by category">
            {TAG_OPTIONS.map(tag => (
              <button
                key={tag}
                type="button"
                className={selectedTag === tag ? "tag-btn active" : "tag-btn"}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="form-control search-input"
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search note titles or body..."
            aria-label="Search engineering notes"
          />
        </div>

        <div className="derived-summary">
          <span>
            Showing {visibleNotes.length} of {notes.length} notes
          </span>
          <span>
            {totalWords} total words (derived on render)
          </span>
        </div>

        <NoteList notes={visibleNotes} onDeleteNote={handleDeleteNote} />
      </section>
    </main>
  );
}

export default App;