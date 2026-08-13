"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getAllCourses } from "@/lib/courses";
import type { Course } from "@/types/course";
import { REGION_OPTIONS } from "@/types/region";

interface GlobalCoursesContextValue {
  globalCourses: Course[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

const GlobalCoursesContext = createContext<GlobalCoursesContextValue | null>(null);

function buildStaticCourses(): Course[] {
  return getAllCourses().map((course) => ({
    ...course,
    dataSource: "static" as const,
  }));
}

async function fetchAllApiCourses(): Promise<Course[]> {
  try {
    const response = await fetch("/api/good-price-stores?slug=all");
    if (!response.ok) return [];

    const data = (await response.json()) as { courses?: Course[] };
    return (data.courses ?? []).map((course) => ({
      ...course,
      dataSource: "api" as const,
    }));
  } catch (error) {
    console.warn("[GlobalCourses] Failed to load API courses:", error);
    return [];
  }
}

async function fetchApiCoursesByRegionFallback(): Promise<Course[]> {
  const results = await Promise.all(
    REGION_OPTIONS.map(async (region) => {
      try {
        const response = await fetch(`/api/good-price-stores?slug=${region.slug}`);
        if (!response.ok) return [] as Course[];

        const data = (await response.json()) as { courses?: Course[] };
        return (data.courses ?? [])
          .filter((course) => course.dataSource === "api" || course.id.startsWith("api-goodprice-"))
          .map((course) => ({
            ...course,
            dataSource: "api" as const,
            region: course.region || region.name,
          }));
      } catch {
        return [] as Course[];
      }
    }),
  );

  return results.flat();
}

function dedupeCourses(courses: Course[]): Course[] {
  return Array.from(new Map(courses.map((course) => [course.id, course])).values());
}

export function GlobalCoursesProvider({ children }: { children: ReactNode }) {
  const [globalCourses, setGlobalCourses] = useState<Course[]>(buildStaticCourses);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((value) => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadGlobalCourses() {
      setIsLoading(true);
      setError(null);

      const staticCourses = buildStaticCourses();
      let apiCourses = await fetchAllApiCourses();

      if (apiCourses.length === 0) {
        apiCourses = await fetchApiCoursesByRegionFallback();
      }

      if (cancelled) return;

      const merged = dedupeCourses([...staticCourses, ...apiCourses]);
      setGlobalCourses(merged);
      setIsLoading(false);

      console.log(
        `[GlobalCourses] loaded ${merged.length} items (static ${staticCourses.length}, api ${apiCourses.length})`,
      );
    }

    loadGlobalCourses().catch((loadError) => {
      if (cancelled) return;
      const message =
        loadError instanceof Error ? loadError.message : "Failed to load global courses";
      setError(message);
      setGlobalCourses(buildStaticCourses());
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const value = useMemo(
    () => ({
      globalCourses,
      isLoading,
      error,
      reload,
    }),
    [globalCourses, isLoading, error, reload],
  );

  return (
    <GlobalCoursesContext.Provider value={value}>{children}</GlobalCoursesContext.Provider>
  );
}

export function useGlobalCourses(): GlobalCoursesContextValue {
  const context = useContext(GlobalCoursesContext);
  if (!context) {
    throw new Error("useGlobalCourses must be used within GlobalCoursesProvider");
  }
  return context;
}
