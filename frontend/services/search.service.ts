import { bookService } from "./book.service";
import { memberService } from "./member.service";
import { borrowService } from "./borrow.service";
import { categoryService } from "./category.service";
import type { Book, BorrowRecord, Category, Member } from "@/types";

export interface SearchResults {
  books: Book[];
  members: Member[];
}

export const searchService = {
  async globalSearch(query: string): Promise<SearchResults> {
    const trimmed = query.trim();
    if (!trimmed) {
      return { books: [], members: [] };
    }

    const [booksResult, membersResult] = await Promise.all([
      bookService.getAll({ title: trimmed, limit: 8, page: 1 }),
      memberService.getAll({ name: trimmed, limit: 8, page: 1 }),
    ]);

    let books = booksResult.items;
    if (books.length === 0) {
      const authorResult = await bookService.getAll({
        author: trimmed,
        limit: 8,
        page: 1,
      });
      books = authorResult.items;
    }

    return {
      books,
      members: membersResult.items,
    };
  },
};

export interface AnalyticsData {
  categoryDistribution: { name: string; value: number }[];
  borrowTrends: { month: string; borrowed: number; returned: number }[];
  popularBooks: { title: string; count: number }[];
  memberGrowth: { month: string; count: number }[];
  inventoryStats: {
    totalTitles: number;
    totalCopies: number;
    availableCopies: number;
    utilizationRate: number;
  };
}

function monthKey(dateStr: string): string {
  const date = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

export const analyticsService = {
  async getAnalytics(): Promise<AnalyticsData> {
    const [booksResult, membersResult, borrowsResult, categoriesResult] =
      await Promise.all([
        bookService.getAll({ limit: 100, page: 1 }),
        memberService.getAll({ limit: 100, page: 1 }),
        borrowService.getAll({ limit: 100, page: 1 }),
        categoryService.getAll({ limit: 100, page: 1 }),
      ]);

    const books = booksResult.items;
    const members = membersResult.items;
    const borrows = borrowsResult.items;
    const categories = categoriesResult.items;

    const categoryMap = new Map(
      categories.map((c: Category) => [c.category_id, c.category_name]),
    );

    const categoryCounts = new Map<string, number>();
    books.forEach((book) => {
      const name = categoryMap.get(book.category_id) ?? "Uncategorized";
      categoryCounts.set(name, (categoryCounts.get(name) ?? 0) + book.quantity);
    });

    const borrowTrendsMap = new Map<string, { borrowed: number; returned: number }>();
    borrows.forEach((record: BorrowRecord) => {
      const borrowMonth = monthKey(record.borrow_date);
      const current = borrowTrendsMap.get(borrowMonth) ?? {
        borrowed: 0,
        returned: 0,
      };
      current.borrowed += 1;
      borrowTrendsMap.set(borrowMonth, current);

      if (record.return_date) {
        const returnMonth = monthKey(record.return_date);
        const returnData = borrowTrendsMap.get(returnMonth) ?? {
          borrowed: 0,
          returned: 0,
        };
        returnData.returned += 1;
        borrowTrendsMap.set(returnMonth, returnData);
      }
    });

    const bookBorrowCounts = new Map<string, number>();
    borrows.forEach((record) => {
      bookBorrowCounts.set(
        record.book_id,
        (bookBorrowCounts.get(record.book_id) ?? 0) + 1,
      );
    });

    const popularBooks = books
      .map((book) => ({
        title: book.title,
        count: bookBorrowCounts.get(book.book_id) ?? 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const memberGrowthMap = new Map<string, number>();
    members.forEach((member) => {
      const key = monthKey(member.joined_date);
      memberGrowthMap.set(key, (memberGrowthMap.get(key) ?? 0) + 1);
    });

    const totalCopies = books.reduce((sum, b) => sum + b.quantity, 0);
    const availableCopies = books.reduce(
      (sum, b) => sum + b.available_quantity,
      0,
    );

    return {
      categoryDistribution: Array.from(categoryCounts.entries()).map(
        ([name, value]) => ({ name, value }),
      ),
      borrowTrends: Array.from(borrowTrendsMap.entries()).map(
        ([month, data]) => ({ month, ...data }),
      ),
      popularBooks,
      memberGrowth: Array.from(memberGrowthMap.entries()).map(
        ([month, count]) => ({ month, count }),
      ),
      inventoryStats: {
        totalTitles: books.length,
        totalCopies,
        availableCopies,
        utilizationRate:
          totalCopies > 0
            ? Math.round(((totalCopies - availableCopies) / totalCopies) * 100)
            : 0,
      },
    };
  },
};
