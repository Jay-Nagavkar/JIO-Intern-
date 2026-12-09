export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';

export type RepoSortField = 'stars' | 'forks' | 'updated';

export interface GitHubOwnerDto {
  readonly login: string;
  readonly avatar_url: string;
}

export interface GitHubLicenseDto {
  readonly spdx_id: string | null;
  readonly name: string;
}

export interface GitHubRepoDto {
  readonly id: number;
  readonly name: string;
  readonly full_name: string;
  readonly owner: GitHubOwnerDto;
  readonly description: string | null;
  readonly language: string | null;
  readonly stargazers_count: number;
  readonly open_issues_count: number;
  readonly forks_count: number;
  readonly license: GitHubLicenseDto | null;
  readonly html_url: string;
  readonly homepage: string | null;
  readonly topics?: readonly string[];
  readonly updated_at: string;
}

export interface GitHubSearchResponseDto {
  readonly total_count: number;
  readonly items: readonly GitHubRepoDto[];
}

export interface RepoProject {
  readonly id: string;
  readonly owner: string;
  readonly avatarUrl: string;
  readonly name: string;
  readonly fullName: string;
  readonly summary: string;
  readonly language: string;
  readonly stars: number;
  readonly openIssues: number;
  readonly forks: number;
  readonly license: string;
  readonly htmlUrl: string;
  readonly homepage: string;
  readonly topics: readonly string[];
  readonly updatedAt: string;
}