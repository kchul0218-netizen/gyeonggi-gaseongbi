const STORAGE_KEY = "visitedStores";

export const VISITED_STORES_CHANGED_EVENT = "gyeonggi-visited-stores-changed";

function dispatchVisitedStoresChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(VISITED_STORES_CHANGED_EVENT));
}

export function getVisitedStoreIds(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function isVisitedStore(storeId: string): boolean {
  return getVisitedStoreIds().includes(storeId);
}

export function markVisitedStore(storeId: string): void {
  if (isVisitedStore(storeId)) return;

  const ids = getVisitedStoreIds();
  ids.push(storeId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  dispatchVisitedStoresChanged();
}

export function toggleVisitedStore(storeId: string): boolean {
  const ids = getVisitedStoreIds();
  const index = ids.indexOf(storeId);

  if (index >= 0) {
    ids.splice(index, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    dispatchVisitedStoresChanged();
    return false;
  }

  ids.push(storeId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  dispatchVisitedStoresChanged();
  return true;
}

export function extractStoreIdFromCourseId(courseId: string): string | null {
  if (!courseId.startsWith("api-goodprice-")) return null;
  return courseId.slice("api-goodprice-".length);
}

export function clearAllVisitedStores(): void {
  localStorage.removeItem(STORAGE_KEY);
  dispatchVisitedStoresChanged();
}
