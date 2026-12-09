import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  Subject,
  switchMap,
  tap
} from 'rxjs';
import type {
  GitHubRepoDto,
  GitHubSearchResponseDto,
  RepoProject,
  RequestStatus
} from '../models/repo.model';

const GITHUB_API_BASE = 'https://api.github.com';
const DEFAULT_TOPIC_QUERY = 'topic:angular stars:>1500';

interface SearchTrigger {
  readonly query: string;
  readonly forceToken: number;
}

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
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchTerms$ = new Subject<SearchTrigger>();
  private retryCounter = 0;

  private readonly _projects = signal<readonly RepoProject[]>([]);
  private readonly _bookmarkedProjects = signal<readonly RepoProject[]>([]);
  private readonly _status = signal<RequestStatus>('idle');
  private readonly _errorMessage = signal<string | null>(null);
  private readonly _activeQuery = signal<string>(DEFAULT_TOPIC_QUERY);
  private readonly _dispatchedRequests = signal<number>(0);

  private readonly _detailProject = signal<RepoProject | null>(null);
  private readonly _detailStatus = signal<RequestStatus>('idle');
  private readonly _detailError = signal<string | null>(null);

  readonly projects = this._projects.asReadonly();
  readonly bookmarkedProjects = this._bookmarkedProjects.asReadonly();
  readonly status = this._status.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly activeQuery = this._activeQuery.asReadonly();
  readonly dispatchedRequests = this._dispatchedRequests.asReadonly();

  readonly detailProject = this._detailProject.asReadonly();
  readonly detailStatus = this._detailStatus.asReadonly();
  readonly detailError = this._detailError.asReadonly();

  readonly bookmarkedIds = computed<readonly string[]>(() =>
    this._bookmarkedProjects().map((project) => project.id)
  );

  constructor() {
    this.searchTerms$
      .pipe(
        debounceTime(350),
        map((trigger): SearchTrigger => {
          const trimmed = trigger.query.trim();
          return {
            query: trimmed.length > 0 ? trimmed : DEFAULT_TOPIC_QUERY,
            forceToken: trigger.forceToken
          };
        }),
        distinctUntilChanged(
          (prev, curr) =>
            prev.query === curr.query && prev.forceToken === curr.forceToken
        ),
        tap((trigger) => {
          this._activeQuery.set(trigger.query);
          this._status.set('loading');
          this._errorMessage.set(null);
          this._dispatchedRequests.update((count) => count + 1);
        }),
        switchMap((trigger) => {
          const encodedQuery = encodeURIComponent(trigger.query);
          const url = `${GITHUB_API_BASE}/search/repositories?q=${encodedQuery}&sort=stars&order=desc&per_page=9`;

          return this.http.get<GitHubSearchResponseDto>(url).pipe(
            map((response) => ({
              ok: true as const,
              items: response.items.map(mapDtoToProject)
            })),
            catchError((error: unknown) =>
              of({
                ok: false as const,
                error: formatHttpError(error)
              })
            )
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if (result.ok) {
          this._projects.set(result.items);
          this._status.set('success');
        } else {
          this._projects.set([]);
          this._status.set('error');
          this._errorMessage.set(result.error);
        }
      });

    this.triggerImmediateSearch(DEFAULT_TOPIC_QUERY);
  }

  queueLiveSearch(query: string): void {
    this.searchTerms$.next({
      query,
      forceToken: this.retryCounter
    });
  }

  triggerImmediateSearch(query: string): void {
    this.retryCounter += 1;
    this.searchTerms$.next({
      query,
      forceToken: this.retryCounter
    });
  }

  retryCatalog(): void {
    this.triggerImmediateSearch(this._activeQuery());
  }

  loadProjectById(id: string): void {
    const cached =
      this._projects().find((item) => item.id === id) ??
      this._bookmarkedProjects().find((item) => item.id === id);

    if (cached) {
      this._detailProject.set(cached);
      this._detailStatus.set('success');
      this._detailError.set(null);
      return;
    }

    const parsed = decodeProjectId(id);
    if (!parsed) {
      this._detailProject.set(null);
      this._detailStatus.set('error');
      this._detailError.set(`Invalid repository identifier "${id}".`);
      return;
    }

    this._detailProject.set(null);
    this._detailStatus.set('loading');
    this._detailError.set(null);

    const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repoName)}`;

    this.http
      .get<GitHubRepoDto>(url)
      .pipe(
        map(mapDtoToProject),
        tap((project) => {
          this._detailProject.set(project);
          this._detailStatus.set('success');
        }),
        catchError((error: unknown) => {
          this._detailProject.set(null);
          this._detailStatus.set('error');
          this._detailError.set(formatHttpError(error));
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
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