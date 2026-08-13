const SKELETON_COUNT = 5;

function GoodPriceStoreCardSkeleton() {
  return (
    <article
      aria-hidden
      className="overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700"
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="h-5 flex-1 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700 dark:bg-gray-700" />
        <div className="h-6 w-14 shrink-0 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700 dark:bg-gray-700" />
      </div>

      <div className="mb-2 flex items-start gap-1.5">
        <div className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-4 w-36 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
      </div>

      <div className="flex items-start gap-1.5">
        <div className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          <div className="h-3 w-4/5 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>

      <div className="mt-3 h-3 w-20 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
    </article>
  );
}

interface GoodPriceStoreListSkeletonProps {
  count?: number;
}

export default function GoodPriceStoreListSkeleton({
  count = SKELETON_COUNT,
}: GoodPriceStoreListSkeletonProps) {
  return (
    <ul className="space-y-3" aria-busy="true" aria-label="착한가격업소 불러오는 중">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <GoodPriceStoreCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export { SKELETON_COUNT };
