import {
  getKakaoMapPlaceUrlFromCourse,
  getMapSearchQuery,
} from "@/lib/map-links";
import type { Place } from "@/types/course";

/** @deprecated use getKakaoMapPlaceUrlFromCourse */
export function getKakaoDirectionsUrl(
  place: Pick<Place, "name" | "address" | "lat" | "lng">,
): string {
  return getKakaoMapPlaceUrlFromCourse(place);
}

export { getMapSearchQuery, getKakaoMapPlaceUrlFromCourse };
