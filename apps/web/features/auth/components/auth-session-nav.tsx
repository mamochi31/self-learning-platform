"use client";

import Link from "next/link";
import { useAuth } from "./auth-provider";

const NAV_ACTION_CLASS =
  "cursor-pointer border-0 bg-transparent p-0 text-[var(--color-text-primary)] no-underline hover:text-[var(--color-accent)]";

export function AuthSessionNav() {
  const { status, isAuthenticated, logout } = useAuth();

  if (status !== "ready") {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <li>
        <Link href="/login" className={NAV_ACTION_CLASS}>
          ログイン
        </Link>
      </li>
    );
  }

  return (
    <>
      <li>
        <Link href="/articles/new" className={NAV_ACTION_CLASS}>
          新規作成
        </Link>
      </li>
      <li>
        <button type="button" onClick={logout} className={NAV_ACTION_CLASS}>
          ログアウト
        </button>
      </li>
    </>
  );
}
