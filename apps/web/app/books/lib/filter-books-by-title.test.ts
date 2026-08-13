import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterBooksByTitle } from "./filter-books-by-title.ts";
import type { Book } from "../types.ts";

function createBook(id: string, title: string, author?: string): Book {
  return {
    _id: id,
    _props: {
      title,
      author,
    },
  };
}

describe("filterBooksByTitle", () => {
  const books = [
    createBook("1", "TypeScript Handbook", "Alice"),
    createBook("2", "Learning React", "Bob"),
    createBook("3", "typescript Deep Dive", "Carol"),
  ];

  it("should return all books when query is empty", () => {
    // Given
    const query = "";

    // When
    const result = filterBooksByTitle(books, query);

    // Then
    assert.equal(result.length, 3);
    assert.deepEqual(result, books);
  });

  it("should return all books when query is whitespace only", () => {
    // Given
    const query = "   ";

    // When
    const result = filterBooksByTitle(books, query);

    // Then
    assert.equal(result.length, 3);
    assert.deepEqual(result, books);
  });

  it("should filter books by title case-insensitively", () => {
    // Given
    const query = "typescript";

    // When
    const result = filterBooksByTitle(books, query);

    // Then
    assert.equal(result.length, 2);
    assert.deepEqual(
      result.map((book) => book._id),
      ["1", "3"],
    );
  });

  it("should return an empty list when no title matches", () => {
    // Given
    const query = "Python";

    // When
    const result = filterBooksByTitle(books, query);

    // Then
    assert.equal(result.length, 0);
  });
});
