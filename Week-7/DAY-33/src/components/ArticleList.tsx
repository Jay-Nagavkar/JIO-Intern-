import type { FeedArticle } from "../types.ts";

interface ArticleListProps {
  readonly articles: readonly FeedArticle[];
  readonly topic: string;
}

export function ArticleList({ articles, topic }: ArticleListProps) {
  if (articles.length === 0) {
    return (
      <p className="empty-msg">
        No published articles were returned for {topic}.
      </p>
    );
  }

  return (
    <ul className="article-list">
      {articles.map(article => (
        <li key={article.id} className="article-card">
          <a
            className="article-link"
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {article.title}
          </a>

          <div className="article-meta">
            <span className="points-pill">{article.points} pts</span>
            <span>{article.commentsCount} comments</span>
            <span>by {article.author}</span>
            <span>{article.publishedDate}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}