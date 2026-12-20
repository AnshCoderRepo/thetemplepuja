"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import PoojaImageFallback from "./PoojaImageFallback";
import { isConfiguredImageSource } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

export interface PoojaImageProps {
  src?: string | null;
  alt?: string;
  className?: string;
  imgClassName?: string;
  fallbackSize?: "sm" | "md" | "lg" | "full";
  showBrandText?: boolean;
  onClick?: () => void;
  priority?: boolean;
  fit?: "contain" | "cover";
  onAspectRatioChange?: (ratio: number) => void;
}

export default function PoojaImage({
  src,
  alt = "Puja Ceremony",
  className = "",
  imgClassName = "",
  fallbackSize = "md",
  showBrandText = true,
  onClick,
  priority = false,
  fit = "contain",
  onAspectRatioChange,
}: PoojaImageProps) {
  const cleanSrc = typeof src === "string" ? src.trim() : "";
  const [currentSrc, setCurrentSrc] = useState(cleanSrc);
  const [hasFinalError, setHasFinalError] = useState(false);

  // Sync state whenever src prop updates
  useEffect(() => {
    setCurrentSrc(cleanSrc);
    setHasFinalError(false);
  }, [cleanSrc]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight && onAspectRatioChange) {
      onAspectRatioChange(naturalWidth / naturalHeight);
    }
  };

  const handleImageError = () => {
    if (currentSrc && currentSrc !== "/sample-puja.jpg") {
      // Graceful tier-1 recovery: fallback to verified local sacred asset
      setCurrentSrc("/sample-puja.jpg");
    } else {
      setHasFinalError(true);
    }
  };

  const isValid = Boolean(currentSrc) && !hasFinalError;

  if (!isValid) {
    return (
      <div
        onClick={onClick}
        className={`relative h-full w-full overflow-hidden ${className}`}
      >
        <PoojaImageFallback
          size={fallbackSize}
          alt={alt}
          showBrandText={showBrandText}
        />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`relative h-full w-full overflow-hidden bg-slate-950 flex items-center justify-center ${className}`}
    >
      {fit === "contain" && (
        <div className="absolute inset-0 bg-radial from-slate-900/80 to-slate-950 pointer-events-none" />
      )}

      <Image
        src={currentSrc}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
        className={cn(
          "relative z-0 transition-transform duration-300",
          fit === "cover" ? "object-cover" : "object-contain",
          imgClassName
        )}
        onLoad={handleImageLoad}
        onError={handleImageError}
        unoptimized={!isConfiguredImageSource(currentSrc)}
      />
    </div>
  );
}
