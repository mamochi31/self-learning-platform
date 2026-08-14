"use client";

import Link from "next/link";
import { useAuth } from "../../auth";
import type { Article } from "../types";

type ArticleListProps = {
  articles: Article[];
};

export function ArticleList({ articles }: ArticleListProps) {
  const { status, isAuthenticated } = useAuth();
  const showEditLink = status === "ready" && isAuthenticated;

  if (articles.length === 0) {
    return (
      <p className="mt-6 text-[var(--color-text-muted)]">
        記事はまだありません
      </p>
    );
  }

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {articles.map((article) => (
        <li
          key={article.id}
          className="flex items-center justify-between gap-4 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-text-primary)]"
        >
          <span>{article.title}</span>
          {showEditLink ? (
            <Link
              href={`/articles/${article.id}/edit`}
              aria-label={`${article.title}を編集`}
              className="text-[var(--color-accent)] underline"
            >
              編集
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
