import { useLayoutEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  containerClassName?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackLabel?: string;
  showLoader?: boolean;
}

export function ResilientImage({
  src,
  alt,
  containerClassName = 'relative w-full h-full overflow-hidden',
  className = '',
  loading = 'lazy',
  fallbackLabel,
  showLoader = true,
}: ResilientImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Synchronously detect cached/preloaded images on src change so there is zero loader flicker
  useLayoutEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EAE5DC] dark:bg-[#182B3D] text-[#4A5866] dark:text-[#B6C0CA] px-6 text-center ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 mb-2 text-[#6C7884] dark:text-[#98A6B4]" strokeWidth={1.5} />
        <span className="text-xs tracking-wide">{fallbackLabel ?? alt}</span>
      </div>
    );
  }

  const needsMinFrame = !loaded && !containerClassName.includes('w-full');

  return (
    <div
      className={`${containerClassName} ${
        !loaded ? 'bg-[#D9D4C9] dark:bg-[#162738]' : ''
      } ${needsMinFrame ? 'min-w-[220px] min-h-[150px] sm:min-w-[300px] sm:min-h-[200px]' : ''}`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-[filter,opacity,transform] duration-500 ease-out ${
          loaded ? 'blur-0 scale-100' : 'blur-xl scale-[1.06] opacity-75'
        }`}
      />

      {showLoader && !loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#0C1722]/18 dark:bg-[#0C1722]/32 pointer-events-none"
        >
          <div className="w-24 sm:w-32 h-[3px] rounded-full bg-[#F7F6F2]/30 dark:bg-[#F2EFE9]/20 backdrop-blur-sm overflow-hidden shadow-sm">
            <div className="h-full w-1/2 rounded-full bg-[#F7F6F2] dark:bg-[#C8B79A] animate-loading-bar" />
          </div>
        </div>
      )}
    </div>
  );
}
