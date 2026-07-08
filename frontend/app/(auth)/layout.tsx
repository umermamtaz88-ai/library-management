import Link from "next/link";
import { Library } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/10">
              <Library className="size-5" />
            </div>
            <div>
              <p className="font-semibold">LibraryOS</p>
              <p className="text-sm text-primary-foreground/70">Management System</p>
            </div>
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight">
              Manage your library with confidence.
            </h1>
            <p className="max-w-md text-primary-foreground/80">
              Books, members, borrowing, analytics — everything in one premium workspace.
            </p>
          </div>
          <p className="text-sm text-primary-foreground/60">
            Secure authentication · JSON-backed storage · REST API
          </p>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center justify-between p-6 lg:hidden">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <Library className="size-5" />
              LibraryOS
            </Link>
          </div>
          <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
            <div className="w-full max-w-md">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
