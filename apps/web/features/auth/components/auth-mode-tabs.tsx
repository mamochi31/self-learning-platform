export type AuthMode = "login" | "register";

type AuthModeTabsProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
};

const TAB_BASE_CLASS =
  "cursor-pointer border-0 border-b-2 bg-transparent px-1 py-2";

function tabClassName(selected: boolean): string {
  const selectedClass = selected
    ? "border-[var(--color-accent)] text-[var(--color-accent)]"
    : "border-transparent text-[var(--color-text-primary)]";
  return `${TAB_BASE_CLASS} ${selectedClass}`;
}

export function AuthModeTabs({ mode, onModeChange }: AuthModeTabsProps) {
  return (
    <div role="tablist" aria-label="ログインと登録" className="mt-8 flex gap-4">
      <button
        type="button"
        role="tab"
        aria-selected={mode === "login"}
        className={tabClassName(mode === "login")}
        onClick={() => onModeChange("login")}
      >
        ログイン
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "register"}
        className={tabClassName(mode === "register")}
        onClick={() => onModeChange("register")}
      >
        登録
      </button>
    </div>
  );
}
