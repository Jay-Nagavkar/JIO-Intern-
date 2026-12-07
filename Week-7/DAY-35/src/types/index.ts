export type WatchPriority = "evaluate" | "adopt" | "reference";

export type PriorityFilter = "all" | WatchPriority;

export interface GitHubRepoDto {
  readonly id: number;
  readonly full_name: string;
  readonly html_url: string;
  readonly description: string | null;
  readonly language: string | null;
  readonly stargazers_count: number;
}

export interface GitHubSearchDto {
  readonly items: readonly GitHubRepoDto[];
}

export interface RepoSummary {
  readonly id: number;
  readonly fullName: string;
  readonly url: string;
  readonly description: string;
  readonly language: string;
  readonly stars: number;
}

export type SearchFetchState =
  | { readonly status: "loading" }
  | { readonly status: "success"; readonly repos: readonly RepoSummary[] }
  | { readonly status: "error"; readonly message: string };

export interface WatchlistEntry {
  readonly repo: RepoSummary;
  readonly priority: WatchPriority;
  readonly note: string;
}

export interface WatchlistState {
  readonly entities: Readonly<Record<number, WatchlistEntry>>;
  readonly orderedIds: readonly number[];
}

export type WatchlistAction =
  | { readonly type: "REPO_PINNED"; readonly payload: { readonly repo: RepoSummary } }
  | { readonly type: "REPO_UNPINNED"; readonly payload: { readonly id: number } }
  | {
      readonly type: "PRIORITY_UPDATED";
      readonly payload: { readonly id: number; readonly priority: WatchPriority };
    }
  | {
      readonly type: "NOTE_UPDATED";
      readonly payload: { readonly id: number; readonly note: string };
    }
  | { readonly type: "WATCHLIST_CLEARED" };