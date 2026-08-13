"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FavoritesTopBar() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/95">
      <div className="flex items-center gap-1 px-2 py-2.5">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-900 transition-colors active:bg-gray-100 dark:text-gray-100 dark:active:bg-gray-800"
          aria-label="뒤로 가기"
        >
          <ArrowLeft className="h-6 w-6" strokeWidth={2.25} />
        </button>
        <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">찜한 목록</h1>
      </div>
    </header>
  );
}
