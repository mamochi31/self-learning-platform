import type { ReactNode } from "react";
import { Source_Serif_4, Source_Sans_3 } from "next/font/google";
import "./books.css";

const booksDisplay = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-books-display",
  weight: ["600", "700"],
});

const booksBody = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-books-body",
  weight: ["400", "500", "600"],
});

export default function BooksLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`books-shell ${booksDisplay.variable} ${booksBody.variable}`}>
      {children}
    </div>
  );
}
