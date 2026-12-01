import { searchRepositories } from "./api.js";
import { loadBookmarks, toggleBookmarkRecord } from "./storage.js";
import { setBannerState, renderRepositories } from "./ui.js";

const searchForm = document.querySelector("#search-form");
const queryInput = document.querySelector("#query-input");
const sortSelect = document.querySelector("#sort-select");
const searchBtn = document.querySelector("#search-btn");
const validationMsg = document.querySelector("#validation-msg");
const localFilterInput = document.querySelector("#local-filter");
const resultsMeta = document.querySelector("#results-meta");
const statusBanner = document.querySelector("#status-banner");
const repoGrid = document.querySelector("#repo-grid");
const viewTabs = document.querySelector(".view-tabs");
const bookmarkCountEl = document.querySelector("#bookmark-count");

let apiResults = [];
let bookmarks = loadBookmarks();
let activeView = "explore";

function updateBookmarkCounter() {
  bookmarkCountEl.textContent = String(bookmarks.length);
}

function renderActiveView() {
  updateBookmarkCounter();
  const sourceList = activeView === "explore" ? apiResults : bookmarks;
  const filterText = localFilterInput.value.trim().toLowerCase();

  const filteredList = sourceList.filter(repo =>
    repo.fullName.toLowerCase().includes(filterText) ||
    repo.language.toLowerCase().includes(filterText)
  );

  const savedIds = new Set(bookmarks.map(b => b.id));
  const emptyMsg = activeView === "explore"
    ? "No repositories matched your query or local filter."
    : "No bookmarked repositories yet. Click Save on any card to persist it locally.";

  renderRepositories(repoGrid, resultsMeta, filteredList, savedIds, emptyMsg);
}

async function executeSearch(query, sortBy) {
  searchBtn.disabled = true;
  repoGrid.replaceChildren();
  setBannerState(statusBanner, "loading", `Searching GitHub repositories for "${query}"...`);

  try {
    apiResults = await searchRepositories(query, sortBy);
    setBannerState(statusBanner, "hidden");
    renderActiveView();
  } catch (error) {
    setBannerState(statusBanner, "error", error.message);
  } finally {
    searchBtn.disabled = false;
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const rawQuery = queryInput.value.trim();

  if (rawQuery.length < 2) {
    validationMsg.textContent = "Please enter at least 2 characters to search.";
    queryInput.focus();
    return;
  }

  validationMsg.textContent = "";
  activeView = "explore";
  for (const tab of viewTabs.querySelectorAll(".tab-btn")) {
    const isExplore = tab.dataset.view === "explore";
    tab.classList.toggle("active", isExplore);
    tab.setAttribute("aria-selected", String(isExplore));
  }

  executeSearch(rawQuery, sortSelect.value);
});

localFilterInput.addEventListener("input", renderActiveView);

viewTabs.addEventListener("click", event => {
  const btn = event.target.closest(".tab-btn");
  if (!btn) return;

  activeView = btn.dataset.view;
  for (const tab of viewTabs.querySelectorAll(".tab-btn")) {
    const selected = tab === btn;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  }

  setBannerState(statusBanner, "hidden");
  renderActiveView();
});

repoGrid.addEventListener("click", event => {
  const saveBtn = event.target.closest("[data-action='bookmark']");
  if (!saveBtn) return;

  const card = saveBtn.closest(".repo-card");
  if (!card) return;

  const repoId = Number(card.dataset.id);
  const targetRepo = apiResults.find(r => r.id === repoId) || bookmarks.find(b => b.id === repoId);
  if (!targetRepo) return;

  bookmarks = toggleBookmarkRecord(bookmarks, targetRepo);
  renderActiveView();
});

updateBookmarkCounter();
executeSearch(queryInput.value.trim(), sortSelect.value);