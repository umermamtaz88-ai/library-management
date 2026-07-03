import { apiRequest, apiUploadFile, type QueryParams } from "./api";
import type {
  Book,
  BookCreate,
  BookQueryParams,
  BookUpdate,
  PaginatedData,
} from "@/types";

export const bookService = {
  getAll(params?: BookQueryParams) {
    return apiRequest<PaginatedData<Book>>("/books", { params: params as QueryParams });
  },

  getById(bookId: string) {
    return apiRequest<Book>(`/books/${bookId}`);
  },

  create(payload: BookCreate) {
    return apiRequest<Book>("/books", { method: "POST", body: payload });
  },

  update(bookId: string, payload: BookUpdate) {
    return apiRequest<Book>(`/books/${bookId}`, {
      method: "PUT",
      body: payload,
    });
  },

  delete(bookId: string) {
    return apiRequest<null>(`/books/${bookId}`, { method: "DELETE" });
  },

  uploadCover(bookId: string, file: File) {
    return apiUploadFile<Book>(`/books/${bookId}/cover`, file);
  },

  uploadPdf(bookId: string, file: File) {
    return apiUploadFile<Book>(`/books/${bookId}/pdf`, file);
  },
};
