export function showFormError(errorEl, message) {
  errorEl.textContent = message;
}

export function clearFormError(errorEl) {
  errorEl.textContent = "";
}

export function renderNotesGrid(gridEl, statusEl, notes) {
  gridEl.replaceChildren();
  statusEl.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"} saved`;

  if (notes.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "No notes stored in localStorage. Add one above.";
    emptyMsg.style.color = "#475569";
    gridEl.appendChild(emptyMsg);
    return;
  }

  for (const note of notes) {
    const card = document.createElement("article");
    card.className = "note-card";
    card.dataset.id = String(note.id);

    const topBar = document.createElement("div");
    topBar.className = "note-top";

    const badge = document.createElement("span");
    badge.className = "tag-badge";
    badge.textContent = note.tag;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-note-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete note "${note.title}"`);

    topBar.append(badge, deleteBtn);

    const contentBlock = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = note.title;

    const bodyText = document.createElement("p");
    bodyText.textContent = note.body;

    contentBlock.append(heading, bodyText);

    const dateFooter = document.createElement("div");
    dateFooter.className = "note-date";
    dateFooter.textContent = `Saved: ${note.createdAt}`;

    card.append(topBar, contentBlock, dateFooter);
    gridEl.appendChild(card);
  }
}