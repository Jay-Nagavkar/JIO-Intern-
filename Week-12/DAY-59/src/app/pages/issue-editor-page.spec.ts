import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SEED_ISSUES } from '../data/seed-issues';
import { IssueEditorPage } from './issue-editor-page';

describe('IssueEditorPage', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IssueEditorPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('shows validation errors for whitespace-only title and critical priority rules', async () => {
    const fixture = TestBed.createComponent(IssueEditorPage);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const titleInput = el.querySelector('#issue-title') as HTMLInputElement;
    const prioritySelect = el.querySelector('#issue-priority') as HTMLSelectElement;
    const formEl = el.querySelector('form') as HTMLFormElement;

    titleInput.value = '     ';
    titleInput.dispatchEvent(new Event('input'));
    prioritySelect.value = 'critical';
    prioritySelect.dispatchEvent(new Event('change'));
    formEl.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const alerts = el.querySelectorAll('[role="alert"]');
    expect(alerts.length).toBeGreaterThanOrEqual(3);
  });

  it('submits a valid create issue payload and navigates to detail view', async () => {
    const fixture = TestBed.createComponent(IssueEditorPage);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const titleInput = el.querySelector('#issue-title') as HTMLInputElement;
    const descInput = el.querySelector('#issue-desc') as HTMLTextAreaElement;
    const formEl = el.querySelector('form') as HTMLFormElement;

    titleInput.value = 'Improve keyboard focus';
    titleInput.dispatchEvent(new Event('input'));
    descInput.value = 'Add visible focus outline across all filter controls.';
    descInput.dispatchEvent(new Event('input'));
    formEl.dispatchEvent(new Event('submit'));

    const postReq = httpMock.expectOne('/api/issues');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ ...SEED_ISSUES[0], id: 'TRK-201', title: 'Improve keyboard focus' });

    expect(navSpy).toHaveBeenCalledWith(['/issues', 'TRK-201']);
  });
});
