import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, TouchEvent } from 'react';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  Film,
  Layers,
  MapPin,
  Maximize2,
  ShieldCheck,
  Trees,
  Users,
  Utensils,
  Wind,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { buildOpenStreetMapLinkUrl } from '../shared/catalog';
import type { GalleryCategory, GalleryImage, PropertyItem, PropertyTab } from '../types';
import { ResilientImage } from './ResilientImage';

interface PropertyShowcaseProps {
  property: PropertyItem;
  extraImages: GalleryImage[];
  onOpenLightbox: (images: GalleryImage[], initialIndex: number) => void;
  onInquireProperty: (propertyId: PropertyItem['id']) => void;
}

const AMENITY_ICONS = {
  climate: Wind,
  kitchen: Utensils,
  outdoor: Trees,
  parking: ShieldCheck,
} as const;

export function PropertyShowcase({
  property,
  extraImages,
  onOpenLightbox,
  onInquireProperty,
}: PropertyShowcaseProps) {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<PropertyTab>('overview');
  const [galleryCategory, setGalleryCategory] = useState<GalleryCategory>('all');
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<'fade' | 'next' | 'prev'>('fade');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  // Reset gallery filter and preview index when switching to another residence
  useEffect(() => {
    setGalleryCategory('all');
    setFeaturedIndex(0);
    setSlideDirection('fade');
  }, [property.id]);

  const allGalleryImages: GalleryImage[] = [...property.gallery, ...extraImages];
  const safeFeaturedIndex =
    allGalleryImages.length > 0 ? Math.min(featuredIndex, allGalleryImages.length - 1) : 0;
  const featuredImage = allGalleryImages[safeFeaturedIndex];
  const featuredSrc = featuredImage?.src ?? property.heroImage;
  const featuredAlt = featuredImage?.alt[language] ?? property.title[language];

  // Preload adjacent photos for instantaneous arrow and swipe switching
  useEffect(() => {
    if (allGalleryImages.length <= 1) return;
    const prevIdx = (safeFeaturedIndex - 1 + allGalleryImages.length) % allGalleryImages.length;
    const nextIdx = (safeFeaturedIndex + 1) % allGalleryImages.length;
    for (const idx of [prevIdx, nextIdx]) {
      const pre = new Image();
      pre.src = allGalleryImages[idx].src;
    }
  }, [allGalleryImages, safeFeaturedIndex]);

  const goToPrevPhoto = () => {
    if (allGalleryImages.length <= 1) return;
    setSlideDirection('prev');
    setFeaturedIndex((prev) => (prev - 1 + allGalleryImages.length) % allGalleryImages.length);
  };

  const goToNextPhoto = () => {
    if (allGalleryImages.length <= 1) return;
    setSlideDirection('next');
    setFeaturedIndex((prev) => (prev + 1) % allGalleryImages.length);
  };

  const handlePhotoTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    didSwipeRef.current = false;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handlePhotoTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || allGalleryImages.length <= 1 || e.changedTouches.length === 0) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) {
        goToNextPhoto();
      } else {
        goToPrevPhoto();
      }
    }
  };

  const handlePhotoKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (allGalleryImages.length <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrevPhoto();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNextPhoto();
    }
  };

  const handleMainPhotoClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    onOpenLightbox(allGalleryImages, safeFeaturedIndex);
  };

  const filteredGallery =
    galleryCategory === 'all'
      ? allGalleryImages
      : allGalleryImages.filter((img) => img.category === galleryCategory);

  const tabs: { key: PropertyTab; label: string }[] = [
    { key: 'overview', label: t.tabs.overview },
    { key: 'gallery', label: `${t.tabs.gallery} (${allGalleryImages.length})` },
    { key: 'amenities', label: t.tabs.amenities },
    { key: 'location', label: t.tabs.location },
    { key: 'inquire', label: t.tabs.inquire },
  ];

  const galleryCategories: { key: GalleryCategory; label: string }[] = [
    { key: 'all', label: t.property.galleryFilters.all },
    { key: 'bedrooms', label: t.property.galleryFilters.bedrooms },
    { key: 'living', label: t.property.galleryFilters.living },
    { key: 'kitchen', label: t.property.galleryFilters.kitchen },
    { key: 'bathroom', label: t.property.galleryFilters.bathroom },
    {
      key: 'balcony',
      label:
        property.id === 'kalokairaki'
          ? t.property.galleryFilters.outside
          : t.property.galleryFilters.balcony,
    },
  ];


  const featuredSwapAnimation =
    slideDirection === 'next'
      ? 'animate-slide-next'
      : slideDirection === 'prev'
        ? 'animate-slide-prev'
        : 'animate-photo-swap';

  return (
    <article
      id="active-residence"
      className="bg-[#FFFFFF] dark:bg-[#122130] shadow-[0_18px_54px_rgba(20,37,54,0.06)] dark:shadow-[0_18px_54px_rgba(0,0,0,0.32)] transition-colors duration-200 scroll-mt-16 sm:scroll-mt-24"
    >
      {/* Minimalist Editorial Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col bg-[#EAE5DC] dark:bg-[#182B3D]">
          <div
            onTouchStart={handlePhotoTouchStart}
            onTouchEnd={handlePhotoTouchEnd}
            onKeyDown={handlePhotoKeyDown}
            className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[420px] overflow-hidden group select-none touch-pan-y"
          >
            <button
              type="button"
              onClick={handleMainPhotoClick}
              aria-label={t.property.openGallery}
              className="block w-full h-full cursor-pointer touch-manipulation text-left"
            >
              <ResilientImage
                key={featuredSrc}
                src={featuredSrc}
                alt={featuredAlt}
                loading="eager"
                containerClassName="absolute inset-0 w-full h-full overflow-hidden"
                className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${featuredSwapAnimation}`}
                fallbackLabel={property.title[language]}
              />
            </button>

            {allGalleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevPhoto();
                  }}
                  aria-label={t.lightbox.prev}
                  className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#142536]/80 hover:bg-[#142536] active:scale-95 text-[#F7F6F2] backdrop-blur-sm border border-[#F7F6F2]/15 transition-all touch-manipulation cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNextPhoto();
                  }}
                  aria-label={t.lightbox.next}
                  className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#142536]/80 hover:bg-[#142536] active:scale-95 text-[#F7F6F2] backdrop-blur-sm border border-[#F7F6F2]/15 transition-all touch-manipulation cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                </button>
                <span className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 z-10 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-medium bg-[#142536]/80 text-[#F7F6F2] backdrop-blur-sm tabular-nums pointer-events-none">
                  {safeFeaturedIndex + 1} / {allGalleryImages.length}
                </span>
              </>
            )}

            <button
              type="button"
              onClick={handleMainPhotoClick}
              aria-label={t.property.openGallery}
              className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 z-10 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-medium bg-[#142536]/85 text-[#F7F6F2] backdrop-blur-sm hover:bg-[#142536] active:scale-95 transition-all touch-manipulation cursor-pointer"
            >
              <Expand className="w-3 h-3 sm:w-3.5 sm:h-3.5" strokeWidth={1.75} />
              <span>
                {t.property.openGallery} · {allGalleryImages.length}
              </span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 p-4 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <a
              href={property.spitogatosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#142536] dark:text-[#F2EFE9] underline underline-offset-4 decoration-[#C5B396] dark:decoration-[#C8B79A]/70 hover:decoration-[#142536] dark:hover:decoration-[#F2EFE9] transition-colors tabular-nums mb-2.5 sm:mb-4"
            >
              <span>
                {t.property.spitogatosListing} (#{property.spitogatosId})
              </span>
              <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.75} />
            </a>

            <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-normal text-[#142536] dark:text-[#F2EFE9] leading-[1.1] mb-1.5 sm:mb-3">
              {property.title[language]}
            </h2>

            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#54664E] dark:text-[#95B08C] mb-3 sm:mb-5">
              <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.75} />
              <span>{property.locationLabel[language]}</span>
            </p>

            <p className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-snug sm:leading-relaxed mb-4 sm:mb-8">
              {property.shortTagline[language]}
            </p>

            {/* Unboxed Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-3 gap-x-3 sm:gap-y-5 sm:gap-x-4 py-3 sm:py-5 border-t border-b border-[#EAE5DC] dark:border-[#243647]">
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6C7884] dark:text-[#8E9FB0] mb-0.5 sm:mb-1">
                  {t.property.size}
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#142536] dark:text-[#F2EFE9] tabular-nums">
                  {property.specs.sizeSqm} {t.property.sqmUnit}
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6C7884] dark:text-[#8E9FB0] mb-0.5 sm:mb-1">
                  {t.property.level}
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#142536] dark:text-[#F2EFE9]">
                  {property.specs.floorLabel[language]}
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6C7884] dark:text-[#8E9FB0] mb-0.5 sm:mb-1">
                  {t.property.bedrooms}
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#142536] dark:text-[#F2EFE9] tabular-nums">
                  {property.specs.bedrooms} / {property.specs.bathrooms}{' '}
                  {property.specs.bathrooms === 1 ? t.property.bathShort : t.property.bathShortPlural}
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#6C7884] dark:text-[#8E9FB0] mb-0.5 sm:mb-1">
                  {t.property.capacity}
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#142536] dark:text-[#F2EFE9] tabular-nums">
                  {t.property.upTo} {property.specs.maxGuests}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 sm:pt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onInquireProperty(property.id)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-medium bg-[#142536] dark:bg-[#C8B79A] text-[#F7F6F2] dark:text-[#0C1722] hover:bg-[#263B50] dark:hover:bg-[#D8C9AF] transition-colors cursor-pointer text-center sm:whitespace-nowrap shrink-0"
            >
              <span>{t.property.selectProperty}</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated 5-Tab Categories Menu — wraps cleanly on phones with zero horizontal scroll */}
      <div className="bg-[#FBF9F6] dark:bg-[#0F1C2A]">
        <div
          className="flex flex-wrap items-center border-b border-[#EAE5DC]/75 dark:border-[#1E3144]/75 px-4 sm:px-8 lg:px-12 gap-x-4 gap-y-0 sm:gap-x-7"
          role="tablist"
          aria-label={`${property.title[language]} sections`}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`py-2.5 sm:py-4 px-0.5 sm:px-1 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors touch-manipulation active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'border-[#142536] dark:border-[#C8B79A] text-[#142536] dark:text-[#F2EFE9]'
                    : 'border-transparent text-[#6C7884] dark:text-[#93A4B5] hover:text-[#142536] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div key={`${property.id}-${activeTab}`} className="p-4 sm:p-10 lg:p-12 animate-panel-enter">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
              <div className="lg:col-span-7 space-y-4 sm:space-y-6">
                <div className="space-y-2.5 sm:space-y-4">
                  {property.description.map((paragraph, i) => (
                    <p key={i} className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed sm:leading-[1.75]">
                      {paragraph[language]}
                    </p>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-3 sm:pt-4 border-t border-[#EAE5DC] dark:border-[#243647] text-xs sm:text-sm">
                  <div className="flex items-center gap-2 sm:gap-2.5 text-[#142536] dark:text-[#F2EFE9]">
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0" strokeWidth={1.75} />
                    <span className="tabular-nums">
                      {property.specs.sizeSqm} {t.property.sqmUnit}
                      {property.specs.outdoorSqm
                        ? ` (${property.specs.outdoorSqm} ${t.property.outdoorTotal})`
                        : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-[#142536] dark:text-[#F2EFE9]">
                    <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0" strokeWidth={1.75} />
                    <span className="tabular-nums">
                      {property.specs.plotSqm.toLocaleString()} {t.property.sqmUnit} {t.property.plot}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-[#142536] dark:text-[#F2EFE9]">
                    <BedDouble className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0" strokeWidth={1.75} />
                    <span className="tabular-nums">
                      {property.specs.bedrooms}{' '}
                      {property.specs.bedrooms === 1 ? t.property.bedroomShort : t.property.bedroomShortPlural}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-[#142536] dark:text-[#F2EFE9]">
                    <Bath className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0" strokeWidth={1.75} />
                    <span className="tabular-nums">
                      {property.specs.bathrooms}{' '}
                      {property.specs.bathrooms === 1 ? t.property.bathShort : t.property.bathShortPlural}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-2.5 text-[#142536] dark:text-[#F2EFE9]">
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0" strokeWidth={1.75} />
                    <span className="tabular-nums">
                      {t.property.upTo} {property.specs.maxGuests} {t.inquiry.guestOption}
                    </span>
                  </div>
                </div>

                {/* Highlights + Recent Updates (Spitogatos link removed here since relocated to card header) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-4 sm:pt-6 border-t border-[#EAE5DC] dark:border-[#243647]">
                  <div>
                    <h3 className="font-display text-lg sm:text-xl text-[#142536] dark:text-[#F2EFE9] mb-2 sm:mb-3">
                      {t.property.highlightsTitle}
                    </h3>
                    <ul className="space-y-1.5 sm:space-y-2">
                      {property.highlights.map((item) => (
                        <li key={item.en} className="flex items-start gap-2 sm:gap-2.5 text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA]">
                          <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0 mt-0.5" strokeWidth={2} />
                          <span>{item[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-display text-lg sm:text-xl text-[#142536] dark:text-[#F2EFE9] mb-2 sm:mb-3">
                      {t.property.renovationsTitle}
                    </h3>
                    <ul className="space-y-1.5 sm:space-y-2">
                      {property.specs.renovations.map((ren) => (
                        <li key={ren.en} className="flex items-start gap-2 sm:gap-2.5 text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA]">
                          <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C5B396] dark:text-[#C8B79A] shrink-0 mt-0.5" strokeWidth={2} />
                          <span>{ren[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Future Video Slot */}
              <div className="lg:col-span-5">
                <div className="aspect-video relative overflow-hidden bg-[#142536] border border-[#DDD7CB] dark:border-[#243647]">
                  {property.videoSlot.url ? (
                    <video
                      src={property.videoSlot.url}
                      poster={property.videoSlot.poster}
                      controls
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <ResilientImage
                        src={property.videoSlot.poster}
                        alt={property.videoSlot.label[language]}
                        showLoader={false}
                        containerClassName="w-full h-full overflow-hidden"
                        className="w-full h-full object-cover opacity-40"
                        fallbackLabel={property.videoSlot.label[language]}
                      />
                      <div className="absolute inset-0 bg-[#0C1722]/55 flex flex-col items-center justify-center p-6 text-center text-[#F7F6F2]">
                        <div className="w-12 h-12 rounded-full border border-[#F7F6F2]/55 flex items-center justify-center mb-3">
                          <Film className="w-5 h-5" strokeWidth={1.5} />
                        </div>
                        <p className="font-display text-xl">{property.videoSlot.label[language]}</p>
                      </div>
                    </>
                  )}
                </div>
                <p className="mt-2.5 text-xs text-[#6C7884] dark:text-[#98A8B8] flex items-center gap-2">
                  <span>{t.property.videoSoon}</span>
                  <span aria-hidden="true">·</span>
                  <span>16:9</span>
                </p>
              </div>
            </div>
          )}

          {/* 2. GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" role="group" aria-label="Filter gallery photos">
                {galleryCategories.map((cat) => {
                  const count =
                    cat.key === 'all'
                      ? allGalleryImages.length
                      : allGalleryImages.filter((img) => img.category === cat.key).length;
                  const active = galleryCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setGalleryCategory(cat.key)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-sm font-medium transition-all touch-manipulation active:scale-95 cursor-pointer whitespace-nowrap shrink-0 border ${
                        active
                          ? 'bg-[#142536] dark:bg-[#C8B79A] text-[#F7F6F2] dark:text-[#0C1722] border-[#142536] dark:border-[#C8B79A]'
                          : 'bg-[#FFFFFF] dark:bg-[#122130] text-[#4A5866] dark:text-[#B6C0CA] border-[#DDD7CB] dark:border-[#243647] hover:border-[#142536] dark:hover:border-[#C8B79A]'
                      }`}
                    >
                      {cat.label}
                      <span
                        className={`ml-1 sm:ml-1.5 tabular-nums ${
                          active ? 'text-[#C5B396] dark:text-[#243647]' : 'text-[#6C7884] dark:text-[#8E9FB0]'
                        }`}
                      >
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {filteredGallery.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
                  {filteredGallery.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => onOpenLightbox(filteredGallery, idx)}
                      className="group text-left bg-[#FFFFFF] dark:bg-[#122130] border border-[#DDD7CB] dark:border-[#243647] overflow-hidden touch-manipulation active:scale-[0.985] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#54664E]"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#EAE5DC] dark:bg-[#182B3D] relative">
                        <ResilientImage
                          src={img.src}
                          alt={img.alt[language]}
                          loading="eager"
                          containerClassName="absolute inset-0 w-full h-full overflow-hidden"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                          fallbackLabel={img.caption[language]}
                        />
                        <div className="absolute inset-0 bg-[#142536]/0 group-hover:bg-[#142536]/20 transition-colors flex items-center justify-center">
                          <Expand className="w-5 h-5 sm:w-6 sm:h-6 text-[#F7F6F2] opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={1.75} />
                        </div>
                      </div>
                      <div className="p-2.5 sm:p-4">
                        <p className="text-[11px] sm:text-sm text-[#4A5866] dark:text-[#B6C0CA] leading-snug line-clamp-2 sm:line-clamp-none">
                          {img.caption[language]}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-8 sm:py-10 px-4 sm:px-6 bg-[#FFFFFF] dark:bg-[#122130] border border-[#DDD7CB] dark:border-[#243647] text-center space-y-2.5 sm:space-y-3">
                  <p className="text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA]">{t.property.galleryEmptyCategory}</p>
                  <button
                    type="button"
                    onClick={() => setGalleryCategory('all')}
                    className="text-xs sm:text-sm font-medium text-[#142536] dark:text-[#F2EFE9] underline underline-offset-4 decoration-[#54664E] dark:decoration-[#C8B79A] cursor-pointer"
                  >
                    {t.property.galleryShowAll}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3. AMENITIES */}
          {activeTab === 'amenities' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 sm:gap-y-8">
              {property.amenities.map((group) => {
                const Icon = AMENITY_ICONS[group.key];
                return (
                  <div key={group.key} className="border-t border-[#DDD7CB] dark:border-[#243647] pt-3.5 sm:pt-5">
                    <div className="flex items-center gap-2 sm:gap-2.5 mb-2.5 sm:mb-4">
                      <Icon className="w-4 h-4 text-[#54664E] dark:text-[#95B08C]" strokeWidth={1.75} />
                      <h3 className="font-display text-lg sm:text-2xl text-[#142536] dark:text-[#F2EFE9] font-normal">
                        {group.title[language]}
                      </h3>
                    </div>
                    <ul className="space-y-1.5 sm:space-y-2.5">
                      {group.items.map((item) => (
                        <li key={item.label.en} className="flex items-start gap-2 sm:gap-2.5 text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA]">
                          <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0 mt-0.5" strokeWidth={1.75} />
                          <span>{item.label[language]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {/* 4. LOCATION */}
          {activeTab === 'location' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
              <div className="lg:col-span-6 space-y-4 sm:space-y-6">
                <p className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
                  {property.locationGuide.summary[language]}
                </p>

                <div>
                  <h3 className="font-display text-lg sm:text-xl text-[#142536] dark:text-[#F2EFE9] mb-2 sm:mb-3">
                    {t.property.distancesTitle}
                  </h3>
                  <dl className="divide-y divide-[#EAE5DC] dark:divide-[#243647] border-t border-b border-[#EAE5DC] dark:border-[#243647]">
                    {property.locationGuide.distances.map((dist) => (
                      <div key={dist.place.en} className="py-2 sm:py-3 flex items-center justify-between gap-4 text-xs sm:text-sm">
                        <dt className="text-[#4A5866] dark:text-[#B6C0CA]">{dist.place[language]}</dt>
                        <dd className="font-medium text-[#142536] dark:text-[#F2EFE9] text-right tabular-nums">
                          {dist.value[language]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <h3 className="font-display text-lg sm:text-xl text-[#142536] dark:text-[#F2EFE9] mb-2 sm:mb-3">
                    {t.property.tipsTitle}
                  </h3>
                  <ul className="space-y-1.5 sm:space-y-2">
                    {property.locationGuide.neighborhoodTips.map((tip) => (
                      <li key={tip.en} className="flex items-start gap-2 sm:gap-2.5 text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA]">
                        <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0 mt-0.5" strokeWidth={1.75} />
                        <span>{tip[language]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-2 sm:space-y-2.5">
                <div className="aspect-[16/10] sm:aspect-[4/3] w-full bg-[#EAE5DC] dark:bg-[#182B3D] border border-[#DDD7CB] dark:border-[#243647] overflow-hidden">
                  <iframe
                    title={`${property.title[language]} — ${t.property.mapTitle}`}
                    src={property.locationGuide.mapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full border-0 grayscale-[18%] dark:invert-[90%] dark:hue-rotate-180 dark:contrast-90"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] sm:text-xs text-[#6C7884] dark:text-[#93A4B5]">
                  <span className="hidden tabular-nums">
                    {property.locationGuide.coordinates.lat.toFixed(6)}° N,{' '}
                    {property.locationGuide.coordinates.lng.toFixed(6)}° E
                  </span>
                  <a
                    href={buildOpenStreetMapLinkUrl(
                      property.locationGuide.coordinates.lat,
                      property.locationGuide.coordinates.lng,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#142536] dark:hover:text-[#F2EFE9] underline underline-offset-4 transition-colors"
                  >
                    <span>{t.property.openMap}</span>
                    <ExternalLink className="w-3 h-3" strokeWidth={1.75} />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* 5. INQUIRE & STAY */}
          {activeTab === 'inquire' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
              <div className="lg:col-span-8 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 sm:gap-2.5 text-[#54664E] dark:text-[#95B08C]">
                  <CalendarHeart className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />
                  <span className="text-[11px] sm:text-xs font-medium tracking-wider uppercase">
                    {t.property.directBookingTitle}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-3xl text-[#142536] dark:text-[#F2EFE9] font-normal">
                  {property.title[language]}
                </h3>

                <p className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
                  {property.stayTerms.summary[language]}
                </p>

                <ul className="space-y-1.5 sm:space-y-2.5 pt-1 sm:pt-2">
                  {property.stayTerms.points.map((pt) => (
                    <li key={pt.en} className="flex items-start gap-2 sm:gap-2.5 text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA]">
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#54664E] dark:text-[#95B08C] shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{pt[language]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-4 bg-[#FFFFFF] dark:bg-[#122130] border border-[#DDD7CB] dark:border-[#243647] p-4 sm:p-8 space-y-3 sm:space-y-4">
                <p className="text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
                  {t.property.directBookingNote}
                </p>
                <button
                  type="button"
                  onClick={() => onInquireProperty(property.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 text-xs sm:text-sm font-medium bg-[#142536] dark:bg-[#C8B79A] text-[#F7F6F2] dark:text-[#0C1722] hover:bg-[#263B50] dark:hover:bg-[#D8C9AF] transition-colors cursor-pointer"
                >
                  <span>{t.property.selectProperty}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
