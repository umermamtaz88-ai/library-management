"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { bookService } from "@/services/book.service";
import { useCategories } from "@/hooks/useCategories";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUpload } from "@/components/ui/file-upload";
import { PdfFileUpload } from "@/components/ui/pdf-upload";
import { getAssetUrl, getCoverImageUrl } from "@/lib/utils";
import { ApiError } from "@/types";

const bookSchema = z.object({
  title: z.string().min(1, "Title is required"),
  author: z.string().min(1, "Author is required"),
  isbn: z.string().min(10, "ISBN must be 10 or 13 digits"),
  category_id: z.string().min(1, "Category is required"),
  publisher: z.string().min(1, "Publisher is required"),
  publication_year: z.number().min(1000).max(2100),
  quantity: z.number().min(1),
  shelf: z.string().min(1, "Shelf is required"),
  language: z.string().min(1, "Language is required"),
  pages: z.number().min(1),
});

type BookFormData = z.infer<typeof bookSchema>;

export function BookForm({
  defaultValues,
  bookId,
  existingCoverImage,
  existingPdfFile,
  existingPdfFilename,
}: {
  defaultValues?: Partial<BookFormData>;
  bookId?: string;
  existingCoverImage?: string | null;
  existingPdfFile?: string | null;
  existingPdfFilename?: string | null;
}) {
  const router = useRouter();
  const { categories } = useCategories();
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookFormData>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      quantity: 1,
      publication_year: new Date().getFullYear(),
      language: "English",
      ...defaultValues,
    },
  });

  const onSubmit = async (data: BookFormData) => {
    try {
      let savedBookId = bookId;

      if (bookId) {
        await bookService.update(bookId, data);
        toast.success("Book updated");
      } else {
        const book = await bookService.create(data);
        savedBookId = book.book_id;
        toast.success("Book created");
      }

      if (savedBookId) {
        if (coverFile) {
          await bookService.uploadCover(savedBookId, coverFile);
          toast.success("Cover image uploaded");
        }
        if (pdfFile) {
          await bookService.uploadPdf(savedBookId, pdfFile);
          toast.success("PDF uploaded");
        }
      }

      router.push("/books");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Save failed");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{bookId ? "Edit Book" : "Add New Book"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FileUpload
              value={coverFile}
              onChange={setCoverFile}
              existingUrl={getCoverImageUrl(existingCoverImage)}
              label="Book Cover Image"
            />
          </div>

          <div className="sm:col-span-2">
            <PdfFileUpload
              value={pdfFile}
              onChange={setPdfFile}
              existingFilename={existingPdfFilename}
              existingUrl={getAssetUrl(existingPdfFile)}
              label="Book PDF Document"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="author">Author</Label>
            <Input id="author" {...register("author")} />
            {errors.author && <p className="text-sm text-destructive">{errors.author.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="isbn">ISBN</Label>
            <Input id="isbn" {...register("isbn")} />
            {errors.isbn && <p className="text-sm text-destructive">{errors.isbn.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="category_id">Category</Label>
            <Select id="category_id" {...register("category_id")}>
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </Select>
            {errors.category_id && (
              <p className="text-sm text-destructive">{errors.category_id.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="publisher">Publisher</Label>
            <Input id="publisher" {...register("publisher")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="publication_year">Publication Year</Label>
            <Input id="publication_year" type="number" {...register("publication_year", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" type="number" {...register("quantity", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shelf">Shelf</Label>
            <Input id="shelf" {...register("shelf")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="language">Language</Label>
            <Input id="language" {...register("language")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pages">Pages</Label>
            <Input id="pages" type="number" {...register("pages", { valueAsNumber: true })} />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={isSubmitting}>
              {bookId ? "Update Book" : "Create Book"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
