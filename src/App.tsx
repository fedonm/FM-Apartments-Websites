import { useEffect, useMemo, useState } from 'react';
import { FaqAccordion } from './components/FaqAccordion';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InquiryForm } from './components/InquiryForm';
import { Lightbox } from './components/Lightbox';
import { PropertyShowcase } from './components/PropertyShowcase';
import { RegionSection } from './components/RegionSection';
import { ScrollToTop } from './components/ScrollToTop';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { PROPERTIES } from './data/properties';
import { TRANSLATIONS } from './data/translations';
import type { GalleryManifestItem } from './shared/catalog';
import type { GalleryImage, PropertyItem } from './types';
import { scrollToElementById, scrollToPageTop } from './utils/scroll';

function ResidencesApp() {
  const { language } = useLanguage();
  const [activePropertyId, setActivePropertyId] = useState<PropertyItem['id']>(PROPERTIES[0].id);
  const [focusTimestamp, setFocusTimestamp] = useState<number>(0);

  const [lightboxImages, setLightboxImages] = useState<GalleryImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [manifestFiles, setManifestFiles] = useState<Record<string, GalleryManifestItem[]>>({});

  // Keep the address bar clean by stripping legacy #top URL fragments
  useEffect(() => {
    const cleanTopHash = () => {
      if (window.location.hash === '#top') {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`,
        );
        scrollToPageTop();
      }
    };

    if (window.location.hash === '#top') {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }

    window.addEventListener('hashchange', cleanTopHash);
    return () => window.removeEventListener('hashchange', cleanTopHash);
  }, []);

  // Auto-discover any extra optimized WebP/JPG photos placed in public/images/<slug>/<room>/
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/gallery-manifest', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { galleries?: Record<string, GalleryManifestItem[]> } | null) => {
        if (data?.galleries) {
          setManifestFiles(data.galleries);
        }
      })
      .catch(() => {
        // Ignore offline/aborted/static fetch failures
      });
    return () => {
      controller.abort();
    };
  }, []);

  const activePropertyIndex = useMemo(() => {
    const idx = PROPERTIES.findIndex((p) => p.id === activePropertyId);
    return idx >= 0 ? idx : 0;
  }, [activePropertyId]);

  const activeProperty = PROPERTIES[activePropertyIndex];

  // Picking another residence from header updates active residence (syncing form) and scrolls straight to it
  const handleSelectResidenceFromHeader = (propertyId: PropertyItem['id']) => {
    setActivePropertyId(propertyId);
    scrollToElementById('active-residence');
  };

  const handleInquireProperty = (propertyId: PropertyItem['id']) => {
    setActivePropertyId(propertyId);
    setFocusTimestamp(Date.now());
    scrollToElementById('inquire');
  };

  const handleOpenLightbox = (images: GalleryImage[], initialIndex: number) => {
    setLightboxImages(images);
    setLightboxIndex(initialIndex);
  };

  const extraImages = useMemo<GalleryImage[]>(() => {
    const knownPaths = new Set(activeProperty.gallery.map((g) => g.src));
    const discovered = manifestFiles[activeProperty.slug] ?? [];
    return discovered
      .filter((item) => !knownPaths.has(item.src))
      .map((item, i) => ({
        id: `${activeProperty.slug}-auto-${i}`,
        src: item.src,
        category: item.category,
        caption: {
          en: `${activeProperty.title.en} — ${TRANSLATIONS.en.property.galleryFilters[item.category]} (${i + 1})`,
          el: `${activeProperty.title.el} — ${TRANSLATIONS.el.property.galleryFilters[item.category]} (${i + 1})`,
          ru: `${activeProperty.title.ru} — ${TRANSLATIONS.ru.property.galleryFilters[item.category]} (${i + 1})`,
          sr: `${activeProperty.title.sr} — ${TRANSLATIONS.sr.property.galleryFilters[item.category]} (${i + 1})`,
          mk: `${activeProperty.title.mk} — ${TRANSLATIONS.mk.property.galleryFilters[item.category]} (${i + 1})`,
        },
        alt: {
          en: `${activeProperty.title.en} ${TRANSLATIONS.en.property.galleryFilters[item.category]}`,
          el: `${activeProperty.title.el} — ${TRANSLATIONS.el.property.galleryFilters[item.category]}`,
          ru: `${activeProperty.title.ru} — ${TRANSLATIONS.ru.property.galleryFilters[item.category]}`,
          sr: `${activeProperty.title.sr} — ${TRANSLATIONS.sr.property.galleryFilters[item.category]}`,
          mk: `${activeProperty.title.mk} — ${TRANSLATIONS.mk.property.galleryFilters[item.category]}`,
        },
      }));
  }, [activeProperty, manifestFiles]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] dark:bg-[#0C1722] text-[#142536] dark:text-[#F2EFE9] transition-colors duration-200">
      <Header
        activePropertyId={activeProperty.id}
        onSelectResidence={handleSelectResidenceFromHeader}
      />

      <main className="flex-1">
        <Hero
          activeResidenceName={activeProperty.navLabel[language]}
          onExplore={() => scrollToElementById('active-residence')}
          onInquire={() => handleInquireProperty(activeProperty.id)}
        />

        {/* Single focused residence per scroll */}
        <section className="max-w-7xl mx-auto px-3.5 sm:px-8 pt-2 pb-6 sm:pt-6 sm:pb-16 lg:pt-8 lg:pb-22">
          <div key={activeProperty.id} className="animate-panel-enter">
            <PropertyShowcase
              property={activeProperty}
              extraImages={extraImages}
              onOpenLightbox={handleOpenLightbox}
              onInquireProperty={handleInquireProperty}
            />
          </div>
        </section>

        <RegionSection />
        <FaqAccordion />
        <InquiryForm
          activePropertyId={activeProperty.id}
          focusTimestamp={focusTimestamp}
        />
      </main>

      <Footer />
      <ScrollToTop />

      <Lightbox
        images={lightboxImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ResidencesApp />
      </LanguageProvider>
    </ThemeProvider>
  );
}
