"use client";
import { memo, useState } from "react";
import { Music2 } from "lucide-react";

interface Props { src?: string; alt: string; className?: string; rounded?: string; priority?: boolean }

/** Gambar sampul dengan lazy loading dan fallback bila artwork tidak tersedia. */
function ArtworkBase({ src, alt, className = "", rounded = "rounded-xl", priority }: Props) {
  const [failed, setFailed] = useState(false);
  const show = src && !failed;
  return (
    <div className={`relative overflow-hidden bg-raised shrink-0 ${rounded} ${className}`}>
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src} alt={alt} draggable={false}
          loading={priority ? "eager" : "lazy"} decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-mute" role="img" aria-label={`${alt} (artwork tidak tersedia)`}>
          <Music2 className="h-1/3 w-1/3" aria-hidden />
        </div>
      )}
    </div>
  );
}
export const Artwork = memo(ArtworkBase);
