import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function HomeHero() {
  return (
    <header className="bg-white px-5 pb-4 pt-6 dark:bg-gray-900">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-500" />
          <span className="text-xs font-semibold tracking-wide text-blue-500">
            App in Toss
          </span>
        </div>

        <Link
          href="/settings"
          className="flex h-10 w-10 items-center justify-center rounded-full text-xl transition-colors hover:bg-gray-100 active:bg-gray-200 dark:hover:bg-gray-800 dark:active:bg-gray-700"
          aria-label="설정"
        >
          ⚙️
        </Link>
      </div>

      <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-50">
        경기 갓성비
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
        만원으로 즐기는 찐 가성비 여행 코스만 모았어요 💸
      </p>
    </header>
  );
}
