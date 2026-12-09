import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type {
  GitHubRepoDto,
  GitHubSearchResponseDto
} from '../models/repo.model';
import { RepoDirectory } from './repo-directory';

const MOCK_REPO_DTO: GitHubRepoDto = {
  id: 24195339,
  name: 'angular',
  full_name: 'angular/angular',
  owner: {
    login: 'angular',
    avatar_url: 'https://avatars.githubusercontent.com/u/139426?v=4'
  },
  description: 'Deliver web apps with confidence',
  language: 'TypeScript',
  stargazers_count: 98000,
  open_issues_count: 1400,
  forks_count: 26000,
  license: {
    spdx_id: 'MIT',
    name: 'MIT License'
  },
  html_url: 'https://github.com/angular/angular',
  homepage: 'https://angular.dev',
  topics: ['angular', 'typescript', 'web', 'framework', 'pwa', 'extra-topic'],
  updated_at: '2026-12-08T10:00:00Z'
};

describe('RepoDirectory', () => {
  let service: RepoDirectory;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(RepoDirectory);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('maps GitHub search DTOs into internal RepoProject models and updates signals', () => {
    let emittedCount = 0;

    service.searchRepositories$('topic:angular', 'stars').subscribe((result) => {
      emittedCount += 1;
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.items.length).toBe(1);
        expect(result.items[0].id).toBe('angular--angular');
        expect(result.items[0].stars).toBe(98000);
        expect(result.items[0].topics.length).toBe(5);
      }
    });

    expect(service.status()).toBe('loading');

    const req = httpMock.expectOne(
      'https://api.github.com/search/repositories?q=topic%3Aangular&sort=stars&order=desc&per_page=9'
    );
    expect(req.request.method).toBe('GET');

    const mockResponse: GitHubSearchResponseDto = {
      total_count: 1,
      items: [MOCK_REPO_DTO]
    };
    req.flush(mockResponse);

    expect(emittedCount).toBe(1);
    expect(service.status()).toBe('success');
    expect(service.projects().length).toBe(1);
    expect(service.projects()[0].fullName).toBe('angular/angular');
  });

  it('transitions to error status with a user-friendly message on HTTP 403 rate limit', () => {
    service.searchRepositories$('topic:rxjs', 'forks').subscribe((result) => {
      expect(result.ok).toBe(false);
    });

    const req = httpMock.expectOne(
      'https://api.github.com/search/repositories?q=topic%3Arxjs&sort=forks&order=desc&per_page=9'
    );
    req.flush(
      { message: 'API rate limit exceeded' },
      { status: 403, statusText: 'Forbidden' }
    );

    expect(service.status()).toBe('error');
    expect(service.projects()).toEqual([]);
    expect(service.errorMessage()).toContain('rate limit');
  });

  it('toggles watchlist bookmarks reactively via signals', () => {
    const sampleProject = {
      id: 'angular--angular',
      owner: 'angular',
      avatarUrl: 'https://avatars.githubusercontent.com/u/139426?v=4',
      name: 'angular',
      fullName: 'angular/angular',
      summary: 'Deliver web apps with confidence',
      language: 'TypeScript',
      stars: 98000,
      openIssues: 1400,
      forks: 26000,
      license: 'MIT',
      htmlUrl: 'https://github.com/angular/angular',
      homepage: 'https://angular.dev',
      topics: ['angular', 'typescript'],
      updatedAt: '2026-12-08T10:00:00Z'
    };

    expect(service.isBookmarked('angular--angular')).toBe(false);

    service.toggleBookmark(sampleProject);
    expect(service.isBookmarked('angular--angular')).toBe(true);
    expect(service.bookmarkedIds()).toEqual(['angular--angular']);

    service.toggleBookmark(sampleProject);
    expect(service.isBookmarked('angular--angular')).toBe(false);
    expect(service.bookmarkedProjects().length).toBe(0);
  });
});