import type { GoodPriceStoreItem } from "@/types/good-price-store";

const COURSE_STORAGE_KEY = "gyeonggi-travel-favorites";
const STORE_STORAGE_KEY = "favoriteStores";

export const FAVORITES_CHANGED_EVENT = "gyeonggi-favorites-changed";

function dispatchFavoritesChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(FAVORITES_CHANGED_EVENT));
}

export function getFavoriteCourseIds(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(COURSE_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function isFavoriteCourse(courseId: string): boolean {
  return getFavoriteCourseIds().includes(courseId);
}

export function toggleFavoriteCourse(courseId: string): boolean {
  const ids = getFavoriteCourseIds();
  const index = ids.indexOf(courseId);

  if (index >= 0) {
    ids.splice(index, 1);
    localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(ids));
    dispatchFavoritesChanged();
    return false;
  }

  ids.push(courseId);
  localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(ids));
  dispatchFavoritesChanged();
  return true;
}

function isGoodPriceStoreItem(value: unknown): value is GoodPriceStoreItem {
  if (!value || typeof value !== "object") return false;
  const store = value as GoodPriceStoreItem;
  return typeof store.id === "string" && typeof store.name === "string";
}

export function getFavoriteStores(): GoodPriceStoreItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isGoodPriceStoreItem);
  } catch {
    return [];
  }
}

export function isFavoriteStore(storeId: string): boolean {
  return getFavoriteStores().some((store) => store.id === storeId);
}

export function toggleFavoriteStore(store: GoodPriceStoreItem): boolean {
  const stores = getFavoriteStores();
  const index = stores.findIndex((item) => item.id === store.id);

  if (index >= 0) {
    stores.splice(index, 1);
    localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(stores));
    dispatchFavoritesChanged();
    return false;
  }

  stores.push(store);
  localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(stores));
  dispatchFavoritesChanged();
  return true;
}

export function clearAllFavorites(): void {
  localStorage.removeItem(COURSE_STORAGE_KEY);
  localStorage.removeItem(STORE_STORAGE_KEY);
  dispatchFavoritesChanged();
}
