"use client";

import { ArrowLeft, Clock, MapPin, Wallet } from "lucide-react";
import Link from "next/link";
import CourseThumbnailImage, {
  resolveCourseThumbnail,
} from "@/components/CourseThumbnailImage";
import { notFound } from "next/navigation";
import CourseDetailActions from "@/components/CourseDetailActions";
import CourseDetailTabs from "@/components/CourseDetailTabs";
import MobileShell from "@/components/MobileShell";
import { PAGE_BOTTOM_CLASS } from "@/components/BottomNav";
import { useGlobalCourses } from "@/contexts/GlobalCoursesContext";
import { formatBudget } from "@/lib/courses";
import type { Course } from "@/types/course";
import { REGION_OPTIONS } from "@/types/region";

interface CourseDetailClientProps {
  courseId: string;
  staticCourse: Course | null;
}

function getRegionBackHref(regionName: string): string {
  const slug = REGION_OPTIONS.find((region) => region.name === regionName)?.slug;
  return slug ? `/region/${slug}` : "/";
}

export default function CourseDetailClient({
  courseId,
  staticCourse,
}: CourseDetailClientProps) {
  const { globalCourses, isLoading } = useGlobalCourses();

  const course =
    staticCourse ?? globalCourses.find((item) => item.id === courseId) ?? null;

  if (!course) {
    if (isLoading) {
      return (
        <MobileShell>
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          </div>
        </MobileShell>
      );
    }
    notFound();
  }

  const backHref = getRegionBackHref(course.region);
  const thumbnail = resolveCourseThumbnail(course.thumbnail, course.region);

  return (
    <MobileShell>
      <div className="relative h-52 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
        <CourseThumbnailImage
          src={course.thumbnail}
          region={course.region}
          alt={course.title}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        <Link
          href={backHref}
          className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-800"
          aria-label="목록으로 돌아가기"
        >
          <ArrowLeft className="h-5 w-5 text-gray-800 dark:text-gray-200" />
        </Link>

        <CourseDetailActions
          courseId={course.id}
          shareTitle={course.title}
          shareDescription={course.description}
          shareImageUrl={thumbnail}
        />

        <div className="absolute bottom-4 left-4 right-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-white/90">
            <MapPin className="h-3.5 w-3.5" />
            {course.region}
          </div>
          <h1 className="text-xl font-bold leading-snug text-white">{course.title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5 text-xs font-bold text-white">
          <Wallet className="h-3.5 w-3.5" />
          총 {formatBudget(course.budget)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="h-3.5 w-3.5" />
          {course.duration}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">{course.places.length}곳</span>
      </div>

      <div className={PAGE_BOTTOM_CLASS}>
        <CourseDetailTabs course={course} />
      </div>
    </MobileShell>
  );
}
