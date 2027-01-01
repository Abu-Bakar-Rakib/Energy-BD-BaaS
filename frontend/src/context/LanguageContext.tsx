import React, { createContext, useContext, useEffect, useState } from 'react';

export type SiteLang = 'bn' | 'en';

interface LanguageContextValue {
  lang: SiteLang;
  setLang: (next: SiteLang) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'bn',
  setLang: () => {},
  toggleLang: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<SiteLang>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('ebd_lang') : null;
    return saved === 'en' ? 'en' : 'bn';
  });

  const setLang = (next: SiteLang) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ebd_lang', next);
    }
  };

  const toggleLang = () => setLang(lang === 'bn' ? 'en' : 'bn');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}
