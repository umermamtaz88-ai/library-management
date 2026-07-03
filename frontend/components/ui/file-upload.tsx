"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Upload, X, ImageIcon, FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_MB = 5;

export function FileUpload({
  value,
  onChange,
  existingUrl,
  label = "Book Cover",
  className,
}: {
  value: File | null;
  onChange: (file: File | null) => void;
  existingUrl?: string | null;
  label?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setPreview(existingUrl ?? null);
    }
  }, [existingUrl, value]);

  const validateAndSet = useCallback(
    (file: File) => {
      setError(null);
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError("Please select a JPEG, PNG, WebP, or GIF image.");
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`File must be smaller than ${MAX_SIZE_MB} MB.`);
        return;
      }
      onChange(file);
      setPreview(URL.createObjectURL(file));
    },
    [onChange],
  );

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) validateAndSet(file);
  };

  const clearFile = () => {
    onChange(null);
    setPreview(existingUrl ?? null);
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
          "relative flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
        )}
      >
        {preview ? (
          <div className="relative w-full max-w-[140px]">
            <img
              src={preview}
              alt="Cover preview"
              className="aspect-[3/4] w-full rounded-lg object-cover shadow-md"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearFile();
              }}
              className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground shadow"
              aria-label="Remove image"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
              <ImageIcon className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">Drag & drop cover image</p>
            <p className="mt-1 text-xs text-muted-foreground">
              or click to browse files
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              JPEG, PNG, WebP, GIF · max {MAX_SIZE_MB} MB
            </p>
          </>
        )}
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={openFileExplorer}>
          <FolderOpen className="size-4" />
          Browse Files
        </Button>
        {preview && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFile}>
            <Upload className="size-4" />
            Change Image
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
