import { z } from "zod";

const articleInputSchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください"),
  content: z.string().trim().min(1, "本文を入力してください"),
});

type ArticleInput = z.infer<typeof articleInputSchema>;

export type ArticleFieldErrors = {
  title?: string;
  content?: string;
};

export function parseArticleInput(input: {
  title: string;
  content: string;
}):
  | { ok: true; data: ArticleInput }
  | { ok: false; errors: ArticleFieldErrors } {
  const result = articleInputSchema.safeParse(input);
  if (result.success) {
    return { ok: true, data: result.data };
  }

  const errors: ArticleFieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field !== "title" && field !== "content") {
      continue;
    }
    if (errors[field] !== undefined) {
      continue;
    }
    errors[field] = issue.message;
  }
  return { ok: false, errors };
}
