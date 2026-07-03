export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "/api";

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

export const MEMBERSHIP_TYPES = [
  "standard",
  "premium",
  "student",
  "faculty",
] as const;

export const BORROW_STATUS_OPTIONS = [
  { value: "borrowed", label: "Borrowed" },
  { value: "returned", label: "Returned" },
  { value: "overdue", label: "Overdue" },
] as const;

export const AVAILABILITY_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "unavailable", label: "Unavailable" },
] as const;

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/books", label: "Books", icon: "BookOpen" },
  { href: "/members", label: "Members", icon: "Users" },
  { href: "/borrow", label: "Borrow", icon: "ArrowRightLeft" },
  { href: "/return", label: "Return", icon: "RotateCcw" },
  { href: "/categories", label: "Categories", icon: "Tags" },
  { href: "/analytics", label: "Analytics", icon: "BarChart3" },
  { href: "/reports", label: "Reports", icon: "FileText" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;

export const MOBILE_NAV_ITEMS = [
  { href: "/", label: "Home", icon: "LayoutDashboard" },
  { href: "/books", label: "Books", icon: "BookOpen" },
  { href: "/borrow", label: "Borrow", icon: "Plus" },
  { href: "/members", label: "Members", icon: "Users" },
  { href: "/settings", label: "More", icon: "Menu" },
] as const;

export const FINE_PER_DAY = 1.0;
