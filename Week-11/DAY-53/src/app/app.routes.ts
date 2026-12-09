import type { Routes } from '@angular/router';
import { ShellLayout } from './layouts/shell-layout/shell-layout';
import { CatalogPage } from './pages/catalog-page/catalog-page';
import { NotFoundPage } from './pages/not-found-page/not-found-page';
import { ProjectDetailPage } from './pages/project-detail-page/project-detail-page';
import { WatchlistPage } from './pages/watchlist-page/watchlist-page';

export const routes: Routes = [
  {
    path: '',
    component: ShellLayout,
    children: [
      {
        path: '',
        component: CatalogPage,
        title: 'RepoScout | Directory'
      },
      {
        path: 'projects/:id',
        component: ProjectDetailPage,
        title: 'RepoScout | Project Details'
      },
      {
        path: 'watchlist',
        component: WatchlistPage,
        title: 'RepoScout | Watchlist'
      }
    ]
  },
  {
    path: '**',
    component: NotFoundPage,
    title: 'RepoScout | 404 Not Found'
  }
];