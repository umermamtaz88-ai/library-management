"use client";

import { Suspense } from "react";
import BorrowPageContent from "./borrow-content";

export default function BorrowPage() {
  return (
    <Suspense fallback={<div className="p-6 text-muted-foreground">Loading...</div>}>
      <BorrowPageContent />
    </Suspense>
  );
}
