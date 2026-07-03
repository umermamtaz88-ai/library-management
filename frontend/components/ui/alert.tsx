import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

const icons = {
  default: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: AlertCircle,
  info: Info,
};

export function Alert({
  className,
  variant = "default",
  title,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "success" | "warning" | "destructive" | "info";
  title?: string;
}) {
  const Icon = icons[variant];
  return (
    <div
      role="alert"
      className={cn(
        "relative flex gap-3 rounded-lg border p-4",
        variant === "success" && "border-success/30 bg-success/10 text-success",
        variant === "warning" && "border-warning/30 bg-warning/10 text-warning",
        variant === "destructive" && "border-destructive/30 bg-destructive/10 text-destructive",
        variant === "info" && "border-info/30 bg-info/10 text-info",
        variant === "default" && "border-border bg-muted text-foreground",
        className,
      )}
      {...props}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="flex-1">
        {title && <p className="mb-1 font-medium">{title}</p>}
        {children && <div className="text-sm opacity-90">{children}</div>}
      </div>
    </div>
  );
}
