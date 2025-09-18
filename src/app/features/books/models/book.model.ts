export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publishedDate: Date;
  genre: string;
  available: boolean;
  description?: string;
}

export interface BookForm {
  title: string;
  author: string;
  isbn: string;
  publishedDate: string;
  genre: string;
  description?: string;
}