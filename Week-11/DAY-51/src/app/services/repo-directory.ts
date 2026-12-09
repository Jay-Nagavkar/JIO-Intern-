import { computed, Injectable, signal } from '@angular/core';
import type { RepoProject } from '../models/repo.model';

const INITIAL_PROJECTS: readonly RepoProject[] = [
  {
    id: 'angular-angular',
    owner: 'angular',
    name: 'angular',
    fullName: 'angular/angular',
    summary: 'Deliver web apps with confidence using standalone components, signals, and typed forms.',
    language: 'TypeScript',
    stars: 97400,
    openIssues: 1420,
    license: 'MIT',
    homepage: 'https://angular.dev',
    topics: ['typescript', 'signals', 'framework', 'router']
  },
  {
    id: 'reactivex-rxjs',
    owner: 'ReactiveX',
    name: 'rxjs',
    fullName: 'ReactiveX/rxjs',
    summary: 'A reactive programming library for composing asynchronous and event-based streams.',
    language: 'TypeScript',
    stars: 31200,
    openIssues: 195,
    license: 'Apache-2.0',
    homepage: 'https://rxjs.dev',
    topics: ['observables', 'streams', 'async', 'operators']
  },
  {
    id: 'vitejs-vite',
    owner: 'vitejs',
    name: 'vite',
    fullName: 'vitejs/vite',
    summary: 'Next-generation frontend tooling with instant server start and fast ESM bundling.',
    language: 'TypeScript',
    stars: 71800,
    openIssues: 480,
    license: 'MIT',
    homepage: 'https://vite.dev',
    topics: ['bundler', 'esm', 'build-tool', 'dev-server']
  },
  {
    id: 'microsoft-typescript',
    owner: 'microsoft',
    name: 'TypeScript',
    fullName: 'microsoft/TypeScript',
    summary: 'Superset of JavaScript that compiles to clean JavaScript output with static type checking.',
    language: 'TypeScript',
    stars: 103500,
    openIssues: 5610,
    license: 'Apache-2.0',
    homepage: 'https://www.typescriptlang.org',
    topics: ['compiler', 'static-types', 'javascript']
  }
];

@Injectable({
  providedIn: 'root'
})
export class RepoDirectory {
  private readonly _projects = signal<readonly RepoProject[]>(INITIAL_PROJECTS);
  private readonly _bookmarkedIds = signal<readonly string[]>(['angular-angular']);

  readonly projects = this._projects.asReadonly();
  readonly bookmarkedIds = this._bookmarkedIds.asReadonly();

  readonly bookmarkedProjects = computed<readonly RepoProject[]>(() => {
    const saved = new Set(this._bookmarkedIds());
    return this._projects().filter((project) => saved.has(project.id));
  });

  findById(id: string): RepoProject | undefined {
    return this._projects().find((project) => project.id === id);
  }

  isBookmarked(id: string): boolean {
    return this._bookmarkedIds().includes(id);
  }

  toggleBookmark(id: string): void {
    this._bookmarkedIds.update((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [id, ...current]
    );
  }
}