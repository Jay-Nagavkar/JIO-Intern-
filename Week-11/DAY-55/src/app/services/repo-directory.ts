import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, type Observable, of, tap } from 'rxjs';
import type {
  GitHubRepoDto,
  GitHubSearchResponseDto,
  RepoProject,
  RepoSortField,
  RequestStatus
} from '../models/repo.model';

const GITHUB_API_BASE = 'https://api.github.com';
export const DEFAULT_TOPIC_QUERY = 'topic:angular stars:>1500';
export const DEFAULT_SORT_FIELD: RepoSortField = 'stars';

export type SearchResult =
  | { readonly ok: true; readonly items: readonly RepoProject[] }
  | { readonly ok: false; readonly error: string };

export type DetailResult =
  | { readonly ok: true; readonly project: RepoProject }
  | { readonly ok: false; readonly error: string };

function encodeProjectId(owner: string, repoName: string): string {
  return `${owner}--${repoName}`;
}

function decodeProjectId(id: string): { owner: string; repoName: string } | null {
  const separatorIndex = id.indexOf('--');
  if (separatorIndex <= 0 || separatorIndex === id.length - 2) {
    return null;
  }
  return {
    owner: id.slice(0, separatorIndex),
    repoName: id.slice(separatorIndex + 2)
  };
}

function mapDtoToProject(dto: GitHubRepoDto): RepoProject {
  return {
    id: encodeProjectId(dto.owner.login, dto.name),
    owner: dto.owner.login,
    avatarUrl: dto.owner.avatar_url,
    name: dto.name,
    fullName: dto.full_name,
    summary: dto.description ?? 'No repository description provided.',
    language: dto.language ?? 'TypeScript',
    stars: dto.stargazers_count,
    openIssues: dto.open_issues_count,
    forks: dto.forks_count,
    license: dto.license?.spdx_id ?? dto.license?.name ?? 'Unspecified',
    htmlUrl: dto.html_url,
    homepage: dto.homepage && dto.homepage.trim().length > 0 ? dto.homepage : dto.html_url,
    topics: (dto.topics ?? []).slice(0, 5),
    updatedAt: dto.updated_at
  };
}

function formatHttpError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Network error: unable to reach GitHub API. Check your internet connection.';
    }
    if (error.status === 403) {
      return 'GitHub API rate limit reached. Wait a moment and retry your request.';
    }
    if (error.status === 404) {
      return 'Requested repository or search endpoint was not found.';
    }
    return `GitHub API returned HTTP ${error.status} (${error.statusText || 'Request failed'}).`;
  }
  return 'An unexpected error occurred while fetching repositories.';
}

@Injectable({
  providedIn: 'root'
})
export class RepoDirectory {
  private readonly http = inject(HttpClient);

  private readonly _projects = signal<readonly RepoProject[]>([]);
  private readonly _bookmarkedProjects = signal<readonly RepoProject[]>([]);
  private readonly _status = signal<RequestStatus>('idle');
  private readonly _errorMessage = signal<string | null>(null);
  private readonly _activeQuery = signal<string>(DEFAULT_TOPIC_QUERY);
  private readonly _activeSort = signal<RepoSortField>(DEFAULT_SORT_FIELD);

  readonly projects = this._projects.asReadonly();
  readonly bookmarkedProjects = this._bookmarkedProjects.asReadonly();
  readonly status = this._status.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly activeQuery = this._activeQuery.asReadonly();
  readonly activeSort = this._activeSort.asReadonly();

  readonly bookmarkedIds = computed<readonly string[]>(() =>
    this._bookmarkedProjects().map((project) => project.id)
  );

  searchRepositories$(
    rawQuery: string,
    sort: RepoSortField
  ): Observable<SearchResult> {
    const trimmed = rawQuery.trim();
    const effectiveQuery = trimmed.length > 0 ? trimmed : DEFAULT_TOPIC_QUERY;

    this._activeQuery.set(effectiveQuery);
    this._activeSort.set(sort);
    this._status.set('loading');
    this._errorMessage.set(null);

    const encodedQuery = encodeURIComponent(effectiveQuery);
    const url = `${GITHUB_API_BASE}/search/repositories?q=${encodedQuery}&sort=${sort}&order=desc&per_page=9`;

    return this.http.get<GitHubSearchResponseDto>(url).pipe(
      map((response): SearchResult => ({
        ok: true,
        items: response.items.map(mapDtoToProject)
      })),
      tap((result) => {
        if (result.ok) {
          this._projects.set(result.items);
          this._status.set('success');
        }
      }),
      catchError((error: unknown): Observable<SearchResult> => {
        const message = formatHttpError(error);
        this._projects.set([]);
        this._status.set('error');
        this._errorMessage.set(message);
        return of({ ok: false, error: message });
      })
    );
  }

  fetchProjectById$(id: string): Observable<DetailResult> {
    const cached =
      this._projects().find((item) => item.id === id) ??
      this._bookmarkedProjects().find((item) => item.id === id);

    if (cached) {
      return of({ ok: true, project: cached });
    }

    const parsed = decodeProjectId(id);
    if (!parsed) {
      return of({
        ok: false,
        error: `Invalid repository identifier "${id}".`
      });
    }

    const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repoName)}`;

    return this.http.get<GitHubRepoDto>(url).pipe(
      map((dto): DetailResult => ({
        ok: true,
        project: mapDtoToProject(dto)
      })),
      catchError((error: unknown): Observable<DetailResult> =>
        of({
          ok: false,
          error: formatHttpError(error)
        })
      )
    );
  }

  isBookmarked(id: string): boolean {
    return this._bookmarkedProjects().some((item) => item.id === id);
  }

  toggleBookmark(project: RepoProject): void {
    this._bookmarkedProjects.update((current) => {
      const exists = current.some((item) => item.id === project.id);
      if (exists) {
        return current.filter((item) => item.id !== project.id);
      }
      return [project, ...current];
    });
  }
}