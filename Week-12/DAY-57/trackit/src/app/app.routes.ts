import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    title: 'Dashboard — TrackIt',
    loadComponent: () => import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'issues',
    title: 'Issues — TrackIt',
    loadComponent: () => import('./features/issues/issue-list-page').then((m) => m.IssueListPage),
  },
  {
    // Must appear before 'issues/:id' so 'new' is not treated as an :id parameter.
    path: 'issues/new',
    title: 'New Issue — TrackIt',
    loadComponent: () => import('./features/issues/issue-form-page').then((m) => m.IssueFormPage),
  },
  {
    path: 'issues/:id',
    title: 'Issue Detail — TrackIt',
    loadComponent: () =>
      import('./features/issues/issue-detail-page').then((m) => m.IssueDetailPage),
  },
  {
    path: 'issues/:id/edit',
    title: 'Edit Issue — TrackIt',
    loadComponent: () => import('./features/issues/issue-form-page').then((m) => m.IssueFormPage),
  },
  {
    path: 'board',
    title: 'Board — TrackIt',
    loadComponent: () => import('./features/board/board-page').then((m) => m.BoardPage),
  },
  // TEMPORARY: Remove /ui-kit route on Day 59.
  {
    path: 'ui-kit',
    title: 'UI Kit — TrackIt',
    loadComponent: () => import('./features/ui-kit/ui-kit-page').then((m) => m.UiKitPage),
  },
  {
    // Wildcard fallback must be last so it never shadows valid routes.
    path: '**',
    title: 'Page Not Found — TrackIt',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
