"use client";

import type { ThemeFilter } from "@/types/course";
import { THEME_FILTER_OPTIONS } from "@/types/course";

interface ThemeFilterProps {
  selected: ThemeFilter;
  onChange: (value: ThemeFilter) => void;
}

export default function ThemeFilterBar({ selected, onChange }: ThemeFilterProps) {
  return (
    <div className="px-5 pb-4">
      <p className="mb-2 text-xs font-semibold text-gray-400 dark:text-gray-500">테마</p>
      <div className="flex flex-wrap gap-2">
        {THEME_FILTER_OPTIONS.map((option) => {
          const isActive = selected === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-blue-50 text-blue-600 ring-1 ring-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:ring-blue-500/40"
                  : "bg-white text-gray-500 ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-600 dark:hover:bg-gray-700"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
