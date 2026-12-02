import "./style.css";
import type { ApiEndpoint, MethodFilter, RegistrySnapshot } from "./types.ts";

const endpoints: ApiEndpoint[] = [
  {
    id: "EP-01",
    createdAt: "2026-11-10",
    method: "GET",
    path: "/api/v2/repositories",
    summary: "Fetch paginated public repositories matching search criteria.",
    auth: "none",
    tags: ["public", "search", "cacheable"],
    rateLimit: {
      requestsPerMinute: 60,
      burstAllowed: true
    },
    ownerSquad: "Core Discovery"
  },
  {
    id: "EP-02",
    createdAt: "2026-11-12",
    method: "POST",
    path: "/api/v2/bookmarks",
    summary: "Persist a new repository bookmark for the authenticated user.",
    auth: "bearer-jwt",
    tags: ["user-data", "write"],
    rateLimit: {
      requestsPerMinute: 30,
      burstAllowed: false
    },
    ownerSquad: "Workspace Sync"
  },
  {
    id: "EP-03",
    createdAt: "2026-11-15",
    method: "PUT",
    path: "/api/v2/users/preferences",
    summary: "Replace saved theme and notification settings.",
    auth: "bearer-jwt",
    tags: ["profile", "settings"]
  },
  {
    id: "EP-04",
    createdAt: "2026-11-18",
    method: "DELETE",
    path: "/api/v1/legacy-feed",
    summary: "Remove legacy XML syndication feed subscriptions.",
    auth: "api-key",
    tags: ["legacy", "cleanup"],
    ownerSquad: "Platform Ops",
    deprecatedMessage: "Sunset scheduled for Jan 2027. Migrate clients to /api/v2/streams."
  }
];

const registryGrid = document.querySelector<HTMLDivElement>("#registry-grid");
const endpointCount = document.querySelector<HTMLSpanElement>("#endpoint-count");
const authSummary = document.querySelector<HTMLSpanElement>("#auth-summary");
const methodFilters = document.querySelector<HTMLDivElement>("#method-filters");
const activeOnlyToggle = document.querySelector<HTMLInputElement>("#active-only-toggle");

let selectedMethod: MethodFilter = "ALL";
let hideDeprecated = false;

function computeSnapshot(items: readonly ApiEndpoint[]): RegistrySnapshot {
  return {
    totalCount: items.length,
    authenticatedCount: items.filter(item => item.auth !== "none").length,
    deprecatedCount: items.filter(item => item.deprecatedMessage !== undefined).length
  };
}

function isMethodFilter(value: string | undefined): value is MethodFilter {
  return (
    value === "ALL" ||
    value === "GET" ||
    value === "POST" ||
    value === "PUT" ||
    value === "DELETE"
  );
}

function renderRegistry(): void {
  if (registryGrid === null || endpointCount === null || authSummary === null) {
    return;
  }

  registryGrid.replaceChildren();

  const visibleItems = endpoints.filter(ep => {
    const matchesMethod = selectedMethod === "ALL" || ep.method === selectedMethod;
    const matchesStatus = !hideDeprecated || ep.deprecatedMessage === undefined;
    return matchesMethod && matchesStatus;
  });

  const stats = computeSnapshot(visibleItems);
  endpointCount.textContent = `${stats.totalCount} ${stats.totalCount === 1 ? "endpoint" : "endpoints"} (${stats.deprecatedCount} deprecated)`;
  authSummary.textContent = `${stats.authenticatedCount} require auth`;

  if (visibleItems.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "No API endpoints match the active method and status filters.";
    emptyMsg.style.color = "#475569";
    registryGrid.appendChild(emptyMsg);
    return;
  }

  for (const ep of visibleItems) {
    const isDeprecated = ep.deprecatedMessage !== undefined;

    const card = document.createElement("article");
    card.className = isDeprecated ? "endpoint-card is-deprecated" : "endpoint-card";
    card.dataset.id = ep.id;

    const topContent = document.createElement("div");

    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const methodBadge = document.createElement("span");
    methodBadge.className = `method-badge method-${ep.method.toLowerCase()}`;
    methodBadge.textContent = ep.method;

    const idText = document.createElement("span");
    idText.className = "endpoint-id";
    idText.textContent = `${ep.id} • ${ep.auth}`;

    cardTop.append(methodBadge, idText);

    const pathEl = document.createElement("h2");
    pathEl.className = "endpoint-path";
    pathEl.textContent = ep.path;

    const summaryEl = document.createElement("p");
    summaryEl.className = "endpoint-summary";
    summaryEl.textContent = ep.summary;

    topContent.append(cardTop, pathEl, summaryEl);

    if (ep.deprecatedMessage !== undefined) {
      const notice = document.createElement("div");
      notice.className = "deprecation-box";
      notice.textContent = ep.deprecatedMessage;
      topContent.appendChild(notice);
    }

    const tagRow = document.createElement("div");
    tagRow.className = "tag-row";

    for (const tag of ep.tags) {
      const chip = document.createElement("span");
      chip.className = "tag-chip";
      chip.textContent = `#${tag}`;
      tagRow.appendChild(chip);
    }

    topContent.appendChild(tagRow);

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const metaInfo = document.createElement("span");
    const limitLabel = ep.rateLimit ? `${ep.rateLimit.requestsPerMinute} req/m` : "No rate limit";
    const ownerLabel = ep.ownerSquad ?? "Unassigned";
    metaInfo.textContent = `${ownerLabel} • ${limitLabel}`;

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "toggle-status-btn";
    toggleBtn.dataset.action = "toggle-deprecation";
    toggleBtn.textContent = isDeprecated ? "Restore" : "Deprecate";

    footer.append(metaInfo, toggleBtn);
    card.append(topContent, footer);
    registryGrid.appendChild(card);
  }
}

if (methodFilters !== null) {
  methodFilters.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const button = target.closest<HTMLButtonElement>(".filter-btn");
    if (button === null) return;

    const nextMethod = button.dataset.method;
    if (!isMethodFilter(nextMethod)) return;

    selectedMethod = nextMethod;

    for (const btn of methodFilters.querySelectorAll<HTMLButtonElement>(".filter-btn")) {
      btn.classList.toggle("active", btn === button);
    }

    renderRegistry();
  });
}

if (activeOnlyToggle !== null) {
  activeOnlyToggle.addEventListener("change", () => {
    hideDeprecated = activeOnlyToggle.checked;
    renderRegistry();
  });
}

if (registryGrid !== null) {
  registryGrid.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const actionBtn = target.closest<HTMLButtonElement>("[data-action='toggle-deprecation']");
    if (actionBtn === null) return;

    const card = actionBtn.closest<HTMLElement>(".endpoint-card");
    if (card === null) return;

    const targetId = card.dataset.id;
    const found = endpoints.find(item => item.id === targetId);
    if (found === undefined) return;

    if (found.deprecatedMessage === undefined) {
      found.deprecatedMessage = "Deprecated manually via Registry Inspector.";
    } else {
      found.deprecatedMessage = undefined;
    }

    renderRegistry();
  });
}

renderRegistry();