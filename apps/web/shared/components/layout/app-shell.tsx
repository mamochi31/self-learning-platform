import type { ReactNode } from "react";
import { SiteNav } from "../navigation/site-nav";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <SiteNav />
      {children}
    </div>
  );
}
