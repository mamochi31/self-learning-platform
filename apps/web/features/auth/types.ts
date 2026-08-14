export type AuthErrorCode = "invalid_credentials" | "duplicate_email";

export type AuthSuccess = {
  ok: true;
  token: string;
};

export type AuthFailure = {
  ok: false;
  code: AuthErrorCode;
};

export type AuthResult = AuthSuccess | AuthFailure;
