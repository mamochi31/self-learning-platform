import type { ReactNode } from "react";
import Link from "next/link";

const NAV_ITEMS = [
  { href: "/", label: "入口" },
  { href: "/articles", label: "記事" },
  { href: "/books", label: "書籍" },
] as const;

type SiteNavProps = {
  actions?: ReactNode;
};

export function SiteNav({ actions }: SiteNavProps) {
  return (
    <nav
      aria-label="メイン"
      className="flex h-[var(--site-nav-height)] items-center border-b border-[var(--color-border)] bg-[var(--color-surface)] px-6"
    >
      <ul className="flex gap-6">
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-[var(--color-text-primary)] no-underline hover:text-[var(--color-accent)]"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      {actions ? <ul className="ml-auto flex gap-6">{actions}</ul> : null}
    </nav>
  );
}
