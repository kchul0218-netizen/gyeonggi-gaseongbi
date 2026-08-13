"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import ShareButton from "@/components/ShareButton";
import { isFavoriteCourse, toggleFavoriteCourse } from "@/lib/favorites";

interface CourseDetailActionsProps {
  courseId: string;
  shareTitle: string;
  shareDescription: string;
  shareImageUrl: string;
  shareUrl?: string;
}

export default function CourseDetailActions({
  courseId,
  shareTitle,
  shareDescription,
  shareImageUrl,
  shareUrl,
}: CourseDetailActionsProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    setIsFavorite(isFavoriteCourse(courseId));
  }, [courseId]);

  const handleToggleFavorite = () => {
    const next = toggleFavoriteCourse(courseId);
    setIsFavorite(next);
  };

  return (
    <div className="absolute right-4 top-4 flex items-center gap-2">
      <button
        type="button"
        onClick={handleToggleFavorite}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-800"
        aria-label={isFavorite ? "찜 해제" : "찜하기"}
        aria-pressed={isFavorite}
      >
        <Heart
          className={`h-5 w-5 transition-colors ${
            isFavorite ? "fill-red-500 text-red-500" : "text-gray-700 dark:text-gray-200"
          }`}
          strokeWidth={2.5}
        />
      </button>
      <ShareButton
        title={shareTitle}
        description={shareDescription}
        imageUrl={shareImageUrl}
        url={shareUrl}
      />
    </div>
  );
}
