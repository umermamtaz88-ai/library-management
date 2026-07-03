"use client";

import { useCallback, useEffect, useState } from "react";
import { categoryService } from "@/services/category.service";
import type { Category, CategoryCreate, CategoryQueryParams, CategoryUpdate, PaginatedData } from "@/types";
import { ApiError } from "@/types";

export function useCategories(initialParams?: CategoryQueryParams) {
  const [params, setParams] = useState<CategoryQueryParams>(initialParams ?? { page: 1, limit: 100 });
  const [data, setData] = useState<PaginatedData<Category> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await categoryService.getAll(params);
      setData(result);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const createCategory = async (payload: CategoryCreate) => {
    const category = await categoryService.create(payload);
    await fetchCategories();
    return category;
  };

  const updateCategory = async (categoryId: string, payload: CategoryUpdate) => {
    const category = await categoryService.update(categoryId, payload);
    await fetchCategories();
    return category;
  };

  const deleteCategory = async (categoryId: string) => {
    await categoryService.delete(categoryId);
    await fetchCategories();
  };

  return {
    categories: data?.items ?? [],
    pagination: data?.pagination,
    params,
    setParams,
    loading,
    error,
    refetch: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
