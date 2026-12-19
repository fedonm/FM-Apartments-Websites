import { ArrowDownRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  activeResidenceName: string;
  onExplore: () => void;
  onInquire: () => void;
}

export function Hero({ activeResidenceName, onExplore, onInquire }: HeroProps) {
  const { t } = useLanguage();

  return (
    <section
      id="top"
      className="relative w-full min-h-[82vh] sm:min-h-[88vh] flex items-end overflow-hidden bg-[#142536]"
    >
      <ResilientImage
        src="/images/hero/hero.webp"
        alt="Aegean Sea terrace in Hanioti, Halkidiki"
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover object-center"
        fallbackLabel="Hanioti, Halkidiki"
      />

      {/* Seamless top + bottom contrast scrim unifying hero photography with the transparent header */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0C1722]/55 via-[#0C1722]/15 to-[#0C1722]/85"
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-32 pb-12 sm:pb-16 lg:pb-20">
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#EAE5DC]/90 mb-4">
            {t.hero.kicker}
          </p>

          <h1
            className="font-display text-[#F7F6F2] font-normal leading-[1.06] tracking-tight mb-5"
            style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)' }}
          >
            {t.hero.headline}
          </h1>

          <p className="text-base sm:text-lg text-[#EAE5DC]/90 leading-relaxed max-w-2xl mb-8">
            {t.hero.lead}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#F7F6F2] text-[#142536] hover:bg-[#EAE5DC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {t.hero.ctaPrimary}: {activeResidenceName}
              </span>
              <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={onInquire}
              className="inline-flex items-center px-6 py-3.5 text-sm font-medium text-[#F7F6F2] border border-[#F7F6F2]/55 hover:bg-[#F7F6F2]/14 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.hero.ctaSecondary}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
