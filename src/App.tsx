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
import type { GalleryImage, PropertyItem } from './types';

function ResidencesApp() {
  const { language } = useLanguage();
  const [activePropertyId, setActivePropertyId] = useState<PropertyItem['id']>(PROPERTIES[0].id);
  const [focusTimestamp, setFocusTimestamp] = useState<number>(0);

  const [lightboxImages, setLightboxImages] = useState<GalleryImage[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [manifestFiles, setManifestFiles] = useState<Record<string, string[]>>({});

  // Auto-discover any extra optimized WebP/JPG photos placed in public/images/<slug>/
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/gallery-manifest', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { galleries?: Record<string, string[]> } | null) => {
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

  const scrollToSection = (id: string) => {
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // Picking another residence from header updates active residence (syncing form) and scrolls straight to it
  const handleSelectResidenceFromHeader = (propertyId: PropertyItem['id']) => {
    setActivePropertyId(propertyId);
    window.setTimeout(() => scrollToSection('active-residence'), 40);
  };

  const handleInquireProperty = (propertyId: PropertyItem['id']) => {
    setActivePropertyId(propertyId);
    setFocusTimestamp(Date.now());
    scrollToSection('inquire');
  };

  const handleOpenLightbox = (images: GalleryImage[], initialIndex: number) => {
    setLightboxImages(images);
    setLightboxIndex(initialIndex);
  };

  const extraImages = useMemo<GalleryImage[]>(() => {
    const knownPaths = new Set(activeProperty.gallery.map((g) => g.src));
    const discovered = manifestFiles[activeProperty.slug] ?? [];
    return discovered
      .filter((src) => !knownPaths.has(src))
      .map((src, i) => ({
        id: `${activeProperty.slug}-auto-${i}`,
        src,
        category: 'exterior' as const,
        caption: {
          en: `${activeProperty.title.en} — Photo ${activeProperty.gallery.length + i + 1}`,
          el: `${activeProperty.title.el} — Φωτογραφία ${activeProperty.gallery.length + i + 1}`,
          ru: `${activeProperty.title.ru} — Фото ${activeProperty.gallery.length + i + 1}`,
          sr: `${activeProperty.title.sr} — Фото ${activeProperty.gallery.length + i + 1}`,
          mk: `${activeProperty.title.mk} — Фото ${activeProperty.gallery.length + i + 1}`,
        },
        alt: {
          en: `${activeProperty.title.en} residence photo`,
          el: `Φωτογραφία ${activeProperty.title.el}`,
          ru: `Фото резиденции ${activeProperty.title.ru}`,
          sr: `Фотографија резиденције ${activeProperty.title.sr}`,
          mk: `Фотографија од резиденцијата ${activeProperty.title.mk}`,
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
          onExplore={() => scrollToSection('active-residence')}
          onInquire={() => handleInquireProperty(activeProperty.id)}
        />

        {/* Single focused residence per scroll */}
        <section className="max-w-7xl mx-auto px-3.5 sm:px-8 py-6 sm:py-16 lg:py-22">
          <PropertyShowcase
            property={activeProperty}
            propertyOrder={activePropertyIndex}
            extraImages={extraImages}
            onOpenLightbox={handleOpenLightbox}
            onInquireProperty={handleInquireProperty}
          />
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
