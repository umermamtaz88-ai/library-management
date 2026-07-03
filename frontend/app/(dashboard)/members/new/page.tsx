import { MemberForm } from "@/components/features/member-form";

export default function NewMemberPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add Member</h1>
        <p className="text-sm text-muted-foreground">Register a new library member</p>
      </div>
      <MemberForm />
    </div>
  );
}
