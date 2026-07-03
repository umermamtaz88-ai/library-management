"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { TopNav, MobileNav } from "./top-nav";
import { cn } from "@/lib/utils";

export function AppShell({
  children,
  breadcrumbItems,
}: {
  children: React.ReactNode;
  breadcrumbItems?: { label: string; href?: string }[];
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform border-r border-border bg-sidebar transition-transform lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-h-screen flex-1 flex-col">
        <TopNav
          onMenuClick={() => setMobileOpen(true)}
          breadcrumbItems={breadcrumbItems}
        />
        <main className="flex-1 overflow-auto p-4 pb-24 lg:p-6 lg:pb-6">
          {children}
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
