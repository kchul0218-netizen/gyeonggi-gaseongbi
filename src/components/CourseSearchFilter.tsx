"use client";

import { Search, X } from "lucide-react";

interface CourseSearchFilterProps {
  query: string;
  regionLabel: string;
  onQueryChange: (value: string) => void;
  onReset: () => void;
  appResultCount: number;
  appTotalCount: number;
  kakaoResultCount: number;
  isKakaoLoading?: boolean;
}

export default function CourseSearchFilter({
  query,
  regionLabel,
  onQueryChange,
  onReset,
  appResultCount,
  appTotalCount,
  kakaoResultCount,
  isKakaoLoading = false,
}: CourseSearchFilterProps) {
  const hasQuery = query.trim().length > 0;

  return (
    <div className="border-b border-gray-100 bg-white px-5 py-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={`${regionLabel} 가게·코스·주소 검색`}
          className="w-full rounded-2xl bg-gray-100 py-3 pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 outline-none ring-1 ring-transparent transition focus:bg-white focus:ring-blue-200 dark:bg-gray-800 dark:text-gray-100 dark:focus:bg-gray-800 dark:focus:ring-blue-500/40"
          aria-label={`${regionLabel} 코스 및 장소 검색`}
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
            aria-label="검색어 지우기"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {hasQuery && (
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>
              앱 추천 {appResultCount}개 / {regionLabel} {appTotalCount}개
              {" · "}
              {isKakaoLoading
                ? "카카오 장소 검색 중..."
                : `카카오 장소 ${kakaoResultCount}개`}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              초기화
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
