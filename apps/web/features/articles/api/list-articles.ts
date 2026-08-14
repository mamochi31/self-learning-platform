import type { Article } from "../types";

export type ListArticlesScenario = "success" | "empty" | "error";

export type ListArticlesOptions = {
  scenario?: ListArticlesScenario;
  delayMs?: number;
};

const MOCK_SCENARIO_ENV = "NEXT_PUBLIC_ARTICLES_MOCK_SCENARIO";
const DEFAULT_DELAY_MS = 300;

const SUCCESS_ARTICLES: readonly Article[] = Object.freeze([
  Object.freeze({
    id: "article-1",
    title: "TypeScript の型で学ぶ設計",
  }),
  Object.freeze({
    id: "article-2",
    title: "Next.js App Router の考え方",
  }),
  Object.freeze({
    id: "article-3",
    title: "書籍から記事へつなげる学習",
  }),
]);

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
      return SUCCESS_ARTICLES.map((article) => ({ ...article }));
    case "empty":
      return [];
    case "error":
      throw new Error("Failed to list articles");
  }
}
