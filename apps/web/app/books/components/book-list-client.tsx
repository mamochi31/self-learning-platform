"use client";

import React, { useState, useMemo, useCallback } from "react";
import BookItem from "./book-item";
import type { Book } from "../types";
import { filterBooksByTitle } from "../lib/filter-books-by-title";

export default function BookListClient({
  initialBooks,
}: {
  initialBooks: Book[];
}) {
  const [query, setQuery] = useState("");

  const filteredBooks = useMemo(
    () => filterBooksByTitle(initialBooks, query),
    [initialBooks, query],
  );

  const handleClear = useCallback(() => {
    setQuery("");
  }, []);

  return (
    <section className="books-list" aria-label="書籍一覧">
      <div className="books-search">
        <label className="books-field">
          <span className="books-field__label">タイトルで検索</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="タイトルを入力"
            className="books-input"
          />
        </label>
        <button
          type="button"
          onClick={handleClear}
          className="books-button books-button--secondary"
        >
          クリア
        </button>
      </div>

      <p className="books-count">該当件数: {filteredBooks.length} 件</p>

      <ul className="books-grid">
        {filteredBooks.map((book: Book) => (
          <li key={book._id} className="books-grid__item">
            <BookItem
              title={book._props.title}
              author={book._props.author}
              thumbnail={book._props.thumbnail}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
