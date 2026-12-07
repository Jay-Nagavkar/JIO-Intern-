import { useEffect, useState } from "react";
import type {
  GitHubRepoDto,
  GitHubSearchDto,
  RepoSummary,
  SearchFetchState
} from "../types/index.ts";

const GITHUB_API_URL = "https://api.github.com/search/repositories";

function mapDtoToRepo(dto: GitHubRepoDto): RepoSummary {
  return {
    id: dto.id,
    fullName: dto.full_name,
    url: dto.html_url,
    description: dto.description ?? "No repository description provided.",
    language: dto.language ?? "Markdown",
    stars: dto.stargazers_count
  };
}

export function useRepoSearch(query: string, refreshCounter: number): SearchFetchState {
  const [state, setState] = useState<SearchFetchState>({ status: "loading" });

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery === "") {
      setState({ status: "success", repos: [] });
      return;
    }

    const controller = new AbortController();

    async function fetchRepositories(): Promise<void> {
      setState({ status: "loading" });

      try {
        const url = `${GITHUB_API_URL}?q=${encodeURIComponent(trimmedQuery)}&sort=stars&per_page=6`;
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          if (response.status === 403) {
            throw new Error("GitHub API rate limit reached (403). Please wait 60 seconds.");
          }
          throw new Error(`Request failed with HTTP status ${response.status}.`);
        }

        const data = (await response.json()) as Partial<GitHubSearchDto>;
        const rawItems = Array.isArray(data.items) ? data.items : [];
        setState({
          status: "success",
          repos: rawItems.map(mapDtoToRepo)
        });
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const message =
          error instanceof Error ? error.message : "Failed to load repositories.";
        setState({ status: "error", message });
      }
    }

    void fetchRepositories();

    return () => {
      controller.abort();
    };
  }, [query, refreshCounter]);

  return state;
}