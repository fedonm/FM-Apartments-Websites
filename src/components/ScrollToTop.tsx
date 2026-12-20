import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { scrollToPageTop } from '../utils/scroll';

export function ScrollToTop() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={scrollToPageTop}
      aria-label={t.nav.scrollToTop}
      title={t.nav.scrollToTop}
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      className={`fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-[#142536] dark:bg-[#C8B79A] text-[#F7F6F2] dark:text-[#0C1722] border border-[#F7F6F2]/15 dark:border-[#0C1722]/15 shadow-lg hover:bg-[#263B50] dark:hover:bg-[#D8C9AF] active:scale-95 flex items-center justify-center transition-all duration-250 ease-out cursor-pointer ${
        visible
          ? 'opacity-100 translate-y-0 hover:-translate-y-0.5'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-4 h-4" strokeWidth={2} />
    </button>
  );
}
