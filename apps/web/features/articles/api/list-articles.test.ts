import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listArticles } from "./list-articles.ts";

describe("listArticles", () => {
  it("should return articles with id and title when scenario is success", async () => {
    // Given
    const options = { scenario: "success" as const, delayMs: 0 };

    // When
    const articles = await listArticles(options);

    // Then
    assert.ok(articles.length > 0);
    for (const article of articles) {
      assert.equal(typeof article.id, "string");
      assert.ok(article.id.length > 0);
      assert.equal(typeof article.title, "string");
      assert.ok(article.title.length > 0);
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
    const options = { scenario: "success" as const, delayMs: 0 };

    // When
    const first = await listArticles(options);
    first.push({ id: "mutated", title: "mutated" });
    const second = await listArticles(options);

    // Then
    assert.equal(second.length, first.length - 1);
    assert.equal(
      second.some((article) => article.id === "mutated"),
      false,
    );
  });
});
