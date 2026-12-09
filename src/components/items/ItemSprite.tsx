import { useState } from "react";
import { itemSpriteUrl } from "../../lib/items";

/** Item sprites are tiny pixel art: scale them up crisply, with a drawn bag if none exists. */
export function ItemSprite({
  slug,
  src,
  className = "h-12 w-12",
}: {
  slug: string;
  src?: string | null;
  className?: string;
}) {
  const sources = [src, itemSpriteUrl(slug)].filter((s, i, all): s is string => Boolean(s) && all.indexOf(s) === i);
  const [failed, setFailed] = useState(0);
  const url = sources[failed];

  if (!url) {
    return (
      <span className={`grid place-items-center text-[#c4ccd4] ${className}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-3/5 w-3/5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8h12l-1 12H7z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
      </span>
    );
  }
  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      draggable={false}
      onError={() => setFailed((n) => n + 1)}
      className={`object-contain ${className}`}
      style={{ imageRendering: "pixelated" }}
    />
  );
}
