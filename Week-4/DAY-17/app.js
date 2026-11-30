const issueForm = document.querySelector("#issue-form");
const issueTitleInput = document.querySelector("#issue-title");
const issueSeveritySelect = document.querySelector("#issue-severity");
const charCounter = document.querySelector("#char-counter");
const titleError = document.querySelector("#title-error");
const clearResolvedBtn = document.querySelector("#clear-resolved-btn");
const searchInput = document.querySelector("#search-input");
const statusSummary = document.querySelector("#status-summary");
const issueList = document.querySelector("#issue-list");

const SEVERITY_LEVELS = ["Minor", "Major", "Critical"];

let issues = [
  { id: 1, title: "Prevent form reload with event.preventDefault()", severity: "Major", resolved: false },
  { id: 2, title: "Verify keyboard focus rings on dynamic buttons", severity: "Minor", resolved: true }
];

let searchQuery = "";

function validateTitle(rawValue) {
  const trimmed = rawValue.trim();
  if (trimmed.length === 0) {
    return "Issue summary is required.";
  }
  if (trimmed.length < 5) {
    return "Issue summary must be at least 5 characters.";
  }
  if (!/[a-zA-Z0-9]/.test(trimmed)) {
    return "Issue summary must contain alphanumeric characters.";
  }
  return "";
}

function updateInputValidationUI(showEmptyError) {
  const value = issueTitleInput.value;
  charCounter.textContent = `${value.length} / 60`;

  const errorMessage = validateTitle(value);
  if (value.length === 0 && !showEmptyError) {
    titleError.textContent = "";
    issueTitleInput.classList.remove("input-invalid", "input-valid");
    return false;
  }

  if (errorMessage) {
    titleError.textContent = errorMessage;
    issueTitleInput.classList.add("input-invalid");
    issueTitleInput.classList.remove("input-valid");
    return false;
  }

  titleError.textContent = "";
  issueTitleInput.classList.remove("input-invalid");
  issueTitleInput.classList.add("input-valid");
  return true;
}

function buildIssueElement(issue) {
  const li = document.createElement("li");
  li.className = "issue-item";
  li.dataset.id = String(issue.id);
  if (issue.resolved) {
    li.classList.add("resolved");
  }

  const infoDiv = document.createElement("div");
  infoDiv.className = "issue-info";

  const badge = document.createElement("span");
  badge.className = `severity-badge severity-${issue.severity.toLowerCase()}`;
  badge.textContent = issue.severity;

  const textSpan = document.createElement("span");
  textSpan.className = "issue-text";
  textSpan.textContent = issue.title;

  infoDiv.append(badge, textSpan);

  const actionsDiv = document.createElement("div");
  actionsDiv.className = "item-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "action-btn";
  toggleBtn.dataset.action = "toggle";
  toggleBtn.textContent = issue.resolved ? "Reopen" : "Resolve";

  const escalateBtn = document.createElement("button");
  escalateBtn.type = "button";
  escalateBtn.className = "action-btn";
  escalateBtn.dataset.action = "escalate";
  escalateBtn.textContent = "Cycle Severity";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "action-btn danger";
  deleteBtn.dataset.action = "delete";
  deleteBtn.textContent = "Delete";

  actionsDiv.append(toggleBtn, escalateBtn, deleteBtn);
  li.append(infoDiv, actionsDiv);

  return li;
}

function renderIssues() {
  issueList.replaceChildren();

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleIssues = issues.filter(item =>
    item.title.toLowerCase().includes(normalizedSearch) ||
    item.severity.toLowerCase().includes(normalizedSearch)
  );

  if (visibleIssues.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No matching issues found.";
    emptyItem.style.color = "#64748b";
    issueList.appendChild(emptyItem);
  } else {
    for (const issue of visibleIssues) {
      issueList.appendChild(buildIssueElement(issue));
    }
  }

  const openCount = issues.filter(i => !i.resolved).length;
  statusSummary.textContent = `${openCount} open / ${issues.length} total`;
}

issueTitleInput.addEventListener("input", () => {
  updateInputValidationUI(false);
});

searchInput.addEventListener("input", event => {
  searchQuery = event.target.value;
  renderIssues();
});

issueForm.addEventListener("submit", event => {
  event.preventDefault();

  const isValid = updateInputValidationUI(true);
  if (!isValid) {
    issueTitleInput.focus();
    return;
  }

  const nextId = issues.length > 0 ? Math.max(...issues.map(i => i.id)) + 1 : 1;
  issues = [
    ...issues,
    {
      id: nextId,
      title: issueTitleInput.value.trim(),
      severity: issueSeveritySelect.value,
      resolved: false
    }
  ];

  issueForm.reset();
  charCounter.textContent = "0 / 60";
  issueTitleInput.classList.remove("input-valid", "input-invalid");
  issueTitleInput.focus();
  renderIssues();
});

issueList.addEventListener("click", event => {
  const actionBtn = event.target.closest("[data-action]");
  if (!actionBtn) return;

  const itemEl = actionBtn.closest(".issue-item");
  if (!itemEl) return;

  const issueId = Number(itemEl.dataset.id);
  const action = actionBtn.dataset.action;

  if (action === "delete") {
    issues = issues.filter(item => item.id !== issueId);
  } else if (action === "toggle") {
    issues = issues.map(item =>
      item.id === issueId ? { ...item, resolved: !item.resolved } : item
    );
  } else if (action === "escalate") {
    issues = issues.map(item => {
      if (item.id !== issueId) return item;
      const nextIndex = (SEVERITY_LEVELS.indexOf(item.severity) + 1) % SEVERITY_LEVELS.length;
      return { ...item, severity: SEVERITY_LEVELS[nextIndex] };
    });
  }

  renderIssues();
});

clearResolvedBtn.addEventListener("click", () => {
  issues = issues.filter(item => !item.resolved);
  renderIssues();
});

renderIssues();