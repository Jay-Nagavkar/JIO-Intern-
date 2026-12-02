export type AssetCategory = "Component" | "Service" | "Utility" | "Model";

export type CategoryFilter = "All" | AssetCategory;

export type SortableAssetKey = "id" | "name" | "points";

export interface Identifiable {
  readonly id: number;
}

export interface SprintAsset extends Identifiable {
  readonly name: string;
  readonly category: AssetCategory;
  readonly points: number;
}