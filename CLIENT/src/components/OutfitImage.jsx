import React from 'react';
import { ImageOff } from 'lucide-react';
import { sanitizeImageUrl } from '../utils/security.js';

/**
 * Shared lazy-loading outfit image with skeleton shimmer, URL sanitization,
 * and graceful fallback when an image fails to load.
 */
export default function OutfitImage({ src, alt = 'Outfit', onClick, className = '' }) {
  const safeSrc = sanitizeImageUrl(src);
  const [loaded, setLoaded] = React.useState(false);
  const [failed, setFailed] = React.useState(!safeSrc);
  const imgRef = React.useRef(null);

  React.useEffect(() => {
    setFailed(!safeSrc);
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [safeSrc]);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 ${className}`}>
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse"
        />
      )}

      {failed ? (
        <div
          onClick={onClick}
          className={`h-full w-full flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600 p-4 ${
            onClick ? 'cursor-pointer' : ''
          }`}
        >
          <ImageOff className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
          <span className="text-[11px] font-medium">Image unavailable</span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={safeSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            setLoaded(true);
          }}
          onClick={onClick}
          className={`h-full w-full object-cover transition-all duration-500 ${
            onClick ? 'group-hover:scale-[1.03] cursor-pointer' : ''
          } ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.99]'}`}
        />
      )}
    </div>
  );
}
