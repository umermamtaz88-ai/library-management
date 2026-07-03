"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, FolderOpen, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

const ACCEPTED_TYPES = ["application/pdf"];
const MAX_SIZE_MB = 20;

export function PdfFileUpload({
  value,
  onChange,
  existingFilename,
  existingUrl,
  label = "Book PDF",
  className,
}: {
  value: File | null;
  onChange: (file: File | null) => void;
  existingFilename?: string | null;
  existingUrl?: string | null;
  label?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedName, setSelectedName] = useState<string | null>(value?.name ?? existingFilename ?? null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setSelectedName(existingFilename ?? null);
    }
  }, [existingFilename, value]);

  const validateAndSet = useCallback(
    (file: File) => {
      setError(null);
      const isPdf =
        file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        setError("Please select a PDF file.");
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`File must be smaller than ${MAX_SIZE_MB} MB.`);
        return;
      }
      onChange(file);
      setSelectedName(file.name);
    },
    [onChange],
  );

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) validateAndSet(file);
  };

  const clearFile = () => {
    onChange(null);
    setSelectedName(existingFilename ?? null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const openFileExplorer = () => inputRef.current?.click();

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-medium">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && openFileExplorer()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={openFileExplorer}
        className={cn(
          "relative flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
        )}
      >
        {selectedName ? (
          <div className="flex w-full max-w-sm items-center gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-destructive/10">
              <FileText className="size-5 text-destructive" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{selectedName}</p>
              <p className="text-xs text-muted-foreground">PDF document</p>
              {existingUrl && !value && (
                <a
                  href={existingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-info hover:underline"
                >
                  View current PDF
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="rounded-full bg-muted p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label="Remove PDF"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
              <FileText className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Drag & drop PDF file</p>
            <p className="mt-1 text-xs text-muted-foreground">
              or click to open file explorer
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              PDF only · max {MAX_SIZE_MB} MB
            </p>
          </>
        )}
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={openFileExplorer}>
          <FolderOpen className="size-4" />
          Browse PDF
        </Button>
        {selectedName && (
          <Button type="button" variant="ghost" size="sm" onClick={openFileExplorer}>
            <Upload className="size-4" />
            Change PDF
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
