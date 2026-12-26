import React from 'react';
import { ImageOff } from 'lucide-react';
import { sanitizeImageUrl } from '../utils/security.js';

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
    <div className={`relative h-full w-full overflow-hidden bg-[#efe9df] dark:bg-[#262421] ${className}`}>
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#efe9df] dark:bg-[#262421]"
        />
      )}

      {failed ? (
        <div
          onClick={onClick}
          className={`h-full w-full flex flex-col items-center justify-center gap-2 text-[#686056] dark:text-[#9d968b] p-4 ${
            onClick ? 'cursor-pointer' : ''
          }`}
        >
          <ImageOff className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          <span className="text-xs">Image unavailable</span>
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
          className={`h-full w-full object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            onClick ? 'cursor-pointer group-hover:scale-[1.03]' : ''
          } ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
