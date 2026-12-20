'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '@/types';
import { translations } from '@/lib/translations';

type FontSizeScale = 'normal' | 'large' | 'larger';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['en']) => string;
  fontSize: FontSizeScale;
  setFontSize: (size: FontSizeScale) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('mr'); // Default to Marathi for local community relevance
  const [fontSize, setFontSizeState] = useState<FontSizeScale>('normal');

  useEffect(() => {
    const savedLang = localStorage.getItem('ai_institute_lang') as Language;
    if (savedLang && ['en', 'mr', 'hi'].includes(savedLang)) {
      setLanguageState(savedLang);
    }
    const savedSize = localStorage.getItem('ai_institute_fontsize') as FontSizeScale;
    if (savedSize && ['normal', 'large', 'larger'].includes(savedSize)) {
      setFontSizeState(savedSize);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('ai_institute_lang', lang);
  };

  const setFontSize = (size: FontSizeScale) => {
    setFontSizeState(size);
    localStorage.setItem('ai_institute_fontsize', size);
  };

  const t = (key: keyof typeof translations['en']): string => {
    const langDict = translations[language] || translations.en;
    return (langDict[key] as string) || (translations.en[key] as string) || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, fontSize, setFontSize }}>
      <div
        className={
          fontSize === 'large'
            ? 'text-lg leading-relaxed'
            : fontSize === 'larger'
            ? 'text-xl leading-loose'
            : ''
        }
      >
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
