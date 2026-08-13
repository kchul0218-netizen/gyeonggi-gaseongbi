import { NextResponse } from "next/server";
import { geocodeKakaoKeyword } from "@/lib/kakao-local-search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query =
    searchParams.get("query") ??
    searchParams.get("q") ??
    searchParams.get("keyword") ??
    "";

  if (!query.trim()) {
    return NextResponse.json({
      success: false,
      query: "",
      message: "query parameter is required",
    });
  }

  const result = await geocodeKakaoKeyword(query);

  return NextResponse.json(result);
}
