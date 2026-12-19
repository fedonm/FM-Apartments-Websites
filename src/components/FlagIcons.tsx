import type { Language } from '../types';

export const LANGUAGE_META: Record<Language, { label: string; nativeName: string }> = {
  en: { label: 'EN', nativeName: 'English' },
  el: { label: 'EL', nativeName: 'Ελληνικά' },
  ru: { label: 'RU', nativeName: 'Русский' },
  sr: { label: 'SR', nativeName: 'Српски' },
  mk: { label: 'MK', nativeName: 'Македонски' },
};

export function FlagIcon({ lang, className = 'w-5 h-3.5' }: { lang: Language; className?: string }) {
  switch (lang) {
    case 'en':
      // United Kingdom flag
      return (
        <svg viewBox="0 0 60 40" className={className} aria-hidden="true">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="7.5" />
          <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="4" />
          <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
        </svg>
      );
    case 'el':
      // Greece flag
      return (
        <svg viewBox="0 0 54 36" className={className} aria-hidden="true">
          <rect width="54" height="36" fill="#0D5EAF" />
          <rect y="4" width="54" height="4" fill="#FFFFFF" />
          <rect y="12" width="54" height="4" fill="#FFFFFF" />
          <rect y="20" width="54" height="4" fill="#FFFFFF" />
          <rect y="28" width="54" height="4" fill="#FFFFFF" />
          <rect width="20" height="20" fill="#0D5EAF" />
          <rect x="8" width="4" height="20" fill="#FFFFFF" />
          <rect y="8" width="20" height="4" fill="#FFFFFF" />
        </svg>
      );
    case 'ru':
      // Russia flag
      return (
        <svg viewBox="0 0 60 40" className={className} aria-hidden="true">
          <rect width="60" height="13.34" fill="#FFFFFF" />
          <rect y="13.33" width="60" height="13.34" fill="#0039A6" />
          <rect y="26.66" width="60" height="13.34" fill="#D52B1E" />
        </svg>
      );
    case 'sr':
      // Serbia flag (clean minimal civil/tricolor with small coat badge)
      return (
        <svg viewBox="0 0 60 40" className={className} aria-hidden="true">
          <rect width="60" height="13.34" fill="#C6363C" />
          <rect y="13.33" width="60" height="13.34" fill="#0C4076" />
          <rect y="26.66" width="60" height="13.34" fill="#FFFFFF" />
          <rect x="15" y="13" width="9" height="12" rx="3" fill="#B62D32" stroke="#E5C158" strokeWidth="1" />
          <path d="M19.5 15.5V22.5M17 18.5H22" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      );
    case 'mk':
      // North Macedonia flag
      return (
        <svg viewBox="0 0 60 30" className={className} aria-hidden="true">
          <rect width="60" height="30" fill="#D20000" />
          <g fill="#FFE600">
            <polygon points="30,15 0,0 10,0" />
            <polygon points="30,15 26,0 34,0" />
            <polygon points="30,15 50,0 60,0" />
            <polygon points="30,15 60,11 60,19" />
            <polygon points="30,15 60,30 50,30" />
            <polygon points="30,15 34,30 26,30" />
            <polygon points="30,15 10,30 0,30" />
            <polygon points="30,15 0,19 0,11" />
            <circle cx="30" cy="15" r="5.2" stroke="#D20000" strokeWidth="1.3" />
          </g>
        </svg>
      );
  }
}
