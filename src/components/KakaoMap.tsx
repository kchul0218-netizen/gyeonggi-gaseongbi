"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, Navigation, X } from "lucide-react";
import { getCategoryLabel } from "@/lib/courses";
import {
  getKakaoMapPlaceUrlFromCourse,
  getNaverMapPlaceUrl,
} from "@/lib/map-links";
import { useGeocodedPlaces } from "@/hooks/useGeocodedPlaces";
import {
  getVisitedStoreIds,
  VISITED_STORES_CHANGED_EVENT,
} from "@/lib/visited-stores";
import type { Place } from "@/types/course";

const KAKAO_MAP_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;
const KAKAO_MAP_SCRIPT_URL = KAKAO_MAP_KEY
  ? `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KAKAO_MAP_KEY}&autoload=false`
  : "";

interface KakaoMapProps {
  places: Place[];
  resolveStoreIdForPlace?: (place: Place) => string | null;
}

interface PlaceBottomSheetProps {
  place: Place;
  onClose: () => void;
}

function PlaceBottomSheet({ place, onClose }: PlaceBottomSheetProps) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-20 px-3 pb-3">
      <div className="bottom-sheet-in rounded-2xl bg-white p-4 shadow-[0_-4px_24px_rgba(0,0,0,0.12)] ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-500 text-[11px] font-bold text-white">
                {place.step}
              </span>
              <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                {getCategoryLabel(place.category)}
              </span>
            </div>
            <h3 className="text-base font-bold leading-snug text-gray-900 dark:text-gray-100">
              {place.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-gray-100"
            aria-label="장소 정보 닫기"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>

        <p className="mb-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{place.tip}</p>

        {place.address && (
          <p className="mb-3 flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400 dark:text-gray-500" />
            {place.address}
          </p>
        )}

        <div className="mb-3 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5 dark:bg-gray-900">
          <span className="text-xs font-medium text-gray-400 dark:text-gray-500">예상 비용</span>
          <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
            {place.cost === 0 ? "무료" : `${place.cost.toLocaleString("ko-KR")}원`}
          </span>
        </div>

        <div className="flex gap-2">
          <a
            href={getNaverMapPlaceUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#03C75A] py-3 text-xs font-bold text-white transition-colors hover:bg-[#02b351]"
          >
            네이버 지도
          </a>
          <a
            href={getKakaoMapPlaceUrlFromCourse(place)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FEE500] py-3 text-xs font-bold text-[#3C1E1E] transition-colors hover:bg-[#f5dc00]"
          >
            <Navigation className="h-4 w-4" strokeWidth={2.5} />
            카카오 지도
          </a>
        </div>
      </div>
    </div>
  );
}

function createStepMarker(
  step: number,
  isSelected: boolean,
  isVisited: boolean,
): HTMLDivElement {
  const el = document.createElement("div");
  const base =
    "flex cursor-pointer items-center justify-center rounded-full text-xs font-bold text-white shadow-md ring-2 ring-white transition-transform";

  if (isSelected) {
    el.className = `${base} h-8 w-8 bg-gray-900 shadow-lg scale-110`;
  } else if (isVisited) {
    el.className = `${base} h-7 w-7 bg-red-500 shadow-lg hover:scale-105`;
  } else {
    el.className = `${base} h-7 w-7 bg-blue-500 hover:scale-105`;
  }

  el.textContent = isVisited && !isSelected ? "✓" : String(step);
  el.setAttribute("role", "button");
  el.setAttribute(
    "aria-label",
    isVisited ? `${step}번 장소 (방문 완료)` : `${step}번 장소`,
  );
  return el;
}

function isKakaoMapsAvailable(): boolean {
  return typeof window !== "undefined" && Boolean(window.kakao?.maps);
}

export default function KakaoMap({ places, resolveStoreIdForPlace }: KakaoMapProps) {
  const geocodedPlaces = useGeocodedPlaces(places);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const markerElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const placeVisitMapRef = useRef<Map<number, boolean>>(new Map());
  const onPlaceSelectRef = useRef<(place: Place) => void>(() => {});
  const resolveStoreIdRef = useRef(resolveStoreIdForPlace);
  const [scriptNeeded, setScriptNeeded] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [visitedStoreIds, setVisitedStoreIds] = useState<string[]>([]);

  resolveStoreIdRef.current = resolveStoreIdForPlace;

  useEffect(() => {
    setVisitedStoreIds(getVisitedStoreIds());

    const syncVisited = () => setVisitedStoreIds(getVisitedStoreIds());
    window.addEventListener(VISITED_STORES_CHANGED_EVENT, syncVisited);
    return () => window.removeEventListener(VISITED_STORES_CHANGED_EVENT, syncVisited);
  }, []);

  const isPlaceVisited = useCallback(
    (place: Place): boolean => {
      const storeId = resolveStoreIdRef.current?.(place);
      if (!storeId) return false;
      return visitedStoreIds.includes(storeId);
    },
    [visitedStoreIds],
  );

  onPlaceSelectRef.current = (place: Place) => {
    setSelectedPlace(place);
  };

  const updateMarkerStyles = useCallback(
    (selectedStep: number | null) => {
      markerElementsRef.current.forEach((el, step) => {
        const isSelected = step === selectedStep;
        const isVisited = placeVisitMapRef.current.get(step) ?? false;
        const base =
          "flex cursor-pointer items-center justify-center rounded-full text-xs font-bold text-white shadow-md ring-2 ring-white transition-transform";

        if (isSelected) {
          el.className = `${base} h-8 w-8 bg-gray-900 shadow-lg scale-110`;
        } else if (isVisited) {
          el.className = `${base} h-7 w-7 bg-red-500 shadow-lg hover:scale-105`;
        } else {
          el.className = `${base} h-7 w-7 bg-blue-500 hover:scale-105`;
        }

        el.textContent = isVisited && !isSelected ? "✓" : String(step);
      });
    },
    [],
  );

  useEffect(() => {
    setSelectedPlace(null);
  }, [geocodedPlaces]);

  useEffect(() => {
    updateMarkerStyles(selectedPlace?.step ?? null);
  }, [selectedPlace, visitedStoreIds, updateMarkerStyles]);

  const initMap = useCallback(() => {
    if (!mapContainerRef.current || geocodedPlaces.length === 0) return;

    cleanupRef.current?.();
    cleanupRef.current = null;
    markerElementsRef.current.clear();
    placeVisitMapRef.current.clear();
    setMapReady(false);

    try {
      const { kakao } = window;

      const center = new kakao.maps.LatLng(geocodedPlaces[0].lat, geocodedPlaces[0].lng);
      const map = new kakao.maps.Map(mapContainerRef.current, {
        center,
        level: 6,
      });

      const bounds = new kakao.maps.LatLngBounds();
      const path: kakao.maps.LatLng[] = [];
      const overlays: kakao.maps.CustomOverlay[] = [];
      const visitedIds = getVisitedStoreIds();

      geocodedPlaces.forEach((place) => {
        const position = new kakao.maps.LatLng(place.lat, place.lng);
        bounds.extend(position);
        path.push(position);

        const storeId = resolveStoreIdRef.current?.(place);
        const isVisited = storeId ? visitedIds.includes(storeId) : false;
        placeVisitMapRef.current.set(place.step, isVisited);

        const markerEl = createStepMarker(place.step, false, isVisited);
        markerElementsRef.current.set(place.step, markerEl);

        const overlay = new kakao.maps.CustomOverlay({
          position,
          content: markerEl,
          yAnchor: 1.2,
        });
        overlay.setMap(map);
        overlays.push(overlay);

        markerEl.addEventListener("click", (event) => {
          event.stopPropagation();
          onPlaceSelectRef.current(place);
          map.panTo(position);
        });
      });

      const polyline = new kakao.maps.Polyline({
        path,
        strokeWeight: 4,
        strokeColor: "#3B82F6",
        strokeOpacity: 0.75,
        strokeStyle: "solid",
      });
      polyline.setMap(map);

      if (geocodedPlaces.length === 1) {
        map.setCenter(center);
      } else {
        map.setBounds(bounds, 48, 48, 48, 48);
      }

      const resizeTimer = window.setTimeout(() => map.relayout(), 100);

      cleanupRef.current = () => {
        window.clearTimeout(resizeTimer);
        overlays.forEach((overlay) => overlay.setMap(null));
        polyline.setMap(null);
        markerElementsRef.current.clear();
      };

      setMapReady(true);
    } catch (error) {
      console.error("[KakaoMap] Failed to initialize map:", error);
      setLoadError(true);
    }
  }, [geocodedPlaces]);

  useEffect(() => {
    if (!mapReady) return;
    geocodedPlaces.forEach((place) => {
      placeVisitMapRef.current.set(place.step, isPlaceVisited(place));
    });
    updateMarkerStyles(selectedPlace?.step ?? null);
  }, [visitedStoreIds, geocodedPlaces, isPlaceVisited, mapReady, selectedPlace, updateMarkerStyles]);

  const requestMapInit = useCallback(() => {
    if (!isKakaoMapsAvailable()) {
      console.error("[KakaoMap] Kakao Maps SDK is not available on window");
      setLoadError(true);
      return;
    }

    window.kakao.maps.load(() => {
      initMap();
    });
  }, [initMap]);

  useEffect(() => {
    if (isKakaoMapsAvailable()) {
      setScriptNeeded(false);
      requestMapInit();
    }

    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [requestMapInit]);

  const handleScriptLoad = () => {
    requestMapInit();
  };

  const handleScriptError = (error: unknown) => {
    console.error("[KakaoMap] Failed to load Kakao Maps script:", error);
    setLoadError(true);
  };

  const handleCloseSheet = () => {
    setSelectedPlace(null);
  };

  if (!KAKAO_MAP_KEY) {
    return (
      <section className="mx-5 mb-6 overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
        <div className="flex h-52 flex-col items-center justify-center gap-2 text-center">
          <MapPin className="h-8 w-8 text-gray-300" />
          <p className="text-sm font-semibold text-gray-500">지도를 불러올 수 없어요</p>
          <p className="text-xs text-gray-400">
            NEXT_PUBLIC_KAKAO_MAP_KEY 환경 변수를 확인해주세요.
          </p>
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="mx-5 mb-6 overflow-hidden rounded-2xl bg-gray-100 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
        <div className="flex h-52 flex-col items-center justify-center gap-2 text-center">
          <MapPin className="h-8 w-8 text-gray-300" />
          <p className="text-sm font-semibold text-gray-500">카카오 지도 SDK 로드 실패</p>
          <p className="text-xs text-gray-400">API 키와 도메인 설정을 확인해주세요.</p>
        </div>
      </section>
    );
  }

  return (
    <>
      {scriptNeeded && (
        <Script
          src={KAKAO_MAP_SCRIPT_URL}
          strategy="afterInteractive"
          onLoad={handleScriptLoad}
          onError={handleScriptError}
        />
      )}
      <section className="mx-5 mb-6 overflow-hidden rounded-2xl ring-1 ring-gray-200 dark:ring-gray-700">
        <div className="relative h-64 w-full bg-gray-100 dark:bg-gray-800">
          {!mapReady && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              <p className="text-xs text-gray-400">지도 불러오는 중...</p>
            </div>
          )}
          <div ref={mapContainerRef} className="h-full w-full" />
          {selectedPlace && (
            <PlaceBottomSheet place={selectedPlace} onClose={handleCloseSheet} />
          )}
        </div>
      </section>
    </>
  );
}
