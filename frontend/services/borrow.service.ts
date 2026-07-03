import { apiRequest, type QueryParams } from "./api";
import type {
  BorrowCreate,
  BorrowQueryParams,
  BorrowRecord,
  BorrowUpdate,
  PaginatedData,
  ReturnBookResult,
} from "@/types";

export const borrowService = {
  getAll(params?: BorrowQueryParams) {
    return apiRequest<PaginatedData<BorrowRecord>>("/borrow", { params: params as QueryParams });
  },

  getById(borrowId: string) {
    return apiRequest<BorrowRecord>(`/borrow/${borrowId}`);
  },

  create(payload: BorrowCreate) {
    return apiRequest<BorrowRecord>("/borrow", {
      method: "POST",
      body: payload,
    });
  },

  update(borrowId: string, payload: BorrowUpdate) {
    return apiRequest<BorrowRecord>(`/borrow/${borrowId}`, {
      method: "PUT",
      body: payload,
    });
  },

  returnBook(borrowId: string) {
    return apiRequest<ReturnBookResult>(`/borrow/${borrowId}/return`, {
      method: "POST",
    });
  },

  delete(borrowId: string) {
    return apiRequest<null>(`/borrow/${borrowId}`, { method: "DELETE" });
  },
};
