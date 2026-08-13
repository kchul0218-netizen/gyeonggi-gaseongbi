import type { RegionName } from "@/types/region";
import { REGION_PHOTO_FALLBACK, REGION_PHOTOS } from "@/lib/region-photos";

export const COURSE_IMAGE_FALLBACK = REGION_PHOTO_FALLBACK;

/** 지역별 기본 썸네일 (URL 누락·깨짐 대비) — courses.json과 동일 URL 유지 */
export const REGION_DEFAULT_THUMBNAILS: Partial<Record<RegionName, string>> =
  REGION_PHOTOS;

export function resolveCourseThumbnail(
  thumbnail: string | undefined,
  region?: string,
): string {
  const trimmed = thumbnail?.trim();
  if (trimmed) return trimmed;

  if (region && region in REGION_DEFAULT_THUMBNAILS) {
    return REGION_DEFAULT_THUMBNAILS[region as RegionName] ?? COURSE_IMAGE_FALLBACK;
  }

  return COURSE_IMAGE_FALLBACK;
}
