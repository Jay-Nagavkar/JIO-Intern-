export interface ReleaseGate {
  readonly id: string;
  readonly title: string;
  readonly owner: string;
  readonly passed: boolean;
}