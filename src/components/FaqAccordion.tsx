import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FAQ_ITEMS } from '../data/properties';

export function FaqAccordion() {
  const { language, t } = useLanguage();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="bg-[#F7F6F2] dark:bg-[#0C1722] scroll-mt-16 sm:scroll-mt-20 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#54664E] dark:text-[#95B08C] mb-2 sm:mb-3">
              {t.faq.kicker}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl text-[#142536] dark:text-[#F2EFE9] font-normal leading-[1.12] mb-2.5 sm:mb-4">
              {t.faq.title}
            </h2>
            <p className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
              {t.faq.lead}
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E4DFD5]/75 dark:divide-[#1E3144]/75">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full py-3.5 sm:py-5 flex items-center justify-between gap-4 sm:gap-6 text-left touch-manipulation cursor-pointer group"
                  >
                    <span className="font-display text-base sm:text-2xl text-[#142536] dark:text-[#F2EFE9] group-hover:text-[#54664E] dark:group-hover:text-[#C8B79A] transition-colors leading-snug">
                      {item.question[language]}
                    </span>
                    <span className={`text-[#54664E] dark:text-[#95B08C] shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                      {isOpen ? <Minus className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} /> : <Plus className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.6} />}
                    </span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-4 pr-4 sm:pb-6 sm:pr-8 text-xs sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed sm:leading-[1.75]">
                        {item.answer[language]}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
