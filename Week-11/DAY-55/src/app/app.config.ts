import {
  provideHttpClient,
  withFetch,
  withInterceptors
} from '@angular/common/http';
import type { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { githubApiInterceptor } from './interceptors/github-api.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch(), withInterceptors([githubApiInterceptor]))
  ]
};