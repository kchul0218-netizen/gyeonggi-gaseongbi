"use client";

import { useMemo, useState } from "react";
import BudgetFilterBar from "@/components/BudgetFilter";
import CourseCard from "@/components/CourseCard";
import ThemeFilterBar from "@/components/ThemeFilter";
import { filterCourses } from "@/lib/courses";
import type { BudgetFilter, ThemeFilter } from "@/types/course";

export default function CourseFeed() {
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>("all");
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>("all");

  const filteredCourses = useMemo(
    () => filterCourses(budgetFilter, themeFilter),
    [budgetFilter, themeFilter],
  );

  return (
    <>
      <BudgetFilterBar selected={budgetFilter} onChange={setBudgetFilter} />
      <ThemeFilterBar selected={themeFilter} onChange={setThemeFilter} />

      <section className="flex flex-col gap-4 px-5 pt-2 pb-4">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))
        ) : (
          <div className="rounded-2xl bg-gray-50 px-6 py-12 text-center dark:bg-gray-800 dark:ring-1 dark:ring-gray-700">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              조건에 맞는 코스가 없어요
            </p>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              다른 예산 또는 테마를 선택해보세요.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
