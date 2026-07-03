"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/types";

export function Pagination({
  pagination,
  onPageChange,
  className,
}: {
  pagination?: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (!pagination || pagination.total_pages <= 1) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-t border-border px-4 py-3",
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">
        Page {pagination.current_page} of {pagination.total_pages} ·{" "}
        {pagination.total_items} items
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!pagination.has_previous}
          onClick={() => onPageChange(pagination.current_page - 1)}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!pagination.has_next}
          onClick={() => onPageChange(pagination.current_page + 1)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
