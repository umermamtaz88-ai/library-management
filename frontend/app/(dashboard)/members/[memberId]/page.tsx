"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRightLeft } from "lucide-react";
import { useMember } from "@/hooks/useMembers";
import { useBorrow } from "@/hooks/useBorrow";
import { useBooks } from "@/hooks/useBooks";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { SkeletonCard } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

export default function MemberDetailPage() {
  const params = useParams();
  const memberId = params.memberId as string;
  const { member, loading, error } = useMember(memberId);
  const { borrows } = useBorrow({ limit: 100, page: 1 });
  const { books } = useBooks({ limit: 100, page: 1 });

  const memberBorrows = borrows.filter((b) => b.member_id === memberId);
  const activeLoans = memberBorrows.filter((b) => b.status !== "returned");
  const bookMap = new Map(books.map((b) => [b.book_id, b.title]));

  if (loading) return <SkeletonCard />;
  if (error || !member) return <div className="text-destructive">{error ?? "Member not found"}</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={member.full_name} size="lg" />
          <div>
            <h1 className="text-2xl font-semibold">{member.full_name}</h1>
            <p className="text-muted-foreground">{member.email}</p>
            <div className="mt-2 flex gap-2">
              <Badge variant={member.active ? "success" : "secondary"}>{member.active ? "Active" : "Inactive"}</Badge>
              <Badge variant="info">{member.membership_type}</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href={`/members/${memberId}/edit`}>Edit</Link></Button>
          <Button asChild><Link href={`/borrow?memberId=${memberId}`} className="inline-flex items-center gap-2"><ArrowRightLeft className="size-4" /> Borrow</Link></Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><span className="text-muted-foreground">Phone</span><p className="font-medium">{member.phone}</p></div>
            <div><span className="text-muted-foreground">Address</span><p className="font-medium">{member.address}</p></div>
            <div><span className="text-muted-foreground">Joined</span><p className="font-medium">{formatDate(member.joined_date)}</p></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Statistics</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-3 gap-4 text-center">
            <div><p className="text-2xl font-semibold">{memberBorrows.length}</p><p className="text-xs text-muted-foreground">Total Borrows</p></div>
            <div><p className="text-2xl font-semibold">{activeLoans.length}</p><p className="text-xs text-muted-foreground">Current Loans</p></div>
            <div><p className="text-2xl font-semibold">{memberBorrows.filter((b) => b.status === "returned").length}</p><p className="text-xs text-muted-foreground">Returned</p></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Current Loans</CardTitle></CardHeader>
        <CardContent>
          {activeLoans.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active loans</p>
          ) : (
            <div className="space-y-3">
              {activeLoans.map((loan) => (
                <div key={loan.borrow_id} className="flex justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="font-medium">{bookMap.get(loan.book_id) ?? "Unknown book"}</p>
                    <p className="text-sm text-muted-foreground">Due {formatDate(loan.due_date)}</p>
                  </div>
                  <Badge variant={loan.status === "overdue" ? "destructive" : "warning"}>{loan.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
