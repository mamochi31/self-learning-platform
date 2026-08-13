export interface Book {
  _id: string;
  _props: {
    title: string;
    isbn?: string;
    status?: string;
    userId?: string;
    author?: string;
    thumbnail?: string;
  };
}
