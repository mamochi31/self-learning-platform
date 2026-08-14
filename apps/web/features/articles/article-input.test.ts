import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseArticleInput } from "./article-input.ts";

describe("parseArticleInput", () => {
  it("should return trimmed title and content when both are present", () => {
    // Given
    const input = { title: "  タイトル  ", content: "  本文です  " };

    // When
    const result = parseArticleInput(input);

    // Then
    assert.deepEqual(result, {
      ok: true,
      data: { title: "タイトル", content: "本文です" },
    });
  });

  it("should return a title error when title is empty", () => {
    // Given
    const input = { title: "", content: "本文です" };

    // When
    const result = parseArticleInput(input);

    // Then
    assert.equal(result.ok, false);
    if (result.ok) {
      return;
    }
    assert.equal(result.errors.title, "タイトルを入力してください");
  });

  it("should return a content error when content is empty", () => {
    // Given
    const input = { title: "タイトル", content: "" };

    // When
    const result = parseArticleInput(input);

    // Then
    assert.equal(result.ok, false);
    if (result.ok) {
      return;
    }
    assert.equal(result.errors.content, "本文を入力してください");
  });

  it("should reject whitespace-only title and content", () => {
    // Given
    const input = { title: "   ", content: "\n\t" };

    // When
    const result = parseArticleInput(input);

    // Then
    assert.equal(result.ok, false);
    if (result.ok) {
      return;
    }
    assert.equal(result.errors.title, "タイトルを入力してください");
    assert.equal(result.errors.content, "本文を入力してください");
  });
});
