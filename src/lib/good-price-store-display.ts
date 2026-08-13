import type { GoodPriceStoreItem } from "@/types/good-price-store";

function isBlank(value: string | null | undefined): boolean {
  if (value == null) return true;
  const trimmed = value.trim();
  return trimmed === "" || trimmed.toLowerCase() === "null";
}

export function hasStoreMenu(menu: string | null | undefined): boolean {
  return !isBlank(menu);
}

export function hasStorePrice(price: number | null | undefined): boolean {
  return typeof price === "number" && Number.isFinite(price) && price > 0;
}

export function hasStoreAddress(address: string | null | undefined): boolean {
  return !isBlank(address);
}

export function hasStoreCategory(category: string | null | undefined): boolean {
  return !isBlank(category);
}

export function formatStorePrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}

export function formatMenuPriceLine(store: Pick<GoodPriceStoreItem, "menu" | "price">): string | null {
  const hasMenu = hasStoreMenu(store.menu);
  const hasPrice = hasStorePrice(store.price);

  if (hasMenu && hasPrice) {
    return `${store.menu.trim()} · ${formatStorePrice(store.price)}`;
  }
  if (hasMenu) return store.menu.trim();
  if (hasPrice) return formatStorePrice(store.price);
  return null;
}

export function getCategoryBadgeClass(category: string): string {
  const text = category.trim();
  if (text.includes("한식") || text.includes("중식") || text.includes("일식") || text.includes("양식")) {
    return "bg-orange-50 text-orange-700 ring-orange-100";
  }
  if (text.includes("카페") || text.includes("커피")) {
    return "bg-amber-50 text-amber-800 ring-amber-100";
  }
  if (text.includes("미용") || text.includes("이미용") || text.includes("세탁")) {
    return "bg-violet-50 text-violet-700 ring-violet-100";
  }
  return "bg-gray-100 text-gray-600 ring-gray-200";
}
