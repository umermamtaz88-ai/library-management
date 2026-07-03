"use client";

import { useCallback, useEffect, useState } from "react";
import { dashboardService } from "@/services/dashboard.service";
import { bookService } from "@/services/book.service";
import { memberService } from "@/services/member.service";
import { borrowService } from "@/services/borrow.service";
import type { Book, BorrowRecord, DashboardStats, Member } from "@/types";
import { ApiError } from "@/types";

export interface DashboardData {
  stats: DashboardStats;
  recentBooks: Book[];
  recentMembers: Member[];
  recentBorrows: BorrowRecord[];
  activeBorrows: BorrowRecord[];
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [stats, booksResult, membersResult, borrowsResult, activeResult] =
        await Promise.all([
          dashboardService.getStats(),
          bookService.getAll({ limit: 5, page: 1 }),
          memberService.getAll({ limit: 5, page: 1 }),
          borrowService.getAll({ limit: 10, page: 1 }),
          borrowService.getAll({ status: "borrowed", limit: 10, page: 1 }),
        ]);

      setData({
        stats,
        recentBooks: booksResult.items,
        recentMembers: membersResult.items,
        recentBorrows: borrowsResult.items,
        activeBorrows: activeResult.items,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  return { data, loading, error, refetch: fetchDashboard };
}
