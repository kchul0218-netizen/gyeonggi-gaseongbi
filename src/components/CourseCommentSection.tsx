"use client";

import { Heart } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  addComment,
  formatRelativeTime,
  generateDefaultNickname,
  getCommentsByCourseId,
  getStoredNickname,
  isCommentLiked,
  saveStoredNickname,
  sortCommentsByPopularity,
  toggleCommentLike,
} from "@/lib/comments";
import type { CourseComment } from "@/types/comment";

interface CourseCommentSectionProps {
  courseId: string;
  onCommentsChange?: () => void;
}

export default function CourseCommentSection({
  courseId,
  onCommentsChange,
}: CourseCommentSectionProps) {
  const [comments, setComments] = useState<CourseComment[]>([]);
  const [nickname, setNickname] = useState("여행자_000");
  const [content, setContent] = useState("");
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  const loadComments = useCallback(() => {
    const loaded = sortCommentsByPopularity(getCommentsByCourseId(courseId));
    setComments(loaded);
    setLikedMap(
      Object.fromEntries(loaded.map((comment) => [comment.id, isCommentLiked(comment.id)])),
    );
  }, [courseId]);

  useEffect(() => {
    setNickname(getStoredNickname() || generateDefaultNickname());
    loadComments();
    setIsLoaded(true);
  }, [loadComments]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedAuthor = nickname.trim();
    const trimmedContent = content.trim();

    if (!trimmedAuthor || !trimmedContent) return;

    addComment({
      courseId,
      author: trimmedAuthor,
      content: trimmedContent,
    });

    saveStoredNickname(trimmedAuthor);
    setContent("");
    loadComments();
    onCommentsChange?.();
  };

  const handleLike = (commentId: string) => {
    toggleCommentLike(courseId, commentId);
    loadComments();
    onCommentsChange?.();
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <section className="px-5 pb-6">
      <form onSubmit={handleSubmit} className="mb-6 space-y-3 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
        <input
          type="text"
          value={nickname}
          onChange={(event) => setNickname(event.target.value)}
          placeholder="닉네임"
          maxLength={20}
          className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
          aria-label="닉네임"
        />
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="맛집 제보 또는 후기를 남겨주세요..."
          rows={3}
          maxLength={500}
          className="w-full resize-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-blue-500 dark:focus:ring-blue-500/20"
          aria-label="댓글 내용"
        />
        <button
          type="submit"
          disabled={!content.trim() || !nickname.trim()}
          className="w-full rounded-xl bg-gray-900 py-3 text-sm font-bold text-white transition-colors hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          등록
        </button>
      </form>

      {comments.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 px-5 py-12 text-center ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">아직 제보가 없어요</p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">가성비 맛집 정보를 첫 번째로 남겨보세요!</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const isLiked = likedMap[comment.id] ?? false;
            return (
              <li
                key={comment.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{comment.author}</span>
                  <span className="shrink-0 text-xs text-gray-400 dark:text-gray-500">
                    {formatRelativeTime(comment.createdAt)}
                  </span>
                </div>

                <p className="mb-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                  &quot;{comment.content}&quot;
                </p>

                <button
                  type="button"
                  onClick={() => handleLike(comment.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isLiked
                      ? "bg-red-50 text-red-500 dark:bg-red-500/15 dark:text-red-400"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                  }`}
                  aria-pressed={isLiked}
                  aria-label={`좋아요 ${comment.likes}개`}
                >
                  <Heart
                    className={`h-4 w-4 ${isLiked ? "fill-red-500 text-red-500" : ""}`}
                    strokeWidth={2.5}
                  />
                  {comment.likes}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
