"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAllGoodPriceStores } from "@/hooks/useAllGoodPriceStores";
import type { GeoPoint } from "@/lib/geo";
import {
  isSmartCheckInEnabled,
  SETTINGS_CHANGED_EVENT,
} from "@/lib/settings";
import {
  CHECK_IN_RADIUS_KM,
  dismissCheckInPrompt,
  findNearestCheckInStore,
} from "@/lib/smart-check-in";
import {
  isVisitedStore,
  markVisitedStore,
  VISITED_STORES_CHANGED_EVENT,
} from "@/lib/visited-stores";
import type { GoodPriceStoreItem } from "@/types/good-price-store";

const LOCATION_MAX_AGE_MS = 15_000;

interface UseSmartCheckInResult {
  candidate: GoodPriceStoreItem | null;
  checkIn: () => void;
  dismiss: () => void;
}

export function useSmartCheckIn(): UseSmartCheckInResult {
  const { stores } = useAllGoodPriceStores();
  const [userLocation, setUserLocation] = useState<GeoPoint | null>(null);
  const [candidate, setCandidate] = useState<GoodPriceStoreItem | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const dismissedInSessionRef = useRef<Set<string>>(new Set());

  const isActive = stores.length > 0;

  const evaluateNearbyStore = useCallback(
    (location: GeoPoint) => {
      const nearest = findNearestCheckInStore(location, stores, CHECK_IN_RADIUS_KM);
      if (!nearest) {
        setCandidate(null);
        return;
      }

      if (dismissedInSessionRef.current.has(nearest.id)) {
        setCandidate(null);
        return;
      }

      setCandidate(nearest);
    },
    [stores],
  );

  const [checkInEnabled, setCheckInEnabled] = useState(true);

  useEffect(() => {
    setCheckInEnabled(isSmartCheckInEnabled());
    const syncSettings = () => setCheckInEnabled(isSmartCheckInEnabled());
    window.addEventListener(SETTINGS_CHANGED_EVENT, syncSettings);
    return () => window.removeEventListener(SETTINGS_CHANGED_EVENT, syncSettings);
  }, []);

  useEffect(() => {
    if (!isActive || stores.length === 0 || !checkInEnabled) {
      setCandidate(null);
      return;
    }

    if (!isSmartCheckInEnabled()) {
      setCandidate(null);
      return;
    }

    if (!navigator.geolocation) return;

    const handlePosition = (position: GeolocationPosition) => {
      const nextLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
      setUserLocation(nextLocation);
      evaluateNearbyStore(nextLocation);
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      handlePosition,
      () => setCandidate(null),
      {
        enableHighAccuracy: true,
        maximumAge: LOCATION_MAX_AGE_MS,
        timeout: 20_000,
      },
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [isActive, stores, checkInEnabled, evaluateNearbyStore]);

  useEffect(() => {
    if (!userLocation) return;
    evaluateNearbyStore(userLocation);
  }, [stores, userLocation, evaluateNearbyStore]);

  useEffect(() => {
    const syncAfterVisitChange = () => {
      if (candidate && isVisitedStore(candidate.id)) {
        setCandidate(null);
      } else if (userLocation) {
        evaluateNearbyStore(userLocation);
      }
    };

    window.addEventListener(VISITED_STORES_CHANGED_EVENT, syncAfterVisitChange);
    return () => window.removeEventListener(VISITED_STORES_CHANGED_EVENT, syncAfterVisitChange);
  }, [candidate, userLocation, evaluateNearbyStore]);

  const checkIn = useCallback(() => {
    if (!candidate) return;
    markVisitedStore(candidate.id);
    setCandidate(null);
  }, [candidate]);

  const dismiss = useCallback(() => {
    if (!candidate) return;
    dismissCheckInPrompt(candidate.id);
    dismissedInSessionRef.current.add(candidate.id);
    setCandidate(null);
  }, [candidate]);

  return {
    candidate,
    checkIn,
    dismiss,
  };
}
