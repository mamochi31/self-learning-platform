import { Suspense } from "react";
import { listArticles } from "../api/list-articles";
import { ArticleList } from "./article-list";
import { ArticlesError } from "./articles-error";
import { ArticlesLoading } from "./articles-loading";

async function ArticlesListContent() {
  try {
    const articles = await listArticles();
    return <ArticleList articles={articles} />;
  } catch {
    // ルート error.tsx に出さず、feature 内のエラー UI へ閉じる
    return <ArticlesError />;
  }
}

export function ArticlesListView() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
        記事
      </h1>
      <Suspense fallback={<ArticlesLoading />}>
        <ArticlesListContent />
      </Suspense>
    </main>
  );
}
