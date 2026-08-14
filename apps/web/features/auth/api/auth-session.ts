import type { AuthResult } from "../types";

const ACCESS_TOKEN_KEY = "auth.accessToken";

type MockUser = {
  email: string;
  password: string;
};

const mockUsers: MockUser[] = [];

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

function requireWindowStorage(): void {
  if (!hasWindow()) {
    throw new Error("Auth session storage is only available in the browser");
  }
}

export function getAccessToken(): string | null {
  if (!hasWindow()) {
    return null;
  }
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

function saveAccessToken(token: string): void {
  requireWindowStorage();
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

function deleteAccessToken(): void {
  requireWindowStorage();
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

function issueAccessToken(): string {
  return `mock.${crypto.randomUUID()}`;
}

function findUser(email: string, password: string): MockUser | undefined {
  return mockUsers.find(
    (user) => user.email === email && user.password === password,
  );
}

function hasEmail(email: string): boolean {
  return mockUsers.some((user) => user.email === email);
}

export function register(email: string, password: string): AuthResult {
  const trimmedEmail = email.trim();
  if (hasEmail(trimmedEmail)) {
    return { ok: false, code: "duplicate_email" };
  }

  mockUsers.push({ email: trimmedEmail, password });
  const token = issueAccessToken();
  saveAccessToken(token);
  return { ok: true, token };
}

export function login(email: string, password: string): AuthResult {
  const trimmedEmail = email.trim();
  const user = findUser(trimmedEmail, password);
  if (user === undefined) {
    return { ok: false, code: "invalid_credentials" };
  }

  const token = issueAccessToken();
  saveAccessToken(token);
  return { ok: true, token };
}

export function logout(): void {
  deleteAccessToken();
}

export function resetMockAuth(): void {
  mockUsers.length = 0;
  if (!hasWindow()) {
    return;
  }
  deleteAccessToken();
}
