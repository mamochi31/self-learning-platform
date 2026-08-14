export const ARTICLE_NOT_FOUND_MESSAGE = "記事が見つかりません";

export function ArticleNotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <p role="status" className="text-[var(--color-text-primary)]">
        {ARTICLE_NOT_FOUND_MESSAGE}
      </p>
    </main>
  );
}
