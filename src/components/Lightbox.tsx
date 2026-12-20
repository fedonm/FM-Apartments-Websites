import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { GalleryImage } from '../types';
import { ResilientImage } from './ResilientImage';

interface LightboxProps {
  images: GalleryImage[];
  currentIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function Lightbox({ images, currentIndex, onClose, onChangeIndex }: LightboxProps) {
  const { language, t } = useLanguage();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [slideDirection, setSlideDirection] = useState<'fade' | 'next' | 'prev'>('fade');

  const isOpen = currentIndex !== null && images.length > 0;
  const safeIndex = isOpen ? Math.min(Math.max(currentIndex, 0), images.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) {
      setSlideDirection('fade');
    }
  }, [isOpen]);

  const goToNext = useCallback(() => {
    if (images.length <= 1) return;
    setSlideDirection('next');
    onChangeIndex((safeIndex + 1) % images.length);
  }, [images.length, onChangeIndex, safeIndex]);

  const goToPrev = useCallback(() => {
    if (images.length <= 1) return;
    setSlideDirection('prev');
    onChangeIndex((safeIndex - 1 + images.length) % images.length);
  }, [images.length, onChangeIndex, safeIndex]);

  // Preload previous and next photos in the lightbox for instant switching
  useEffect(() => {
    if (!isOpen || images.length <= 1) return;
    const prevIdx = (safeIndex - 1 + images.length) % images.length;
    const nextIdx = (safeIndex + 1) % images.length;
    for (const idx of [prevIdx, nextIdx]) {
      const pre = new Image();
      pre.src = images[idx].src;
    }
  }, [isOpen, safeIndex, images]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        goToNext();
      } else if (event.key === 'ArrowLeft') {
        goToPrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, goToNext, goToPrev]);

  if (!isOpen) return null;

  const active = images[safeIndex];
  const swapClass =
    slideDirection === 'next'
      ? 'animate-slide-next'
      : slideDirection === 'prev'
        ? 'animate-slide-prev'
        : 'animate-photo-swap';

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || images.length <= 1 || e.changedTouches.length === 0) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1A26]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8 animate-modal-fade"
      role="dialog"
      aria-modal="true"
      aria-label={active.alt[language]}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between text-[#EAE5DC] text-xs sm:text-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="tabular-nums tracking-wide">
          {safeIndex + 1} {t.lightbox.of} {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.lightbox.close}
          className="inline-flex items-center gap-2 px-3 py-2 text-[#EAE5DC] hover:bg-[#FFFFFF]/10 transition-colors touch-manipulation cursor-pointer"
        >
          <span className="hidden sm:inline">{t.lightbox.close}</span>
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Main Image Frame with touch-swipe navigation */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 min-h-0 select-none touch-pan-y"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={goToPrev}
            aria-label={t.lightbox.prev}
            className="absolute left-0 sm:left-2 z-10 p-3 text-[#EAE5DC] bg-[#142536]/65 hover:bg-[#142536] active:scale-95 transition-all touch-manipulation cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.75} />
          </button>
        )}

        <ResilientImage
          key={active.src}
          src={active.src}
          alt={active.alt[language]}
          loading="eager"
          containerClassName="relative flex items-center justify-center max-h-[75vh] max-w-full overflow-hidden"
          className={`max-h-[75vh] max-w-full w-auto h-auto object-contain ${swapClass}`}
          fallbackLabel={active.caption[language]}
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={goToNext}
            aria-label={t.lightbox.next}
            className="absolute right-0 sm:right-2 z-10 p-3 text-[#EAE5DC] bg-[#142536]/65 hover:bg-[#142536] active:scale-95 transition-all touch-manipulation cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Caption */}
      <div
        className="text-center text-sm text-[#EAE5DC]/90 max-w-2xl mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {active.caption[language]}
      </div>
    </div>
  );
}
