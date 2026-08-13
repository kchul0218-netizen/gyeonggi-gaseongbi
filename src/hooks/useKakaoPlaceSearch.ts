"use client";

import { useEffect, useState } from "react";
import type { KakaoPlace } from "@/types/kakao-place";

interface UseKakaoPlaceSearchResult {
  places: KakaoPlace[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
}

export function useKakaoPlaceSearch(
  keyword: string,
  regionLabel: string,
): UseKakaoPlaceSearchResult {
  const [places, setPlaces] = useState<KakaoPlace[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const trimmed = keyword.trim();

    if (!trimmed) {
      setPlaces([]);
      setError(null);
      setSearchQuery("");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          q: trimmed,
          region: regionLabel,
        });

        const response = await fetch(`/api/places/search?${params.toString()}`, {
          signal: controller.signal,
        });

        const data = (await response.json()) as {
          places?: KakaoPlace[];
          query?: string;
          success?: boolean;
          message?: string;
        };

        if (controller.signal.aborted) return;

        setPlaces(data.places ?? []);
        setSearchQuery(data.query ?? trimmed);

        if (!data.success && data.message) {
          setError(data.message);
        }
      } catch (fetchError) {
        if (controller.signal.aborted) return;
        console.error("[useKakaoPlaceSearch]", fetchError);
        setPlaces([]);
        setError("카카오 장소 검색에 실패했어요.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [keyword, regionLabel]);

  return { places, isLoading, error, searchQuery };
}
