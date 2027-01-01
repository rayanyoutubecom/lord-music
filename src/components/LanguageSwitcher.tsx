import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = true }) => {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center bg-surface-container border border-outline rounded-full p-1 shrink-0"
      role="group"
      aria-label="Language Switcher"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
          lang === 'en'
            ? 'bg-primary text-on-primary'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('fa')}
        className={`px-3 py-1 rounded-full font-persian text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
          lang === 'fa'
            ? 'bg-primary text-on-primary'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        {compact ? 'فا' : 'فارسی'}
      </button>
    </div>
  );
};
