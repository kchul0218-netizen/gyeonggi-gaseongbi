import type {
  KakaoGeocodeResult,
  KakaoPlace,
  KakaoPlaceSearchResponse,
} from "@/types/kakao-place";

interface KakaoLocalDocument {
  id?: string;
  place_name?: string;
  category_name?: string;
  address_name?: string;
  road_address_name?: string;
  phone?: string;
  x?: string;
  y?: string;
  place_url?: string;
}

interface KakaoLocalSearchPayload {
  documents?: KakaoLocalDocument[];
  meta?: {
    total_count?: number;
    pageable_count?: number;
    is_end?: boolean;
  };
}

const KAKAO_KEYWORD_SEARCH_URL =
  "https://dapi.kakao.com/v2/local/search/keyword.json";

export function getKakaoRestApiKey(): string {
  return (
    process.env.KAKAO_REST_API_KEY ??
    process.env.NEXT_PUBLIC_KAKAO_APP_KEY ??
    process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ??
    ""
  );
}

export function buildRegionSearchQuery(regionLabel: string, keyword: string): string {
  const trimmedKeyword = keyword.trim();
  const trimmedRegion = regionLabel.trim();

  if (!trimmedKeyword) return "";
  if (!trimmedRegion) return trimmedKeyword;

  if (trimmedKeyword.includes(trimmedRegion)) {
    return trimmedKeyword;
  }

  return `${trimmedRegion} ${trimmedKeyword}`;
}

async function fetchKakaoKeywordSearch(
  query: string,
  size = 15,
): Promise<{ payload: KakaoLocalSearchPayload | null; error?: string }> {
  const apiKey = getKakaoRestApiKey();
  if (!apiKey) {
    return { payload: null, error: "Kakao REST API key not configured" };
  }

  const url = new URL(KAKAO_KEYWORD_SEARCH_URL);
  url.searchParams.set("query", query);
  url.searchParams.set("size", String(size));

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `KakaoAK ${apiKey}`,
    },
    next: { revalidate: 0 },
  });

  const bodyText = await response.text();

  if (!response.ok) {
    console.error("[KakaoLocalSearch] HTTP", response.status, bodyText.slice(0, 200));
    return { payload: null, error: `Kakao API error (${response.status})` };
  }

  try {
    return { payload: JSON.parse(bodyText) as KakaoLocalSearchPayload };
  } catch {
    return { payload: null, error: "Invalid Kakao API response" };
  }
}

function parseKakaoDocument(doc: KakaoLocalDocument): KakaoPlace | null {
  const id = doc.id?.trim();
  const placeName = doc.place_name?.trim();

  if (!id || !placeName) return null;

  const lng = Number(doc.x);
  const lat = Number(doc.y);

  return {
    id,
    placeName,
    categoryName: doc.category_name?.trim() ?? "",
    addressName: doc.address_name?.trim() ?? "",
    roadAddressName: doc.road_address_name?.trim() ?? "",
    phone: doc.phone?.trim() ?? "",
    lat: Number.isFinite(lat) ? lat : 0,
    lng: Number.isFinite(lng) ? lng : 0,
    placeUrl: doc.place_url?.trim() ?? "",
  };
}

function parseGeocodeDocument(
  query: string,
  doc: KakaoLocalDocument | undefined,
): KakaoGeocodeResult | null {
  if (!doc?.x || !doc?.y) return null;

  const lat = parseFloat(doc.y);
  const lng = parseFloat(doc.x);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return {
    query,
    lat,
    lng,
    placeName: doc.place_name?.trim() ?? query,
    addressName: doc.address_name?.trim() ?? "",
    roadAddressName: doc.road_address_name?.trim() ?? "",
    kakaoPlaceId: doc.id?.trim() ?? "",
    success: true,
  };
}

/** 카카오 키워드 검색 API — 첫 번째 결과에서 좌표 자동 추출 */
export async function geocodeKakaoKeyword(
  query: string,
): Promise<KakaoGeocodeResult> {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return {
      query: "",
      lat: 0,
      lng: 0,
      placeName: "",
      addressName: "",
      roadAddressName: "",
      kakaoPlaceId: "",
      success: false,
      message: "Query is empty",
    };
  }

  const { payload, error } = await fetchKakaoKeywordSearch(trimmedQuery, 1);
  const firstResult = parseGeocodeDocument(trimmedQuery, payload?.documents?.[0]);

  if (firstResult) {
    console.log("[KakaoGeocode]", trimmedQuery, "→", firstResult.lat, firstResult.lng);
    return firstResult;
  }

  return {
    query: trimmedQuery,
    lat: 0,
    lng: 0,
    placeName: "",
    addressName: "",
    roadAddressName: "",
    kakaoPlaceId: "",
    success: false,
    message: error ?? "No geocode results",
  };
}

export async function searchKakaoPlaces(
  regionLabel: string,
  keyword: string,
): Promise<KakaoPlaceSearchResponse> {
  const query = buildRegionSearchQuery(regionLabel, keyword);

  if (!query) {
    return { places: [], query: "", success: true };
  }

  const { payload, error } = await fetchKakaoKeywordSearch(query, 15);

  if (!payload) {
    return {
      places: [],
      query,
      success: false,
      message: error ?? "Kakao search failed",
    };
  }

  const places = (payload.documents ?? [])
    .map(parseKakaoDocument)
    .filter((place): place is KakaoPlace => place !== null);

  return {
    places,
    query,
    success: true,
  };
}
