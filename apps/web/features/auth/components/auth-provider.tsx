"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getAccessToken,
  login as loginSession,
  logout as logoutSession,
  register as registerSession,
} from "../api/auth-session";
import type { AuthResult } from "../types";

type AuthStatus = "hydrating" | "ready";

type AuthContextValue = {
  isAuthenticated: boolean;
  status: AuthStatus;
  register: (email: string, password: string) => AuthResult;
  login: (email: string, password: string) => AuthResult;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("hydrating");
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    setAccessToken(getAccessToken());
    setStatus("ready");
    // mount-only: restore the session from localStorage once
  }, []);

  const value: AuthContextValue = {
    isAuthenticated: accessToken !== null,
    status,
    register: (email, password) => {
      const result = registerSession(email, password);
      if (result.ok) {
        setAccessToken(result.token);
      }
      return result;
    },
    login: (email, password) => {
      const result = loginSession(email, password);
      if (result.ok) {
        setAccessToken(result.token);
      }
      return result;
    },
    logout: () => {
      logoutSession();
      setAccessToken(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}
