import type { Course } from "@/types/course";
import type { GoodPriceStoreItem } from "@/types/good-price-store";
import { REGION_OPTIONS, type RegionOption } from "@/types/region";

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/^#/, "");
}

export function courseMatchesHomeSearch(course: Course, query: string): boolean {
  const normalized = normalizeQuery(query);
  if (!normalized) return true;

  const placeText = course.places
    .map((place) => `${place.name} ${place.tip} ${place.address ?? ""}`)
    .join(" ");

  const searchText = [
    course.title,
    course.region,
    course.description,
    placeText,
    ...course.themeTags,
  ]
    .join(" ")
    .toLowerCase();

  return searchText.includes(normalized);
}

export function filterCoursesByHomeSearch(courses: Course[], query: string): Course[] {
  return courses.filter((course) => courseMatchesHomeSearch(course, query));
}

export function storeMatchesHomeSearch(store: GoodPriceStoreItem, query: string): boolean {
  const normalized = normalizeQuery(query);
  if (!normalized) return true;

  const searchText = [
    store.name,
    store.address,
    store.menu,
    store.category,
    store.intro,
  ]
    .join(" ")
    .toLowerCase();

  return searchText.includes(normalized);
}

export function filterStoresByHomeSearch(
  stores: GoodPriceStoreItem[],
  query: string,
): GoodPriceStoreItem[] {
  return stores.filter((store) => storeMatchesHomeSearch(store, query));
}

export function regionMatchesHomeSearch(region: RegionOption, query: string): boolean {
  const normalized = normalizeQuery(query);
  if (!normalized) return true;

  const searchText = [region.name, region.label, region.slug].join(" ").toLowerCase();
  return searchText.includes(normalized);
}

export function filterRegionsByHomeSearch(query: string): RegionOption[] {
  return REGION_OPTIONS.filter((region) => regionMatchesHomeSearch(region, query));
}

export const HOME_STORE_PAGE_SIZE = 5;
