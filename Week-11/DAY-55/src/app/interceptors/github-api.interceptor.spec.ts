import {
  HttpClient,
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RequestTelemetry } from '../services/request-telemetry';
import { githubApiInterceptor } from './github-api.interceptor';

describe('githubApiInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let telemetry: RequestTelemetry;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([githubApiInterceptor])),
        provideHttpClientTesting()
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    telemetry = TestBed.inject(RequestTelemetry);
    telemetry.clear();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('adds GitHub API version and Accept headers and records telemetry', () => {
    http.get('https://api.github.com/repos/angular/angular').subscribe();

    const req = httpMock.expectOne('https://api.github.com/repos/angular/angular');
    expect(req.request.headers.get('Accept')).toBe('application/vnd.github+json');
    expect(req.request.headers.get('X-GitHub-Api-Version')).toBe('2022-11-28');

    req.flush({ id: 1 });

    expect(telemetry.logs().length).toBe(1);
    expect(telemetry.logs()[0].status).toBe(200);
    expect(telemetry.logs()[0].endpoint).toBe('/repos/angular/angular');
  });

  it('passes through non-GitHub requests without adding GitHub headers', () => {
    http.get('https://example.com/health').subscribe();

    const req = httpMock.expectOne('https://example.com/health');
    expect(req.request.headers.has('X-GitHub-Api-Version')).toBe(false);

    req.flush({ ok: true });
    expect(telemetry.logs().length).toBe(0);
  });
});