import type { GoodPriceStoreItem } from "@/types/good-price-store";
import { getDistanceKm, type GeoPoint } from "@/lib/geo";
import { isVisitedStore } from "@/lib/visited-stores";

/** 스마트 방문 알림 감지 반경 (50m) */
export const CHECK_IN_RADIUS_KM = 0.05;

const DISMISS_STORAGE_KEY = "checkInDismissals";
/** 닫기(X) 후 같은 업소 알림 재표시까지 대기 시간 */
const DISMISS_DURATION_MS = 24 * 60 * 60 * 1000;

interface DismissalRecord {
  until: number;
}

type DismissalMap = Record<string, DismissalRecord>;

function readDismissals(): DismissalMap {
  if (typeof window === "undefined") return {};

  try {
    const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as DismissalMap;
  } catch {
    return {};
  }
}

function writeDismissals(map: DismissalMap) {
  localStorage.setItem(DISMISS_STORAGE_KEY, JSON.stringify(map));
}

export function isCheckInDismissed(storeId: string): boolean {
  const record = readDismissals()[storeId];
  if (!record) return false;
  if (Date.now() >= record.until) {
    const next = { ...readDismissals() };
    delete next[storeId];
    writeDismissals(next);
    return false;
  }
  return true;
}

export function dismissCheckInPrompt(storeId: string) {
  const map = readDismissals();
  map[storeId] = { until: Date.now() + DISMISS_DURATION_MS };
  writeDismissals(map);
}

export function findNearestCheckInStore(
  userLocation: GeoPoint,
  stores: GoodPriceStoreItem[],
  radiusKm: number = CHECK_IN_RADIUS_KM,
): GoodPriceStoreItem | null {
  let nearest: { store: GoodPriceStoreItem; distanceKm: number } | null = null;

  for (const store of stores) {
    if (!store.lat || !store.lng) continue;
    if (isVisitedStore(store.id)) continue;
    if (isCheckInDismissed(store.id)) continue;

    const distanceKm = getDistanceKm(userLocation, { lat: store.lat, lng: store.lng });
    if (distanceKm > radiusKm) continue;

    if (!nearest || distanceKm < nearest.distanceKm) {
      nearest = { store, distanceKm };
    }
  }

  return nearest?.store ?? null;
}
