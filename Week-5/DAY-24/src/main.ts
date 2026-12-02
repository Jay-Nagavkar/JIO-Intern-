
import "./style.css";
import type {
  AssetCategory,
  CategoryFilter,
  SortableAssetKey,
  SprintAsset
} from "./models.ts";
import { Repository } from "./repository.ts";
import { filterItems, sortByProperty, sumProperty } from "./utils.ts";

const seedAssets: SprintAsset[] = [
  { id: 1, name: "Generic Repository Store", category: "Service", points: 5 },
  { id: 2, name: "keyof Sort Comparator", category: "Utility", points: 3 },
  { id: 3, name: "Identifiable Domain Interface", category: "Model", points: 2 },
  { id: 4, name: "Filterable Asset Grid", category: "Component", points: 5 }
];

const assetRepo = new Repository<SprintAsset>(seedAssets);

const assetForm = document.querySelector<HTMLFormElement>("#asset-form");
const assetNameInput = document.querySelector<HTMLInputElement>("#asset-name");
const assetCategorySelect = document.querySelector<HTMLSelectElement>("#asset-category");
const assetPointsInput = document.querySelector<HTMLInputElement>("#asset-points");
const formError = document.querySelector<HTMLParagraphElement>("#form-error");
const categoryFilters = document.querySelector<HTMLDivElement>("#category-filters");
const sortFieldSelect = document.querySelector<HTMLSelectElement>("#sort-field");
const repoCount = document.querySelector<HTMLSpanElement>("#repo-count");
const pointsBadge = document.querySelector<HTMLSpanElement>("#points-badge");
const assetsGrid = document.querySelector<HTMLDivElement>("#assets-grid");

let activeCategory: CategoryFilter = "All";
let activeSortKey: SortableAssetKey = "id";

function isAssetCategory(value: string): value is AssetCategory {
  return (
    value === "Component" ||
    value === "Service" ||
    value === "Utility" ||
    value === "Model"
  );
}

function isCategoryFilter(value: string | undefined): value is CategoryFilter {
  return value === "All" || (value !== undefined && isAssetCategory(value));
}

function isSortableKey(value: string): value is SortableAssetKey {
  return value === "id" || value === "name" || value === "points";
}

function renderAssets(): void {
  if (assetsGrid === null || repoCount === null || pointsBadge === null) {
    return;
  }

  assetsGrid.replaceChildren();

  const allItems = assetRepo.getAll();
  const filtered =
    activeCategory === "All"
      ? allItems
      : filterItems(allItems, item => item.category === activeCategory);

  const sorted = sortByProperty(filtered, activeSortKey);
  const totalPoints = sumProperty(sorted, item => item.points);

  repoCount.textContent = `${sorted.length} ${sorted.length === 1 ? "asset" : "assets"} shown`;
  pointsBadge.textContent = `${totalPoints} story pts`;

  if (sorted.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "No sprint assets match the selected category.";
    emptyMsg.style.color = "#475569";
    assetsGrid.appendChild(emptyMsg);
    return;
  }

  for (const asset of sorted) {
    const card = document.createElement("article");
    card.className = "asset-card";
    card.dataset.id = String(asset.id);

    const topSection = document.createElement("div");

    const cardTop = document.createElement("div");
    cardTop.className = "card-top";

    const badge = document.createElement("span");
    badge.className = "category-badge";
    badge.textContent = asset.category;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.dataset.action = "remove";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", `Remove ${asset.name}`);

    cardTop.append(badge, removeBtn);

    const title = document.createElement("h2");
    title.className = "asset-title";
    title.textContent = asset.name;

    topSection.append(cardTop, title);

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const idSpan = document.createElement("span");
    idSpan.textContent = `ID #${asset.id}`;

    const pointsSpan = document.createElement("span");
    pointsSpan.textContent = `${asset.points} pts`;

    footer.append(idSpan, pointsSpan);
    card.append(topSection, footer);
    assetsGrid.appendChild(card);
  }
}

if (
  assetForm !== null &&
  assetNameInput !== null &&
  assetCategorySelect !== null &&
  assetPointsInput !== null &&
  formError !== null
) {
  assetForm.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();

    const rawName = assetNameInput.value.trim();
    const rawCategory = assetCategorySelect.value;
    const rawPoints = Number(assetPointsInput.value);

    if (rawName.length < 3) {
      formError.textContent = "Asset title must be at least 3 characters.";
      assetNameInput.focus();
      return;
    }

    if (!isAssetCategory(rawCategory)) {
      formError.textContent = "Please select a valid asset category.";
      return;
    }

    if (!Number.isInteger(rawPoints) || rawPoints < 1 || rawPoints > 21) {
      formError.textContent = "Story points must be a whole number between 1 and 21.";
      assetPointsInput.focus();
      return;
    }

    formError.textContent = "";

    assetRepo.add({
      id: assetRepo.getNextId(),
      name: rawName,
      category: rawCategory,
      points: rawPoints
    });

    assetForm.reset();
    assetNameInput.focus();
    renderAssets();
  });
}

if (categoryFilters !== null) {
  categoryFilters.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const btn = target.closest<HTMLButtonElement>(".filter-btn");
    if (btn === null) return;

    const nextCategory = btn.dataset.category;
    if (!isCategoryFilter(nextCategory)) return;

    activeCategory = nextCategory;

    for (const button of categoryFilters.querySelectorAll<HTMLButtonElement>(".filter-btn")) {
      button.classList.toggle("active", button === btn);
    }

    renderAssets();
  });
}

if (sortFieldSelect !== null) {
  sortFieldSelect.addEventListener("change", () => {
    const nextSort = sortFieldSelect.value;
    if (isSortableKey(nextSort)) {
      activeSortKey = nextSort;
      renderAssets();
    }
  });
}

if (assetsGrid !== null) {
  assetsGrid.addEventListener("click", (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const removeBtn = target.closest<HTMLButtonElement>("[data-action='remove']");
    if (removeBtn === null) return;

    const card = removeBtn.closest<HTMLElement>(".asset-card");
    if (card === null) return;

    const assetId = Number(card.dataset.id);
    if (assetRepo.removeById(assetId)) {
      renderAssets();
    }
  });
}

renderAssets();