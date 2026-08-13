import type { Place } from "@/types/course";
import type { KakaoPlace } from "@/types/kakao-place";

export function getMapSearchQuery(
  place: Pick<Place, "name" | "address">,
): string {
  const address = place.address?.trim();
  if (address) return address;
  return place.name.trim();
}

export function getNaverMapSearchUrl(query: string): string {
  return `https://map.naver.com/v5/search/${encodeURIComponent(query)}`;
}

export function getNaverMapPlaceUrl(place: Pick<Place, "name" | "address">): string {
  return getNaverMapSearchUrl(getMapSearchQuery(place));
}

export function getKakaoMapSearchUrl(query: string): string {
  return `https://map.kakao.com/link/search/${encodeURIComponent(query)}`;
}

export function getKakaoMapPlaceUrlFromCourse(
  place: Pick<Place, "name" | "address" | "lat" | "lng">,
): string {
  const query = getMapSearchQuery(place);

  if (place.lat && place.lng) {
    return `https://map.kakao.com/link/to/${encodeURIComponent(query)},${place.lat},${place.lng}`;
  }

  return getKakaoMapSearchUrl(query);
}

export function getKakaoMapPlaceUrl(place: Pick<KakaoPlace, "id" | "placeName" | "lat" | "lng">): string {
  if (place.id) {
    return `https://map.kakao.com/link/map/${place.id}`;
  }

  if (place.lat && place.lng) {
    return `https://map.kakao.com/link/map/${place.lat},${place.lng}`;
  }

  return getKakaoMapSearchUrl(place.placeName);
}
