import type { FeedTopic } from "../types.ts";

interface TopicSelectorProps {
  readonly topics: readonly FeedTopic[];
  readonly selectedTopic: FeedTopic;
  readonly isLoading: boolean;
  readonly onSelectTopic: (topic: FeedTopic) => void;
  readonly onRefresh: () => void;
}

export function TopicSelector({
  topics,
  selectedTopic,
  isLoading,
  onSelectTopic,
  onRefresh
}: TopicSelectorProps) {
  return (
    <div className="toolbar">
      <div className="topic-group" role="group" aria-label="Select technology feed topic">
        {topics.map(topic => (
          <button
            key={topic}
            type="button"
            className={selectedTopic === topic ? "topic-btn active" : "topic-btn"}
            onClick={() => onSelectTopic(topic)}
          >
            {topic}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn"
        onClick={onRefresh}
        disabled={isLoading}
      >
        Refresh Feed
      </button>
    </div>
  );
}