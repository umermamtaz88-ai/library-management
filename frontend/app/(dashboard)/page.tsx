"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  Users,
  ArrowRightLeft,
  RotateCcw,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import { BookCover } from "@/components/ui/avatar";
import { useDashboard } from "@/hooks/useDashboard";
import { useCategories } from "@/hooks/useCategories";
import { formatDate } from "@/lib/utils";

const CHART_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#a855f7"];

const statCards = [
  { key: "total_books", label: "Total Books", icon: BookOpen, color: "text-info" },
  { key: "available_books", label: "Available", icon: TrendingUp, color: "text-success" },
  { key: "borrowed_books", label: "Borrowed", icon: ArrowRightLeft, color: "text-warning" },
  { key: "overdue_books", label: "Overdue", icon: AlertTriangle, color: "text-destructive" },
  { key: "total_members", label: "Members", icon: Users, color: "text-info" },
] as const;

export default function DashboardPage() {
  const { data, loading, error } = useDashboard();
  const { categories } = useCategories();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-destructive">
        {error ?? "Failed to load dashboard"}
      </div>
    );
  }

  const { stats, recentBooks, recentMembers, recentBorrows, activeBorrows } = data;

  const categoryChart = categories.slice(0, 6).map((cat, i) => ({
    name: cat.category_name,
    value: recentBooks.filter((b) => b.category_id === cat.category_id).length + 1,
    fill: CHART_COLORS[i % CHART_COLORS.length],
  }));

  const borrowChart = [
    { name: "Available", value: stats.available_books },
    { name: "Borrowed", value: stats.borrowed_books },
    { name: "Overdue", value: stats.overdue_books },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Library overview and recent activity
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/borrow" className="inline-flex items-center gap-2">
              <ArrowRightLeft className="size-4" />
              Borrow Book
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/return" className="inline-flex items-center gap-2">
              <RotateCcw className="size-4" />
              Return Book
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const value = stats[stat.key];
          return (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <Icon className={`size-4 ${stat.color}`} />
                  </div>
                  <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Inventory Distribution</CardTitle>
            <CardDescription>Available vs borrowed vs overdue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={borrowChart}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip />
                  <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Popular Categories</CardTitle>
            <CardDescription>Books by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {categoryChart.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today&apos;s Borrowing</CardTitle>
              <CardDescription>Active and recent borrow records</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/borrow">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {activeBorrows.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No active borrows
              </p>
            ) : (
              <div className="space-y-3">
                {activeBorrows.slice(0, 5).map((record) => (
                  <div
                    key={record.borrow_id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">Borrow #{record.borrow_id.slice(0, 8)}</p>
                      <p className="text-xs text-muted-foreground">
                        Due {formatDate(record.due_date)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        record.status === "overdue" ? "destructive" : "warning"
                      }
                    >
                      {record.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentBorrows.slice(0, 5).map((record) => (
              <div key={record.borrow_id} className="text-sm">
                <p className="font-medium capitalize">{record.status}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(record.borrow_date)}
                </p>
              </div>
            ))}
            {recentBorrows.length === 0 && (
              <p className="text-sm text-muted-foreground">No recent activity</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recently Added Books</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/books">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {recentBooks.map((book) => (
                <Link
                  key={book.book_id}
                  href={`/books/${book.book_id}`}
                  className="flex gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent"
                >
                  <BookCover title={book.title} coverImage={book.cover_image} className="w-16 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{book.title}</p>
                    <p className="truncate text-sm text-muted-foreground">{book.author}</p>
                    <Badge variant="success" className="mt-2">
                      {book.available_quantity} available
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Members</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/members">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentMembers.map((member) => (
              <Link
                key={member.member_id}
                href={`/members/${member.member_id}`}
                className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-accent"
              >
                <div>
                  <p className="font-medium">{member.full_name}</p>
                  <p className="text-sm text-muted-foreground">{member.email}</p>
                </div>
                <Badge variant={member.active ? "success" : "secondary"}>
                  {member.membership_type}
                </Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
