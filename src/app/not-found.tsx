import Link from "next/link";
import MobileShell from "@/components/MobileShell";

export default function NotFound() {
  return (
    <MobileShell className="items-center justify-center">
      <div className="px-5 py-20 text-center">
        <p className="text-5xl font-bold text-gray-200 dark:text-gray-700">404</p>
        <h1 className="mt-4 text-lg font-bold text-gray-900 dark:text-gray-100">
          코스를 찾을 수 없어요
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          존재하지 않는 여행 코스입니다.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-2xl bg-gray-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800"
        >
          목록으로 돌아가기
        </Link>
      </div>
    </MobileShell>
  );
}
