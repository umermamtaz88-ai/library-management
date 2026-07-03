import { BookForm } from "@/components/features/book-form";

export default function NewBookPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add Book</h1>
        <p className="text-sm text-muted-foreground">Add a new book to the library</p>
      </div>
      <BookForm />
    </div>
  );
}
