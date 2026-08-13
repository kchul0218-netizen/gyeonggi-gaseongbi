"use client";

import { ChevronRight, MapPin, Tag } from "lucide-react";
import { useEffect, useState } from "react";
import {
  formatMenuPriceLine,
  getCategoryBadgeClass,
  hasStoreAddress,
  hasStoreCategory,
} from "@/lib/good-price-store-display";
import { FAVORITES_CHANGED_EVENT, isFavoriteStore, toggleFavoriteStore } from "@/lib/favorites";
import { getKakaoMapPlaceUrlFromCourse } from "@/lib/map-links";
import {
  isVisitedStore,
  toggleVisitedStore,
  VISITED_STORES_CHANGED_EVENT,
} from "@/lib/visited-stores";
import type { GoodPriceStoreItem } from "@/types/good-price-store";

interface GoodPriceStoreCardProps {
  store: GoodPriceStoreItem;
}

export default function GoodPriceStoreCard({ store }: GoodPriceStoreCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isVisited, setIsVisited] = useState(false);
  const menuPriceLine = formatMenuPriceLine(store);
  const mapUrl = getKakaoMapPlaceUrlFromCourse({
    name: store.name,
    address: store.address,
    lat: store.lat,
    lng: store.lng,
  });

  useEffect(() => {
    setIsFavorite(isFavoriteStore(store.id));
    setIsVisited(isVisitedStore(store.id));
  }, [store.id]);

  useEffect(() => {
    const syncState = () => {
      setIsFavorite(isFavoriteStore(store.id));
      setIsVisited(isVisitedStore(store.id));
    };
    window.addEventListener(FAVORITES_CHANGED_EVENT, syncState);
    window.addEventListener(VISITED_STORES_CHANGED_EVENT, syncState);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, syncState);
      window.removeEventListener(VISITED_STORES_CHANGED_EVENT, syncState);
    };
  }, [store.id]);

  const handleToggleFavorite = () => {
    const next = toggleFavoriteStore(store);
    setIsFavorite(next);
  };

  const handleToggleVisited = () => {
    const next = toggleVisitedStore(store.id);
    setIsVisited(next);
  };

  return (
    <article
      className={`relative overflow-hidden rounded-2xl p-4 pr-[4.75rem] shadow-sm ring-1 transition-shadow hover:shadow-md ${
        isVisited
          ? "bg-gray-50 ring-gray-200/80 dark:bg-gray-800/80 dark:ring-gray-600"
          : "bg-white ring-gray-100 dark:bg-gray-800 dark:ring-gray-700"
      }`}
    >
      <div className="absolute right-3 top-3 flex items-center gap-0.5">
        <button
          type="button"
          onClick={handleToggleVisited}
          className={`flex h-8 w-8 items-center justify-center rounded-full text-lg transition-transform active:scale-95 ${
            isVisited ? "bg-red-50 ring-1 ring-red-200 dark:bg-red-500/20 dark:ring-red-500/40" : ""
          }`}
          aria-label={isVisited ? "방문 완료 해제" : "방문 완료 인증"}
          aria-pressed={isVisited}
        >
          {isVisited ? "💮" : "👣"}
        </button>
        <button
          type="button"
          onClick={handleToggleFavorite}
          className="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-transform active:scale-95"
          aria-label={isFavorite ? "찜 해제" : "찜하기"}
          aria-pressed={isFavorite}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="mb-2 flex flex-wrap items-start gap-2">
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`group/title inline-flex min-w-0 max-w-full flex-1 items-center gap-0.5 leading-snug transition-colors hover:underline hover:underline-offset-2 ${
            isVisited
              ? "text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-gray-100"
              : "text-gray-900 hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400"
          }`}
        >
          <span className="min-w-0 text-base font-bold">{store.name}</span>
          <ChevronRight
            className="h-4 w-4 shrink-0 opacity-40 transition-opacity group-hover/title:opacity-80"
            strokeWidth={2.5}
            aria-hidden
          />
        </a>
        {isVisited && (
          <span className="shrink-0 rounded-lg bg-red-100 px-2 py-1 text-[10px] font-bold text-red-600 ring-1 ring-red-200 dark:bg-red-500/20 dark:text-red-300 dark:ring-red-500/40">
            방문 완료
          </span>
        )}
        {hasStoreCategory(store.category) && (
          <span
            className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold ring-1 ${getCategoryBadgeClass(store.category)}`}
          >
            {store.category}
          </span>
        )}
      </div>

      {menuPriceLine && (
        <p className="mb-2 flex items-start gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400">
          <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400 dark:text-blue-500" />
          <span>{menuPriceLine}</span>
        </p>
      )}

      {hasStoreAddress(store.address) && (
        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-gray-400 dark:text-gray-500">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{store.address}</span>
        </p>
      )}
    </article>
  );
}
