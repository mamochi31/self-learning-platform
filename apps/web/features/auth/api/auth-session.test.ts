import assert from "node:assert/strict";
import { before, beforeEach, describe, it } from "node:test";
import {
  getAccessToken,
  login,
  logout,
  register,
  resetMockAuth,
} from "./auth-session.ts";

function installMemoryLocalStorage(): void {
  const store = new Map<string, string>();
  const localStorage = {
    getItem(key: string): string | null {
      const value = store.get(key);
      if (value === undefined) {
        return null;
      }
      return value;
    },
    setItem(key: string, value: string): void {
      store.set(key, value);
    },
    removeItem(key: string): void {
      store.delete(key);
    },
    clear(): void {
      store.clear();
    },
  };

  Object.defineProperty(globalThis, "window", {
    value: { localStorage },
    configurable: true,
    writable: true,
  });
}

describe("auth-session", () => {
  before(() => {
    installMemoryLocalStorage();
  });

  beforeEach(() => {
    resetMockAuth();
  });

  it("should save an access token when registration succeeds", () => {
    // Given
    const email = "user@example.com";
    const password = "secret";

    // When
    const result = register(email, password);

    // Then
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(typeof result.token, "string");
    assert.ok(result.token.length > 0);
    assert.equal(getAccessToken(), result.token);
  });

  it("should return an access token when login succeeds with the same credentials", () => {
    // Given
    const email = "user@example.com";
    const password = "secret";
    register(email, password);
    logout();

    // When
    const result = login(email, password);

    // Then
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(getAccessToken(), result.token);
  });

  it("should reject login when the credentials do not match", () => {
    // Given
    const email = "user@example.com";
    register(email, "secret");
    logout();

    // When
    const result = login(email, "wrong-password");

    // Then
    assert.deepEqual(result, { ok: false, code: "invalid_credentials" });
    assert.equal(getAccessToken(), null);
  });

  it("should reject registration when the email is already registered", () => {
    // Given
    const email = "user@example.com";
    const first = register(email, "secret");

    // When
    const second = register(` ${email} `, "other");

    // Then
    assert.equal(first.ok, true);
    assert.deepEqual(second, { ok: false, code: "duplicate_email" });
    if (!first.ok) {
      return;
    }
    assert.equal(getAccessToken(), first.token);
  });

  it("should remove the access token when logout is called", () => {
    // Given
    register("user@example.com", "secret");

    // When
    logout();

    // Then
    assert.equal(getAccessToken(), null);
  });

  it("should allow registration when emails differ only by case", () => {
    // Given
    const first = register("User@example.com", "secret");

    // When
    const second = register("user@example.com", "secret");

    // Then
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
  });

  it("should log in when the email has surrounding whitespace", () => {
    // Given
    register("user@example.com", "secret");
    logout();

    // When
    const result = login("  user@example.com  ", "secret");

    // Then
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(getAccessToken(), result.token);
  });

  it("should keep the access token in storage so a later read restores the session", () => {
    // Given
    const result = register("user@example.com", "secret");

    // When
    const restored = getAccessToken();

    // Then
    assert.equal(result.ok, true);
    if (!result.ok) {
      return;
    }
    assert.equal(restored, result.token);
  });
});
