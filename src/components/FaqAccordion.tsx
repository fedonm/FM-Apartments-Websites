import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FAQ_ITEMS } from '../data/properties';

export function FaqAccordion() {
  const { language, t } = useLanguage();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="bg-[#F7F6F2] dark:bg-[#0C1722] scroll-mt-20 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#54664E] dark:text-[#95B08C] mb-3">
              {t.faq.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#142536] dark:text-[#F2EFE9] font-normal leading-[1.12] mb-4">
              {t.faq.title}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-relaxed">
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
                    className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  >
                    <span className="font-display text-xl sm:text-2xl text-[#142536] dark:text-[#F2EFE9] group-hover:text-[#54664E] dark:group-hover:text-[#C8B79A] transition-colors leading-snug">
                      {item.question[language]}
                    </span>
                    <span className="text-[#54664E] dark:text-[#95B08C] shrink-0">
                      {isOpen ? <Minus className="w-5 h-5" strokeWidth={1.6} /> : <Plus className="w-5 h-5" strokeWidth={1.6} />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pb-6 pr-8 text-sm sm:text-base text-[#4A5866] dark:text-[#B6C0CA] leading-[1.75]">
                      {item.answer[language]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
