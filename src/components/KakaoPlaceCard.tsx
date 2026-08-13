"use client";

import { ExternalLink, MapPin, Phone } from "lucide-react";
import { getKakaoMapPlaceUrl, getNaverMapSearchUrl } from "@/lib/map-links";
import type { KakaoPlace } from "@/types/kakao-place";

interface KakaoPlaceCardProps {
  place: KakaoPlace;
}

export default function KakaoPlaceCard({ place }: KakaoPlaceCardProps) {
  const naverMapUrl = getNaverMapSearchUrl(place.placeName);
  const kakaoMapUrl = getKakaoMapPlaceUrl(place);
  const displayAddress = place.roadAddressName || place.addressName;

  const handleCardClick = () => {
    window.open(kakaoMapUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleCardClick();
        }
      }}
      className="cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-gray-800 dark:ring-gray-700 dark:hover:shadow-lg"
    >
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-1 text-base font-bold text-gray-900 dark:text-gray-100">
              {place.placeName}
            </h3>
            {place.categoryName && (
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{place.categoryName}</p>
            )}
          </div>
          <span className="shrink-0 rounded-lg bg-[#FEE500] px-2 py-1 text-[10px] font-bold text-[#3C1E1E]">
            카카오
          </span>
        </div>

        <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
          {place.addressName && (
            <p className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400 dark:text-gray-500" />
              <span>
                <span className="font-semibold text-gray-500 dark:text-gray-400">지번</span> {place.addressName}
              </span>
            </p>
          )}
          {place.roadAddressName && (
            <p className="flex items-start gap-1.5 pl-5 text-gray-500 dark:text-gray-400">
              <span>
                <span className="font-semibold">도로명</span> {place.roadAddressName}
              </span>
            </p>
          )}
          {!place.addressName && displayAddress && (
            <p className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-400 dark:text-gray-500" />
              <span>{displayAddress}</span>
            </p>
          )}
          {place.phone && (
            <p className="flex items-center gap-1.5 pl-5 text-gray-500 dark:text-gray-400">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              {place.phone}
            </p>
          )}
        </div>

        <div
          className="mt-4 flex gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          <a
            href={naverMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#03C75A] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#02b351]"
          >
            네이버 지도로 보기
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={kakaoMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#FEE500] px-3 py-2.5 text-xs font-bold text-[#3C1E1E] transition-colors hover:bg-[#f5dc00]"
          >
            카카오 지도로 보기
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
