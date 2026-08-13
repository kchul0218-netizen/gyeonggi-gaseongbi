"use client";

import { useMemo } from "react";
import CourseCard from "@/components/CourseCard";
import GoodPriceStoreList from "@/components/GoodPriceStoreList";
import type { Course } from "@/types/course";
import { getRegionBySlug } from "@/types/region";

interface RegionCourseListProps {
  regionSlug: string;
  regionLabel: string;
  staticCourses: Course[];
}

export default function RegionCourseList({
  regionSlug,
  regionLabel,
  staticCourses,
}: RegionCourseListProps) {
  const region = getRegionBySlug(regionSlug);
  const regionName = region?.name;

  const plannedCourses = useMemo(
    () =>
      staticCourses.map((course) => ({
        ...course,
        dataSource: "static" as const,
      })),
    [staticCourses],
  );

  if (plannedCourses.length === 0) {
    return (
      <>
        <div className="px-5 py-20 text-center">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            {regionLabel} 코스가 아직 없어요
          </p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">곧 새로운 코스가 추가될 예정이에요.</p>
        </div>
        {regionName && (
          <section className="mt-4 border-t border-gray-100 px-5 pb-8 pt-8 dark:border-gray-800">
            <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">
              이 지역 착한가격업소 모아보기
            </h2>
            <GoodPriceStoreList regionName={regionName} hideSectionHeader />
          </section>
        )}
      </>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-4 px-5 py-5">
        {plannedCourses.map((course) => (
          <li key={course.id}>
            <CourseCard course={course} />
          </li>
        ))}
      </ul>

      {regionName && (
        <section className="mt-2 border-t border-gray-100 px-5 pb-8 pt-8 dark:border-gray-800">
          <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-gray-100">
            이 지역 착한가격업소 모아보기
          </h2>
          <GoodPriceStoreList regionName={regionName} hideSectionHeader />
        </section>
      )}
    </>
  );
}
