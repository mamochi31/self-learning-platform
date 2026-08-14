"use server";

import { revalidatePath } from "next/cache";
import {
  createArticle,
  deleteArticle,
  updateArticle,
} from "./list-articles";

const ARTICLES_PATH = "/articles";

export async function createArticleAction(input: {
  title: string;
  content: string;
}) {
  const result = createArticle(input);
  if (result.ok) {
    revalidatePath(ARTICLES_PATH);
  }
  return result;
}

export async function updateArticleAction(
  id: string,
  input: { title: string; content: string },
) {
  const result = updateArticle(id, input);
  if (result.ok) {
    revalidatePath(ARTICLES_PATH);
  }
  return result;
}

export async function deleteArticleAction(id: string) {
  const result = deleteArticle(id);
  if (result.ok) {
    revalidatePath(ARTICLES_PATH);
  }
  return result;
}
