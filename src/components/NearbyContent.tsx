"use client";

import { MapPin, Navigation } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import GoodPriceStoreCard from "@/components/GoodPriceStoreCard";
import GoodPriceStoreListSkeleton from "@/components/GoodPriceStoreListSkeleton";
import { PAGE_BOTTOM_CLASS } from "@/components/BottomNav";
import { useAllGoodPriceStores } from "@/hooks/useAllGoodPriceStores";
import { formatDistanceKm, getDistanceKm, type GeoPoint } from "@/lib/geo";
import type { GoodPriceStoreItem } from "@/types/good-price-store";

interface StoreWithDistance extends GoodPriceStoreItem {
  distanceKm: number;
}

export default function NearbyContent() {
  const { stores, isLoading, error } = useAllGoodPriceStores();
  const [userLocation, setUserLocation] = useState<GeoPoint | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("이 기기에서는 위치 정보를 사용할 수 없어요.");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationError(null);
        setIsLocating(false);
      },
      () => {
        setLocationError("위치 권한을 허용하면 가까운 업소를 보여드려요.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const nearbyStores = useMemo((): StoreWithDistance[] => {
    if (!userLocation) return [];

    return stores
      .filter((store) => store.lat !== 0 && store.lng !== 0)
      .map((store) => ({
        ...store,
        distanceKm: getDistanceKm(userLocation, { lat: store.lat, lng: store.lng }),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 20);
  }, [stores, userLocation]);

  const handleRetryLocation = () => {
    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationError(null);
        setIsLocating(false);
      },
      () => {
        setLocationError("위치 권한을 허용하면 가까운 업소를 보여드려요.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className={PAGE_BOTTOM_CLASS}>
      <header className="bg-white px-5 pb-4 pt-6 dark:bg-gray-900">
        <div className="mb-2 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-blue-500" />
          <span className="text-xs font-semibold tracking-wide text-blue-500">내 주변</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">가까운 착한가격업소</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          현재 위치에서 가까운 순으로 착한가격업소를 추천해요.
        </p>
      </header>

      <section className="px-5 pb-6">
        {isLocating && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
            <Navigation className="h-4 w-4 animate-pulse" />
            현재 위치를 확인하고 있어요…
          </div>
        )}

        {locationError && (
          <div className="mb-4 rounded-2xl bg-gray-50 px-4 py-4 text-center dark:bg-gray-800 dark:ring-1 dark:ring-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-300">{locationError}</p>
            <button
              type="button"
              onClick={handleRetryLocation}
              className="mt-3 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-800"
            >
              위치 다시 불러오기
            </button>
          </div>
        )}

        {isLoading && <GoodPriceStoreListSkeleton count={5} />}

        {!isLoading && error && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            착한가격업소를 불러오지 못했어요.
          </p>
        )}

        {!isLoading && !error && userLocation && nearbyStores.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            주변에 표시할 착한가격업소가 없어요.
          </p>
        )}

        {!isLoading && !error && userLocation && nearbyStores.length > 0 && (
          <>
            <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
              가까운 순 · {nearbyStores.length}곳
            </p>
            <ul className="space-y-3">
              {nearbyStores.map((store) => (
                <li key={store.id}>
                  <div className="space-y-1">
                    <p className="px-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {formatDistanceKm(store.distanceKm)}
                    </p>
                    <GoodPriceStoreCard store={store} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
