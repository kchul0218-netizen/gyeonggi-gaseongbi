"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import ShareModal from "@/components/ShareModal";
import type { KakaoShareContent } from "@/lib/kakao-share";

interface ShareButtonProps {
  title: string;
  description: string;
  imageUrl: string;
  url?: string;
  className?: string;
  iconClassName?: string;
  ariaLabel?: string;
  stopPropagation?: boolean;
}

export default function ShareButton({
  title,
  description,
  imageUrl,
  url,
  className = "flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-gray-900/90 dark:hover:bg-gray-800",
  iconClassName = "h-5 w-5 text-gray-700 dark:text-gray-200",
  ariaLabel = "공유하기",
  stopPropagation = false,
}: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [shareContent, setShareContent] = useState<KakaoShareContent | null>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      event.preventDefault();
      event.stopPropagation();
    }

    const resolvedUrl = url ?? window.location.href;
    setShareContent({
      title,
      description,
      imageUrl,
      url: resolvedUrl,
    });
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={className}
        aria-label={ariaLabel}
      >
        <Share2 className={iconClassName} strokeWidth={2.5} />
      </button>
      {shareContent && (
        <ShareModal
          open={open}
          onClose={() => setOpen(false)}
          content={shareContent}
        />
      )}
    </>
  );
}
