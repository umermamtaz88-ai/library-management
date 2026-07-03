"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import { useMembers } from "@/hooks/useMembers";
import { useBooks } from "@/hooks/useBooks";
import { borrowService } from "@/services/borrow.service";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { BookCover } from "@/components/ui/avatar";
import { ApiError } from "@/types";

export default function BorrowPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { members } = useMembers({ limit: 100, page: 1, active: true });
  const { books } = useBooks({ limit: 100, page: 1, availability: "available" });

  const [memberId, setMemberId] = useState(searchParams.get("memberId") ?? "");
  const [bookId, setBookId] = useState(searchParams.get("bookId") ?? "");
  const [dueDate, setDueDate] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const defaultDue = new Date();
    defaultDue.setDate(defaultDue.getDate() + 14);
    setDueDate(defaultDue.toISOString().split("T")[0]);
  }, []);

  const selectedMember = members.find((m) => m.member_id === memberId);
  const selectedBook = books.find((b) => b.book_id === bookId);

  const handleBorrow = async () => {
    setLoading(true);
    try {
      await borrowService.create({ member_id: memberId, book_id: bookId, due_date: dueDate });
      setConfirmOpen(false);
      setSuccess(true);
      toast.success("Book borrowed successfully");
      setTimeout(() => router.push("/"), 2000);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Borrow failed");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20">
        <CheckCircle2 className="size-16 text-success" />
        <h2 className="mt-4 text-xl font-semibold">Book Borrowed!</h2>
        <p className="text-muted-foreground">Redirecting to dashboard...</p>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Borrow Book</h1>
        <p className="text-sm text-muted-foreground">Issue a book to a member</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Borrow Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Member</Label>
            <Select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">Select member</option>
              {members.map((m) => (
                <option key={m.member_id} value={m.member_id}>{m.full_name} — {m.email}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Book</Label>
            <Select value={bookId} onChange={(e) => setBookId(e.target.value)}>
              <option value="">Select book</option>
              {books.map((b) => (
                <option key={b.book_id} value={b.book_id}>{b.title} ({b.available_quantity} available)</option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="due_date">Due Date</Label>
            <Input id="due_date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
          </div>

          {selectedBook && (
            <div className="flex gap-4 rounded-lg border border-border p-4">
              <BookCover title={selectedBook.title} coverImage={selectedBook.cover_image} className="w-20" />
              <div>
                <p className="font-medium">{selectedBook.title}</p>
                <p className="text-sm text-muted-foreground">{selectedBook.author}</p>
                <Badge variant="success" className="mt-2">{selectedBook.available_quantity} available</Badge>
              </div>
            </div>
          )}

          <Button
            className="w-full"
            disabled={!memberId || !bookId || !dueDate}
            onClick={() => setConfirmOpen(true)}
          >
            Review & Confirm
          </Button>
        </CardContent>
      </Card>

      <Modal open={confirmOpen} onOpenChange={setConfirmOpen} title="Confirm Borrow" description="Review the borrow details">
        <div className="space-y-3 text-sm">
          <p><span className="text-muted-foreground">Member:</span> {selectedMember?.full_name}</p>
          <p><span className="text-muted-foreground">Book:</span> {selectedBook?.title}</p>
          <p><span className="text-muted-foreground">Due:</span> {dueDate}</p>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button loading={loading} onClick={handleBorrow}>Confirm Borrow</Button>
        </div>
      </Modal>
    </div>
  );
}
