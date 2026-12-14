import { Injectable, signal } from '@angular/core';
import { RequestTelemetryEntry } from '../models/issue.model';

@Injectable({ providedIn: 'root' })
export class RequestTelemetry {
  private readonly _entries = signal<readonly RequestTelemetryEntry[]>([]);
  private readonly _simulateError = signal(false);

  readonly entries = this._entries.asReadonly();
  readonly simulateError = this._simulateError.asReadonly();

  record(entry: RequestTelemetryEntry): void {
    this._entries.update((current) => [entry, ...current].slice(0, 40));
  }

  toggleSimulatedError(): void {
    this._simulateError.update((value) => !value);
  }

  setSimulatedError(value: boolean): void {
    this._simulateError.set(value);
  }

  clear(): void {
    this._entries.set([]);
  }
}
