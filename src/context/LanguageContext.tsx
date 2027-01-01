import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Language } from '../types/models';
import { TRANSLATIONS, TranslationKey, formatNum } from '../content/translations';

const LANG_STORAGE_KEY = 'lordmusic_lang';

interface LanguageContextValue {
  lang: Language;
  isRtl: boolean;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  formatNumber: (value: number | string) => string;
  hasSelectedLanguage: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' || saved === 'fa';
    } catch {
      return false;
    }
  });

  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'fa' ? 'fa' : 'en';
    } catch {
      return 'en';
    }
  });

  const isRtl = lang === 'fa';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('font-persian', isRtl);
    document.body.classList.toggle('font-body', !isRtl);
  }, [lang, isRtl]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    setHasSelectedLanguage(true);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage error
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => TRANSLATIONS[lang][key] ?? TRANSLATIONS.en[key],
    [lang],
  );

  const formatNumber = useCallback(
    (value: number | string): string => formatNum(value, lang),
    [lang],
  );

  return (
    <LanguageContext.Provider
      value={{ lang, isRtl, setLang, t, formatNumber, hasSelectedLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
