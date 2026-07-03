"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Trash2, ArrowRightLeft, FileText, ExternalLink } from "lucide-react";
import { useBook } from "@/hooks/useBooks";
import { useCategories } from "@/hooks/useCategories";
import { useBorrow } from "@/hooks/useBorrow";
import { bookService } from "@/services/book.service";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookCover } from "@/components/ui/avatar";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Modal } from "@/components/ui/modal";
import { formatDate, formatDateTime, getAssetUrl } from "@/lib/utils";
import { ApiError } from "@/types";

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.bookId as string;
  const { book, loading, error } = useBook(bookId);
  const { categories } = useCategories();
  const { borrows } = useBorrow({ limit: 100, page: 1 });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const category = categories.find((c) => c.category_id === book?.category_id);
  const borrowHistory = borrows.filter((b) => b.book_id === bookId);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await bookService.delete(bookId);
      toast.success("Book deleted");
      router.push("/books");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <SkeletonCard />;
  if (error || !book) {
    return <div className="text-destructive">{error ?? "Book not found"}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-6">
          <BookCover title={book.title} coverImage={book.cover_image} className="w-32" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{book.title}</h1>
            <p className="text-muted-foreground">by {book.author}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant={book.available_quantity > 0 ? "success" : "destructive"}>
                {book.available_quantity} of {book.quantity} available
              </Badge>
              <Badge variant="secondary">{category?.category_name ?? "Uncategorized"}</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/books/${bookId}/edit`} className="inline-flex items-center gap-2">
              <Pencil className="size-4" /> Edit
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/borrow?bookId=${bookId}`} className="inline-flex items-center gap-2">
              <ArrowRightLeft className="size-4" /> Borrow
            </Link>
          </Button>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="size-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Details</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <div><span className="text-muted-foreground">ISBN</span><p className="font-medium">{book.isbn}</p></div>
            <div><span className="text-muted-foreground">Publisher</span><p className="font-medium">{book.publisher}</p></div>
            <div><span className="text-muted-foreground">Year</span><p className="font-medium">{book.publication_year}</p></div>
            <div><span className="text-muted-foreground">Pages</span><p className="font-medium">{book.pages}</p></div>
            <div><span className="text-muted-foreground">Language</span><p className="font-medium">{book.language}</p></div>
            <div><span className="text-muted-foreground">Shelf</span><p className="font-medium">{book.shelf}</p></div>
            <div><span className="text-muted-foreground">Added</span><p className="font-medium">{formatDateTime(book.created_at)}</p></div>
            <div><span className="text-muted-foreground">Updated</span><p className="font-medium">{formatDateTime(book.updated_at)}</p></div>
          </CardContent>
        </Card>

        {book.pdf_file && (
          <Card>
            <CardHeader><CardTitle>PDF Document</CardTitle></CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10">
                  <FileText className="size-5 text-destructive" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{book.pdf_filename ?? "Book PDF"}</p>
                  <p className="text-sm text-muted-foreground">Digital copy available</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href={getAssetUrl(book.pdf_file)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                    <ExternalLink className="size-4" /> Open PDF
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle>Borrow History</CardTitle></CardHeader>
          <CardContent>
            {borrowHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground">No borrow records yet</p>
            ) : (
              <div className="space-y-3">
                {borrowHistory.map((record) => (
                  <div key={record.borrow_id} className="flex justify-between rounded-lg border border-border p-3 text-sm">
                    <div>
                      <p className="font-medium capitalize">{record.status}</p>
                      <p className="text-muted-foreground">Due {formatDate(record.due_date)}</p>
                    </div>
                    {record.fine > 0 && <Badge variant="warning">${record.fine}</Badge>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete Book" description="This cannot be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button variant="destructive" loading={deleting} onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
