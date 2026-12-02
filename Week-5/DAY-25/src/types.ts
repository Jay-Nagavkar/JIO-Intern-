export type SortOption = "stars" | "updated" | "forks";

export type DashboardView = "explore" | "bookmarks";

export type BannerState = "hidden" | "loading" | "error";

export interface GitHubRepoItemDto {
  readonly id: number;
  readonly full_name: string;
  readonly html_url: string;
  readonly description: string | null;
  readonly language: string | null;
  readonly stargazers_count: number;
}

export interface GitHubSearchResponseDto {
  readonly total_count: number;
  readonly items: readonly GitHubRepoItemDto[];
}

export interface Repository {
  readonly id: number;
  readonly fullName: string;
  readonly url: string;
  readonly description: string;
  readonly language: string;
  readonly stars: number;
}