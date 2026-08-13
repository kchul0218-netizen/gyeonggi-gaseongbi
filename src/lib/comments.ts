import type { CourseComment, CreateCommentInput } from "@/types/comment";

const COMMENTS_STORAGE_KEY = "gyeonggi-travel-comments";
const NICKNAME_STORAGE_KEY = "gyeonggi-travel-comment-nickname";
const LIKED_COMMENTS_STORAGE_KEY = "gyeonggi-travel-comment-likes";

type CommentsStore = Record<string, CourseComment[]>;

function readCommentsStore(): CommentsStore {
  if (typeof window === "undefined") return {};

  try {
    const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? (parsed as CommentsStore) : {};
  } catch {
    return {};
  }
}

function writeCommentsStore(store: CommentsStore): void {
  localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(store));
}

function readLikedCommentIds(): Set<string> {
  if (typeof window === "undefined") return new Set();

  try {
    const raw = localStorage.getItem(LIKED_COMMENTS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? new Set(parsed.filter((id): id is string => typeof id === "string"))
      : new Set();
  } catch {
    return new Set();
  }
}

function writeLikedCommentIds(ids: Set<string>): void {
  localStorage.setItem(LIKED_COMMENTS_STORAGE_KEY, JSON.stringify([...ids]));
}

export function generateDefaultNickname(): string {
  const suffix = Math.floor(100 + Math.random() * 900);
  return `여행자_${suffix}`;
}

export function getStoredNickname(): string {
  if (typeof window === "undefined") return generateDefaultNickname();

  const stored = localStorage.getItem(NICKNAME_STORAGE_KEY)?.trim();
  return stored || generateDefaultNickname();
}

export function saveStoredNickname(nickname: string): void {
  const trimmed = nickname.trim();
  if (!trimmed) return;
  localStorage.setItem(NICKNAME_STORAGE_KEY, trimmed);
}

export function getCommentsByCourseId(courseId: string): CourseComment[] {
  const store = readCommentsStore();
  return store[courseId] ?? [];
}

export function sortCommentsByPopularity(comments: CourseComment[]): CourseComment[] {
  return [...comments].sort((a, b) => {
    if (b.likes !== a.likes) return b.likes - a.likes;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function addComment(input: CreateCommentInput): CourseComment {
  const store = readCommentsStore();
  const list = store[input.courseId] ?? [];

  const comment: CourseComment = {
    id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    courseId: input.courseId,
    author: input.author.trim(),
    content: input.content.trim(),
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  store[input.courseId] = [comment, ...list];
  writeCommentsStore(store);
  saveStoredNickname(input.author);

  return comment;
}

export function isCommentLiked(commentId: string): boolean {
  return readLikedCommentIds().has(commentId);
}

export function toggleCommentLike(
  courseId: string,
  commentId: string,
): CourseComment | null {
  const store = readCommentsStore();
  const list = store[courseId];
  if (!list) return null;

  const index = list.findIndex((comment) => comment.id === commentId);
  if (index < 0) return null;

  const likedIds = readLikedCommentIds();
  const alreadyLiked = likedIds.has(commentId);

  const updated: CourseComment = {
    ...list[index],
    likes: alreadyLiked ? Math.max(0, list[index].likes - 1) : list[index].likes + 1,
  };

  list[index] = updated;
  store[courseId] = list;
  writeCommentsStore(store);

  if (alreadyLiked) {
    likedIds.delete(commentId);
  } else {
    likedIds.add(commentId);
  }
  writeLikedCommentIds(likedIds);

  return updated;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) return "방금 전";
  if (diffMinutes < 60) return `${diffMinutes}분 전`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}시간 전`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}일 전`;

  return new Date(isoDate).toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
  });
}
