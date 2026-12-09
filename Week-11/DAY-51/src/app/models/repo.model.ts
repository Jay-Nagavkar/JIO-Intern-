export interface RepoProject {
  readonly id: string;
  readonly owner: string;
  readonly name: string;
  readonly fullName: string;
  readonly summary: string;
  readonly language: string;
  readonly stars: number;
  readonly openIssues: number;
  readonly license: string;
  readonly homepage: string;
  readonly topics: readonly string[];
}