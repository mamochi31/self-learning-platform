import { ArticleEditView } from "../../../../../features/articles";

export default async function ArticleEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ArticleEditView id={id} />;
}
