import { RequireAuth } from "../../../features/auth";

export default function ProtectedArticlesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RequireAuth>{children}</RequireAuth>;
}
