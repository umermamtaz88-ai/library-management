"use client";

import { useCallback, useEffect, useState } from "react";
import { borrowService } from "@/services/borrow.service";
import type { BorrowCreate, BorrowQueryParams, BorrowRecord, BorrowUpdate, PaginatedData } from "@/types";
import { ApiError } from "@/types";

export function useBorrow(initialParams?: BorrowQueryParams) {
  const [params, setParams] = useState<BorrowQueryParams>(initialParams ?? { page: 1, limit: 10 });
  const [data, setData] = useState<PaginatedData<BorrowRecord> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBorrows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await borrowService.getAll(params);
      setData(result);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load borrow records");
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    void fetchBorrows();
  }, [fetchBorrows]);

  const borrowBook = async (payload: BorrowCreate) => {
    const record = await borrowService.create(payload);
    await fetchBorrows();
    return record;
  };

  const returnBook = async (borrowId: string) => {
    const result = await borrowService.returnBook(borrowId);
    await fetchBorrows();
    return result;
  };

  const updateBorrow = async (borrowId: string, payload: BorrowUpdate) => {
    const record = await borrowService.update(borrowId, payload);
    await fetchBorrows();
    return record;
  };

  const deleteBorrow = async (borrowId: string) => {
    await borrowService.delete(borrowId);
    await fetchBorrows();
  };

  return {
    borrows: data?.items ?? [],
    pagination: data?.pagination,
    params,
    setParams,
    loading,
    error,
    refetch: fetchBorrows,
    borrowBook,
    returnBook,
    updateBorrow,
    deleteBorrow,
  };
}
