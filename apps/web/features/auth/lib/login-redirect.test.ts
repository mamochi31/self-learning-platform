import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildLoginHref, resolvePostLoginPath } from "./login-redirect.ts";

describe("login-redirect", () => {
  it("should build a login href that preserves articles/new as from", () => {
    // Given
    const pathname = "/articles/new";

    // When
    const href = buildLoginHref(pathname);

    // Then
    assert.equal(href, "/login?from=%2Farticles%2Fnew");
  });

  it("should build a login href that preserves a single-segment article edit as from", () => {
    // Given
    const pathname = "/articles/article-1/edit";

    // When
    const href = buildLoginHref(pathname);

    // Then
    assert.equal(href, "/login?from=%2Farticles%2Farticle-1%2Fedit");
  });

  it("should return articles/new after login when from is that path", () => {
    // Given
    const from = "/articles/new";

    // When
    const path = resolvePostLoginPath(from);

    // Then
    assert.equal(path, "/articles/new");
  });

  it("should return a single-segment article edit path after login when from is that path", () => {
    // Given
    const from = "/articles/article-1/edit";

    // When
    const path = resolvePostLoginPath(from);

    // Then
    assert.equal(path, "/articles/article-1/edit");
  });

  it("should return home when from is missing", () => {
    // Given / When / Then
    assert.equal(resolvePostLoginPath(null), "/");
    assert.equal(resolvePostLoginPath(""), "/");
  });

  it("should return home when from is not an allowed return path", () => {
    // Given
    const disallowed = [
      "/books",
      "/articles",
      "/articles/a/b/edit",
      "https://evil.example",
      "//evil.example",
    ];

    // When / Then
    for (const from of disallowed) {
      assert.equal(resolvePostLoginPath(from), "/");
    }
  });
});
