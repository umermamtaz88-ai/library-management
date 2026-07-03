"use client";

import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import toast from "react-hot-toast";
import { dashboardService } from "@/services/dashboard.service";
import { bookService } from "@/services/book.service";
import { memberService } from "@/services/member.service";
import { borrowService } from "@/services/borrow.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { exportToCsv } from "@/lib/utils";
import type { DashboardStats } from "@/types";

export default function ReportsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  const exportBooks = async () => {
    const data = await bookService.getAll({ limit: 100, page: 1 });
    exportToCsv(data.items as unknown as Record<string, unknown>[], "books-report.csv");
    toast.success("Books report exported");
  };

  const exportMembers = async () => {
    const data = await memberService.getAll({ limit: 100, page: 1 });
    exportToCsv(data.items as unknown as Record<string, unknown>[], "members-report.csv");
    toast.success("Members report exported");
  };

  const exportBorrows = async () => {
    const data = await borrowService.getAll({ limit: 100, page: 1 });
    exportToCsv(data.items as unknown as Record<string, unknown>[], "borrows-report.csv");
    toast.success("Borrows report exported");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Export library data and view summaries</p>
      </div>

      {stats && (
        <Card>
          <CardHeader><CardTitle>Monthly Summary</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div className="rounded-lg border border-border p-4"><p className="text-muted-foreground">Total Books</p><p className="text-2xl font-semibold">{stats.total_books}</p></div>
            <div className="rounded-lg border border-border p-4"><p className="text-muted-foreground">Members</p><p className="text-2xl font-semibold">{stats.total_members}</p></div>
            <div className="rounded-lg border border-border p-4"><p className="text-muted-foreground">Borrowed</p><p className="text-2xl font-semibold">{stats.borrowed_books}</p></div>
            <div className="rounded-lg border border-border p-4"><p className="text-muted-foreground">Overdue</p><p className="text-2xl font-semibold">{stats.overdue_books}</p></div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Books Report", desc: "Full inventory export", action: exportBooks },
          { title: "Members Report", desc: "Member directory export", action: exportMembers },
          { title: "Borrows Report", desc: "Borrow history export", action: exportBorrows },
        ].map((report) => (
          <Card key={report.title} className="transition-shadow hover:shadow-md">
            <CardContent className="flex flex-col items-start gap-4 p-6">
              <FileText className="size-8 text-muted-foreground" />
              <div>
                <p className="font-semibold">{report.title}</p>
                <p className="text-sm text-muted-foreground">{report.desc}</p>
              </div>
              <Button variant="outline" onClick={report.action} disabled={loading}>
                <Download className="size-4" /> Export CSV
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
