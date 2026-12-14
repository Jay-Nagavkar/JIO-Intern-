import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CreateIssueDto, IssueDto } from '../models/issue.model';
import { IssueApiService } from './issue-api.service';

const SAMPLE_DTO: IssueDto = {
  id: 'TRK-101',
  title: 'Fix keyboard focus ring',
  description: 'Focus outline clipped at 360px.',
  status: 'open',
  priority: 'critical',
  category: 'bug',
  assignee: 'Ananya',
  reproductionSteps: 'Open /issues at 360px.',
  severityJustification: 'Blocks keyboard users.',
  comments: [],
  createdAt: '2026-12-10T08:00:00Z',
  updatedAt: '2026-12-10T08:00:00Z',
};

describe('IssueApiService', () => {
  let service: IssueApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(IssueApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches filtered issues and maps DTOs to domain models', () => {
    let resultCount = 0;
    let firstId = '';

    service.getIssues({ q: 'focus', status: 'open' }).subscribe((issues) => {
      resultCount = issues.length;
      firstId = issues[0]?.id ?? '';
    });

    const req = httpMock.expectOne('/api/issues?q=focus&status=open');
    expect(req.request.method).toBe('GET');
    req.flush([SAMPLE_DTO]);

    expect(resultCount).toBe(1);
    expect(firstId).toBe('TRK-101');
  });

  it('creates, updates, and deletes an issue via HttpClient', () => {
    const payload: CreateIssueDto = {
      title: 'Add unit tests',
      description: 'Write TestBed tests for services and pages.',
      status: 'open',
      priority: 'medium',
      category: 'task',
      assignee: 'Jay',
      reproductionSteps: '',
      severityJustification: '',
    };

    let createdId = '';
    service.createIssue(payload).subscribe((issue) => {
      createdId = issue.id;
    });
    const postReq = httpMock.expectOne('/api/issues');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ ...SAMPLE_DTO, id: 'TRK-200', title: payload.title });
    expect(createdId).toBe('TRK-200');

    let updatedStatus = '';
    service.updateIssue('TRK-200', { status: 'done' }).subscribe((issue) => {
      updatedStatus = issue.status;
    });
    const putReq = httpMock.expectOne('/api/issues/TRK-200');
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ ...SAMPLE_DTO, id: 'TRK-200', status: 'done' });
    expect(updatedStatus).toBe('done');

    let deleted = false;
    service.deleteIssue('TRK-200').subscribe(() => {
      deleted = true;
    });
    const delReq = httpMock.expectOne('/api/issues/TRK-200');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null, { status: 204, statusText: 'No Content' });
    expect(deleted).toBe(true);
  });
});
