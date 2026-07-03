"use client";

import { useCallback, useEffect, useState } from "react";
import { searchService, type SearchResults } from "@/services/search.service";

const RECENT_SEARCHES_KEY = "library-recent-searches";

export function useSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (stored) {
      setRecentSearches(JSON.parse(stored) as string[]);
    }
  }, []);

  const saveRecentSearch = (term: string) => {
    const updated = [term, ...recentSearches.filter((s) => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const search = useCallback(async (term: string) => {
    const trimmed = term.trim();
    setQuery(trimmed);
    if (!trimmed) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const data = await searchService.globalSearch(trimmed);
      setResults(data);
      saveRecentSearch(trimmed);
    } finally {
      setLoading(false);
    }
  }, [recentSearches]);

  const clearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  return {
    query,
    setQuery,
    results,
    loading,
    search,
    recentSearches,
    clearRecent,
  };
}
