"use client";

import Script from "next/script";
import { useEffect } from "react";
import { getKakaoAppKey, getKakaoSdkUrl, initializeKakaoSdk } from "@/lib/kakao-share";

export default function KakaoSdkInitializer() {
  const appKey = getKakaoAppKey();

  useEffect(() => {
    if (!appKey) {
      console.log("카카오 앱 키:", process.env.NEXT_PUBLIC_KAKAO_APP_KEY);
      alert("카카오 키가 설정되지 않았습니다.");
    }
  }, [appKey]);

  if (!appKey) {
    return null;
  }

  return (
    <Script
      id="kakao-js-sdk"
      src={getKakaoSdkUrl()}
      strategy="afterInteractive"
      onLoad={() => {
        const initialized = initializeKakaoSdk();
        if (!initialized) {
          console.error(
            "[KakaoSdk] init failed — check NEXT_PUBLIC_KAKAO_APP_KEY and allowed domains in Kakao Developers console.",
          );
        }
      }}
      onError={() => {
        console.error("[KakaoSdk] script failed to load");
        alert("카카오 키가 설정되지 않았습니다.");
      }}
    />
  );
}
