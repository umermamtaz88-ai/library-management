"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { memberService } from "@/services/member.service";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MEMBERSHIP_TYPES } from "@/constants";
import { ApiError } from "@/types";

const memberSchema = z.object({
  full_name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(1, "Phone is required"),
  address: z.string().min(1, "Address is required"),
  membership_type: z.string().min(1, "Membership type is required"),
  active: z.boolean(),
});

type MemberFormData = z.infer<typeof memberSchema>;

export function MemberForm({
  defaultValues,
  memberId,
}: {
  defaultValues?: Partial<MemberFormData>;
  memberId?: string;
}) {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
    defaultValues: { active: true, membership_type: "standard", ...defaultValues },
  });

  const onSubmit = async (data: MemberFormData) => {
    try {
      if (memberId) {
        await memberService.update(memberId, data);
        toast.success("Member updated");
      } else {
        await memberService.create(data);
        toast.success("Member created");
      }
      router.push("/members");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Save failed");
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>{memberId ? "Edit Member" : "Add Member"}</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input id="full_name" {...register("full_name")} />
            {errors.full_name && <p className="text-sm text-destructive">{errors.full_name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...register("email")} />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" {...register("phone")} />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Textarea id="address" {...register("address")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="membership_type">Membership Type</Label>
            <Select id="membership_type" {...register("membership_type")}>
              {MEMBERSHIP_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="active">Status</Label>
            <Select id="active" {...register("active", { setValueAs: (v) => v === "true" })}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" loading={isSubmitting}>{memberId ? "Update" : "Create"}</Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
