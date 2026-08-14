type ArticleFormFieldsProps = {
  title: string;
  content: string;
  titleError: string | undefined;
  contentError: string | undefined;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
};

const FIELD_CLASS =
  "rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-text-primary)]";

export function ArticleFormFields({
  title,
  content,
  titleError,
  contentError,
  onTitleChange,
  onContentChange,
}: ArticleFormFieldsProps) {
  const titleErrorId = "article-title-error";
  const contentErrorId = "article-content-error";

  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor="article-title">タイトル</label>
        <input
          id="article-title"
          name="title"
          type="text"
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          aria-invalid={titleError !== undefined}
          aria-describedby={titleError !== undefined ? titleErrorId : undefined}
          className={FIELD_CLASS}
        />
        {titleError !== undefined ? (
          <p
            id={titleErrorId}
            role="alert"
            className="text-[var(--color-text-primary)]"
          >
            {titleError}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="article-content">本文</label>
        <textarea
          id="article-content"
          name="content"
          value={content}
          onChange={(event) => onContentChange(event.target.value)}
          aria-invalid={contentError !== undefined}
          aria-describedby={
            contentError !== undefined ? contentErrorId : undefined
          }
          className={`${FIELD_CLASS} min-h-40`}
        />
        {contentError !== undefined ? (
          <p
            id={contentErrorId}
            role="alert"
            className="text-[var(--color-text-primary)]"
          >
            {contentError}
          </p>
        ) : null}
      </div>
    </>
  );
}
