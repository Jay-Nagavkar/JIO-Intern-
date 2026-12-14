import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RequestTelemetry } from '../services/request-telemetry';
import { trackitApiInterceptor } from './trackit-api.interceptor';

describe('trackitApiInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let telemetry: RequestTelemetry;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([trackitApiInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    telemetry = TestBed.inject(RequestTelemetry);
    telemetry.clear();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('attaches tracking headers and records 200 status telemetry', () => {
    http.get('/api/issues').subscribe();

    const req = httpMock.expectOne('/api/issues');
    expect(req.request.headers.get('X-TrackIt-Client')).toBe('TrackIt-Web');
    expect(req.request.headers.get('X-Request-Id')).toMatch(/^trk-/);
    req.flush([]);

    const entries = telemetry.entries();
    expect(entries.length).toBe(1);
    expect(entries[0].method).toBe('GET');
    expect(entries[0].status).toBe('200');
  });

  it('records HTTP error status telemetry on failure', () => {
    http.get('/api/issues').subscribe({
      error: () => undefined,
    });

    const req = httpMock.expectOne('/api/issues');
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });

    const entries = telemetry.entries();
    expect(entries.length).toBe(1);
    expect(entries[0].status).toBe('500');
  });
});
