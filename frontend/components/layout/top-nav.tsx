"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Plus, Search, Bell, Moon, Sun, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Avatar } from "@/components/ui/avatar";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { GlobalSearch } from "@/components/features/global-search";

const breadcrumbMap: Record<string, string> = {
  "": "Dashboard",
  books: "Books",
  members: "Members",
  borrow: "Borrow Book",
  return: "Return Book",
  categories: "Categories",
  analytics: "Analytics",
  reports: "Reports",
  settings: "Settings",
  profile: "Profile",
  new: "Add New",
  edit: "Edit",
};

export function TopNav({
  onMenuClick,
  breadcrumbItems,
}: {
  onMenuClick?: () => void;
  breadcrumbItems?: { label: string; href?: string }[];
}) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const autoBreadcrumbs =
    breadcrumbItems ??
    segments.map((segment, index) => ({
      label: breadcrumbMap[segment] ?? segment,
      href:
        index < segments.length - 1
          ? `/${segments.slice(0, index + 1).join("/")}`
          : undefined,
    }));

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-6">
        {onMenuClick && (
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
            <Menu className="size-5" />
          </Button>
        )}

        <div className="hidden min-w-0 flex-1 md:block">
          <Breadcrumbs items={autoBreadcrumbs} />
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 md:flex-none">
          <GlobalSearch />
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>

          <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1">
            <Link href="/profile" className="flex items-center gap-2">
              <Avatar name={user?.full_name ?? "User"} size="sm" />
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-sm font-medium">{user?.full_name}</p>
                <p className="truncate text-xs capitalize text-muted-foreground">{user?.role}</p>
              </div>
            </Link>
            <Button variant="ghost" size="icon" onClick={logout} aria-label="Log out">
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Home", icon: "LayoutDashboard" },
    { href: "/books", label: "Books", icon: "BookOpen" },
    { href: "/borrow", label: "Borrow", icon: "Plus", fab: true },
    { href: "/members", label: "Members", icon: "Users" },
    { href: "/profile", label: "Profile", icon: "User" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md lg:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          if (item.fab) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative -mt-6 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
                aria-label={item.label}
              >
                <Plus className="size-6" />
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${
                active ? "text-foreground font-medium" : "text-muted-foreground"
              }`}
            >
              <User className="size-5 opacity-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
