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
      id="hero"
      className="relative w-full min-h-[62svh] sm:min-h-[84vh] lg:min-h-[90vh] flex items-end overflow-hidden bg-[#F7F6F2] dark:bg-[#0C1722] transition-colors duration-200"
    >
      <ResilientImage
        src="/images/hero/hero.webp"
        alt="Coastal garden walkway, palm trees, sandy beach, and Toroneos Gulf in Hanioti, Halkidiki"
        loading="eager"
        containerClassName="absolute inset-0 w-full h-full overflow-hidden"
        className="w-full h-full object-cover object-[center_40%]"
        fallbackLabel="Hanioti, Halkidiki"
      />

      {/* Subtle top header scrim + localized radial backdrop behind the white hero typography */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-32 sm:h-40 bg-gradient-to-b from-[#0C1722]/45 to-transparent pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_78%_56%_at_18%_68%,rgba(12,23,34,0.72)_0%,rgba(12,23,34,0.34)_48%,transparent_78%)] pointer-events-none"
      />
      {/* Seamless multi-stop bottom-edge fade into the next section */}
      <div
        aria-hidden="true"
        className="hero-bottom-fade absolute inset-x-0 bottom-0 h-24 sm:h-30 lg:h-36 pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-24 pb-16 sm:pt-36 sm:pb-24 lg:pb-28">
        <div className="max-w-3xl">
          <p className="text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)] mb-2 sm:mb-3.5">
            {t.hero.kicker}
          </p>

          <h1
            className="font-display text-[#FFFFFF] font-normal leading-[1.08] sm:leading-[1.06] tracking-tight drop-shadow-[0_2px_16px_rgba(12,23,34,0.55)] mb-3 sm:mb-4"
            style={{ fontSize: 'clamp(1.75rem, 4.6vw, 4.1rem)' }}
          >
            {t.hero.headline}
          </h1>

          <p className="text-sm sm:text-[17px] text-[#F4F1EA] leading-snug sm:leading-relaxed max-w-2xl drop-shadow-[0_1px_8px_rgba(12,23,34,0.55)] mb-5 sm:mb-7">
            {t.hero.lead}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-medium bg-[#F7F6F2] text-[#142536] hover:bg-[#EAE5DC] shadow-[0_6px_20px_rgba(12,23,34,0.28)] transition-colors cursor-pointer text-left sm:whitespace-nowrap shrink-0"
            >
              <span>
                {t.hero.ctaPrimary}: {activeResidenceName}
              </span>
              <ArrowDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={onInquire}
              className="inline-flex items-center px-4 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-medium text-[#FFFFFF] bg-[#0C1722]/40 backdrop-blur-sm border border-[#F7F6F2]/65 hover:bg-[#F7F6F2]/18 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.hero.ctaSecondary}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
