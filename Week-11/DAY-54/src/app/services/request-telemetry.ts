import { Injectable, signal } from '@angular/core';

export interface InterceptedRequestLog {
  readonly id: string;
  readonly method: string;
  readonly endpoint: string;
  readonly status: number | 'CANCELLED';
  readonly durationMs: number;
  readonly timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class RequestTelemetry {
  private readonly _logs = signal<readonly InterceptedRequestLog[]>([]);

  readonly logs = this._logs.asReadonly();

  record(entry: Omit<InterceptedRequestLog, 'id' | 'timestamp'>): void {
    const item: InterceptedRequestLog = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString()
    };

    this._logs.update((current) => [item, ...current].slice(0, 5));
  }

  clear(): void {
    this._logs.set([]);
  }
}