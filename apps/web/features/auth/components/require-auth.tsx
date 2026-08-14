"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { buildLoginHref } from "../lib/login-redirect";
import { useAuth } from "./auth-provider";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status !== "ready") {
      return;
    }
    if (isAuthenticated) {
      return;
    }
    router.replace(buildLoginHref(pathname));
  }, [status, isAuthenticated, pathname, router]);

  if (status !== "ready" || !isAuthenticated) {
    return null;
  }

  return children;
}
