import type { ReactNode } from "react";
import { SiteNav } from "../navigation/site-nav";

type AppShellProps = {
  children: ReactNode;
  actions?: ReactNode;
};

export function AppShell({ children, actions }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      <SiteNav actions={actions} />
      {children}
    </div>
  );
}
