export type RegionName =
  | "수원"
  | "평택"
  | "가평"
  | "용인"
  | "양평"
  | "파주"
  | "포천"
  | "고양"
  | "화성"
  | "남양주"
  | "안양"
  | "광주";

export type RegionSlug =
  | "suwon"
  | "pyeongtaek"
  | "gapyeong"
  | "yongin"
  | "yangpyeong"
  | "paju"
  | "pocheon"
  | "goyang"
  | "hwaseong"
  | "namyangju"
  | "anyang"
  | "gwangju";

export interface RegionOption {
  slug: RegionSlug;
  name: RegionName;
  label: string;
  emoji: string;
}

/** 지역별 탐색 그리드 아이콘 */
export const regionIcons: Record<RegionName, string> = {
  수원: "🏯",
  평택: "🌸",
  가평: "⛰️",
  용인: "🎢",
  양평: "🏞️",
  파주: "📖",
  포천: "💎",
  고양: "🐈",
  화성: "🌊",
  남양주: "🌿",
  안양: "🎨",
  광주: "🏺",
};

export const DEFAULT_REGION_ICON = "📍";

export function getRegionIcon(name: string): string {
  return regionIcons[name as RegionName] ?? DEFAULT_REGION_ICON;
}

export const REGION_OPTIONS: RegionOption[] = [
  { slug: "suwon", name: "수원", label: "수원", emoji: getRegionIcon("수원") },
  { slug: "pyeongtaek", name: "평택", label: "평택", emoji: getRegionIcon("평택") },
  { slug: "gapyeong", name: "가평", label: "가평", emoji: getRegionIcon("가평") },
  { slug: "yongin", name: "용인", label: "용인", emoji: getRegionIcon("용인") },
  { slug: "yangpyeong", name: "양평", label: "양평", emoji: getRegionIcon("양평") },
  { slug: "paju", name: "파주", label: "파주", emoji: getRegionIcon("파주") },
  { slug: "pocheon", name: "포천", label: "포천", emoji: getRegionIcon("포천") },
  { slug: "goyang", name: "고양", label: "고양", emoji: getRegionIcon("고양") },
  { slug: "hwaseong", name: "화성", label: "화성", emoji: getRegionIcon("화성") },
  { slug: "namyangju", name: "남양주", label: "남양주", emoji: getRegionIcon("남양주") },
  { slug: "anyang", name: "안양", label: "안양", emoji: getRegionIcon("안양") },
  { slug: "gwangju", name: "광주", label: "광주", emoji: getRegionIcon("광주") },
];

export function getRegionBySlug(slug: string): RegionOption | undefined {
  return REGION_OPTIONS.find((region) => region.slug === slug);
}

export function getRegionSlugByName(name: RegionName): RegionSlug | undefined {
  return REGION_OPTIONS.find((region) => region.name === name)?.slug;
}

export function isRegionSlug(slug: string): slug is RegionSlug {
  return REGION_OPTIONS.some((region) => region.slug === slug);
}

export function isRegionName(name: string): name is RegionName {
  return REGION_OPTIONS.some((region) => region.name === name);
}
