import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function ScrollToTop() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t.nav.scrollToTop}
      title={t.nav.scrollToTop}
      className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-[#142536] dark:bg-[#C8B79A] text-[#F7F6F2] dark:text-[#0C1722] border border-[#F7F6F2]/15 dark:border-[#0C1722]/15 shadow-lg hover:bg-[#263B50] dark:hover:bg-[#D8C9AF] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
    >
      <ArrowUp className="w-4 h-4" strokeWidth={2} />
    </button>
  );
}
