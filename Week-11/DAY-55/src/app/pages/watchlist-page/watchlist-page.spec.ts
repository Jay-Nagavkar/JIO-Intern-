import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RepoDirectory } from '../../services/repo-directory';
import { WatchlistPage } from './watchlist-page';

describe('WatchlistPage', () => {
  let directory: RepoDirectory;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WatchlistPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    directory = TestBed.inject(RepoDirectory);
  });

  it('renders empty state message when no repositories are bookmarked', () => {
    const fixture = TestBed.createComponent(WatchlistPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Your watchlist is empty');
  });

  it('renders bookmarked repositories and removes an item when Remove is clicked', () => {
    directory.toggleBookmark({
      id: 'vitejs--vite',
      owner: 'vitejs',
      avatarUrl: 'https://avatars.githubusercontent.com/u/65625612?v=4',
      name: 'vite',
      fullName: 'vitejs/vite',
      summary: 'Next-generation frontend tooling',
      language: 'TypeScript',
      stars: 72000,
      openIssues: 450,
      forks: 6600,
      license: 'MIT',
      htmlUrl: 'https://github.com/vitejs/vite',
      homepage: 'https://vite.dev',
      topics: ['vite', 'bundler'],
      updatedAt: '2026-12-08T10:00:00Z'
    });

    const fixture = TestBed.createComponent(WatchlistPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('vitejs/vite');

    const removeButton = compiled.querySelector('button.btn-danger') as HTMLButtonElement;
    removeButton.click();
    fixture.detectChanges();

    expect(directory.bookmarkedProjects().length).toBe(0);
    expect(compiled.textContent).toContain('Your watchlist is empty');
  });
});