import { cn, getBookCoverGradient, getCoverImageUrl, getInitials } from "@/lib/utils";

export function Avatar({
  name,
  src,
  className,
  size = "md",
}: {
  name: string;
  src?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "size-8 text-xs",
    md: "size-10 text-sm",
    lg: "size-14 text-base",
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn("rounded-full object-cover", sizes[size], className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-primary/10 font-medium text-primary",
        sizes[size],
        className,
      )}
      aria-hidden
    >
      {getInitials(name)}
    </div>
  );
}

export function BookCover({
  title,
  coverImage,
  className,
}: {
  title: string;
  coverImage?: string | null;
  className?: string;
}) {
  const src = getCoverImageUrl(coverImage);

  if (src) {
    return (
      <img
        src={src}
        alt={`${title} cover`}
        className={cn(
          "aspect-[3/4] rounded-lg object-cover shadow-md",
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex aspect-[3/4] items-center justify-center rounded-lg bg-gradient-to-br p-4 text-center text-sm font-semibold text-white shadow-md",
        getBookCoverGradient(title),
        className,
      )}
    >
      <span className="line-clamp-4">{title}</span>
    </div>
  );
}
