import Link from "next/link";

export function HomeView() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
        自己学習のすべてを一つの場所で
      </h1>
      <p className="mt-4 text-[var(--color-text-muted)]">
        エンジニア向けの学習プラットフォームです。
      </p>
      <ul className="mt-8 flex flex-col gap-3">
        <li>
          <Link
            href="/articles"
            className="text-[var(--color-accent)] underline"
          >
            記事一覧
          </Link>
        </li>
        <li>
          <Link href="/books" className="text-[var(--color-accent)] underline">
            書籍ライブラリ
          </Link>
        </li>
      </ul>
    </main>
  );
}
