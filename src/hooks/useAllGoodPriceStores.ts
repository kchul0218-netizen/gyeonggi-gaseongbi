"use client";

import { useEffect, useState } from "react";
import type { GoodPriceStoreItem, GoodPriceStoresApiResponse } from "@/types/good-price-store";

interface UseAllGoodPriceStoresResult {
  stores: GoodPriceStoreItem[];
  isLoading: boolean;
  error: string | null;
}

export function useAllGoodPriceStores(): UseAllGoodPriceStoresResult {
  const [stores, setStores] = useState<GoodPriceStoreItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStores() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/good-price-stores?slug=all");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = (await response.json()) as GoodPriceStoresApiResponse;
        if (cancelled) return;

        if (!payload.success || payload.fallback) {
          setStores([]);
          setError(payload.message ?? "착한가격업소 데이터를 불러오지 못했습니다.");
          return;
        }

        setStores(payload.stores ?? []);
      } catch (err) {
        if (cancelled) return;
        setStores([]);
        setError(err instanceof Error ? err.message : "네트워크 오류");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadStores();

    return () => {
      cancelled = true;
    };
  }, []);

  return { stores, isLoading, error };
}
