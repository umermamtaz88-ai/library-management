"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">Your account information</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar name="Library Admin" size="lg" />
          <div>
            <CardTitle>Library Admin</CardTitle>
            <p className="text-sm text-muted-foreground">admin@library.local</p>
            <Badge className="mt-2" variant="info">Administrator</Badge>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>Profile management is handled locally. No authentication endpoint exists on the backend.</p>
        </CardContent>
      </Card>
    </div>
  );
}
