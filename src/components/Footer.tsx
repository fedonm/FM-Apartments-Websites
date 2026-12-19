import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-[#0E1B28] dark:bg-[#060D14] text-[#EAE5DC]/75">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
        <div className="space-y-0.5 sm:space-y-1">
          <p className="font-display text-lg sm:text-xl text-[#F7F6F2]">{t.brandFull}</p>
          <p className="text-xs text-[#EAE5DC]/65">{t.footer.location}</p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm" aria-label="Footer">
          <a href="#active-residence" className="hover:text-[#F7F6F2] transition-colors">
            {t.footer.properties}
          </a>
          <a href="#location" className="hover:text-[#F7F6F2] transition-colors">
            {t.footer.locationLink}
          </a>
          <a href="#faq" className="hover:text-[#F7F6F2] transition-colors">
            {t.footer.faq}
          </a>
          <a href="#inquire" className="hover:text-[#F7F6F2] transition-colors">
            {t.footer.inquire}
          </a>
        </nav>

        <div className="text-xs text-[#EAE5DC]/55 md:text-right">
          <p>© 2027 {t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
