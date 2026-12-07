export type FeedTopic = "React" | "TypeScript" | "Angular" | "Vite" | "CSS";

export interface HnHitDto {
  readonly objectID: string;
  readonly title: string | null;
  readonly url: string | null;
  readonly author: string;
  readonly points: number | null;
  readonly num_comments: number | null;
  readonly created_at: string;
}

export interface HnSearchResponseDto {
  readonly hits: readonly HnHitDto[];
}

export interface FeedArticle {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly author: string;
  readonly points: number;
  readonly commentsCount: number;
  readonly publishedDate: string;
}

export type FetchState =
  | { readonly status: "loading" }
  | { readonly status: "success"; readonly articles: readonly FeedArticle[] }
  | { readonly status: "error"; readonly message: string };