export interface CourseComment {
  id: string;
  courseId: string;
  author: string;
  content: string;
  likes: number;
  createdAt: string;
}

export interface CreateCommentInput {
  courseId: string;
  author: string;
  content: string;
}
