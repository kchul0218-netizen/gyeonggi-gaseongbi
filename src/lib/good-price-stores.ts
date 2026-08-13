import type { Course } from "@/types/course";
import type { GoodPriceStoreItem, GoodPriceStoreRaw } from "@/types/good-price-store";
import { mapStoreCategory } from "@/types/good-price-store";
import type { RegionName } from "@/types/region";
import { getRegionBySlug } from "@/types/region";

const SWAGGER_DOCS_URL =
  "https://infuser.odcloud.kr/oas/docs?namespace=3045247/v1";
const ODCLOUD_API_ORIGIN = "https://api.odcloud.kr/api";

import { resolveCourseThumbnail } from "@/lib/course-images";

const REGION_ADDRESS_KEYWORDS: Record<RegionName, string[]> = {
  수원: ["수원"],
  평택: ["평택"],
  가평: ["가평"],
  용인: ["용인"],
  양평: ["양평"],
  파주: ["파주"],
  포천: ["포천"],
  고양: ["고양"],
  화성: ["화성"],
  남양주: ["남양주"],
  안양: ["안양"],
  광주: ["광주"],
};

let cachedLatestPath: string | null = null;

interface OdcloudSwaggerDoc {
  paths?: Record<string, unknown>;
}

/**
 * .env의 Encoding Key (이미 URL-encoded된 값) — query string에 그대로 붙임.
 * URLSearchParams / encodeURIComponent 사용 금지 (이중 인코딩 방지).
 */
export function getEncodedServiceKey(): string {
  return (
    process.env.GOOD_PRICE_API_KEY ??
    process.env.NEXT_PUBLIC_GOOD_PRICE_API_KEY ??
    ""
  ).trim();
}

/** Authorization: Infuser 헤더용 — Decoding Key (plain text) */
export function getDecodedServiceKeyForAuth(): string {
  const encoded = getEncodedServiceKey();
  if (!encoded) return "";

  try {
    return decodeURIComponent(encoded);
  } catch {
    return encoded;
  }
}

/** @deprecated use getEncodedServiceKey */
export function getServiceKeyFromEnv(): string {
  return getEncodedServiceKey();
}

/** Authorization 헤더용 */
export function getAuthorizationKey(): string {
  return getDecodedServiceKeyForAuth();
}

/** @deprecated use getDecodedServiceKeyForAuth */
export function getDecodedServiceKey(): string {
  return getDecodedServiceKeyForAuth();
}

/** @deprecated use getEncodedServiceKey */
export function getRawServiceKey(): string {
  return getEncodedServiceKey();
}

/** serviceKey query — pre-encoded 값을 재인코딩하지 않고 연결 */
function buildServiceKeyQueryParam(encodedServiceKey: string): string {
  return `serviceKey=${encodedServiceKey}`;
}

function buildOdcloudQueryString(
  params: Record<string, string | number>,
  encodedServiceKey: string,
): string {
  const parts = Object.entries(params).map(([key, value]) => `${key}=${value}`);
  parts.push(buildServiceKeyQueryParam(encodedServiceKey));
  return parts.join("&");
}

/** Swagger 명세에서 최신 UDDI path 자동 추출 */
export async function resolveLatestUddiPath(): Promise<string> {
  if (cachedLatestPath) return cachedLatestPath;

  const response = await fetch(SWAGGER_DOCS_URL);
  const swaggerText = await response.text();

  if (!response.ok) {
    throw new Error(`Swagger fetch failed HTTP ${response.status}: ${swaggerText.slice(0, 200)}`);
  }

  let swaggerData: OdcloudSwaggerDoc;
  try {
    swaggerData = JSON.parse(swaggerText) as OdcloudSwaggerDoc;
  } catch {
    throw new Error(`Swagger invalid JSON: ${swaggerText.slice(0, 200)}`);
  }

  const pathKeys = Object.keys(swaggerData.paths ?? {});
  if (pathKeys.length === 0) {
    throw new Error("Swagger paths not found");
  }

  const latestPath = pathKeys.pop();
  if (!latestPath) {
    throw new Error("Latest UDDI path could not be resolved");
  }

  cachedLatestPath = latestPath;

  return latestPath;
}

export async function buildGoodPriceStoreApiUrl(
  page = 1,
  perPage = 500,
): Promise<string> {
  const latestPath = await resolveLatestUddiPath();
  const encodedKey = getEncodedServiceKey();
  const query = buildOdcloudQueryString({ page, perPage }, encodedKey);
  return `${ODCLOUD_API_ORIGIN}${latestPath}?${query}`;
}

