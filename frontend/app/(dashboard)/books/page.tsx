"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Plus, Search, Download, MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react";
import toast from "react-hot-toast";
import { useBooks } from "@/hooks/useBooks";
import { useCategories } from "@/hooks/useCategories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { SkeletonTable } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { BookCover } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { exportToCsv } from "@/lib/utils";
import type { Book } from "@/types";
import { ApiError } from "@/types";

export default function BooksPage() {
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { books, pagination, params, setParams, loading, error, deleteBook } = useBooks({
    page: 1,
    limit: 10,
    title: search || undefined,
    availability: availability as "available" | "unavailable" | undefined,
    category_id: categoryFilter || undefined,
  });

  const { categories } = useCategories();

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.category_id, c.category_name])),
    [categories],
  );

  const columns = useMemo<ColumnDef<Book>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            aria-label="Select row"
          />
        ),
      },
      {
        accessorKey: "title",
        header: "Book",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <BookCover title={row.original.title} coverImage={row.original.cover_image} className="hidden h-12 w-9 sm:flex" />
            <div>
              <p className="font-medium">{row.original.title}</p>
              <p className="text-sm text-muted-foreground">{row.original.author}</p>
            </div>
          </div>
        ),
      },
      { accessorKey: "isbn", header: "ISBN" },
      {
        accessorKey: "category_id",
        header: "Category",
        cell: ({ row }) => categoryMap.get(row.original.category_id) ?? "—",
      },
      {
        id: "status",
        header: "Availability",
        cell: ({ row }) => (
          <Badge variant={row.original.available_quantity > 0 ? "success" : "destructive"}>
            {row.original.available_quantity}/{row.original.quantity}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/books/${row.original.book_id}`}>
                <Eye className="size-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/books/${row.original.book_id}/edit`}>
                <Pencil className="size-4" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteId(row.original.book_id)}
            >
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ),
      },
    ],
    [categoryMap],
  );

  const table = useReactTable({
    data: books,
    columns,
    state: { sorting, rowSelection: Object.fromEntries([...selected].map((id) => [id, true])) },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getRowId: (row) => row.book_id,
    enableRowSelection: true,
    onRowSelectionChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater(Object.fromEntries([...selected].map((id) => [id, true])))
          : updater;
      setSelected(new Set(Object.keys(next).filter((k) => next[k])));
    },
  });

  const handleSearch = () => {
    setParams({ ...params, page: 1, title: search || undefined });
  };

  const handleExport = () => {
    exportToCsv(
      books.map((b) => ({
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        category: categoryMap.get(b.category_id) ?? "",
        available: b.available_quantity,
        quantity: b.quantity,
      })),
      "books-export.csv",
    );
    toast.success("Export started");
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteBook(deleteId);
      toast.success("Book deleted");
      setDeleteId(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Books</h1>
          <p className="text-sm text-muted-foreground">Manage your library inventory</p>
        </div>
        <Button asChild>
          <Link href="/books/new" className="inline-flex items-center gap-2">
            <Plus className="size-4" />
            Add Book
          </Link>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-9"
            />
          </div>
          <Select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setParams({
                ...params,
                page: 1,
                availability: (e.target.value || undefined) as "available" | "unavailable" | undefined,
              });
            }}
          >
            <option value="">All availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </Select>
          <Select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setParams({ ...params, page: 1, category_id: e.target.value || undefined });
            }}
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.category_id} value={cat.category_id}>
                {cat.category_name}
              </option>
            ))}
          </Select>
          <Button variant="outline" onClick={handleExport}>
            <Download className="size-4" />
            Export
          </Button>
        </div>

        {loading ? (
          <div className="p-4"><SkeletonTable /></div>
        ) : error ? (
          <div className="p-6 text-destructive">{error}</div>
        ) : books.length === 0 ? (
          <EmptyState
            icon={MoreHorizontal}
            title="No books found"
            description="Add your first book to get started"
            action={{ label: "Add Book", onClick: () => window.location.assign("/books/new") }}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted/50">
                  {table.getHeaderGroups().map((hg) => (
                    <tr key={hg.id} className="border-b border-border">
                      {hg.headers.map((header) => (
                        <th
                          key={header.id}
                          className="px-4 py-3 text-left font-medium text-muted-foreground"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-border transition-colors hover:bg-muted/30"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 p-4 md:hidden">
              {books.map((book) => (
                <Link
                  key={book.book_id}
                  href={`/books/${book.book_id}`}
                  className="flex gap-3 rounded-lg border border-border p-3"
                >
                  <BookCover title={book.title} coverImage={book.cover_image} className="w-16" />
                  <div>
                    <p className="font-medium">{book.title}</p>
                    <p className="text-sm text-muted-foreground">{book.author}</p>
                    <Badge className="mt-2" variant="success">
                      {book.available_quantity} available
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination
              pagination={pagination}
              onPageChange={(page) => setParams({ ...params, page })}
            />
          </>
        )}
      </Card>

      <Modal
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Book"
        description="This action cannot be undone."
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="destructive" loading={deleting} onClick={confirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
