import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { PROPERTIES } from '../data/properties';
import { LANGUAGES, type PropertyItem } from '../types';
import { FlagIcon, LANGUAGE_META } from './FlagIcons';

interface HeaderProps {
  activePropertyId: PropertyItem['id'];
  onSelectResidence: (propertyId: PropertyItem['id']) => void;
}

export function Header({ activePropertyId, onSelectResidence }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const overHero = !scrolled && !mobileOpen;

  const handleResidenceClick = (propertyId: PropertyItem['id']) => {
    setMobileOpen(false);
    onSelectResidence(propertyId);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        overHero
          ? 'bg-gradient-to-b from-[#0C1722]/60 via-[#0C1722]/22 to-transparent text-[#F7F6F2]'
          : 'bg-[#F7F6F2]/92 dark:bg-[#0C1722]/92 backdrop-blur-md shadow-[0_6px_28px_rgba(20,37,54,0.06)] dark:shadow-[0_6px_28px_rgba(0,0,0,0.32)] text-[#142536] dark:text-[#F2EFE9]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between gap-3 sm:gap-4 lg:gap-6">
        {/* Zone 1: Brand Wordmark seamlessly integrated over hero */}
        <a
          href="#top"
          className={`font-display text-lg sm:text-[22px] font-medium tracking-tight whitespace-nowrap shrink-0 transition-colors ${
            overHero ? 'text-[#F7F6F2]' : 'text-[#142536] dark:text-[#F2EFE9]'
          }`}
        >
          {t.brand}
        </a>

        {/* Zone 2: ONLY the three residence names */}
        <nav
          className="hidden lg:flex items-center gap-7"
          aria-label={t.nav.residenceMenuLabel}
        >
          {PROPERTIES.map((prop) => {
            const active = prop.id === activePropertyId;
            return (
              <button
                key={prop.id}
                type="button"
                onClick={() => handleResidenceClick(prop.id)}
                aria-current={active ? 'true' : undefined}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:transition-all after:duration-200 ${
                  overHero
                    ? active
                      ? 'text-[#FFFFFF] after:w-full after:bg-[#E5D5BA]'
                      : 'text-[#EAE5DC]/85 hover:text-[#FFFFFF] after:w-0 hover:after:w-full after:bg-[#E5D5BA]/70'
                    : active
                      ? 'text-[#142536] dark:text-[#F2EFE9] after:w-full after:bg-[#54664E] dark:after:bg-[#C8B79A]'
                      : 'text-[#5A6774] dark:text-[#B6C0CA] hover:text-[#142536] dark:hover:text-[#F2EFE9] after:w-0 hover:after:w-full after:bg-[#54664E]/60 dark:after:bg-[#C8B79A]/60'
                }`}
              >
                {prop.navLabel[language]}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Night mode toggle + 5 inline SVG flag buttons */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Language switcher"
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang;
              const meta = LANGUAGE_META[lang];
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  aria-label={meta.nativeName}
                  aria-pressed={active}
                  title={meta.nativeName}
                  className={`p-1 rounded-[3px] transition-all cursor-pointer shrink-0 ${
                    active
                      ? overHero
                        ? 'ring-1 ring-[#F7F6F2] opacity-100 scale-105'
                        : 'ring-1 ring-[#142536] dark:ring-[#C8B79A] opacity-100 scale-105'
                      : 'opacity-55 hover:opacity-100'
                  }`}
                >
                  <FlagIcon lang={lang} className="w-[20px] h-[13px] block rounded-[1px] overflow-hidden shadow-[0_0_0_0.5px_rgba(0,0,0,0.18)]" />
                </button>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className={`h-4 w-px ${
              overHero ? 'bg-[#F7F6F2]/30' : 'bg-[#DDD7CB] dark:bg-[#243647]'
            }`}
          />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.nav.toggleTheme}
            title={isDark ? t.nav.lightMode : t.nav.darkMode}
            className={`p-2 rounded-full transition-colors cursor-pointer shrink-0 ${
              overHero
                ? 'text-[#F7F6F2] hover:bg-[#F7F6F2]/15'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:bg-[#EAE5DC] dark:hover:bg-[#182B3D]'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" strokeWidth={1.75} /> : <Moon className="w-4 h-4" strokeWidth={1.75} />}
          </button>
        </div>

        {/* Tablet & Phone compact controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.nav.toggleTheme}
            className={`md:hidden p-2 rounded-full transition-colors cursor-pointer ${
              overHero
                ? 'text-[#F7F6F2] hover:bg-[#F7F6F2]/15'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:bg-[#EAE5DC] dark:hover:bg-[#182B3D]'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" strokeWidth={1.75} /> : <Moon className="w-4 h-4" strokeWidth={1.75} />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            className={`p-2 transition-colors cursor-pointer ${
              overHero
                ? 'text-[#F7F6F2] hover:bg-[#F7F6F2]/15'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:bg-[#EAE5DC] dark:hover:bg-[#182B3D]'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Tablet & Phone minimalist drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F7F6F2] dark:bg-[#0C1722] px-4 sm:px-5 py-3.5 sm:py-5 space-y-3 sm:space-y-5 shadow-[0_18px_36px_rgba(20,37,54,0.12)] dark:shadow-[0_18px_36px_rgba(0,0,0,0.45)]">
          <nav className="flex flex-col space-y-0.5 sm:space-y-1" aria-label={t.nav.residenceMenuLabel}>
            {PROPERTIES.map((prop) => {
              const active = prop.id === activePropertyId;
              return (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => handleResidenceClick(prop.id)}
                  className={`py-2 sm:py-2.5 text-left text-sm sm:text-base flex items-center justify-between transition-colors cursor-pointer ${
                    active
                      ? 'font-semibold text-[#142536] dark:text-[#C8B79A]'
                      : 'text-[#4A5866] dark:text-[#B6C0CA]'
                  }`}
                >
                  <span>{prop.navLabel[language]}</span>
                  {active && (
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-[#54664E] dark:text-[#C8B79A]">
                      {t.property.switchLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Flag selector on mobile */}
          <div className="md:hidden pt-3">
            <div className="flex flex-wrap items-center gap-3">
              {LANGUAGES.map((lang) => {
                const active = language === lang;
                const meta = LANGUAGE_META[lang];
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    aria-label={meta.nativeName}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#142536] dark:border-[#C8B79A] text-[#142536] dark:text-[#F2EFE9] bg-[#EAE5DC]/60 dark:bg-[#182B3D]'
                        : 'border-[#DDD7CB] dark:border-[#243647] text-[#6C7884] dark:text-[#B6C0CA]'
                    }`}
                  >
                    <FlagIcon lang={lang} className="w-[18px] h-[12px] block rounded-[1px] overflow-hidden" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
