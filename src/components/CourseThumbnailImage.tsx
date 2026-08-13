"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  COURSE_IMAGE_FALLBACK,
  resolveCourseThumbnail,
} from "@/lib/course-images";

interface CourseThumbnailImageProps {
  src?: string;
  region?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export default function CourseThumbnailImage({
  src,
  region,
  alt,
  className = "object-cover",
  sizes = "480px",
  priority = false,
}: CourseThumbnailImageProps) {
  const [imgSrc, setImgSrc] = useState(() => resolveCourseThumbnail(src, region));
  const [hasErrored, setHasErrored] = useState(false);

  useEffect(() => {
    setImgSrc(resolveCourseThumbnail(src, region));
    setHasErrored(false);
  }, [src, region]);

  const handleError = () => {
    if (hasErrored || imgSrc === COURSE_IMAGE_FALLBACK) return;
    setHasErrored(true);
    setImgSrc(COURSE_IMAGE_FALLBACK);
  };

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      onError={handleError}
    />
  );
}

export { COURSE_IMAGE_FALLBACK, resolveCourseThumbnail };
