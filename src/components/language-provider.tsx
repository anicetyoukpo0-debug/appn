'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

import fr from '@/locales/fr.json';
import en from '@/locales/en.json';
import es from '@/locales/es.json';
import zh from '@/locales/zh.json';
import ar from '@/locales/ar.json';
import it from '@/locales/it.json';

type Locale = 'fr' | 'en' | 'es' | 'zh' | 'ar' | 'it';

const translations: Record<Locale, any> = { fr, en, es, zh, ar, it };

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('fr');

  useEffect(() => {
    const savedLocale = localStorage.getItem('locale') as Locale | null;
    if (savedLocale && translations[savedLocale]) {
      setLocale(savedLocale);
    }
  }, []);

  const handleSetLocale = (newLocale: Locale) => {
    localStorage.setItem('locale', newLocale);
    setLocale(newLocale);
  };
  
  const t = (key: string): string => {
    const keys = key.split('.');
    let result = translations[locale];
    for (const k of keys) {
        result = result?.[k];
        if (result === undefined) {
            // Fallback to French if key not found
            let fallbackResult = translations['fr'];
            for (const fk of keys) {
                fallbackResult = fallbackResult?.[fk];
            }
            return fallbackResult || key;
        }
    }
    return result || key;
  };

  const value = { locale, setLocale: handleSetLocale, t };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
