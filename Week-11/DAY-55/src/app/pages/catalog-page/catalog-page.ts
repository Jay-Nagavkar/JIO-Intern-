import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  merge,
  Subject,
  switchMap
} from 'rxjs';
import type { RepoSortField } from '../../models/repo.model';
import {
  DEFAULT_SORT_FIELD,
  DEFAULT_TOPIC_QUERY,
  RepoDirectory
} from '../../services/repo-directory';
import { RequestTelemetry } from '../../services/request-telemetry';

interface TopicPreset {
  readonly label: string;
  readonly query: string;
}

interface SortOption {
  readonly id: RepoSortField;
  readonly label: string;
}

interface CatalogQueryState {
  readonly q: string;
  readonly sort: RepoSortField;
  readonly nonce: number;
}

function normalizeSort(raw: string | null): RepoSortField {
  if (raw === 'forks' || raw === 'updated' || raw === 'stars') {
    return raw;
  }
  return DEFAULT_SORT_FIELD;
}

@Component({
  selector: 'app-catalog-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './catalog-page.html',
  styleUrl: './catalog-page.css'
})
export class CatalogPage {
  readonly directory = inject(RepoDirectory);
  readonly telemetry = inject(RequestTelemetry);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly formDraft$ = new Subject<string>();
  private readonly manualRetry$ = new Subject<void>();
  private retryNonce = 0;

  readonly queryInput = signal<string>(DEFAULT_TOPIC_QUERY);
  readonly sortField = signal<RepoSortField>(DEFAULT_SORT_FIELD);

  readonly presets: readonly TopicPreset[] = [
    { label: 'Angular Ecosystem', query: 'topic:angular stars:>1500' },
    { label: 'TypeScript Tools', query: 'topic:typescript stars:>5000' },
    { label: 'RxJS & Streams', query: 'topic:rxjs' },
    { label: 'Vite Ecosystem', query: 'org:vitejs' }
  ];

  readonly sortOptions: readonly SortOption[] = [
    { id: 'stars', label: 'Most Stars' },
    { id: 'forks', label: 'Most Forks' },
    { id: 'updated', label: 'Recently Updated' }
  ];

  constructor() {
    this.formDraft$
      .pipe(
        debounceTime(350),
        map((raw) => raw.trim()),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((cleanQuery) => {
        void this.syncUrlParams(
          cleanQuery.length > 0 ? cleanQuery : DEFAULT_TOPIC_QUERY,
          this.sortField()
        );
      });

    const routeParams$ = this.route.queryParamMap.pipe(
      map((params): CatalogQueryState => {
        const rawQ = params.get('q');
        const q =
          rawQ && rawQ.trim().length > 0 ? rawQ.trim() : DEFAULT_TOPIC_QUERY;
        const sort = normalizeSort(params.get('sort'));
        this.queryInput.set(q);
        this.sortField.set(sort);
        return { q, sort, nonce: this.retryNonce };
      }),
      distinctUntilChanged(
        (prev, curr) =>
          prev.q === curr.q &&
          prev.sort === curr.sort &&
          prev.nonce === curr.nonce
      )
    );

    const retryTrigger$ = this.manualRetry$.pipe(
      map((): CatalogQueryState => {
        this.retryNonce += 1;
        return {
          q: this.directory.activeQuery(),
          sort: this.directory.activeSort(),
          nonce: this.retryNonce
        };
      })
    );

    merge(routeParams$, retryTrigger$)
      .pipe(
        switchMap((state) =>
          this.directory.searchRepositories$(state.q, state.sort)
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  onLiveQueryChange(value: string): void {
    this.queryInput.set(value);
    this.formDraft$.next(value);
  }

  selectPreset(query: string): void {
    this.queryInput.set(query);
    void this.syncUrlParams(query, this.sortField());
  }

  selectSort(sort: RepoSortField): void {
    this.sortField.set(sort);
    void this.syncUrlParams(this.queryInput(), sort);
  }

  submitQuery(): void {
    const trimmed = this.queryInput().trim();
    const effective = trimmed.length > 0 ? trimmed : DEFAULT_TOPIC_QUERY;
    this.queryInput.set(effective);
    void this.syncUrlParams(effective, this.sortField());
  }

  retrySearch(): void {
    this.manualRetry$.next();
  }

  private syncUrlParams(q: string, sort: RepoSortField): Promise<boolean> {
    return this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q, sort },
      queryParamsHandling: 'merge'
    });
  }
}