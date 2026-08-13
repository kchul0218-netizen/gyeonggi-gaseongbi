import type { PlaceCategory } from "@/types/course";

export interface GoodPriceStoreRaw {
  [key: string]: unknown;
}

export interface GoodPriceStoreItem {
  id: string;
  name: string;
  menu: string;
  price: number;
  address: string;
  category: string;
  lat: number;
  lng: number;
  intro: string;
}

export interface GoodPriceStoresApiResponse {
  success: boolean;
  fallback?: boolean;
  region: string;
  regionLabel: string;
  count: number;
  stores: GoodPriceStoreItem[];
  courses?: import("@/types/course").Course[];
  message?: string;
}

export function mapStoreCategory(categoryText: string): PlaceCategory {
  const normalized = categoryText.toLowerCase();
  if (normalized.includes("카페") || normalized.includes("coffee")) return "cafe";
  if (normalized.includes("음식") || normalized.includes("식") || normalized.includes("한식")) {
    return "food";
  }
  return "food";
}
