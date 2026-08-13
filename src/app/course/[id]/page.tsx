import { getCourseById } from "@/lib/courses";
import CourseDetailClient from "@/components/CourseDetailClient";

interface CourseDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { id } = await params;
  const staticCourse = getCourseById(id) ?? null;

  return <CourseDetailClient courseId={id} staticCourse={staticCourse} />;
}
