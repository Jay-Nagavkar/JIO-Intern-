// @ts-expect-error CSS imports are handled by the bundler.
import "./style.css";
import { searchRepositories } from "./api.ts";
import { loadBookmarks, toggleBookmarkRecord } from "./storage.ts";
import type { DashboardView, Repository, SortOption } from "./types.ts";
import { renderRepositories, setBannerState } from "./ui.ts";

const searchForm = document.querySelector<HTMLFormElement>("#search-form");
const queryInput = document.querySelector<HTMLInputElement>("#query-input");
const sortSelect = document.querySelector<HTMLSelectElement>("#sort-select");
const searchBtn = document.querySelector<HTMLButtonElement>("#search-btn");
const validationMsg = document.querySelector<HTMLParagraphElement>("#validation-msg");
const localFilterInput = document.querySelector<HTMLInputElement>("#local-filter");
const resultsMeta = document.querySelector<HTMLSpanElement>("#results-meta");
const statusBanner = document.querySelector<HTMLDivElement>("#status-banner");
const repoGrid = document.querySelector<HTMLDivElement>("#repo-grid");
const viewTabs = document.querySelector<HTMLDivElement>(".view-tabs");
const bookmarkCountEl = document.querySelector<HTMLSpanElement>("#bookmark-count");

let apiResults: Repository[] = [];
let bookmarks: Repository[] = loadBookmarks();
let activeView: DashboardView = "explore";

function isSortOption(value: string): value is SortOption {
  return value === "stars" || value === "updated" || value === "forks";
}

function isDashboardView(value: string | undefined): value is DashboardView {
  return value === "explore" || value === "bookmarks";
}

function updateBookmarkCounter(): void {
  if (bookmarkCountEl !== null) {
    bookmarkCountEl.textContent = String(bookmarks.length);
  }
}

function renderActiveView(): void {
  if (repoGrid === null || resultsMeta === null || localFilterInput === null) {
    return;
  }

  updateBookmarkCounter();
  const sourceList = activeView === "explore" ? apiResults : bookmarks;
  const filterText = localFilterInput.value.trim().toLowerCase();

  const filteredList = sourceList.filter(
    repo =>
      repo.fullName.toLowerCase().includes(filterText) ||
      repo.language.toLowerCase().includes(filterText)
  );

  const savedIds = new Set<number>(bookmarks.map(b => b.id));
  const emptyMsg =
    activeView === "explore"
      ? "No repositories matched your query or local filter."
      : "No bookmarked repositories yet. Click Save on any card to persist it locally.";

  renderRepositories(repoGrid, resultsMeta, filteredList, savedIds, emptyMsg);
}

async function executeSearch(query: string, sortBy: SortOption): Promise<void> {
  if (searchBtn === null || repoGrid === null || statusBanner === null) {
    return;
  }

  searchBtn.disabled = true;
  repoGrid.replaceChildren();
  setBannerState(statusBanner, "loading", `Searching GitHub repositories for "${query}"...`);

  try {
    apiResults = await searchRepositories(query, sortBy);
    setBannerState(statusBanner, "hidden");
    renderActiveView();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    setBannerState(statusBanner, "error", message);
  } finally {
    searchBtn.disabled = false;
  }
}

if (
  searchForm !== null &&
  queryInput !== null &&
  sortSelect !== null &&
  validationMsg !== null &&
  viewTabs !== null
) {
  searchForm.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();
    const rawQuery = queryInput.value.trim();

    if (rawQuery.length < 2) {
      validationMsg.textContent = "Please enter at least 2 characters to search.";
      queryInput.focus();
      return;
    }

    validationMsg.textContent = "";
    activeView = "explore";

    for (const tab of viewTabs.querySelectorAll<HTMLButtonElement>(".tab-btn")) {
      const isExplore = tab.dataset.view === "explore";
      tab.classList.toggle("active", isExplore);
      tab.setAttribute("aria-selected", String(isExplore));
    }

    const selectedSort = isSortOption(sortSelect.value) ? sortSelect.value : "stars";
    void executeSearch(rawQuery, selectedSort);
  });
}

if (localFilterInput !== null) {
  localFilterInput.addEventListener("input", renderActiveView);
}

if (viewTabs !== null && statusBanner !== null) {
  viewTabs.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const btn = target.closest<HTMLButtonElement>(".tab-btn");
    if (btn === null) return;

    const nextView = btn.dataset.view;
    if (!isDashboardView(nextView)) return;

    activeView = nextView;
    for (const tab of viewTabs.querySelectorAll<HTMLButtonElement>(".tab-btn")) {
      const selected = tab === btn;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
    }

    setBannerState(statusBanner, "hidden");
    renderActiveView();
  });
}

if (repoGrid !== null) {
  repoGrid.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const saveBtn = target.closest<HTMLButtonElement>("[data-action='bookmark']");
    if (saveBtn === null) return;

    const card = saveBtn.closest<HTMLElement>(".repo-card");
    if (card === null) return;

    const repoId = Number(card.dataset.id);
    const targetRepo =
      apiResults.find(r => r.id === repoId) ?? bookmarks.find(b => b.id === repoId);

    if (targetRepo === undefined) return;

    bookmarks = toggleBookmarkRecord(bookmarks, targetRepo);
    renderActiveView();
  });
}

updateBookmarkCounter();
if (queryInput !== null && sortSelect !== null) {
  const initialSort = isSortOption(sortSelect.value) ? sortSelect.value : "stars";
  void executeSearch(queryInput.value.trim(), initialSort);
}