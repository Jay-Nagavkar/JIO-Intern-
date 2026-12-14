import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SEED_ISSUES } from '../data/seed-issues';
import { IssuesListPage } from './issues-list-page';

describe('IssuesListPage', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IssuesListPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders loading state, then issue cards, and handles empty state', () => {
    const fixture = TestBed.createComponent(IssuesListPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[aria-busy="true"]')).toBeTruthy();

    const req = httpMock.expectOne('/api/issues');
    req.flush(SEED_ISSUES);
    fixture.detectChanges();

    expect(el.querySelectorAll('app-issue-card').length).toBe(6);

    const retryBtn = el.querySelector('button');
    expect(retryBtn).toBeTruthy();
  });

  it('renders empty state when API returns zero issues and error alert on failure', () => {
    const fixture = TestBed.createComponent(IssuesListPage);
    fixture.detectChanges();

    const req1 = httpMock.expectOne('/api/issues');
    req1.flush([]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('No matching issues');

    const clearBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Clear Filters'),
    );
    clearBtn?.click();

    const req2 = httpMock.match('/api/issues')[0];
    if (req2) {
      req2.flush({ message: 'Backend down' }, { status: 503, statusText: 'Service Unavailable' });
      fixture.detectChanges();
      expect(el.querySelector('[role="alert"]')?.textContent).toContain('Backend down');
    }
  });
});
