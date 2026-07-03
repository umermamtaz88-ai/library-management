"use client";

import { useCallback, useEffect, useState } from "react";
import { bookService } from "@/services/book.service";
import type { Book, BookCreate, BookQueryParams, BookUpdate, PaginatedData } from "@/types";
import { ApiError } from "@/types";

export function useBooks(initialParams?: BookQueryParams) {
  const [params, setParams] = useState<BookQueryParams>(initialParams ?? { page: 1, limit: 10 });
  const [data, setData] = useState<PaginatedData<Book> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await bookService.getAll(params);
      setData(result);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load books");
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    void fetchBooks();
  }, [fetchBooks]);

  const createBook = async (payload: BookCreate) => {
    const book = await bookService.create(payload);
    await fetchBooks();
    return book;
  };

  const updateBook = async (bookId: string, payload: BookUpdate) => {
    const book = await bookService.update(bookId, payload);
    await fetchBooks();
    return book;
  };

  const deleteBook = async (bookId: string) => {
    await bookService.delete(bookId);
    await fetchBooks();
  };

  return {
    books: data?.items ?? [],
    pagination: data?.pagination,
    params,
    setParams,
    loading,
    error,
    refetch: fetchBooks,
    createBook,
    updateBook,
    deleteBook,
  };
}

export function useBook(bookId: string) {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    bookService
      .getById(bookId)
      .then((result) => {
        if (active) setBook(result);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof ApiError ? err.message : "Failed to load book");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookId]);

  return { book, loading, error };
}
