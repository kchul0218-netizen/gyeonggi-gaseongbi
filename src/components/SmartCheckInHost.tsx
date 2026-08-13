"use client";

import { X } from "lucide-react";
import { BOTTOM_INSET } from "@/components/BottomNav";
import { useSmartCheckIn } from "@/hooks/useSmartCheckIn";

export default function SmartCheckInHost() {
  const { candidate, checkIn, dismiss } = useSmartCheckIn();

  if (!candidate) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[70] mx-auto w-full max-w-[480px] px-4"
      style={{ bottom: BOTTOM_INSET + 12 }}
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-gray-900 px-4 py-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.24)] ring-1 ring-white/10">
        <button
          type="button"
          onClick={checkIn}
          className="min-w-0 flex-1 text-left transition-opacity active:opacity-80"
        >
          <p className="text-sm font-bold leading-snug text-white">
            📍 혹시 지금{" "}
            <span className="text-blue-300">{candidate.name}</span>
            에 계신가요?
          </p>
          <p className="mt-1 text-xs font-semibold text-blue-200">👣 방문 인증하기</p>
        </button>

        <button
          type="button"
          onClick={dismiss}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20"
          aria-label="알림 닫기"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
