"use client";

import { useEffect, useMemo, useState } from "react";
import type { Place } from "@/types/course";

function getGeocodeQuery(place: Place): string | null {
  if (place.mapQuery?.trim()) return place.mapQuery.trim();
  if (place.address?.trim()) return place.address.trim();
  return null;
}

export function useGeocodedPlaces(places: Place[]): Place[] {
  const placesKey = useMemo(
    () =>
      places
        .map(
          (place) =>
            `${place.step}:${place.mapQuery ?? ""}:${place.address ?? ""}:${place.lat}:${place.lng}`,
        )
        .join("|"),
    [places],
  );

  const [resolvedPlaces, setResolvedPlaces] = useState<Place[]>(places);

  useEffect(() => {
    setResolvedPlaces(places);

    let cancelled = false;

    async function geocodePlaces() {
      const targets = places
        .map((place, index) => ({ place, index, query: getGeocodeQuery(place) }))
        .filter((item): item is { place: Place; index: number; query: string } =>
          Boolean(item.query),
        );

      if (targets.length === 0) return;

      const nextPlaces = [...places];

      await Promise.all(
        targets.map(async ({ place, index, query }) => {
          try {
            const response = await fetch(
              `/api/places/geocode?query=${encodeURIComponent(query)}`,
            );
            const data = (await response.json()) as {
              success?: boolean;
              lat?: number;
              lng?: number;
              addressName?: string;
              roadAddressName?: string;
            };

            if (!data.success || !data.lat || !data.lng) return;

            nextPlaces[index] = {
              ...place,
              lat: data.lat,
              lng: data.lng,
              address:
                place.address ??
                data.roadAddressName ??
                data.addressName ??
                place.address,
            };
          } catch (error) {
            console.warn("[useGeocodedPlaces] geocode failed:", query, error);
          }
        }),
      );

      if (!cancelled) {
        setResolvedPlaces(nextPlaces);
      }
    }

    geocodePlaces();

    return () => {
      cancelled = true;
    };
  }, [places, placesKey]);

  return resolvedPlaces;
}
