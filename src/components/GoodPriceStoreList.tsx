"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import GoodPriceStoreCard from "@/components/GoodPriceStoreCard";
import GoodPriceStoreListSkeleton from "@/components/GoodPriceStoreListSkeleton";
import { useGoodPriceStores } from "@/hooks/useGoodPriceStores";
import { isRegionName } from "@/types/region";

const INITIAL_VISIBLE_COUNT = 5;
const LOAD_MORE_STEP = 5;

interface GoodPriceStoreListProps {
  regionName: string;
  /** 현재 코스 업소와 동일한 이름은 목록에서 제외 */
  excludeStoreName?: string;
  /** true면 섹션 제목·구분선 숨김 (상위 페이지에서 제목 제공 시) */
  hideSectionHeader?: boolean;
}

function CountLineSkeleton() {
  return (
    <div
      aria-hidden
      className="mb-4 h-3.5 w-48 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700"
    />
  );
}

export default function GoodPriceStoreList({
  regionName,
  excludeStoreName,
  hideSectionHeader = false,
}: GoodPriceStoreListProps) {
  if (!isRegionName(regionName)) return null;

  return (
    <GoodPriceStoreListContent
      regionName={regionName}
      excludeStoreName={excludeStoreName}
      hideSectionHeader={hideSectionHeader}
    />
  );
}

function GoodPriceStoreListContent({
  regionName,
  excludeStoreName,
  hideSectionHeader,
}: {
  regionName: import("@/types/region").RegionName;
  excludeStoreName?: string;
  hideSectionHeader: boolean;
}) {
  const { stores, isLoading, error } = useGoodPriceStores(regionName);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [contentVisible, setContentVisible] = useState(false);

  const filteredStores = useMemo(() => {
    if (!excludeStoreName?.trim()) return stores;
    const exclude = excludeStoreName.trim();
    return stores.filter((store) => store.name.trim() !== exclude);
  }, [stores, excludeStoreName]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [regionName, excludeStoreName]);

  useEffect(() => {
    if (isLoading) {
      setContentVisible(false);
      return;
    }

    if (filteredStores.length === 0) {
      setContentVisible(false);
      return;
    }

    const frame = requestAnimationFrame(() => {
      setContentVisible(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [isLoading, filteredStores.length]);

  const displayedStores = useMemo(
    () => filteredStores.slice(0, visibleCount),
    [filteredStores, visibleCount],
  );

  const hasMore = visibleCount < filteredStores.length;

  const sectionClassName = hideSectionHeader
    ? ""
    : "border-t border-gray-100 px-5 py-6 dark:border-gray-800";

  if (isLoading) {
    return (
      <section className={sectionClassName} aria-busy="true">
        {!hideSectionHeader && (
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-500" />
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">이 지역 착한가격업소 추천</h2>
          </div>
        )}
        <CountLineSkeleton />
        <GoodPriceStoreListSkeleton />
      </section>
    );
  }

  if (error || filteredStores.length === 0) {
    return null;
  }

  return (
    <section className={sectionClassName}>
      <div
        className={`transition-opacity duration-500 ${
          contentVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {!hideSectionHeader && (
          <>
            <div className="mb-1 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">이 지역 착한가격업소 추천</h2>
            </div>
            <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
              {regionName} · 행정안전부 지정 착한가격업소 {filteredStores.length}곳
            </p>
          </>
        )}

        {hideSectionHeader && (
          <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">
            행정안전부 지정 착한가격업소 {filteredStores.length}곳
          </p>
        )}

        <ul className="space-y-3">
          {displayedStores.map((store) => (
            <li key={store.id}>
              <GoodPriceStoreCard store={store} />
            </li>
          ))}
        </ul>

        {hasMore && (
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + LOAD_MORE_STEP)}
            className="mt-4 w-full rounded-xl bg-gray-100 py-3.5 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            더보기 ({displayedStores.length} / {filteredStores.length})
          </button>
        )}
      </div>
    </section>
  );
}
