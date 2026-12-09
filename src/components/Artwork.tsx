import { forwardRef, useState } from "react";
import { artworkUrl, spriteUrl } from "../lib/api";

interface ArtworkProps {
  id: number;
  alt: string;
  /** Official artwork URL from /pokemon. `undefined` = use the standard URL, `null` = none exists. */
  artwork?: string | null;
  sprite?: string | null;
  className?: string;
  eager?: boolean;
}

/**
 * Official artwork first, the small game sprite if the artwork is missing,
 * and a drawn silhouette if both fail. Shows a skeleton until it loads.
 */
export const Artwork = forwardRef<HTMLImageElement, ArtworkProps>(function Artwork(
  { id, alt, artwork, sprite, className = "", eager = false },
  ref,
) {
  const sources = [artwork === undefined ? artworkUrl(id) : artwork, sprite ?? spriteUrl(id)].filter(
    (s): s is string => Boolean(s),
  );
  const [failed, setFailed] = useState(0);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const src = sources[failed];

  if (!src) {
    return (
      <span className={`grid place-items-center ${className}`} role="img" aria-label={alt || "No image available"}>
        <svg viewBox="0 0 64 64" className="h-1/2 w-1/2 text-navy/20" aria-hidden="true">
          <ellipse cx="32" cy="54" rx="18" ry="4" fill="currentColor" />
          <path d="M20 46c-4-10 1-24 12-24s16 14 12 24z" fill="currentColor" />
          <circle cx="32" cy="17" r="9" fill="currentColor" />
        </svg>
      </span>
    );
  }

  const isSprite = src !== sources[0] || (artwork === null && Boolean(sprite));
  const loaded = loadedSrc === src;

  return (
    <span className={`relative block ${className}`}>
      {!loaded && <span className="skeleton absolute inset-[12%] rounded-full opacity-70" aria-hidden="true" />}
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailed((n) => n + 1)}
        className={`relative h-full w-full object-contain transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        style={isSprite ? { imageRendering: "pixelated" } : undefined}
      />
    </span>
  );
});
