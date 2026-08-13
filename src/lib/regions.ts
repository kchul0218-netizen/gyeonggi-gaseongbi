import { getCoursesByRegionName as getCoursesByRegion } from "@/lib/courses";
import { getRegionBySlug } from "@/types/region";

export function getCoursesByRegionSlug(slug: string) {
  const region = getRegionBySlug(slug);
  if (!region) return [];
  return getCoursesByRegion(region.name);
}
