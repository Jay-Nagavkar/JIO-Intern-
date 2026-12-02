import "./style.css";

type DeployEvent = {
  kind: "deploy";
  id: number;
  service: string;
  environment: "staging" | "production";
  retryCount: number;
};

type AlertEvent = {
  kind: "alert";
  id: number;
  message: string;
  severity: "warning" | "critical";
  retryCount: number;
};

type ArtifactEvent = {
  kind: "artifact";
  id: number;
  bundleName: string;
  sizeMb: number;
};

type StreamEvent = DeployEvent | AlertEvent | ArtifactEvent;
type FilterKind = "all" | StreamEvent["kind"];

const eventStream: StreamEvent[] = [
  {
    kind: "deploy",
    id: 101,
    service: "repopulse-web",
    environment: "production",
    retryCount: 0
  },
  {
    kind: "alert",
    id: 102,
    message: "API rate limit threshold reached at 85%",
    severity: "warning",
    retryCount: 2
  },
  {
    kind: "artifact",
    id: 103,
    bundleName: "dist-v1.0.tar.gz",
    sizeMb: 1.42
  },
  {
    kind: "deploy",
    id: 104,
    service: "auth-gateway",
    environment: "staging",
    retryCount: 1
  },
  {
    kind: "alert",
    id: 105,
    message: "SSL handshake timeout on edge node",
    severity: "critical",
    retryCount: 3
  }
];

const eventList = document.querySelector<HTMLUListElement>("#event-list");
const streamStats = document.querySelector<HTMLSpanElement>("#stream-stats");
const retrySummary = document.querySelector<HTMLSpanElement>("#retry-summary");
const kindFilters = document.querySelector<HTMLDivElement>("#kind-filters");
const lookupInput = document.querySelector<HTMLInputElement>("#lookup-input");

let activeKind: FilterKind = "all";
let rawLookup: string | number = "";

function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${JSON.stringify(value)}`);
}

function getEventHeadline(event: StreamEvent): string {
  switch (event.kind) {
    case "deploy":
      return `Deployed ${event.service} to ${event.environment}`;
    case "alert":
      return `[${event.severity.toUpperCase()}] ${event.message}`;
    case "artifact":
      return `Published bundle ${event.bundleName}`;
    default:
      return assertNever(event);
  }
}

function getEventDetail(event: StreamEvent): string {
  switch (event.kind) {
    case "deploy":
      return `Target environment: ${event.environment}`;
    case "alert":
      return `Incident severity: ${event.severity}`;
    case "artifact":
      return `Archive size: ${event.sizeMb.toFixed(2)} MB`;
    default:
      return assertNever(event);
  }
}

function getRetryLabel(event: StreamEvent): string {
  if ("retryCount" in event) {
    return event.retryCount === 0
      ? "0 retries"
      : `${event.retryCount} ${event.retryCount === 1 ? "retry" : "retries"}`;
  }
  return "Non-retryable artifact";
}

function parseLookupInput(raw: string): string | number {
  const trimmed = raw.trim();
  if (trimmed === "") return "";
  const numericValue = Number(trimmed);
  if (!Number.isNaN(numericValue) && /^\d+$/.test(trimmed)) {
    return numericValue;
  }
  return trimmed.toLowerCase();
}

function matchesLookup(event: StreamEvent, query: string | number): boolean {
  if (typeof query === "number") {
    return event.id === query;
  }
  if (query === "") {
    return true;
  }
  return (
    getEventHeadline(event).toLowerCase().includes(query) ||
    getEventDetail(event).toLowerCase().includes(query)
  );
}

function mapStream<T>(items: StreamEvent[], formatter: (item: StreamEvent) => T): T[] {
  return items.map(formatter);
}

function isFilterKind(value: string | undefined): value is FilterKind {
  return value === "all" || value === "deploy" || value === "alert" || value === "artifact";
}

function renderStream(): void {
  if (eventList === null || streamStats === null || retrySummary === null) {
    return;
  }

  eventList.replaceChildren();

  const filtered = eventStream.filter(event => {
    const matchesKind = activeKind === "all" || event.kind === activeKind;
    return matchesKind && matchesLookup(event, rawLookup);
  });

  const retryableCount = filtered.filter(item => "retryCount" in item && item.retryCount > 0).length;

  streamStats.textContent = `${filtered.length} ${filtered.length === 1 ? "event" : "events"} shown`;
  retrySummary.textContent = `${retryableCount} with active retries`;

  if (filtered.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No events match the current filter or ID lookup.";
    emptyItem.style.color = "#475569";
    eventList.appendChild(emptyItem);
    return;
  }

  const cardModels = mapStream(filtered, event => ({
    id: event.id,
    kind: event.kind,
    headline: getEventHeadline(event),
    detail: getEventDetail(event),
    retryText: getRetryLabel(event)
  }));

  for (const model of cardModels) {
    const li = document.createElement("li");
    li.className = "event-card";

    const mainDiv = document.createElement("div");
    mainDiv.className = "event-main";

    const topRow = document.createElement("div");
    topRow.className = "event-top";

    const badge = document.createElement("span");
    badge.className = `kind-badge badge-${model.kind}`;
    badge.textContent = model.kind;

    const idSpan = document.createElement("span");
    idSpan.className = "event-id";
    idSpan.textContent = `#${model.id}`;

    topRow.append(badge, idSpan);

    const summaryEl = document.createElement("p");
    summaryEl.className = "event-summary";
    summaryEl.textContent = model.headline;

    const detailEl = document.createElement("p");
    detailEl.className = "event-detail";
    detailEl.textContent = model.detail;

    mainDiv.append(topRow, summaryEl, detailEl);

    const retryBadge = document.createElement("span");
    retryBadge.className = "retry-tag";
    retryBadge.textContent = model.retryText;

    li.append(mainDiv, retryBadge);
    eventList.appendChild(li);
  }
}

if (kindFilters !== null) {
  kindFilters.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const button = target.closest<HTMLButtonElement>(".filter-btn");
    if (button === null) return;

    const nextKind = button.dataset.kind;
    if (!isFilterKind(nextKind)) return;

    activeKind = nextKind;

    for (const btn of kindFilters.querySelectorAll<HTMLButtonElement>(".filter-btn")) {
      btn.classList.toggle("active", btn === button);
    }

    renderStream();
  });
}

if (lookupInput !== null) {
  lookupInput.addEventListener("input", () => {
    rawLookup = parseLookupInput(lookupInput.value);
    renderStream();
  });
}

renderStream();