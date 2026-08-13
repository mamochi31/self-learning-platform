"use client";

import React from "react";
import Image from "next/image";

interface BookItemProps {
  title: string;
  author?: string;
  thumbnail?: string;
}

const BookItem = React.memo(({ title, author, thumbnail }: BookItemProps) => {
  return (
    <article className="books-item">
      <div className="books-item__body">
        <h3 className="books-item__title">{title}</h3>
        <p className="books-item__author">{author ?? "著者不明"}</p>
      </div>
      {thumbnail ? (
        <div className="books-item__thumb">
          <Image
            src={thumbnail}
            alt={title}
            width={120}
            height={160}
            className="books-item__image"
          />
        </div>
      ) : null}
    </article>
  );
});

BookItem.displayName = "BookItem";

export default BookItem;
