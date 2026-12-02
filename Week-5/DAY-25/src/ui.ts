import type { BannerState, Repository } from "./types.ts";

export function setBannerState(
  bannerEl: HTMLElement,
  state: BannerState,
  message: string = ""
): void {
  bannerEl.replaceChildren();
  bannerEl.className = "status-banner";

  if (state === "loading") {
    bannerEl.classList.add("status-loading");
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    bannerEl.append(spinner, text);
    return;
  }

  if (state === "error") {
    bannerEl.classList.add("status-error");
    bannerEl.textContent = message;
    return;
  }

  bannerEl.classList.add("hidden");
}

export function renderRepositories(
  gridEl: HTMLElement,
  metaEl: HTMLElement,
  repos: readonly Repository[],
  savedIds: ReadonlySet<number>,
  emptyMessage: string
): void {
  gridEl.replaceChildren();
  metaEl.textContent = `${repos.length} ${repos.length === 1 ? "repository" : "repositories"}`;

  if (repos.length === 0) {
    const emptyEl = document.createElement("p");
    emptyEl.textContent = emptyMessage;
    emptyEl.style.color = "#475569";
    gridEl.appendChild(emptyEl);
    return;
  }

  for (const repo of repos) {
    const isSaved = savedIds.has(repo.id);

    const card = document.createElement("article");
    card.className = "repo-card";
    card.dataset.id = String(repo.id);

    const topSection = document.createElement("div");

    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const link = document.createElement("a");
    link.className = "repo-link";
    link.href = repo.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = repo.fullName;

    const bookmarkBtn = document.createElement("button");
    bookmarkBtn.type = "button";
    bookmarkBtn.className = isSaved ? "bookmark-btn saved" : "bookmark-btn";
    bookmarkBtn.dataset.action = "bookmark";
    bookmarkBtn.textContent = isSaved ? "Saved" : "Save";
    bookmarkBtn.setAttribute("aria-label", `${isSaved ? "Remove" : "Save"} ${repo.fullName}`);

    cardTop.append(link, bookmarkBtn);

    const desc = document.createElement("p");
    desc.className = "repo-desc";
    desc.textContent = repo.description;

    topSection.append(cardTop, desc);

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const langPill = document.createElement("span");
    langPill.className = "lang-pill";
    langPill.textContent = repo.language;

    const starCount = document.createElement("span");
    starCount.textContent = `Stars: ${repo.stars.toLocaleString()}`;

    footer.append(langPill, starCount);
    card.append(topSection, footer);
    gridEl.appendChild(card);
  }
}