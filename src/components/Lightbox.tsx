import { useEffect } from 'react';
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

  const isOpen = currentIndex !== null && images.length > 0;
  const safeIndex = isOpen ? Math.min(Math.max(currentIndex, 0), images.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && images.length > 1) {
        onChangeIndex((safeIndex + 1) % images.length);
      } else if (event.key === 'ArrowLeft' && images.length > 1) {
        onChangeIndex((safeIndex - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, safeIndex, images.length, onClose, onChangeIndex]);

  if (!isOpen) return null;

  const active = images[safeIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D1A26]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-8"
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
          className="inline-flex items-center gap-2 px-3 py-2 text-[#EAE5DC] hover:bg-[#FFFFFF]/10 transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">{t.lightbox.close}</span>
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Main Image Frame */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIndex - 1 + images.length) % images.length)}
            aria-label={t.lightbox.prev}
            className="absolute left-0 sm:left-2 z-10 p-3 text-[#EAE5DC] bg-[#142536]/65 hover:bg-[#142536] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.75} />
          </button>
        )}

        <ResilientImage
          src={active.src}
          alt={active.alt[language]}
          className="max-h-[75vh] max-w-full w-auto h-auto object-contain"
          fallbackLabel={active.caption[language]}
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((safeIndex + 1) % images.length)}
            aria-label={t.lightbox.next}
            className="absolute right-0 sm:right-2 z-10 p-3 text-[#EAE5DC] bg-[#142536]/65 hover:bg-[#142536] transition-colors cursor-pointer"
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
