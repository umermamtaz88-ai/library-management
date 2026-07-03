"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Receipt } from "lucide-react";
import toast from "react-hot-toast";
import { useBorrow } from "@/hooks/useBorrow";
import { useMembers } from "@/hooks/useMembers";
import { useBooks } from "@/hooks/useBooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Modal } from "@/components/ui/modal";
import { formatDate } from "@/lib/utils";
import { FINE_PER_DAY } from "@/constants";
import { ApiError } from "@/types";

export default function ReturnPage() {
  const { borrows, returnBook } = useBorrow({ status: "borrowed", limit: 100, page: 1 });
  const { members } = useMembers({ limit: 100, page: 1 });
  const { books } = useBooks({ limit: 100, page: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [receipt, setReceipt] = useState<{
    fine: number;
    late_days: number;
    return_date: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const memberMap = new Map(members.map((m) => [m.member_id, m.full_name]));
  const bookMap = new Map(books.map((b) => [b.book_id, b.title]));

  const selected = borrows.find((b) => b.borrow_id === selectedId);
  const isOverdue = selected?.status === "overdue";
  const estimatedLateDays = selected
    ? Math.max(
        Math.floor(
          (Date.now() - new Date(selected.due_date).getTime()) / (1000 * 60 * 60 * 24),
        ),
        0,
      )
    : 0;

  const handleReturn = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const result = await returnBook(selectedId);
      setConfirmOpen(false);
      setReceipt({ fine: result.fine, late_days: result.late_days, return_date: result.return_date });
      toast.success("Book returned successfully");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Return failed");
    } finally {
      setLoading(false);
    }
  };

  if (receipt) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md">
        <Card>
          <CardHeader className="text-center">
            <Receipt className="mx-auto size-10 text-success" />
            <CardTitle>Return Receipt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-lg border border-dashed border-border p-4 space-y-2">
              <p><span className="text-muted-foreground">Return Date:</span> {formatDate(receipt.return_date)}</p>
              <p><span className="text-muted-foreground">Late Days:</span> {receipt.late_days}</p>
              <p className="text-lg font-semibold">Fine: ${receipt.fine.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Rate: ${FINE_PER_DAY}/day</p>
            </div>
            <Button className="w-full" onClick={() => { setReceipt(null); setSelectedId(null); }}>Done</Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Return Book</h1>
        <p className="text-sm text-muted-foreground">Process book returns and calculate fines</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Active Borrows</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {borrows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active borrows to return</p>
          ) : (
            borrows.map((record) => (
              <button
                key={record.borrow_id}
                onClick={() => setSelectedId(record.borrow_id)}
                className={`w-full rounded-lg border p-4 text-left transition-colors ${
                  selectedId === record.borrow_id ? "border-primary bg-accent" : "border-border hover:bg-muted/30"
                }`}
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium">{bookMap.get(record.book_id) ?? "Unknown"}</p>
                    <p className="text-sm text-muted-foreground">{memberMap.get(record.member_id)}</p>
                    <p className="text-xs text-muted-foreground">Due {formatDate(record.due_date)}</p>
                  </div>
                  <Badge variant={record.status === "overdue" ? "destructive" : "warning"}>{record.status}</Badge>
                </div>
              </button>
            ))
          )}
        </CardContent>
      </Card>

      {selected && (
        <Card>
          <CardHeader><CardTitle>Return Summary</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {isOverdue && (
              <Alert variant="warning" title="Late Return">
                This book is overdue. Estimated fine: ${(estimatedLateDays * FINE_PER_DAY).toFixed(2)} ({estimatedLateDays} days × ${FINE_PER_DAY})
              </Alert>
            )}
            <Button className="w-full" onClick={() => setConfirmOpen(true)}>
              <CheckCircle2 className="size-4" /> Process Return
            </Button>
          </CardContent>
        </Card>
      )}

      <Modal open={confirmOpen} onOpenChange={setConfirmOpen} title="Confirm Return" description="The book will be marked as returned.">
        {isOverdue && (
          <Alert variant="warning" title="Late Return Warning">
            <AlertTriangle className="inline size-4" /> A fine may be applied.
          </Alert>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button loading={loading} onClick={handleReturn}>Confirm Return</Button>
        </div>
      </Modal>
    </div>
  );
}
