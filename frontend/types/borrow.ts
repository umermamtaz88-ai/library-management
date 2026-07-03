export type BorrowStatus = "borrowed" | "returned" | "overdue";

export interface BorrowRecord {
  borrow_id: string;
  member_id: string;
  book_id: string;
  borrow_date: string;
  due_date: string;
  return_date: string | null;
  status: BorrowStatus;
  fine: number;
}

export interface BorrowCreate {
  member_id: string;
  book_id: string;
  due_date: string;
}

export interface BorrowUpdate {
  due_date?: string;
  status?: BorrowStatus;
}

export interface ReturnBookResult extends BorrowRecord {
  late_days: number;
  return_date: string;
}

export interface BorrowQueryParams {
  page?: number;
  limit?: number;
  status?: BorrowStatus;
}
