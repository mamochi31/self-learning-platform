import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  createArticle,
  deleteArticle,
  getArticle,
  listArticles,
  resetArticlesMock,
  updateArticle,
} from "./list-articles.ts";

const SUCCESS_OPTIONS = { scenario: "success" as const, delayMs: 0 };
const SEED_COUNT = 3;

beforeEach(() => {
  resetArticlesMock();
});

describe("listArticles", () => {
  it("should return articles with id, title, and content when scenario is success", async () => {
    // Given
    const options = SUCCESS_OPTIONS;

    // When
    const articles = await listArticles(options);

    // Then
    assert.ok(articles.length > 0);
    for (const article of articles) {
      assert.equal(typeof article.id, "string");
      assert.ok(article.id.length > 0);
      assert.equal(typeof article.title, "string");
      assert.ok(article.title.length > 0);
      assert.equal(typeof article.content, "string");
      assert.ok(article.content.length > 0);
    }
  });

  it("should reject when scenario is error", async () => {
    // Given
    const options = { scenario: "error" as const, delayMs: 0 };

    // When / Then
    await assert.rejects(() => listArticles(options), {
      message: "Failed to list articles",
    });
  });

  it("should return an empty list when scenario is empty", async () => {
    // Given
    const options = { scenario: "empty" as const, delayMs: 0 };

    // When
    const articles = await listArticles(options);

    // Then
    assert.deepEqual(articles, []);
  });

  it("should return a copy of success articles", async () => {
    // Given
    const options = SUCCESS_OPTIONS;

    // When
    const first = await listArticles(options);
    first.push({ id: "mutated", title: "mutated", content: "mutated" });
    const second = await listArticles(options);

    // Then
    assert.equal(second.length, first.length - 1);
    assert.equal(
      second.some((article) => article.id === "mutated"),
      false,
    );
  });
});

describe("createArticle", () => {
  it("should add the created article to the success list", async () => {
    // Given
    const input = { title: "新しい記事", content: "本文です" };

    // When
    const result = createArticle(input);
    const listed = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(typeof result.article.id, "string");
    assert.ok(result.article.id.length > 0);
    assert.equal(result.article.title, input.title);
    assert.equal(result.article.content, input.content);
    const created = listed.find((article) => article.id === result.article.id);
    assert.deepEqual(created, result.article);
    assert.equal(listed.length, SEED_COUNT + 1);
  });

  it("should reject an empty title and leave the list unchanged", async () => {
    // Given
    const before = await listArticles(SUCCESS_OPTIONS);

    // When
    const result = createArticle({ title: "", content: "本文です" });
    const after = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.deepEqual(result, { ok: false, code: "invalid_input" });
    assert.equal(after.length, before.length);
  });

  it("should reject an empty content and leave the list unchanged", async () => {
    // Given
    const before = await listArticles(SUCCESS_OPTIONS);

    // When
    const result = createArticle({ title: "タイトル", content: "" });
    const after = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.deepEqual(result, { ok: false, code: "invalid_input" });
    assert.equal(after.length, before.length);
  });

  it("should reject a whitespace-only title", async () => {
    // Given
    const before = await listArticles(SUCCESS_OPTIONS);

    // When
    const result = createArticle({ title: "   ", content: "本文です" });
    const after = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.deepEqual(result, { ok: false, code: "invalid_input" });
    assert.equal(after.length, before.length);
  });

  it("should reject a whitespace-only content", async () => {
    // Given
    const before = await listArticles(SUCCESS_OPTIONS);

    // When
    const result = createArticle({ title: "タイトル", content: "   " });
    const after = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.deepEqual(result, { ok: false, code: "invalid_input" });
    assert.equal(after.length, before.length);
  });
});

describe("updateArticle", () => {
  it("should change the listed title when update succeeds", async () => {
    // Given
    const id = "article-1";
    const input = { title: "更新したタイトル", content: "更新した本文" };

    // When
    const result = updateArticle(id, input);
    const listed = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(result.article.id, id);
    assert.equal(result.article.title, input.title);
    assert.equal(result.article.content, input.content);
    const updated = listed.find((article) => article.id === id);
    assert.deepEqual(updated, result.article);
  });

  it("should reject an empty title", () => {
    // Given
    const id = "article-1";

    // When
    const result = updateArticle(id, { title: "", content: "本文です" });

    // Then
    assert.deepEqual(result, { ok: false, code: "invalid_input" });
    assert.equal(getArticle(id)?.title, "TypeScript の型で学ぶ設計");
  });

  it("should return not_found when the id does not exist", () => {
    // Given
    const missingId = "missing-article";

    // When
    const result = updateArticle(missingId, {
      title: "タイトル",
      content: "本文です",
    });

    // Then
    assert.deepEqual(result, { ok: false, code: "not_found" });
    assert.equal(getArticle(missingId), null);
  });
});

describe("deleteArticle", () => {
  it("should remove the article from the success list immediately", async () => {
    // Given
    const id = "article-1";

    // When
    const result = deleteArticle(id);
    const listed = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.deepEqual(result, { ok: true });
    assert.equal(
      listed.some((article) => article.id === id),
      false,
    );
    assert.equal(getArticle(id), null);
    assert.equal(listed.length, SEED_COUNT - 1);
  });

  it("should return not_found when the id does not exist", async () => {
    // Given
    const missingId = "missing-article";
    const before = await listArticles(SUCCESS_OPTIONS);

    // When
    const result = deleteArticle(missingId);
    const after = await listArticles(SUCCESS_OPTIONS);

    // Then
    assert.deepEqual(result, { ok: false, code: "not_found" });
    assert.equal(after.length, before.length);
  });
});

describe("getArticle", () => {
  it("should return a copy of the seed article", () => {
    // Given
    const id = "article-1";

    // When
    const article = getArticle(id);
    if (article === null) {
      assert.fail("expected seed article");
    }
    article.title = "mutated";
    const reread = getArticle(id);

    // Then
    assert.equal(reread?.title, "TypeScript の型で学ぶ設計");
    assert.equal(reread?.content, "型を使って設計判断を残す方法をまとめる。");
  });

  it("should return null when the id does not exist", () => {
    // Given
    const missingId = "missing-article";

    // When
    const article = getArticle(missingId);

    // Then
    assert.equal(article, null);
  });
});
