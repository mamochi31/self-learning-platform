import "./globals.css";
import { AuthProvider, AuthSessionNav } from "../features/auth";
import { AppShell } from "../shared/components/layout/app-shell";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <AuthProvider>
          <AppShell actions={<AuthSessionNav />}>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
