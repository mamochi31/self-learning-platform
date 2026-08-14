"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deleteArticleAction,
  updateArticleAction,
} from "../api/article-actions";
import {
  parseArticleInput,
  type ArticleFieldErrors,
} from "../article-input";
import { ArticleFormFields } from "./article-form-fields";
import { ARTICLE_NOT_FOUND_MESSAGE } from "./article-not-found";

type ArticleEditFormProps = {
  id: string;
  initialTitle: string;
  initialContent: string;
};

const SUBMIT_CLASS =
  "w-fit cursor-pointer rounded border-0 bg-[var(--color-accent)] px-4 py-2 text-[var(--color-surface)]";

const DELETE_CLASS =
  "w-fit cursor-pointer rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-[var(--color-text-primary)]";

export function ArticleEditForm({
  id,
  initialTitle,
  initialContent,
}: ArticleEditFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [errors, setErrors] = useState<ArticleFieldErrors>({});
  const [formError, setFormError] = useState<string | undefined>(undefined);

  const handleSubmit = async () => {
    const parsed = parseArticleInput({ title, content });
    if (!parsed.ok) {
      setErrors(parsed.errors);
      setFormError(undefined);
      return;
    }

    setErrors({});
    const result = await updateArticleAction(id, parsed.data);
    if (!result.ok) {
      if (result.code === "not_found") {
        setFormError(ARTICLE_NOT_FOUND_MESSAGE);
        return;
      }
      throw new Error("Failed to update article");
    }
    router.push("/articles");
  };

  const handleDelete = async () => {
    const result = await deleteArticleAction(id);
    if (!result.ok) {
      setFormError(ARTICLE_NOT_FOUND_MESSAGE);
      return;
    }
    router.push("/articles");
  };

  return (
    <form
      className="mt-6 flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit();
      }}
    >
      {formError !== undefined ? (
        <p role="alert" className="text-[var(--color-text-primary)]">
          {formError}
        </p>
      ) : null}
      <ArticleFormFields
        title={title}
        content={content}
        titleError={errors.title}
        contentError={errors.content}
        onTitleChange={setTitle}
        onContentChange={setContent}
      />
      <div className="flex gap-3">
        <button type="submit" className={SUBMIT_CLASS}>
          更新
        </button>
        <button
          type="button"
          className={DELETE_CLASS}
          aria-label={`${initialTitle}を削除`}
          onClick={() => {
            void handleDelete();
          }}
        >
          削除
        </button>
      </div>
    </form>
  );
}
