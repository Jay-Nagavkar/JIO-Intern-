export type ResourceCategory = "Compute" | "Database" | "CI/CD" | "Monitoring";

export interface CatalogItem {
  readonly id: string;
  readonly name: string;
  readonly category: ResourceCategory;
  readonly monthlyCredits: number;
  readonly description: string;
}

export interface CartEntry {
  readonly itemId: string;
  readonly quantity: number;
}

export interface CartState {
  readonly entries: readonly CartEntry[];
  readonly monthlyBudget: number;
  readonly lastSubmittedAt: string | null;
}

export type CartAction =
  | { readonly type: "ITEM_ADDED"; readonly payload: { readonly itemId: string } }
  | { readonly type: "QUANTITY_DECREMENTED"; readonly payload: { readonly itemId: string } }
  | { readonly type: "ITEM_REMOVED"; readonly payload: { readonly itemId: string } }
  | { readonly type: "CART_CLEARED" }
  | { readonly type: "PROVISION_SUBMITTED"; readonly payload: { readonly timestamp: string } };