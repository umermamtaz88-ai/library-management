import { apiRequest, type QueryParams } from "./api";
import type {
  Category,
  CategoryCreate,
  CategoryQueryParams,
  CategoryUpdate,
  PaginatedData,
} from "@/types";

export const categoryService = {
  getAll(params?: CategoryQueryParams) {
    return apiRequest<PaginatedData<Category>>("/categories", { params: params as QueryParams });
  },

  getById(categoryId: string) {
    return apiRequest<Category>(`/categories/${categoryId}`);
  },

  create(payload: CategoryCreate) {
    return apiRequest<Category>("/categories", {
      method: "POST",
      body: payload,
    });
  },

  update(categoryId: string, payload: CategoryUpdate) {
    return apiRequest<Category>(`/categories/${categoryId}`, {
      method: "PUT",
      body: payload,
    });
  },

  delete(categoryId: string) {
    return apiRequest<null>(`/categories/${categoryId}`, {
      method: "DELETE",
    });
  },
};
