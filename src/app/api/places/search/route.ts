import { NextResponse } from "next/server";
import { searchKakaoPlaces } from "@/lib/kakao-local-search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("q") ?? searchParams.get("query") ?? "";
  const region = searchParams.get("region") ?? searchParams.get("regionLabel") ?? "";

  if (!keyword.trim()) {
    return NextResponse.json({
      success: true,
      query: "",
      places: [],
    });
  }

  try {
    const result = await searchKakaoPlaces(region, keyword);

    return NextResponse.json({
      success: result.success,
      query: result.query,
      places: result.places,
      message: result.message,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Place search failed";

    return NextResponse.json({
      success: false,
      query: keyword,
      places: [],
      message,
    });
  }
}
