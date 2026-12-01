const GITHUB_SEARCH_URL = "https://api.github.com/search/repositories";

export async function searchRepositories(query, sortBy = "stars") {
  const endpoint = `${GITHUB_SEARCH_URL}?q=${encodeURIComponent(query)}&sort=${encodeURIComponent(sortBy)}&per_page=9`;
  const response = await fetch(endpoint);

  if (!response.ok) {
    if (response.status === 403) {
      throw new Error("GitHub API rate limit reached (403). Please wait 60 seconds and retry.");
    }
    throw new Error(`Request failed with HTTP status ${response.status}.`);
  }

  const data = await response.json();
  const items = Array.isArray(data.items) ? data.items : [];

  return items.map(repo => ({
    id: repo.id,
    fullName: repo.full_name,
    url: repo.html_url,
    description: repo.description || "No description provided for this repository.",
    language: repo.language || "Markdown",
    stars: repo.stargazers_count
  }));
}