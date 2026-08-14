"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createArticleAction } from "../api/article-actions";
import {
  parseArticleInput,
  type ArticleFieldErrors,
} from "../article-input";
import { ArticleFormFields } from "./article-form-fields";

const SUBMIT_CLASS =
  "w-fit cursor-pointer rounded border-0 bg-[var(--color-accent)] px-4 py-2 text-[var(--color-surface)]";

export function ArticleNewForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<ArticleFieldErrors>({});

  const handleSubmit = async () => {
    const parsed = parseArticleInput({ title, content });
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }

    setErrors({});
    const result = await createArticleAction(parsed.data);
    if (!result.ok) {
      throw new Error("Failed to create article");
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
      <ArticleFormFields
        title={title}
        content={content}
        titleError={errors.title}
        contentError={errors.content}
        onTitleChange={setTitle}
        onContentChange={setContent}
      />
      <button type="submit" className={SUBMIT_CLASS}>
        作成
      </button>
    </form>
  );
}
