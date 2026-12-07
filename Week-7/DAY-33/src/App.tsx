import { useEffect, useState } from "react";
import { TopicSelector } from "./components/TopicSelector.tsx";
import { ArticleList } from "./components/ArticleList.tsx";
import type {
  FeedArticle,
  FeedTopic,
  FetchState,
  HnHitDto,
  HnSearchResponseDto
} from "./types.ts";

const TOPICS: readonly FeedTopic[] = ["React", "TypeScript", "Angular", "Vite", "CSS"];
const API_BASE_URL = "https://hn.algolia.com/api/v1/search";

function mapHitToArticle(hit: HnHitDto): FeedArticle {
  return {
    id: hit.objectID,
    title: hit.title ?? "Untitled Discussion",
    url: hit.url ?? `https://news.ycombinator.com/item?id=${hit.objectID}`,
    author: hit.author,
    points: hit.points ?? 0,
    commentsCount: hit.num_comments ?? 0,
    publishedDate: hit.created_at.slice(0, 10)
  };
}

export function App() {
  const [selectedTopic, setSelectedTopic] = useState<FeedTopic>("React");
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [fetchState, setFetchState] = useState<FetchState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function loadTopicArticles(): Promise<void> {
      setFetchState({ status: "loading" });

      try {
        const endpoint = `${API_BASE_URL}?query=${encodeURIComponent(selectedTopic)}&tags=story&hitsPerPage=8`;
        const response = await fetch(endpoint, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`API request failed with HTTP status ${response.status}.`);
        }

        const data = (await response.json()) as Partial<HnSearchResponseDto>;
        const rawHits = Array.isArray(data.hits) ? data.hits : [];
        const normalized = rawHits
          .filter(hit => hit.title !== null && hit.title.trim() !== "")
          .map(mapHitToArticle);

        setFetchState({ status: "success", articles: normalized });
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const message =
          error instanceof Error ? error.message : "Failed to fetch external feed.";
        setFetchState({ status: "error", message });
      }
    }

    void loadTopicArticles();

    return () => {
      controller.abort();
    };
  }, [selectedTopic, refreshKey]);

  function handleSelectTopic(topic: FeedTopic): void {
    setSelectedTopic(topic);
  }

  function handleRefresh(): void {
    setRefreshKey(prev => prev + 1);
  }

  return (
    <main className="app-container">
      <header className="page-header">
        <div>
          <h1>Front-End Ecosystem Feed</h1>
          <p className="subtitle">Week 7 Day 33: External API Synchronization with useEffect &amp; AbortController</p>
        </div>
        <span className="topic-badge">Active Topic: {selectedTopic}</span>
      </header>

      <section className="card-surface" aria-label="Feed explorer">
        <TopicSelector
          topics={TOPICS}
          selectedTopic={selectedTopic}
          isLoading={fetchState.status === "loading"}
          onSelectTopic={handleSelectTopic}
          onRefresh={handleRefresh}
        />

        {fetchState.status === "loading" && (
          <div className="state-box" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Synchronizing latest {selectedTopic} stories...</span>
          </div>
        )}

        {fetchState.status === "error" && (
          <div className="error-box" role="alert">
            <span>{fetchState.message}</span>
            <button type="button" className="btn" onClick={handleRefresh}>
              Retry Request
            </button>
          </div>
        )}

        {fetchState.status === "success" && (
          <ArticleList articles={fetchState.articles} topic={selectedTopic} />
        )}
      </section>
    </main>
  );
}

export default App;