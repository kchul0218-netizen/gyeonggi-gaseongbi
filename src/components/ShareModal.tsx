"use client";

import { Copy, MessageCircle, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Toast from "@/components/Toast";
import {
  shareViaKakao,
  shareViaWebShare,
  type KakaoShareContent,
} from "@/lib/kakao-share";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  content: KakaoShareContent;
}

export default function ShareModal({ open, onClose, content }: ShareModalProps) {
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 2500);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(content.url);
      showToast("링크가 복사되었습니다!");
      onClose();
    } catch (error) {
      console.error("[ShareModal] Failed to copy link:", error);
      showToast("링크 복사에 실패했어요.");
    }
  };

  const handleKakaoShare = async () => {
    try {
      await shareViaKakao(content);
      onClose();
    } catch (kakaoError) {
      const message =
        kakaoError instanceof Error ? kakaoError.message : "Kakao share failed";
      console.warn("[ShareModal] Kakao share failed:", message);

      if (message.includes("NEXT_PUBLIC_KAKAO_APP_KEY")) {
        showToast("카카오 앱 키가 설정되지 않았어요.");
        return;
      }

      try {
        const shared = await shareViaWebShare(content);
        if (shared) {
          onClose();
          return;
        }
        showToast("카카오톡 공유를 사용할 수 없어요. 링크 복사를 이용해주세요.");
      } catch (webShareError) {
        console.error("[ShareModal] Web Share failed:", webShareError);
        showToast("공유에 실패했어요.");
      }
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className="fixed inset-x-0 bottom-0 z-[71] mx-auto w-full max-w-[480px] rounded-t-3xl bg-white px-5 pb-8 pt-4 shadow-2xl bottom-sheet-in dark:bg-gray-900"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="share-modal-title" className="text-base font-bold text-gray-900 dark:text-gray-100">
            공유하기
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label="닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">{content.title}</p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3.5 text-left transition-colors hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-600">
              <Copy className="h-5 w-5 text-gray-700 dark:text-gray-200" />
            </span>
            <span>
              <span className="block text-sm font-bold text-gray-900 dark:text-gray-100">링크 복사</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">URL을 클립보드에 복사</span>
            </span>
          </button>

          <button
            type="button"
            onClick={handleKakaoShare}
            className="flex items-center gap-3 rounded-2xl bg-[#FEE500] px-4 py-3.5 text-left transition-colors hover:bg-[#f5dc00]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3C1E1E]">
              <MessageCircle className="h-5 w-5 text-[#FEE500]" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#3C1E1E]">카카오톡 공유</span>
              <span className="text-xs text-[#3C1E1E]/70">친구에게 코스 정보 보내기</span>
            </span>
          </button>
        </div>
      </div>

      <Toast message={toastMessage} visible={toastVisible} />
    </>
  );
}
