import Link from "next/link";
import { getRegionIcon, REGION_OPTIONS } from "@/types/region";

export default function RegionGrid() {
  return (
    <section className="bg-white px-5 pb-6 pt-1 dark:bg-gray-900">
      <h2 className="mb-3 text-sm font-bold text-gray-900 dark:text-gray-100">지역별 탐색</h2>
      <div className="grid grid-cols-4 gap-3">
        {REGION_OPTIONS.map((region) => (
          <Link
            key={region.slug}
            href={`/region/${region.slug}`}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-gray-50 px-1 py-2.5 transition-all duration-200 hover:bg-blue-50 hover:ring-2 hover:ring-blue-200 active:scale-95 dark:bg-gray-800 dark:hover:bg-gray-700 dark:hover:ring-blue-500/40"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-xl shadow-sm dark:bg-gray-900">
              {getRegionIcon(region.name)}
            </span>
            <span className="text-[11px] font-medium leading-tight text-gray-600 dark:text-gray-300">
              {region.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
