import { Component, effect, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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

  constructor() {
    effect(() => {
      this.directory.loadProjectById(this.id());
    });
  }

  goBackToDirectory(): void {
    void this.router.navigate(['/']);
  }
}