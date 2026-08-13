"use client";

import type { BudgetFilter } from "@/types/course";
import { BUDGET_FILTER_OPTIONS } from "@/types/course";

interface BudgetFilterProps {
  selected: BudgetFilter;
  onChange: (value: BudgetFilter) => void;
}

export default function BudgetFilterBar({ selected, onChange }: BudgetFilterProps) {
  return (
    <div className="px-5 pb-3">
      <p className="mb-2 text-xs font-semibold text-gray-400 dark:text-gray-500">예산</p>
      <div className="flex flex-wrap gap-2">
        {BUDGET_FILTER_OPTIONS.map((option) => {
          const isActive = selected === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-gray-900 text-white shadow-sm dark:bg-gray-100 dark:text-gray-900"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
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
