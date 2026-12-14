import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IssueStore } from '../services/issue-store';

@Component({
  selector: 'app-shell-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>

    <header class="shell-header">
      <div class="container header-inner">
        <a class="brand" routerLink="/">
          <span class="brand-mark" aria-hidden="true">T</span>
          <span>TrackIt</span>
        </a>

        <nav class="primary-nav" aria-label="Primary">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
            class="nav-link"
          >
            Dashboard
          </a>
          <a
            routerLink="/issues"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
            class="nav-link"
          >
            Issues
            <span class="open-badge" aria-label="open issues">{{ store.openCount() }}</span>
          </a>
          <a
            routerLink="/issues/new"
            routerLinkActive="active"
            ariaCurrentWhenActive="page"
            class="nav-link"
          >
            New Issue
          </a>
          <a
            routerLink="/activity"
            routerLinkActive="active"
            ariaCurrentWhenActive="page"
            class="nav-link"
          >
            Activity
          </a>
        </nav>
      </div>
    </header>

    <main id="main-content" class="container shell-main" tabindex="-1">
      <router-outlet />
    </main>

    <footer class="shell-footer">
      <div class="container footer-inner">
        <span>TrackIt Capstone &middot; Angular Standalone + Signals + HttpClient</span>
        <span>Week 12 &middot; Day 58</span>
      </div>
    </footer>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }

    .skip-link {
      position: absolute;
      left: -9999px;
      top: var(--space-2);
      z-index: 100;
      padding: var(--space-2) var(--space-4);
      background-color: var(--accent);
      color: var(--text-inverse);
      border-radius: var(--radius-md);
      font-weight: 600;
      text-decoration: none;
    }

    .skip-link:focus {
      left: var(--space-4);
    }

    .shell-header {
      background-color: var(--bg-surface);
      border-bottom: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
    }

    .header-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding-block: var(--space-3);
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--text-primary);
      text-decoration: none;
    }

    .brand-mark {
      display: inline-grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: var(--radius-md);
      background-color: var(--accent);
      color: var(--text-inverse);
      font-size: var(--text-sm);
    }

    .primary-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .nav-link {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-md);
      color: var(--text-secondary);
      text-decoration: none;
      font-size: var(--text-sm);
      font-weight: 500;
    }

    .nav-link:hover {
      background-color: var(--bg-subtle);
      color: var(--text-primary);
    }

    .nav-link.active {
      background-color: var(--accent-soft);
      color: var(--accent-hover);
      font-weight: 600;
    }

    .open-badge {
      padding: 0 var(--space-2);
      border-radius: var(--radius-full);
      background-color: var(--accent);
      color: var(--text-inverse);
      font-size: var(--text-xs);
      font-weight: 700;
    }

    .shell-main {
      flex: 1;
      padding-block: var(--space-6);
    }

    .shell-main:focus {
      outline: none;
    }

    .shell-footer {
      background-color: var(--bg-surface);
      border-top: 1px solid var(--border-color);
      color: var(--text-secondary);
      font-size: var(--text-xs);
    }

    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: var(--space-2);
      padding-block: var(--space-4);
    }
  `,
})
export class ShellLayout implements OnInit {
  protected readonly store = inject(IssueStore);

  ngOnInit(): void {
    if (this.store.issues().length === 0) {
      this.store.loadIssues();
    }
  }
}
