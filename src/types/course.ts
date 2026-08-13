export type PlaceCategory = "food" | "spot" | "cafe";

export interface Place {
  step: number;
  name: string;
  category: PlaceCategory;
  cost: number;
  tip: string;
  /** 도로명/지번 주소 — 지도 검색 query 보완용 */
  address?: string;
  /** 카카오 키워드 검색 API로 좌표 자동 보정 시 사용할 query */
  mapQuery?: string;
  lat: number;
  lng: number;
}

export interface Course {
  id: string;
  region: string;
  title: string;
  description: string;
  budget: number;
  duration: string;
  thumbnail: string;
  themeTags: ThemeTag[];
  places: Place[];
  /** static: courses.json · api: 행정안전부 착한가격업소 API */
  dataSource?: "static" | "api";
}

/** Budget chip values shown on the homepage filter */
export type BudgetFilter = "all" | "10k" | "30k" | "50k";

/** Theme hashtag values shown on the homepage filter */
export type ThemeTag = "착한가격업소" | "무료관광" | "혼밥추천";

export type ThemeFilter = "all" | ThemeTag;

/** Place category filter chips on region course list */
export type CategoryFilter = "all" | PlaceCategory;

export interface CategoryFilterOption {
  value: CategoryFilter;
  label: string;
}

export const CATEGORY_FILTER_OPTIONS: CategoryFilterOption[] = [
  { value: "all", label: "전체" },
  { value: "food", label: "맛집/음식" },
  { value: "cafe", label: "카페" },
  { value: "spot", label: "관광지/명소" },
];

export interface BudgetFilterOption {
  value: BudgetFilter;
  label: string;
  min?: number;
  max?: number;
}

export interface ThemeFilterOption {
  value: ThemeFilter;
  label: string;
}

export const BUDGET_FILTER_OPTIONS: BudgetFilterOption[] = [
  { value: "all", label: "전체" },
  { value: "10k", label: "1만 원대", min: 10_000, max: 19_999 },
  { value: "30k", label: "3만 원대", min: 30_000, max: 39_999 },
  { value: "50k", label: "5만 원대", min: 50_000, max: 59_999 },
];

export const THEME_FILTER_OPTIONS: ThemeFilterOption[] = [
  { value: "all", label: "#전체" },
  { value: "착한가격업소", label: "#착한가격업소" },
  { value: "무료관광", label: "#무료관광" },
  { value: "혼밥추천", label: "#혼밥추천" },
];
