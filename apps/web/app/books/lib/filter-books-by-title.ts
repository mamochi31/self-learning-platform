import type { Book } from "../types";

export function filterBooksByTitle(books: Book[], query: string): Book[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery.length === 0) {
    return books;
  }

  return books.filter((book) =>
    book._props.title.toLowerCase().includes(normalizedQuery),
  );
}
