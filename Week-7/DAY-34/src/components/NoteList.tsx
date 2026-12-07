import type { EngineeringNote } from "../types.ts";

interface NoteListProps {
  readonly notes: readonly EngineeringNote[];
  readonly onDeleteNote: (id: string) => void;
}

function countWords(text: string): number {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  return tokens.length;
}

export function NoteList({ notes, onDeleteNote }: NoteListProps) {
  if (notes.length === 0) {
    return (
      <p className="empty-state">
        No engineering notes match the current tag or search filter.
      </p>
    );
  }

  return (
    <div className="notes-grid">
      {notes.map(note => (
        <article key={note.id} className="note-card">
          <div>
            <div className="note-top">
              <span className="note-tag">{note.tag}</span>
              <button
                type="button"
                className="delete-btn"
                onClick={() => onDeleteNote(note.id)}
                aria-label={`Delete ${note.title}`}
              >
                Delete
              </button>
            </div>

            <h3 className="note-title">{note.title}</h3>
            <p className="note-body">{note.content}</p>
          </div>

          <div className="note-footer">
            <span>{countWords(note.content)} words</span>
            <span>{note.updatedAt}</span>
          </div>
        </article>
      ))}
    </div>
  );
}