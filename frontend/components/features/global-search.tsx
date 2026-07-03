"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, BookOpen, Users, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSearch } from "@/hooks/useSearch";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const { query, setQuery, results, loading, search, recentSearches, clearRecent } =
    useSearch();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) void search(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  const hasResults =
    results && (results.books.length > 0 || results.members.length > 0);

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent md:flex md:w-64"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="rounded border border-border bg-muted px-1.5 text-xs">⌘K</kbd>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[15vh] backdrop-blur-sm md:absolute md:inset-auto md:right-0 md:top-full md:mt-2 md:block md:bg-transparent md:p-0 md:pt-0 md:backdrop-blur-none">
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-xl">
            <div className="flex items-center gap-2 border-b border-border px-4">
              <Search className="size-4 text-muted-foreground" />
              <Input
                autoFocus
                placeholder="Search books, members..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="border-0 bg-transparent shadow-none focus-visible:ring-0"
              />
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {loading && (
                <p className="px-3 py-4 text-sm text-muted-foreground">Searching...</p>
              )}

              {!loading && !query && recentSearches.length > 0 && (
                <div className="p-2">
                  <div className="flex items-center justify-between px-2 py-1">
                    <p className="text-xs font-medium text-muted-foreground">Recent</p>
                    <button
                      onClick={clearRecent}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  </div>
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"
                    >
                      <Clock className="size-4 text-muted-foreground" />
                      {term}
                    </button>
                  ))}
                </div>
              )}

              {!loading && query && !hasResults && (
                <p className="px-3 py-4 text-sm text-muted-foreground">No results found</p>
              )}

              {results && results.books.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-1 text-xs font-medium text-muted-foreground">Books</p>
                  {results.books.map((book) => (
                    <Link
                      key={book.book_id}
                      href={`/books/${book.book_id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-accent"
                    >
                      <BookOpen className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{book.title}</p>
                        <p className="text-xs text-muted-foreground">{book.author}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {results && results.members.length > 0 && (
                <div className="p-2">
                  <p className="px-2 py-1 text-xs font-medium text-muted-foreground">Members</p>
                  {results.members.map((member) => (
                    <Link
                      key={member.member_id}
                      href={`/members/${member.member_id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-accent"
                    >
                      <Users className="size-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{member.full_name}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
