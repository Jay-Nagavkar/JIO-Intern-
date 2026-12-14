import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SEED_ISSUES } from '../data/seed-issues';
import { IssueStore } from './issue-store';

describe('IssueStore', () => {
  let store: IssueStore;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(IssueStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('computes sprint summary and openCount from loaded issues', () => {
    store.loadIssues();
    expect(store.loading()).toBe(true);

    const req = httpMock.expectOne('/api/issues');
    req.flush(SEED_ISSUES);

    expect(store.loading()).toBe(false);
    expect(store.summary().total).toBe(6);
    expect(store.openCount()).toBe(3);
    expect(store.summary().critical).toBe(2);
  });

  it('sets error state on HTTP failure and clears it via clearError', () => {
    store.loadIssues();

    const req = httpMock.expectOne('/api/issues');
    req.flush({ message: 'Simulated outage' }, { status: 503, statusText: 'Service Unavailable' });

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Simulated outage');

    store.clearError();
    expect(store.error()).toBeNull();
  });
});
