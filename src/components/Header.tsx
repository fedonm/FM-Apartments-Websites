import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { PROPERTIES } from '../data/properties';
import { LANGUAGES, type PropertyItem } from '../types';
import { scrollToElementById } from '../utils/scroll';
import { FlagIcon, LANGUAGE_META } from './FlagIcons';

interface HeaderProps {
  activePropertyId: PropertyItem['id'];
  onSelectResidence: (propertyId: PropertyItem['id']) => void;
}

function smoothstep(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export function Header({ activePropertyId, onSelectResidence }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [residenceMenuOpen, setResidenceMenuOpen] = useState(false);
  const [shifts, setShifts] = useState({ navX: 0, rightX: 0, flagsToMenuX: 180 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const residenceDropdownRef = useRef<HTMLDivElement | null>(null);
  const mobileFlagsRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);

  // Measure resting flex/grid positions (unaffected by CSS transform) to compute smooth relocation deltas
  const measureShifts = useCallback(() => {
    const container = containerRef.current;
    const right = rightRef.current;
    if (!container || !right) return;

    const containerWidth = container.clientWidth;
    const centerX = containerWidth / 2;
    const viewportWidth = window.innerWidth;

    const rightWidth = right.offsetWidth;
    const rightLeft = right.offsetLeft;

    if (viewportWidth >= 1024 && navRef.current && navRef.current.offsetWidth > 0) {
      const navWidth = navRef.current.offsetWidth;
      const navLeft = navRef.current.offsetLeft;
      const gap = 28;
      const totalGroupWidth = navWidth + gap + rightWidth;
      const groupStart = centerX - totalGroupWidth / 2;

      setShifts((prev) => ({
        ...prev,
        navX: groupStart - navLeft,
        rightX: groupStart + navWidth + gap - rightLeft,
      }));
    } else if (viewportWidth >= 768) {
      // Tablet: center the language flags + theme + menu cleanly while left title is hidden
      setShifts((prev) => ({
        ...prev,
        navX: 0,
        rightX: centerX - rightWidth / 2 - rightLeft,
      }));
    } else {
      // Phone: anchor right controls in top-right and measure glide distance from flags to menu icon
      const mobileFlags = mobileFlagsRef.current;
      const menuBtn = menuButtonRef.current;
      let flagsToMenuX = 180;

      if (mobileFlags && menuBtn && mobileFlags.offsetWidth > 0) {
        const flagsCenterX = mobileFlags.offsetLeft + mobileFlags.offsetWidth / 2;
        const menuCenterX = rightLeft + menuBtn.offsetLeft + menuBtn.offsetWidth / 2;
        flagsToMenuX = menuCenterX - flagsCenterX;
      }

      setShifts({ navX: 0, rightX: 0, flagsToMenuX });
    }
  }, []);

  useLayoutEffect(() => {
    measureShifts();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measureShifts).catch(() => {
        // Ignore font readiness errors
      });
    }
  }, [measureShifts, language, activePropertyId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureShifts, { passive: true });
      return () => window.removeEventListener('resize', measureShifts);
    }

    const observer = new ResizeObserver(() => measureShifts());
    observer.observe(container);
    if (navRef.current) observer.observe(navRef.current);
    if (rightRef.current) observer.observe(rightRef.current);
    if (mobileFlagsRef.current) observer.observe(mobileFlagsRef.current);
    window.addEventListener('resize', measureShifts, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measureShifts);
    };
  }, [measureShifts]);

  // Continuous 0 -> 1 scroll progress between the hero (first sector) and the residencies section
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const heroEl = document.getElementById('hero');
      const heroHeight = heroEl?.offsetHeight || window.innerHeight * 0.85;
      const start = Math.max(24, heroHeight * 0.22);
      const end = Math.max(start + 120, heroHeight * 0.82);
      const raw = (window.scrollY - start) / (end - start);
      const next = smoothstep(raw);

      setScrollProgress((prev) => (Math.abs(prev - next) < 0.002 ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeProperty = PROPERTIES.find((prop) => prop.id === activePropertyId) ?? PROPERTIES[0];
  const activeResidenceName = activeProperty.navLabel[language];

  const p = mobileOpen ? 1 : scrollProgress;
  const overHero = p < 0.35 && !mobileOpen;

  // Phone-only flag strip glides into the three-line menu before the residence name settles in
  const mobileFlagsProgress = mobileOpen ? 1 : smoothstep(p / 0.62);
  const mobileFlagsOpacity = mobileOpen ? 0 : 1 - smoothstep((mobileFlagsProgress - 0.25) / 0.75);
  const mobileFlagsScale = 1 - mobileFlagsProgress * 0.65;
  const mobileFlagsInteractive = !mobileOpen && mobileFlagsProgress < 0.35;

  const titleProgress = mobileOpen ? 1 : smoothstep((p - 0.24) / 0.68);
  const titleVisible = titleProgress > 0.04;

  // Close left residence dropdown if user scrolls back to top, clicks outside, or presses Escape
  useEffect(() => {
    if (!titleVisible && residenceMenuOpen) {
      setResidenceMenuOpen(false);
    }
  }, [titleVisible, residenceMenuOpen]);

  useEffect(() => {
    if (!residenceMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        residenceDropdownRef.current &&
        !residenceDropdownRef.current.contains(event.target as Node)
      ) {
        setResidenceMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setResidenceMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [residenceMenuOpen]);

  const handleResidenceClick = (propertyId: PropertyItem['id']) => {
    setMobileOpen(false);
    setResidenceMenuOpen(false);
    onSelectResidence(propertyId);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-[background-color,backdrop-filter,color,box-shadow] duration-300 ease-out ${
        overHero
          ? 'bg-transparent backdrop-blur-[0px] backdrop-saturate-100 shadow-none lg:bg-gradient-to-b lg:from-[#0C1722]/28 lg:via-[#0C1722]/16 lg:to-[#0C1722]/6 lg:backdrop-blur-md lg:backdrop-saturate-150 lg:shadow-[inset_0_-1px_0_rgba(255,255,255,0.14),0_6px_24px_rgba(12,23,34,0.08)] text-[#F7F6F2]'
          : 'bg-[#F7F6F2]/70 dark:bg-[#0C1722]/70 backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_-1px_0_rgba(20,37,54,0.08),0_10px_30px_rgba(20,37,54,0.10)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(0,0,0,0.36),0_12px_32px_rgba(0,0,0,0.38)] text-[#142536] dark:text-[#F2EFE9]'
      }`}
    >
      <div
        ref={containerRef}
        className="relative max-w-7xl mx-auto px-4 sm:px-8 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-3 sm:gap-5 lg:gap-8"
      >
        {/* Phone-only opening flag strip: glides smoothly into the three-line menu on scroll */}
        <div
          ref={mobileFlagsRef}
          role="group"
          aria-label="Language switcher"
          aria-hidden={!mobileFlagsInteractive}
          style={{
            opacity: mobileFlagsOpacity,
            transform: `translate3d(${(mobileFlagsProgress * shifts.flagsToMenuX).toFixed(2)}px, -50%, 0) scale(${mobileFlagsScale.toFixed(3)})`,
          }}
          className={`md:hidden absolute left-4 top-1/2 flex items-center gap-1 will-change-[transform,opacity] ${
            mobileFlagsInteractive ? '' : 'pointer-events-none select-none'
          }`}
        >
          {LANGUAGES.map((lang) => {
            const active = language === lang;
            const meta = LANGUAGE_META[lang];
            return (
              <button
                key={lang}
                type="button"
                tabIndex={mobileFlagsInteractive ? undefined : -1}
                onClick={() => setLanguage(lang)}
                aria-label={meta.nativeName}
                aria-pressed={active}
                title={meta.nativeName}
                className={`p-1.5 rounded-[4px] transition-all touch-manipulation active:scale-90 cursor-pointer shrink-0 ${
                  active
                    ? 'ring-1 ring-[#FFFFFF] bg-[#0C1722]/25 opacity-100 scale-105'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                <FlagIcon
                  lang={lang}
                  className="w-[18px] h-[12px] block rounded-[1px] overflow-hidden shadow-[0_1px_4px_rgba(12,23,34,0.45)]"
                />
              </button>
            );
          })}
        </div>

        {/* Zone 1: Hidden over hero; smoothly appears inside the liquid glass bar when scrolling */}
        <div
          ref={residenceDropdownRef}
          aria-hidden={!titleVisible}
          style={{
            opacity: titleProgress,
            transform: `translate3d(${((1 - titleProgress) * -14).toFixed(2)}px, 0, 0)`,
          }}
          className={`relative justify-self-start min-w-0 will-change-[transform,opacity] ${
            titleVisible ? '' : 'pointer-events-none select-none'
          }`}
        >
          <a
            href="#active-residence"
            onClick={(e) => {
              e.preventDefault();
              scrollToElementById('active-residence');
            }}
            tabIndex={titleVisible ? undefined : -1}
            className={`hidden lg:block font-display text-[21px] font-medium tracking-tight whitespace-nowrap truncate max-w-[260px] transition-colors ${
              overHero
                ? 'text-[#F7F6F2] hover:text-[#EAE5DC]'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:text-[#54664E] dark:hover:text-[#C8B79A]'
            }`}
          >
            {activeResidenceName}
          </a>

          <button
            type="button"
            tabIndex={titleVisible ? undefined : -1}
            onClick={() => {
              setMobileOpen(false);
              setResidenceMenuOpen((prev) => !prev);
            }}
            aria-expanded={residenceMenuOpen}
            aria-haspopup="menu"
            aria-label={`${t.nav.residenceMenuLabel}: ${activeResidenceName}`}
            className={`lg:hidden inline-flex items-center gap-1.5 py-1 font-display text-lg sm:text-[21px] font-medium tracking-tight max-w-[215px] sm:max-w-[275px] transition-colors cursor-pointer ${
              overHero
                ? 'text-[#F7F6F2] hover:text-[#EAE5DC]'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:text-[#54664E] dark:hover:text-[#C8B79A]'
            }`}
          >
            <span className="truncate">{activeResidenceName}</span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 opacity-75 transition-transform duration-200 ${
                residenceMenuOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.85}
              aria-hidden="true"
            />
          </button>

          <div
            role="menu"
            aria-label={t.nav.residenceMenuLabel}
            aria-hidden={!residenceMenuOpen}
            className={`lg:hidden absolute left-0 top-full mt-2 min-w-[225px] sm:min-w-[250px] z-50 rounded-xl bg-[#F7F6F2]/94 dark:bg-[#0C1722]/94 backdrop-blur-xl backdrop-saturate-150 border border-[#DDD7CB]/80 dark:border-[#243647]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_16px_36px_rgba(20,37,54,0.16)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_rgba(0,0,0,0.48)] py-1.5 origin-top-left transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              residenceMenuOpen
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 -translate-y-1.5 scale-[0.97] pointer-events-none'
            }`}
          >
            {PROPERTIES.map((prop) => {
              const active = prop.id === activePropertyId;
              return (
                <button
                  key={prop.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  tabIndex={residenceMenuOpen ? undefined : -1}
                  onClick={() => handleResidenceClick(prop.id)}
                  className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between gap-3 transition-colors touch-manipulation active:scale-[0.99] cursor-pointer ${
                    active
                      ? 'font-semibold text-[#142536] dark:text-[#C8B79A] bg-[#EAE5DC]/55 dark:bg-[#182B3D]/70'
                      : 'text-[#4A5866] dark:text-[#B6C0CA] hover:bg-[#EAE5DC]/35 dark:hover:bg-[#182B3D]/45 hover:text-[#142536] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  <span className="truncate">{prop.navLabel[language]}</span>
                  {active && (
                    <Check
                      className="w-3.5 h-3.5 shrink-0 text-[#54664E] dark:text-[#C8B79A]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Zone 2: Residence switcher — smoothly relocates dynamically with scroll */}
        <nav
          ref={navRef}
          style={{
            transform: `translate3d(${((1 - p) * shifts.navX).toFixed(2)}px, 0, 0)`,
          }}
          className="hidden lg:flex items-center justify-self-center gap-6 xl:gap-8 will-change-transform"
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

        {/* Zone 3: Languages + Theme + Tablet/Phone menu — smoothly relocates dynamically with scroll */}
        <div
          ref={rightRef}
          style={{
            transform: `translate3d(${((1 - p) * shifts.rightX).toFixed(2)}px, 0, 0)`,
          }}
          className="flex items-center justify-self-end gap-2 sm:gap-2.5 lg:gap-3 shrink-0 will-change-transform"
        >
          <div
            className="hidden md:flex items-center gap-1.5"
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
            className={`hidden md:block h-4 w-px ${
              overHero ? 'bg-[#F7F6F2]/30' : 'bg-[#142536]/15 dark:bg-[#F2EFE9]/15'
            }`}
          />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t.nav.toggleTheme}
            title={isDark ? t.nav.lightMode : t.nav.darkMode}
            className={`p-2 rounded-full transition-colors touch-manipulation active:scale-95 cursor-pointer shrink-0 ${
              overHero
                ? 'text-[#F7F6F2] drop-shadow-[0_1px_5px_rgba(12,23,34,0.55)] lg:drop-shadow-none hover:bg-[#FFFFFF]/15'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:bg-[#142536]/8 dark:hover:bg-[#FFFFFF]/10'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" strokeWidth={1.75} /> : <Moon className="w-4 h-4" strokeWidth={1.75} />}
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => {
              setResidenceMenuOpen(false);
              setMobileOpen((prev) => !prev);
            }}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            className={`lg:hidden p-2 rounded-full transition-colors touch-manipulation active:scale-95 cursor-pointer shrink-0 ${
              overHero
                ? 'text-[#F7F6F2] drop-shadow-[0_1px_5px_rgba(12,23,34,0.55)] hover:bg-[#FFFFFF]/15'
                : 'text-[#142536] dark:text-[#F2EFE9] hover:bg-[#142536]/8 dark:hover:bg-[#FFFFFF]/10'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {/* Tablet & Phone minimalist frosted drawer with smooth open/close grid transition */}
      <div
        aria-hidden={!mobileOpen}
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-260 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="bg-[#F7F6F2]/88 dark:bg-[#0C1722]/88 backdrop-blur-xl backdrop-saturate-150 px-4 sm:px-5 py-3.5 sm:py-5 space-y-3 sm:space-y-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_18px_36px_rgba(20,37,54,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_36px_rgba(0,0,0,0.45)]">
            <nav className="flex flex-col space-y-0.5 sm:space-y-1" aria-label={t.nav.residenceMenuLabel}>
              {PROPERTIES.map((prop) => {
                const active = prop.id === activePropertyId;
                return (
                  <button
                    key={prop.id}
                    type="button"
                    tabIndex={mobileOpen ? undefined : -1}
                    onClick={() => handleResidenceClick(prop.id)}
                    className={`py-2 sm:py-2.5 text-left text-sm sm:text-base flex items-center justify-between transition-colors touch-manipulation active:scale-[0.99] cursor-pointer ${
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
                      tabIndex={mobileOpen ? undefined : -1}
                      onClick={() => setLanguage(lang)}
                      aria-label={meta.nativeName}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs border transition-colors touch-manipulation active:scale-95 cursor-pointer ${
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
        </div>
      </div>
    </header>
  );
}
