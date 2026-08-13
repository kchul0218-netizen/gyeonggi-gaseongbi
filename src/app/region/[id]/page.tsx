import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import MobileShell from "@/components/MobileShell";
import RegionCourseList from "@/components/RegionCourseList";
import ShareButton from "@/components/ShareButton";
import { PAGE_BOTTOM_CLASS } from "@/components/BottomNav";
import { getCoursesByRegionSlug } from "@/lib/regions";
import { REGION_PHOTOS } from "@/lib/region-photos";
import { getRegionBySlug } from "@/types/region";

interface RegionPageProps {
  params: Promise<{ id: string }>;
}

export default async function RegionPage({ params }: RegionPageProps) {
  const { id } = await params;
  const region = getRegionBySlug(id);

  if (!region) {
    notFound();
  }

  const staticCourses = getCoursesByRegionSlug(id);

  return (
    <MobileShell>
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-gray-100 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900">
        <Link
          href="/"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
          aria-label="홈으로 돌아가기"
        >
          <ArrowLeft className="h-5 w-5 text-gray-800 dark:text-gray-200" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">{region.label} 가성비 코스</h1>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            기획 가성비 코스 {staticCourses.length}개
          </p>
        </div>
        <ShareButton
          title={`경기 갓성비 · ${region.label}`}
          description="만원으로 즐기는 찐 가성비 여행 코스만 모았어요 💸"
          imageUrl={REGION_PHOTOS[region.name]}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
          iconClassName="h-5 w-5 text-gray-800 dark:text-gray-200"
        />
      </header>

      <div className={PAGE_BOTTOM_CLASS}>
        <RegionCourseList
          regionSlug={id}
          regionLabel={region.label}
          staticCourses={staticCourses}
        />
      </div>
    </MobileShell>
  );
}
