"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import CourseCommentSection from "@/components/CourseCommentSection";
import { getCommentsByCourseId } from "@/lib/comments";
import { formatBudget, getCategoryLabel } from "@/lib/courses";
import KakaoMap from "@/components/KakaoMap";
import { useAllGoodPriceStores } from "@/hooks/useAllGoodPriceStores";
import { extractStoreIdFromCourseId } from "@/lib/visited-stores";
import type { Course, Place } from "@/types/course";

interface CourseDetailTabsProps {
  course: Course;
}

type DetailTab = "info" | "comments";

export default function CourseDetailTabs({ course }: CourseDetailTabsProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("info");
  const [commentCount, setCommentCount] = useState(0);
  const { stores } = useAllGoodPriceStores();

  const storeIdByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const store of stores) {
      map.set(store.name.trim(), store.id);
    }
    return map;
  }, [stores]);

  const resolveStoreIdForPlace = useCallback(
    (place: Place): string | null => {
      const fromCourseId = extractStoreIdFromCourseId(course.id);
      if (fromCourseId && course.places.length === 1) {
        return fromCourseId;
      }

      return storeIdByName.get(place.name.trim()) ?? null;
    },
    [course.id, course.places.length, storeIdByName],
  );

  const refreshCommentCount = useCallback(() => {
    setCommentCount(getCommentsByCourseId(course.id).length);
  }, [course.id]);

  useEffect(() => {
    refreshCommentCount();
  }, [refreshCommentCount]);

  const totalPlaceCost = course.places.reduce((sum, place) => sum + place.cost, 0);

  return (
    <>
      <div className="sticky top-0 z-10 flex border-b border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900">
        <button
          type="button"
          onClick={() => setActiveTab("info")}
          className={`flex-1 py-3.5 text-sm font-bold transition-colors ${
            activeTab === "info"
              ? "border-b-2 border-gray-900 text-gray-900 dark:border-gray-100 dark:text-gray-100"
              : "text-gray-400 dark:text-gray-500"
          }`}
        >
          코스 정보
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("comments")}
          className={`flex-1 py-3.5 text-sm font-bold transition-colors ${
            activeTab === "comments"
              ? "border-b-2 border-gray-900 text-gray-900 dark:border-gray-100 dark:text-gray-100"
              : "text-gray-400 dark:text-gray-500"
          }`}
        >
          나만의 맛집 제보 ({commentCount})
        </button>
      </div>

      {activeTab === "info" ? (
        <>
          {course.dataSource === "api" && (
            <p className="mx-5 mt-4 rounded-xl bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              행정안전부 지정 착한가격업소
            </p>
          )}

          <p className="px-5 py-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {course.description}
          </p>

          <KakaoMap places={course.places} resolveStoreIdForPlace={resolveStoreIdForPlace} />

          <section className="px-5 pb-4">
            <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">코스 상세</h2>
            <ol className="relative space-y-0">
              {course.places.map((place, index) => {
                const isLast = index === course.places.length - 1;
                return (
                  <li key={place.step} className="relative flex gap-4 pb-6">
                    {!isLast && (
                      <span className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-0.5 bg-gray-200 dark:bg-gray-700" />
                    )}

                    <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                      {place.step}
                    </div>

                    <div className="min-w-0 flex-1 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                      <div className="mb-1 flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{place.name}</h3>
                        <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-500 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-gray-400 dark:ring-gray-600">
                          {getCategoryLabel(place.category)}
                        </span>
                      </div>

                      <p className="mb-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{place.tip}</p>

                      {place.address && (
                        <p className="mb-2 text-xs text-gray-400 dark:text-gray-500">{place.address}</p>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {place.cost === 0
                            ? "무료"
                            : `${place.cost.toLocaleString("ko-KR")}원`}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="rounded-2xl bg-gray-900 px-4 py-3 text-center">
              <p className="text-xs text-gray-400">장소별 합계</p>
              <p className="text-lg font-bold text-white">
                {totalPlaceCost.toLocaleString("ko-KR")}원
              </p>
              <p className="mt-1 text-xs text-gray-500">코스 예산 {formatBudget(course.budget)}</p>
            </div>
          </section>
        </>
      ) : (
        <CourseCommentSection
          courseId={course.id}
          onCommentsChange={refreshCommentCount}
        />
      )}
    </>
  );
}
