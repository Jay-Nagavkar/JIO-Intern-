import { loadNotes, saveNotes, clearNotes } from "./storage.js";
import { renderNotesGrid, showFormError, clearFormError } from "./ui.js";

const noteForm = document.querySelector("#note-form");
const titleInput = document.querySelector("#note-title");
const tagSelect = document.querySelector("#note-tag");
const bodyInput = document.querySelector("#note-body");
const formError = document.querySelector("#form-error");
const clearStorageBtn = document.querySelector("#clear-storage-btn");
const storageStatus = document.querySelector("#storage-status");
const notesGrid = document.querySelector("#notes-grid");

let notes = loadNotes();

function syncAndRender() {
  saveNotes(notes);
  renderNotesGrid(notesGrid, storageStatus, notes);
}

noteForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();

  if (title.length < 3) {
    showFormError(formError, "Note heading must be at least 3 characters.");
    titleInput.focus();
    return;
  }

  if (body.length < 5) {
    showFormError(formError, "Key takeaway must be at least 5 characters.");
    bodyInput.focus();
    return;
  }

  clearFormError(formError);

  const nextId = notes.length > 0 ? Math.max(...notes.map(n => n.id)) + 1 : 1;
  const formattedDate = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  notes = [
    {
      id: nextId,
      title,
      tag: tagSelect.value,
      body,
      createdAt: formattedDate
    },
    ...notes
  ];

  noteForm.reset();
  titleInput.focus();
  syncAndRender();
});

notesGrid.addEventListener("click", event => {
  const deleteBtn = event.target.closest(".delete-note-btn");
  if (!deleteBtn) return;

  const card = deleteBtn.closest(".note-card");
  if (!card) return;

  const noteId = Number(card.dataset.id);
  notes = notes.filter(note => note.id !== noteId);
  syncAndRender();
});

clearStorageBtn.addEventListener("click", () => {
  clearNotes();
  notes = [];
  renderNotesGrid(notesGrid, storageStatus, notes);
});

renderNotesGrid(notesGrid, storageStatus, notes);