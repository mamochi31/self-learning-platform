import { parseArticleInput } from "../article-input.ts";
import type { Article } from "../types";

export type ListArticlesScenario = "success" | "empty" | "error";

export type ListArticlesOptions = {
  scenario?: ListArticlesScenario;
  delayMs?: number;
};

type CreateArticleResult =
  | { ok: true; article: Article }
  | { ok: false; code: "invalid_input" };

type UpdateArticleResult =
  | { ok: true; article: Article }
  | { ok: false; code: "invalid_input" | "not_found" };

type DeleteArticleResult =
  | { ok: true }
  | { ok: false; code: "not_found" };

const MOCK_SCENARIO_ENV = "NEXT_PUBLIC_ARTICLES_MOCK_SCENARIO";
const DEFAULT_DELAY_MS = 300;

function createSeedArticles(): Article[] {
  return [
    {
      id: "article-1",
      title: "TypeScript の型で学ぶ設計",
      content: "型を使って設計判断を残す方法をまとめる。",
    },
    {
      id: "article-2",
      title: "Next.js App Router の考え方",
      content: "App Router での画面分割とデータ取得の考え方。",
    },
    {
      id: "article-3",
      title: "書籍から記事へつなげる学習",
      content: "読んだ書籍を記事として定着させる手順。",
    },
  ];
}

let articles: Article[] = createSeedArticles();

function toPublicArticle(article: Article): Article {
  return {
    id: article.id,
    title: article.title,
    content: article.content,
  };
}

function resolveScenario(
  explicit: ListArticlesScenario | undefined,
): ListArticlesScenario {
  if (explicit !== undefined) {
    return explicit;
  }

  const fromEnv = process.env.NEXT_PUBLIC_ARTICLES_MOCK_SCENARIO;
  if (fromEnv === undefined || fromEnv === "") {
    return "success";
  }
  if (fromEnv === "success" || fromEnv === "empty" || fromEnv === "error") {
    return fromEnv;
  }

  throw new Error(`Invalid ${MOCK_SCENARIO_ENV}: ${fromEnv}`);
}

function wait(delayMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

export async function listArticles(
  options?: ListArticlesOptions,
): Promise<Article[]> {
  const scenario = resolveScenario(options?.scenario);
  const delayMs = options?.delayMs ?? DEFAULT_DELAY_MS;

  if (delayMs < 0) {
    throw new Error("delayMs must not be negative");
  }

  if (delayMs > 0) {
    await wait(delayMs);
  }

  switch (scenario) {
    case "success":
      return articles.map((article) => toPublicArticle(article));
    case "empty":
      return [];
    case "error":
      throw new Error("Failed to list articles");
  }
}

export function getArticle(id: string): Article | null {
  const found = articles.find((article) => article.id === id);
  if (found === undefined) {
    return null;
  }
  return toPublicArticle(found);
}

export function createArticle(input: {
  title: string;
  content: string;
}): CreateArticleResult {
  const parsed = parseArticleInput(input);
  if (!parsed.ok) {
    return { ok: false, code: "invalid_input" };
  }

  const article: Article = {
    id: crypto.randomUUID(),
    title: parsed.data.title,
    content: parsed.data.content,
  };
  articles = [...articles, article];
  return { ok: true, article: toPublicArticle(article) };
}

export function updateArticle(
  id: string,
  input: { title: string; content: string },
): UpdateArticleResult {
  const parsed = parseArticleInput(input);
  if (!parsed.ok) {
    return { ok: false, code: "invalid_input" };
  }

  const index = articles.findIndex((article) => article.id === id);
  if (index === -1) {
    return { ok: false, code: "not_found" };
  }

  const updated: Article = {
    id,
    title: parsed.data.title,
    content: parsed.data.content,
  };
  articles = articles.map((article, articleIndex) =>
    articleIndex === index ? updated : article,
  );
  return { ok: true, article: toPublicArticle(updated) };
}

export function deleteArticle(id: string): DeleteArticleResult {
  const exists = articles.some((article) => article.id === id);
  if (!exists) {
    return { ok: false, code: "not_found" };
  }

  articles = articles.filter((article) => article.id !== id);
  return { ok: true };
}

export function resetArticlesMock(): void {
  articles = createSeedArticles();
}
