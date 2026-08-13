"use client";

import { Heart, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import CourseCard from "@/components/CourseCard";
import GoodPriceStoreCard from "@/components/GoodPriceStoreCard";
import { getCoursesByIds } from "@/lib/courses";
import {
  FAVORITES_CHANGED_EVENT,
  getFavoriteCourseIds,
  getFavoriteStores,
} from "@/lib/favorites";
import type { Course } from "@/types/course";
import type { GoodPriceStoreItem } from "@/types/good-price-store";

type FavoritesTab = "courses" | "stores";

const TABS: { id: FavoritesTab; label: string }[] = [
  { id: "courses", label: "찜한 코스" },
  { id: "stores", label: "찜한 착한업소" },
];

export default function FavoritesList() {
  const [activeTab, setActiveTab] = useState<FavoritesTab>("courses");
  const [favoriteCourses, setFavoriteCourses] = useState<Course[]>([]);
  const [favoriteStores, setFavoriteStores] = useState<GoodPriceStoreItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadFavorites = useCallback(() => {
    const courseIds = getFavoriteCourseIds();
    setFavoriteCourses(getCoursesByIds(courseIds));
    setFavoriteStores(getFavoriteStores());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    loadFavorites();

    const handleFocus = () => loadFavorites();
    const handleFavoritesChanged = () => loadFavorites();

    window.addEventListener("focus", handleFocus);
    window.addEventListener(FAVORITES_CHANGED_EVENT, handleFavoritesChanged);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener(FAVORITES_CHANGED_EVENT, handleFavoritesChanged);
    };
  }, [loadFavorites]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <>
      <div
        className="sticky top-[53px] z-10 flex border-b border-gray-100 bg-white px-5 dark:border-gray-800 dark:bg-gray-900"
        role="tablist"
        aria-label="찜 목록 탭"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const count =
            tab.id === "courses" ? favoriteCourses.length : favoriteStores.length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-1 py-3.5 text-sm font-semibold transition-colors ${
                isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-500"
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span className="ml-1 text-xs font-bold text-inherit">({count})</span>
              )}
              {isActive && (
                <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-blue-600" />
              )}
            </button>
          );
        })}
      </div>

      {activeTab === "courses" ? (
        <CourseFavoritesTab courses={favoriteCourses} />
      ) : (
        <StoreFavoritesTab stores={favoriteStores} />
      )}
    </>
  );
}

function CourseFavoritesTab({ courses }: { courses: Course[] }) {
  if (courses.length === 0) {
    return (
      <EmptyFavorites
        icon={<Heart className="h-8 w-8 text-gray-300" />}
        title="아직 저장한 코스가 없어요"
        description={
          <>
            마음에 드는 코스를 찜하면
            <br />
            여기에서 모아볼 수 있어요.
          </>
        }
        ctaHref="/"
        ctaLabel="코스 구경하러 가기"
      />
    );
  }

  return (
    <section className="flex flex-col gap-4 px-5 pt-4">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </section>
  );
}

function StoreFavoritesTab({ stores }: { stores: GoodPriceStoreItem[] }) {
  if (stores.length === 0) {
    return (
      <EmptyFavorites
        icon={<Sparkles className="h-8 w-8 text-gray-300" />}
        title="아직 찜한 착한업소가 없어요"
        description={
          <>
            착한가격업소 카드의 하트를 누르면
            <br />
            여기에서 모아볼 수 있어요.
          </>
        }
        ctaHref="/"
        ctaLabel="업소 구경하러 가기"
      />
    );
  }

  return (
    <section className="px-5 pt-4">
      <ul className="space-y-3">
        {stores.map((store) => (
          <li key={store.id}>
            <GoodPriceStoreCard store={store} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function EmptyFavorites({
  icon,
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  icon: ReactNode;
  title: string;
  description: ReactNode;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
        {icon}
      </div>
      <p className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</p>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{description}</p>
      <Link
        href={ctaHref}
        className="mt-6 rounded-2xl bg-gray-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
