import { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  siteKey: string;
  onTokenChange: (token: string) => void;
  resetSignal: number;
}

const SCRIPT_ID = 'cf-turnstile-script';

export function TurnstileWidget({ siteKey, onTokenChange, resetSignal }: TurnstileWidgetProps) {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!siteKey) {
      return;
    }

    let cancelled = false;
    let scriptEl: HTMLScriptElement | null = null;

    const renderWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile || widgetIdRef.current) {
        return;
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: isDark ? 'dark' : 'light',
        callback: (token) => onTokenChange(token),
        'expired-callback': () => onTokenChange(''),
        'error-callback': () => onTokenChange(''),
      });
    };

    const handleScriptError = () => {
      if (!cancelled) {
        onTokenChange('');
      }
    };

    if (window.turnstile) {
      renderWidget();
    } else {
      scriptEl = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = SCRIPT_ID;
        scriptEl.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        scriptEl.async = true;
        scriptEl.defer = true;
        document.head.appendChild(scriptEl);
      }
      scriptEl.addEventListener('load', renderWidget);
      scriptEl.addEventListener('error', handleScriptError);
    }

    return () => {
      cancelled = true;
      if (scriptEl) {
        scriptEl.removeEventListener('load', renderWidget);
        scriptEl.removeEventListener('error', handleScriptError);
      }
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore teardown errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, isDark, onTokenChange]);

  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // Ignore reset errors
      }
      onTokenChange('');
    }
  }, [resetSignal, onTokenChange]);

  if (!siteKey) {
    return (
      <div className="flex items-center gap-2 py-1 text-xs text-[#6C7884] dark:text-[#93A4B5]">
        <ShieldCheck className="w-3.5 h-3.5 text-[#54664E] dark:text-[#95B08C] shrink-0" strokeWidth={1.75} />
        <span>{t.inquiry.turnstileDev}</span>
      </div>
    );
  }

  return <div ref={containerRef} className="min-h-[65px]" />;
}
