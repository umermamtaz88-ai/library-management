export interface Book {
  book_id: string;
  title: string;
  author: string;
  isbn: string;
  category_id: string;
  publisher: string;
  publication_year: number;
  quantity: number;
  available_quantity: number;
  shelf: string;
  language: string;
  pages: number;
  cover_image?: string | null;
  pdf_file?: string | null;
  pdf_filename?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookCreate {
  title: string;
  author: string;
  isbn: string;
  category_id: string;
  publisher: string;
  publication_year: number;
  quantity: number;
  shelf: string;
  language: string;
  pages: number;
}

export type BookUpdate = Partial<BookCreate>;

export interface BookQueryParams {
  page?: number;
  limit?: number;
  title?: string;
  author?: string;
  isbn?: string;
  publisher?: string;
  category_id?: string;
  availability?: "available" | "unavailable";
}
