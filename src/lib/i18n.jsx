import React, { createContext, useContext, useState, useEffect } from 'react';
import { Globe } from 'lucide-react';

const LangContext = createContext({
  lang: 'ar',
  isAr: true,
  setLang: () => {},
  toggleLang: () => {},
});

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('fh_lang') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem('fh_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, isAr]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));

  return (
    <LangContext.Provider value={{ lang, isAr, setLang, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

export function LangToggle({ className = '' }) {
  const { isAr, toggleLang } = useLang();
  return (
    <button
      type="button"
      onClick={toggleLang}
      className={`px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-50 transition-colors shrink-0 ${className}`}
    >
      <Globe className="w-3.5 h-3.5" />
      <span>{isAr ? 'EN' : 'عربي'}</span>
    </button>
  );
}
