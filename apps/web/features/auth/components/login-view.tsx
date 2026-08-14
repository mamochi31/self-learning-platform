"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getAccessToken } from "../api/auth-session";
import { resolvePostLoginPath } from "../lib/login-redirect";
import type { AuthErrorCode } from "../types";
import { AuthCredentialsForm } from "./auth-credentials-form";
import { AuthModeTabs, type AuthMode } from "./auth-mode-tabs";
import { useAuth } from "./auth-provider";

const ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: "メールアドレスまたはパスワードが正しくありません",
  duplicate_email: "このメールアドレスは既に登録されています",
};

function LoginStatusMessage() {
  return (
    <p role="status" className="mt-6 text-[var(--color-text-muted)]">
      読み込み中
    </p>
  );
}

function LoginViewContent() {
  const { status, isAuthenticated, login, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(null);

  useEffect(() => {
    if (status !== "ready") {
      return;
    }
    if (getAccessToken() === null) {
      return;
    }
    router.replace("/");
    // 開いた時点でログイン済みなら / へ。フォーム成功後の from は submit 側
  }, [status, router]);

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorCode(null);
  };

  const handleSubmit = () => {
    const result =
      mode === "login" ? login(email, password) : register(email, password);
    if (!result.ok) {
      setErrorCode(result.code);
      return;
    }
    router.replace(resolvePostLoginPath(searchParams.get("from")));
  };

  if (status !== "ready" || isAuthenticated) {
    return <LoginStatusMessage />;
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
        {mode === "login" ? "ログイン" : "登録"}
      </h1>
      <AuthModeTabs mode={mode} onModeChange={handleModeChange} />
      {errorCode !== null ? (
        <p role="alert" className="mt-6 text-[var(--color-text-primary)]">
          {ERROR_MESSAGES[errorCode]}
        </p>
      ) : null}
      <AuthCredentialsForm
        email={email}
        password={password}
        submitLabel={mode === "login" ? "ログイン" : "登録"}
        passwordAutoComplete={
          mode === "login" ? "current-password" : "new-password"
        }
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={handleSubmit}
      />
    </>
  );
}

export function LoginView() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Suspense fallback={<LoginStatusMessage />}>
        <LoginViewContent />
      </Suspense>
    </main>
  );
}
