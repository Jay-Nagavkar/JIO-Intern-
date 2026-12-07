export type RfcStatus = "accepted" | "review" | "draft";

export type StatusFilter = "all" | RfcStatus;

export interface RfcDocument {
  readonly slug: string;
  readonly code: string;
  readonly title: string;
  readonly author: string;
  readonly status: RfcStatus;
  readonly updatedAt: string;
  readonly summary: string;
  readonly context: string;
  readonly decision: string;
}