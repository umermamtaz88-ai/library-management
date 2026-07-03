"use client";

import { useParams } from "next/navigation";
import { useBook } from "@/hooks/useBooks";
import { BookForm } from "@/components/features/book-form";
import { SkeletonCard } from "@/components/ui/skeleton";

export default function EditBookPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const { book, loading, error } = useBook(bookId);

  if (loading) return <SkeletonCard />;
  if (error || !book) return <div className="text-destructive">{error ?? "Book not found"}</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Book</h1>
        <p className="text-sm text-muted-foreground">{book.title}</p>
      </div>
      <BookForm
        bookId={bookId}
        existingCoverImage={book.cover_image}
        existingPdfFile={book.pdf_file}
        existingPdfFilename={book.pdf_filename}
        defaultValues={{
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          category_id: book.category_id,
          publisher: book.publisher,
          publication_year: book.publication_year,
          quantity: book.quantity,
          shelf: book.shelf,
          language: book.language,
          pages: book.pages,
        }}
      />
    </div>
  );
}
