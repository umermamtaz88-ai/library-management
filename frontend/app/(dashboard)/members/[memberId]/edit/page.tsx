"use client";

import { useParams } from "next/navigation";
import { useMember } from "@/hooks/useMembers";
import { MemberForm } from "@/components/features/member-form";
import { SkeletonCard } from "@/components/ui/skeleton";

export default function EditMemberPage() {
  const params = useParams();
  const memberId = params.memberId as string;
  const { member, loading, error } = useMember(memberId);

  if (loading) return <SkeletonCard />;
  if (error || !member) return <div className="text-destructive">{error ?? "Member not found"}</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Member</h1>
        <p className="text-sm text-muted-foreground">{member.full_name}</p>
      </div>
      <MemberForm
        memberId={memberId}
        defaultValues={{
          full_name: member.full_name,
          email: member.email,
          phone: member.phone,
          address: member.address,
          membership_type: member.membership_type,
          active: member.active,
        }}
      />
    </div>
  );
}