function pickString(record: GoodPriceStoreRaw, keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function pickNumber(record: GoodPriceStoreRaw, keys: string[]): number {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
      const parsed = Number(value.replace(/[^\d.-]/g, ""));
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
}

function extractPriceFromText(text: string): number {
  const match = text.match(/(\d[\d,]*)\s*원?/);
  if (!match) return 0;
  return Number(match[1].replace(/,/g, ""));
}

function normalizeStore(raw: GoodPriceStoreRaw, index: number): GoodPriceStoreItem | null {
  const name = pickString(raw, [
    "업소명",
    "BSSH_NM",
    "bsshNm",
    "sj",
    "goodshopNm",
    "storeNm",
    "bizNm",
  ]);
  if (!name) return null;

  const menu = pickString(raw, [
    "메뉴1",
    "대표품목",
    "대표_품목",
    "REPRSNT_PRDLST",
    "reprMenuNm",
    "goodshopInfo",
    "menuNm",
    "reprsntPrdlst",
  ]);

  const infoText = pickString(raw, [
    "goodshopInfo",
    "intrcn",
    "RM",
    "detailInfo",
    "비고",
    "상세정보",
  ]);

  const price =
    pickNumber(raw, ["가격1", "가격", "PC", "pc", "price", "reprMenuPrice", "menuPrice"]) ||
    extractPriceFromText(menu) ||
    extractPriceFromText(infoText);

  const sido = pickString(raw, ["시도", "시/도", "sidoNm", "sido", "ctpvNm", "시도명"]);
  const sigungu = pickString(raw, ["시군", "시/군/구", "sigunguNm", "sigungu", "signguNm", "시군구명"]);
  const streetAddress = pickString(raw, [
    "주소",
    "도로명주소",
    "도로명_주소",
    "주소(도로명 새주소 명기)",
    "RDNMADR",
    "rdnmAdr",
    "roadAddr",
    "adres",
    "addr",
    "address",
  ]);

  const address = [sido, sigungu, streetAddress].filter(Boolean).join(" ").trim();

  const category = pickString(raw, [
    "업종",
    "업소구분",
    "cn",
    "goodshopCdNm",
    "RM",
    "indutyNm",
    "category",
    "비고",
  ]);

  const lat = pickNumber(raw, ["lat", "latitude", "mapY", "ycoords", "ycord", "위도"]);
  const lng = pickNumber(raw, ["lng", "lot", "longitude", "mapX", "xcords", "xcord", "경도"]);

  const id =
    pickString(raw, ["goodshopId", "storeId", "id", "bsshId", "고유코드", "순번"]) ||
    `${name}-${address}`.replace(/\s+/g, "-").slice(0, 80) ||
    `store-${index}`;

  return {
    id: String(id),
    name,
    menu,
    price,
    address,
    category,
    lat,
    lng,
    intro: pickString(raw, ["intrcn", "goodshopInfo", "detailInfo", "소개"]),
  };
}

function extractOdcloudItems(payload: unknown): GoodPriceStoreRaw[] {
  if (!payload || typeof payload !== "object") return [];

  const data = (payload as { data?: unknown }).data;
  if (Array.isArray(data)) {
    return data.filter(
      (item): item is GoodPriceStoreRaw => typeof item === "object" && item !== null,
    );
  }

  return [];
}

function getOdcloudTotalCount(payload: unknown): number {
  if (!payload || typeof payload !== "object") return 0;
  const totalCount = (payload as { totalCount?: unknown }).totalCount;
  return typeof totalCount === "number" ? totalCount : Number(totalCount) || 0;
}

function getLocationText(raw: GoodPriceStoreRaw): string {
  const sido = pickString(raw, ["시도", "시/도", "sidoNm", "sido", "ctpvNm", "시도명"]);
  const sigungu = pickString(raw, ["시군", "시/군/구", "sigunguNm", "sigungu", "signguNm", "시군구명"]);
  const address = pickString(raw, [
    "주소",
    "도로명주소",
    "주소(도로명 새주소 명기)",
    "RDNMADR",
    "rdnmAdr",
    "roadAddr",
    "adres",
    "addr",
    "address",
  ]);

  return `${sido} ${sigungu} ${address}`.trim();
}

function isGyeonggiLocation(locationText: string): boolean {
  return locationText.includes("경기");
}

function matchesRegionRecord(raw: GoodPriceStoreRaw, regionName: RegionName): boolean {
  const locationText = getLocationText(raw);
  if (!isGyeonggiLocation(locationText)) return false;
  return REGION_ADDRESS_KEYWORDS[regionName].some((keyword) =>
    locationText.includes(keyword),
  );
}

function matchesRegionStore(store: GoodPriceStoreItem, regionName: RegionName): boolean {
  if (!isGyeonggiLocation(store.address)) return false;
  return REGION_ADDRESS_KEYWORDS[regionName].some((keyword) =>
    store.address.includes(keyword),
  );
}

export async function fetchStorePage(
  page: number,
  perPage: number,
): Promise<{ items: GoodPriceStoreRaw[]; totalCount: number }> {
  const encodedKey = getEncodedServiceKey();
  if (!encodedKey) {
    throw new Error("API key not configured");
  }

  const targetUrl = await buildGoodPriceStoreApiUrl(page, perPage);

  // 디버그: 이중 인코딩(%252F) 여부만 확인 (키 값 자체는 로그하지 않음)
  if (targetUrl.includes("%252F") || targetUrl.includes("%253D")) {
    console.warn("[ODCloud] serviceKey may be double-encoded in URL");
  }

  // Swagger: serviceKey(쿼리) 또는 Authorization(헤더) 중 하나 — 인코딩된 키는 쿼리에만 그대로 전달
  const response = await fetch(targetUrl, {
    cache: "no-store",
  });

  const bodyText = await response.text();

  if (!response.ok) {
    throw new Error(`ODCloud Good Price Store API HTTP ${response.status}: ${bodyText.slice(0, 200)}`);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(bodyText);
  } catch {
    throw new Error(`ODCloud Good Price Store API invalid JSON: ${bodyText.slice(0, 200)}`);
  }

  return {
    items: extractOdcloudItems(payload),
    totalCount: getOdcloudTotalCount(payload),
  };
}

export async function fetchGoodPriceStoresByRegion(
  regionSlug: string,
): Promise<{ stores: GoodPriceStoreItem[]; regionLabel: string }> {
  const region = getRegionBySlug(regionSlug);
  if (!region) {
    return { stores: [], regionLabel: "" };
  }

  const apiKey = getEncodedServiceKey();
  if (!apiKey) {
    throw new Error("API key not configured");
  }

  const rawItems: GoodPriceStoreRaw[] = [];
  const pageSize = 500;
  let page = 1;
  let totalCount = Infinity;

  while (page <= 20) {
    const { items, totalCount: reportedTotal } = await fetchStorePage(page, pageSize);
    totalCount = reportedTotal || items.length;

    if (items.length === 0) break;

    rawItems.push(...items.filter((item) => matchesRegionRecord(item, region.name)));

    if (page * pageSize >= totalCount || items.length < pageSize) break;
    page += 1;
  }

  const stores = rawItems
    .map((raw, index) => normalizeStore(raw, index))
    .filter((store): store is GoodPriceStoreItem => store !== null)
    .filter((store) => matchesRegionStore(store, region.name));

  const uniqueStores = Array.from(
    new Map(stores.map((store) => [store.id, store])).values(),
  );

  return { stores: uniqueStores, regionLabel: region.label };
}

export function goodPriceStoreToCourse(
  store: GoodPriceStoreItem,
  regionName: RegionName,
): Course {
  const category = mapStoreCategory(store.category);
  const menuLine =
    store.menu && store.price
      ? `${store.menu} · ${store.price.toLocaleString("ko-KR")}원`
      : store.menu || (store.price ? `${store.price.toLocaleString("ko-KR")}원` : "");

  const tipParts = ["행정안전부 지정 착한가격업소"];
  if (store.menu) tipParts.push(store.menu);
  if (store.price) tipParts.push(`${store.price.toLocaleString("ko-KR")}원`);

  return {
    id: `api-goodprice-${store.id}`,
    region: regionName,
    title: store.name,
    description: store.intro || menuLine || `${regionName} 착한가격업소`,
    budget: store.price || 0,
    duration: "1~2시간",
    thumbnail: resolveCourseThumbnail(undefined, regionName),
    themeTags: ["착한가격업소"],
    dataSource: "api",
    places: [
      {
        step: 1,
        name: store.name,
        category,
        cost: store.price,
        tip: tipParts.join(" · "),
        lat: store.lat || 37.4138,
        lng: store.lng || 127.5183,
        address: store.address || undefined,
      },
    ],
  };
}

export function storesToCourses(
  stores: GoodPriceStoreItem[],
  regionName: RegionName,
): Course[] {
  return stores.map((store) => goodPriceStoreToCourse(store, regionName));
}
