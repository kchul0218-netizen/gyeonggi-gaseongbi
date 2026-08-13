"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import GoodPriceStoreCard from "@/components/GoodPriceStoreCard";
import GoodPriceStoreListSkeleton from "@/components/GoodPriceStoreListSkeleton";
import { useAllGoodPriceStores } from "@/hooks/useAllGoodPriceStores";
import { getAllCourses } from "@/lib/courses";
import {
  filterCoursesByHomeSearch,
  filterRegionsByHomeSearch,
  filterStoresByHomeSearch,
  HOME_STORE_PAGE_SIZE,
} from "@/lib/home-search";
import { getRegionIcon } from "@/types/region";
import type { Course } from "@/types/course";

const plannedCourses: Course[] = getAllCourses().map((course) => ({
  ...course,
  dataSource: "static" as const,
}));

interface HomeUnifiedSearchResultsProps {
  query: string;
}

export default function HomeUnifiedSearchResults({ query }: HomeUnifiedSearchResultsProps) {
  const [storeVisibleCount, setStoreVisibleCount] = useState(HOME_STORE_PAGE_SIZE);
  const [contentVisible, setContentVisible] = useState(false);

  const { stores, isLoading: isStoresLoading, error: storesError } =
    useAllGoodPriceStores();

  const filteredRegions = useMemo(() => filterRegionsByHomeSearch(query), [query]);
  const filteredCourses = useMemo(
    () => filterCoursesByHomeSearch(plannedCourses, query),
    [query],
  );
  const filteredStores = useMemo(
    () => filterStoresByHomeSearch(stores, query),
    [stores, query],
  );

  const displayedStores = useMemo(
    () => filteredStores.slice(0, storeVisibleCount),
    [filteredStores, storeVisibleCount],
  );

  const hasMoreStores = storeVisibleCount < filteredStores.length;
  const hasAnyResults =
    filteredRegions.length > 0 ||
    filteredCourses.length > 0 ||
    filteredStores.length > 0;

  useEffect(() => {
    setStoreVisibleCount(HOME_STORE_PAGE_SIZE);
  }, [query]);

  useEffect(() => {
    if (isStoresLoading) {
      setContentVisible(false);
      return;
    }

    const frame = requestAnimationFrame(() => setContentVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [isStoresLoading, query]);

  const waitingForStores =
    isStoresLoading && filteredRegions.length === 0 && filteredCourses.length === 0;

  if (waitingForStores) {
    return (
      <div className="space-y-4 px-5 py-5">
        <p className="text-center text-xs text-gray-400 dark:text-gray-500">검색 중...</p>
        <GoodPriceStoreListSkeleton />
      </div>
    );
  }

  if (!hasAnyResults) {
    return (
      <div className="px-5 py-16 text-center">
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">검색 결과가 없어요</p>
        <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
          다른 지역·메뉴·키워드로 다시 검색해 보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 px-5 py-5">
      {filteredRegions.length > 0 && (
        <section>
          <h2 className="mb-3 text-base font-bold text-gray-900 dark:text-gray-100">지역</h2>
          <ul className="flex flex-wrap gap-2">
            {filteredRegions.map((region) => (
              <li key={region.slug}>
                <Link
                  href={`/region/${region.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 dark:hover:text-blue-300"
                >
                  <span>{getRegionIcon(region.name)}</span>
                  {region.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {filteredCourses.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">가성비 코스</h2>
            <span className="text-xs text-gray-400 dark:text-gray-500">{filteredCourses.length}개</span>
          </div>
          <ul className="flex flex-col gap-4">
            {filteredCourses.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-500" />
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">착한가격업소</h2>
          {!isStoresLoading && !storesError && filteredStores.length > 0 && (
            <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">{filteredStores.length}곳</span>
          )}
        </div>

        {isStoresLoading ? (
          <GoodPriceStoreListSkeleton />
        ) : storesError ? (
          <p className="rounded-2xl bg-gray-50 px-4 py-8 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400 dark:ring-1 dark:ring-gray-700">
            착한가격업소 정보를 불러오지 못했어요.
          </p>
        ) : filteredStores.length === 0 ? (
          <p className="rounded-2xl bg-gray-50 px-4 py-6 text-center text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400 dark:ring-1 dark:ring-gray-700">
            검색어에 맞는 착한가격업소가 없어요.
          </p>
        ) : (
          <div
            className={`transition-opacity duration-500 ${
              contentVisible ? "opacity-100" : "opacity-0"
            }`}
          >
            <ul className="space-y-3">
              {displayedStores.map((store) => (
                <li key={store.id}>
                  <GoodPriceStoreCard store={store} />
                </li>
              ))}
            </ul>

            {hasMoreStores && (
              <button
                type="button"
                onClick={() =>
                  setStoreVisibleCount((count) => count + HOME_STORE_PAGE_SIZE)
                }
                className="mt-4 w-full rounded-xl bg-gray-100 py-3.5 text-center text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                더보기 ({displayedStores.length} / {filteredStores.length})
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
