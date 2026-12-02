export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export type AuthScheme = "none" | "bearer-jwt" | "api-key";

export type MethodFilter = "ALL" | HttpMethod;

export interface AuditableEntity {
  readonly id: string;
  readonly createdAt: string;
}

export interface RateLimitConfig {
  readonly requestsPerMinute: number;
  readonly burstAllowed: boolean;
}

export interface ApiEndpoint extends AuditableEntity {
  readonly method: HttpMethod;
  readonly path: string;
  readonly summary: string;
  readonly auth: AuthScheme;
  readonly tags: readonly string[];
  readonly rateLimit?: RateLimitConfig;
  readonly ownerSquad?: string;
  deprecatedMessage?: string;
}

export type RegistrySnapshot = {
  readonly totalCount: number;
  readonly authenticatedCount: number;
  readonly deprecatedCount: number;
};