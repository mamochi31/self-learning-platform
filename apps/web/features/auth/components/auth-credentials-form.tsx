type AuthCredentialsFormProps = {
  email: string;
  password: string;
  submitLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

const FIELD_CLASS =
  "rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-text-primary)]";

export function AuthCredentialsForm({
  email,
  password,
  submitLabel,
  passwordAutoComplete,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AuthCredentialsFormProps) {
  return (
    <form
      className="mt-6 flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="auth-email">メールアドレス</label>
        <input
          id="auth-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          required
          className={FIELD_CLASS}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="auth-password">パスワード</label>
        <input
          id="auth-password"
          name="password"
          type="password"
          autoComplete={passwordAutoComplete}
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          required
          className={FIELD_CLASS}
        />
      </div>
      <button
        type="submit"
        className="w-fit cursor-pointer rounded border-0 bg-[var(--color-accent)] px-4 py-2 text-[var(--color-surface)]"
      >
        {submitLabel}
      </button>
    </form>
  );
}
