import coursesData from "@/data/courses.json";
import type {
  BudgetFilter,
  Course,
  ThemeFilter,
} from "@/types/course";
import { BUDGET_FILTER_OPTIONS } from "@/types/course";

const courses = coursesData as Course[];

/** Load all courses from JSON — append new regions in courses.json without code changes */
export function getAllCourses(): Course[] {
  return courses;
}

export function getCourseById(id: string): Course | undefined {
  return courses.find((course) => course.id === id);
}

export function getCoursesByIds(ids: string[]): Course[] {
  return ids
    .map((id) => getCourseById(id))
    .filter((course): course is Course => course !== undefined);
}

export function getAllRegions(): string[] {
  return [...new Set(courses.map((course) => course.region))];
}

export function filterCourses(
  budgetFilter: BudgetFilter,
  themeFilter: ThemeFilter,
): Course[] {
  return courses.filter((course) => {
    const matchesBudget = matchesBudgetFilter(course.budget, budgetFilter);
    const matchesTheme = matchesThemeFilter(course, themeFilter);
    return matchesBudget && matchesTheme;
  });
}

function matchesBudgetFilter(budget: number, filter: BudgetFilter): boolean {
  if (filter === "all") return true;

  const option = BUDGET_FILTER_OPTIONS.find((item) => item.value === filter);
  if (!option?.min || !option.max) return true;

  return budget >= option.min && budget <= option.max;
}

function matchesThemeFilter(course: Course, filter: ThemeFilter): boolean {
  if (filter === "all") return true;
  return course.themeTags.includes(filter);
}

export function getCoursesByRegionName(regionName: string): Course[] {
  return getAllCourses().filter((course) => course.region === regionName);
}

export function formatBudget(amount: number): string {
  if (amount >= 10_000) {
    const man = Math.floor(amount / 10_000);
    const remainder = amount % 10_000;
    if (remainder === 0) return `${man}만 원`;
    return `${man}만 ${remainder.toLocaleString("ko-KR")}원`;
  }
  return `${amount.toLocaleString("ko-KR")}원`;
}

export function getCategoryLabel(category: Course["places"][number]["category"]): string {
  const labels = {
    food: "맛집",
    spot: "관광지",
    cafe: "카페",
  } as const;
  return labels[category];
}
