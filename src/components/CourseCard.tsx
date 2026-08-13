"use client";

import { Clock, MapPin, Wallet } from "lucide-react";
import Link from "next/link";
import CourseThumbnailImage, {
  resolveCourseThumbnail,
} from "@/components/CourseThumbnailImage";
import ShareButton from "@/components/ShareButton";
import { formatBudget } from "@/lib/courses";
import type { Course } from "@/types/course";

interface CourseCardProps {
  course: Course;
}

function getShareUrl(course: Course): string | undefined {
  if (typeof window === "undefined") return undefined;
  return `${window.location.origin}/course/${course.id}`;
}

export default function CourseCard({ course }: CourseCardProps) {
  const isApiSource = course.dataSource === "api";
  const detailHref = `/course/${course.id}`;
  const thumbnail = resolveCourseThumbnail(course.thumbnail, course.region);

  const content = (
    <>
      <div className="relative h-44 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        <CourseThumbnailImage
          src={course.thumbnail}
          region={course.region}
          alt={course.title}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-gray-800 shadow-sm backdrop-blur-sm dark:bg-gray-900/90 dark:text-gray-100">
          <MapPin className="h-3 w-3 text-blue-500" />
          {course.region}
        </div>
        <div className="absolute right-3 top-3 z-10">
          <ShareButton
            title={course.title}
            description={course.description}
            imageUrl={thumbnail}
            url={getShareUrl(course)}
            stopPropagation
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-800"
            iconClassName="h-4 w-4 text-gray-700 dark:text-gray-200"
          />
        </div>
      </div>

      <div className="p-4">
        {isApiSource && (
          <span className="mb-2 inline-block rounded-lg bg-blue-500 px-2.5 py-1 text-[11px] font-bold text-white">
            행안부 인증 착한가격업소
          </span>
        )}
        <div className="mb-2 flex flex-wrap gap-1.5">
          {course.themeTags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:bg-blue-500/20 dark:text-blue-300"
            >
              #{tag}
            </span>
          ))}
        </div>

        <h3 className="mb-3 line-clamp-2 text-base font-bold leading-snug text-gray-900 dark:text-gray-100">
          {course.title}
        </h3>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {course.duration}
            </span>
            <span>{course.places.length}곳</span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-3 py-1.5 text-xs font-bold text-white">
            <Wallet className="h-3.5 w-3.5" />
            {formatBudget(course.budget)}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <Link
      href={detailHref}
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-gray-800 dark:ring-gray-700 dark:hover:shadow-lg"
    >
      {content}
    </Link>
  );
}
