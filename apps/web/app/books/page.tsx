import { createBookAction } from "./actions";
import BookListClient from "./components/book-list-client";
import type { Book } from "./types";

async function getBooks(): Promise<Book[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const res = await fetch(`${apiUrl}/books`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch books");
  return res.json();
}

export default async function BooksPage() {
  const books = await getBooks();

  return (
    <div className="books-page">
      <header className="books-header">
        <h1 className="books-title">読書ライブラリ</h1>
        <p className="books-lead">
          読みたい本や学習中の一冊を、静かな一覧から探せます。
        </p>
      </header>

      <div className="books-layout">
        <aside className="books-aside">
          <form action={createBookAction} className="books-panel books-form">
            <h2 className="books-panel__title">新しい本を登録</h2>
            <label className="books-field">
              <span className="books-field__label">タイトル</span>
              <input
                type="text"
                name="title"
                placeholder="タイトル"
                required
                className="books-input"
              />
            </label>
            <label className="books-field">
              <span className="books-field__label">著者</span>
              <input
                type="text"
                name="author"
                placeholder="著者"
                className="books-input"
              />
            </label>
            <button type="submit" className="books-button books-button--primary">
              登録する
            </button>
          </form>
        </aside>

        <main className="books-main">
          <BookListClient initialBooks={books} />
        </main>
      </div>
    </div>
  );
}
