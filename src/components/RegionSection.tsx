import { Compass, Plane, Waves } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const POINT_ICONS = [Waves, Compass, Plane];

export function RegionSection() {
  const { t } = useLanguage();

  return (
    <section
      id="location"
      className="bg-[#EAE5DC]/50 dark:bg-[#0F1C2A] scroll-mt-16 sm:scroll-mt-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-20 lg:py-24">
        <div className="max-w-2xl mb-7 sm:mb-14">
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#54664E] dark:text-[#95B08C] mb-2 sm:mb-3">
            {t.region.kicker}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-[#142536] dark:text-[#F2EFE9] font-normal leading-[1.12] mb-2.5 sm:mb-4">
            {t.region.title}
          </h2>
          <p className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
            {t.region.lead}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8 lg:gap-12">
          {t.region.points.map((point, idx) => {
            const Icon = POINT_ICONS[idx % POINT_ICONS.length];
            return (
              <div key={point.title} className="border-t border-[#C5B396] dark:border-[#2D4257] pt-4 sm:pt-6">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#54664E] dark:text-[#95B08C] mb-2 sm:mb-4" strokeWidth={1.6} />
                <h3 className="font-display text-lg sm:text-2xl text-[#142536] dark:text-[#F2EFE9] font-normal mb-1 sm:mb-2">
                  {point.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
                  {point.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
