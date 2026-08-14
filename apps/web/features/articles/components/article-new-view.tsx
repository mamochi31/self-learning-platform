import { ArticleNewForm } from "./article-new-form";

export function ArticleNewView() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
        記事の新規作成
      </h1>
      <ArticleNewForm />
    </main>
  );
}
