import type { Course } from "@/types/course";

function getCourseSearchText(course: Course): string {
  const placeText = course.places
    .map((place) => `${place.name} ${place.tip}`)
    .join(" ");

  return [
    course.title,
    course.description,
    course.region,
    placeText,
    ...course.places.map((place) => place.address ?? ""),
    ...course.themeTags,
  ]
    .join(" ")
    .toLowerCase();
}

export function courseMatchesSearch(course: Course, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return getCourseSearchText(course).includes(normalized);
}

export function filterCoursesBySearch(courses: Course[], query: string): Course[] {
  return courses.filter((course) => courseMatchesSearch(course, query));
}
