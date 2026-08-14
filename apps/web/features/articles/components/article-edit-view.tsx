import { getArticle } from "../api/list-articles";
import { ArticleEditForm } from "./article-edit-form";
import { ArticleNotFound } from "./article-not-found";

type ArticleEditViewProps = {
  id: string;
};

export function ArticleEditView({ id }: ArticleEditViewProps) {
  const article = getArticle(id);
  if (article === null) {
    return <ArticleNotFound />;
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
        記事の編集
      </h1>
      <ArticleEditForm
        id={article.id}
        initialTitle={article.title}
        initialContent={article.content}
      />
    </main>
  );
}
