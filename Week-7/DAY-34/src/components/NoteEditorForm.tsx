import { useState } from "react";
import type { FormEvent } from "react";
import type { NoteTag } from "../types.ts";

interface NoteEditorFormProps {
  readonly onCreateNote: (title: string, content: string, tag: NoteTag) => void;
}

function isNoteTag(value: string): value is NoteTag {
  return (
    value === "Architecture" ||
    value === "Hooks" ||
    value === "Performance" ||
    value === "Debugging"
  );
}

export function NoteEditorForm({ onCreateNote }: NoteEditorFormProps) {
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [tag, setTag] = useState<NoteTag>("Hooks");
  const [errorMsg, setErrorMsg] = useState<string>("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (cleanTitle.length < 3) {
      setErrorMsg("Note title must be at least 3 characters.");
      return;
    }

    if (cleanContent.length < 5) {
      setErrorMsg("Note details must be at least 5 characters.");
      return;
    }

    setErrorMsg("");
    onCreateNote(cleanTitle, cleanContent, tag);
    setTitle("");
    setContent("");
    setTag("Hooks");
  }

  return (
    <section className="card-surface" aria-labelledby="editor-heading">
      <h2 id="editor-heading" className="section-title">Capture Technical Note</h2>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <div className="field-group field-grow">
            <label htmlFor="note-title">Title *</label>
            <input
              type="text"
              id="note-title"
              className="form-control"
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="e.g., Compute filtered lists during render instead of useEffect"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="note-tag">Category</label>
            <select
              id="note-tag"
              className="form-control"
              value={tag}
              onChange={event => {
                if (isNoteTag(event.target.value)) {
                  setTag(event.target.value);
                }
              }}
            >
              <option value="Hooks">Hooks</option>
              <option value="Architecture">Architecture</option>
              <option value="Performance">Performance</option>
              <option value="Debugging">Debugging</option>
            </select>
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="note-content">Details *</label>
          <textarea
            id="note-content"
            className="form-control textarea-control"
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder="Document architectural trade-offs or hook design rules..."
            required
          />
        </div>

        <p className="error-msg" role="alert" aria-live="assertive">
          {errorMsg}
        </p>

        <div>
          <button type="submit" className="btn btn-primary">
            Save Note Locally
          </button>
        </div>
      </form>
    </section>
  );
}