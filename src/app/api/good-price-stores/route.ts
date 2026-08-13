import { NextResponse } from "next/server";
import {
  fetchGoodPriceStoresByRegion,
  getEncodedServiceKey,
  storesToCourses,
} from "@/lib/good-price-stores";
import { getCoursesByRegionSlug } from "@/lib/regions";
import { REGION_OPTIONS, getRegionBySlug } from "@/types/region";
import type { Course } from "@/types/course";

function getStaticFallbackCourses(slug: string): Course[] {
  return getCoursesByRegionSlug(slug).map((course) => ({
    ...course,
    dataSource: "static" as const,
  }));
}

function buildFallbackResponse(
  slug: string,
  regionLabel: string,
  message: string,
) {
  const courses = getStaticFallbackCourses(slug);

  console.error("[good-price-stores API] fallback → courses.json", message);

  return NextResponse.json({
    success: false,
    fallback: true,
    region: slug,
    regionLabel,
    count: 0,
    stores: [],
    courses,
    message,
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? searchParams.get("region") ?? "";

  if (slug === "all") {
    const serviceKey = getEncodedServiceKey();
    const staticCourses = REGION_OPTIONS.flatMap((region) =>
      getStaticFallbackCourses(region.slug),
    );

    if (!serviceKey) {
      return NextResponse.json({
        success: false,
        fallback: true,
        region: "all",
        regionLabel: "전체",
        count: 0,
        stores: [],
        courses: staticCourses,
        message: "API key not configured",
      });
    }

    try {
      const regionResults = await Promise.all(
        REGION_OPTIONS.map(async (region) => {
          const { stores } = await fetchGoodPriceStoresByRegion(region.slug);
          return { stores, regionName: region.name };
        }),
      );

      const apiCourses = regionResults.flatMap(({ stores, regionName }) =>
        storesToCourses(stores, regionName),
      );

      const allStores = regionResults.flatMap(({ stores }) => stores);
      const uniqueStores = Array.from(
        new Map(allStores.map((store) => [store.id, store])).values(),
      );

      return NextResponse.json({
        success: true,
        fallback: false,
        region: "all",
        regionLabel: "전체",
        count: uniqueStores.length,
        stores: uniqueStores,
        courses: apiCourses,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "API fetch failed";

      return NextResponse.json({
        success: false,
        fallback: true,
        region: "all",
        regionLabel: "전체",
        count: 0,
        stores: [],
        courses: staticCourses,
        message,
      });
    }
  }

  const region = getRegionBySlug(slug);
  if (!region) {
    return NextResponse.json(
      {
        success: false,
        fallback: false,
        region: slug,
        regionLabel: "",
        count: 0,
        stores: [],
        courses: [],
        message: "Invalid region slug",
      },
      { status: 400 },
    );
  }

  const serviceKey = getEncodedServiceKey();
  if (!serviceKey) {
    return buildFallbackResponse(slug, region.label, "API key not configured");
  }

  try {
    const { stores, regionLabel } = await fetchGoodPriceStoresByRegion(slug);
    const limitParam = searchParams.get("limit");
    const limit = limitParam
      ? Math.max(1, Math.min(50, Number(limitParam) || 5))
      : undefined;
    const responseStores = limit ? stores.slice(0, limit) : stores;
    const courses = storesToCourses(responseStores, region.name);

    return NextResponse.json({
      success: true,
      fallback: false,
      region: slug,
      regionLabel,
      count: stores.length,
      stores: responseStores,
      courses,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "API fetch failed";
    return buildFallbackResponse(slug, region.label, message);
  }
}
