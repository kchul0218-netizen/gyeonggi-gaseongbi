"use client";

import { Search, X } from "lucide-react";

interface HomeSearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export default function HomeSearchBar({ query, onQueryChange }: HomeSearchBarProps) {
  return (
    <div className="sticky top-0 z-20 border-b border-gray-100 bg-white px-5 pb-4 pt-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="지역, 식당, 메뉴를 검색해보세요"
          className="w-full rounded-2xl bg-gray-50 py-4 pl-12 pr-12 text-sm font-medium text-gray-900 placeholder:text-gray-400 outline-none ring-1 ring-gray-100 transition focus:bg-white focus:ring-2 focus:ring-blue-200 dark:bg-gray-800 dark:text-gray-100 dark:ring-gray-700 dark:focus:bg-gray-800 dark:focus:ring-blue-500/40"
          aria-label="통합 검색"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            aria-label="검색어 지우기"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
