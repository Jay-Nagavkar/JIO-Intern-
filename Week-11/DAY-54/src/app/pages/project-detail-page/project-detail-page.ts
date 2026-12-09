import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import type { RepoProject, RequestStatus } from '../../models/repo.model';
import { RepoDirectory } from '../../services/repo-directory';

@Component({
  selector: 'app-project-detail-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './project-detail-page.html',
  styleUrl: './project-detail-page.css'
})
export class ProjectDetailPage {
  readonly id = input.required<string>();
  readonly directory = inject(RepoDirectory);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly status = signal<RequestStatus>('loading');
  readonly project = signal<RepoProject | null>(null);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    toObservable(this.id)
      .pipe(
        tap(() => {
          this.status.set('loading');
          this.project.set(null);
          this.errorMessage.set(null);
        }),
        switchMap((projectId) => this.directory.fetchProjectById$(projectId)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        if (result.ok) {
          this.project.set(result.project);
          this.status.set('success');
        } else {
          this.project.set(null);
          this.status.set('error');
          this.errorMessage.set(result.error);
        }
      });
  }

  goBackToDirectory(): void {
    void this.router.navigate(['/']);
  }
}