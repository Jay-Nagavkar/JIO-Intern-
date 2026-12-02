import type {
  GitHubRepoItemDto,
  GitHubSearchResponseDto,
  Repository,
  SortOption
} from "./types.ts";

const GITHUB_SEARCH_URL = "https://api.github.com/search/repositories";

function mapDtoToRepository(dto: GitHubRepoItemDto): Repository {
  return {
    id: dto.id,
    fullName: dto.full_name,
    url: dto.html_url,
    description: dto.description ?? "No description provided for this repository.",
    language: dto.language ?? "Markdown",
    stars: dto.stargazers_count
  };
}

export async function searchRepositories(
  query: string,
  sortBy: SortOption = "stars"
): Promise<Repository[]> {
  const endpoint = `${GITHUB_SEARCH_URL}?q=${encodeURIComponent(query)}&sort=${encodeURIComponent(sortBy)}&per_page=9`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error("GitHub API rate limit reached (403). Please wait 60 seconds and retry.");
    }
    throw new Error(`Request failed with HTTP status ${response.status}.`);
  }

  const data = (await response.json()) as Partial<GitHubSearchResponseDto>;
  const items = Array.isArray(data.items) ? data.items : [];

  return items.map(mapDtoToRepository);
}