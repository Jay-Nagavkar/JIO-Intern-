import { Routes } from '@angular/router';
import { ShellLayout } from './layout/shell-layout';

export const routes: Routes = [
  {
    path: '',
    component: ShellLayout,
    children: [
      {
        path: '',
        title: 'Dashboard — TrackIt',
        loadComponent: () => import('./pages/dashboard-page').then((m) => m.DashboardPage),
      },
      {
        path: 'issues',
        title: 'Issues — TrackIt',
        loadComponent: () => import('./pages/issues-list-page').then((m) => m.IssuesListPage),
      },
      {
        path: 'issues/new',
        title: 'New Issue — TrackIt',
        loadComponent: () => import('./pages/issue-editor-page').then((m) => m.IssueEditorPage),
      },
      {
        path: 'issues/:id',
        title: 'Issue Detail — TrackIt',
        loadComponent: () => import('./pages/issue-detail-page').then((m) => m.IssueDetailPage),
      },
      {
        path: 'issues/:id/edit',
        title: 'Edit Issue — TrackIt',
        loadComponent: () => import('./pages/issue-editor-page').then((m) => m.IssueEditorPage),
      },
      {
        path: 'activity',
        title: 'Activity & Telemetry — TrackIt',
        loadComponent: () =>
          import('./pages/activity-telemetry-page').then((m) => m.ActivityTelemetryPage),
      },
      {
        path: '**',
        title: 'Page Not Found — TrackIt',
        loadComponent: () => import('./pages/not-found-page').then((m) => m.NotFoundPage),
      },
    ],
  },
];
