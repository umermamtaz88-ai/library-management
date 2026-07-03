"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
import toast from "react-hot-toast";
import { useMembers } from "@/hooks/useMembers";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Pagination } from "@/components/ui/pagination";
import { SkeletonTable } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { MEMBERSHIP_TYPES } from "@/constants";
import { formatDate } from "@/lib/utils";
import { ApiError } from "@/types";
import { Users } from "lucide-react";

export default function MembersPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [membershipFilter, setMembershipFilter] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { members, pagination, params, setParams, loading, error, deleteMember } = useMembers({
    page: 1,
    limit: 10,
    name: search || undefined,
    active: activeFilter === "" ? undefined : activeFilter === "true",
    membership_type: membershipFilter || undefined,
  });

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteMember(deleteId);
      toast.success("Member deleted");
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
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground">Manage library members</p>
        </div>
        <Button asChild>
          <Link href="/members/new" className="inline-flex items-center gap-2"><Plus className="size-4" /> Add Member</Link>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setParams({ ...params, page: 1, name: search || undefined })}
              className="pl-9"
            />
          </div>
          <Select value={activeFilter} onChange={(e) => {
            setActiveFilter(e.target.value);
            setParams({ ...params, page: 1, active: e.target.value === "" ? undefined : e.target.value === "true" });
          }}>
            <option value="">All status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
          <Select value={membershipFilter} onChange={(e) => {
            setMembershipFilter(e.target.value);
            setParams({ ...params, page: 1, membership_type: e.target.value || undefined });
          }}>
            <option value="">All types</option>
            {MEMBERSHIP_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </div>

        {loading ? <div className="p-4"><SkeletonTable /></div> : error ? (
          <div className="p-6 text-destructive">{error}</div>
        ) : members.length === 0 ? (
          <EmptyState icon={Users} title="No members" description="Add your first member" action={{ label: "Add Member", onClick: () => window.location.assign("/members/new") }} />
        ) : (
          <>
            <div className="divide-y divide-border">
              {members.map((member) => (
                <div key={member.member_id} className="flex items-center justify-between gap-4 p-4 hover:bg-muted/30">
                  <Link href={`/members/${member.member_id}`} className="flex items-center gap-3 min-w-0">
                    <Avatar name={member.full_name} />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{member.full_name}</p>
                      <p className="text-sm text-muted-foreground truncate">{member.email}</p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <Badge variant={member.active ? "success" : "secondary"}>{member.membership_type}</Badge>
                    <span className="hidden text-sm text-muted-foreground sm:inline">Joined {formatDate(member.joined_date)}</span>
                    <Button variant="ghost" size="icon" asChild><Link href={`/members/${member.member_id}`}><Eye className="size-4" /></Link></Button>
                    <Button variant="ghost" size="icon" asChild><Link href={`/members/${member.member_id}/edit`}><Pencil className="size-4" /></Link></Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(member.member_id)}><Trash2 className="size-4 text-destructive" /></Button>
                  </div>
                </div>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={(page) => setParams({ ...params, page })} />
          </>
        )}
      </Card>

      <Modal open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Member" description="This cannot be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="destructive" loading={deleting} onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
