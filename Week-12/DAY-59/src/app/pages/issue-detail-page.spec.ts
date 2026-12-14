import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SEED_ISSUES } from '../data/seed-issues';
import { IssueDetailPage } from './issue-detail-page';

describe('IssueDetailPage', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IssueDetailPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads issue by route input id and sends PUT on status transition', () => {
    const fixture = TestBed.createComponent(IssueDetailPage);
    fixture.componentRef.setInput('id', 'TRK-101');
    fixture.detectChanges();

    const getReq = httpMock.expectOne('/api/issues/TRK-101');
    getReq.flush(SEED_ISSUES[0]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Fix keyboard focus ring');

    const statusSelect = el.querySelector('#detail-status') as HTMLSelectElement;
    statusSelect.value = 'in-review';
    statusSelect.dispatchEvent(new Event('change'));

    const putReq = httpMock.expectOne('/api/issues/TRK-101');
    expect(putReq.request.method).toBe('PUT');
    expect(putReq.request.body).toEqual({ status: 'in-review' });
    putReq.flush({ ...SEED_ISSUES[0], status: 'in-review' });
    fixture.detectChanges();

    expect(el.textContent).toContain('In Review');
  });
});
