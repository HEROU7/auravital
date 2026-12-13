import React, { createContext, useContext, useMemo } from 'react';
import { LanguageCode } from '../types/models';
import { TRANSLATIONS, TranslationDict } from './translations';

const LOCALE_MAP: Record<LanguageCode, string> = {
  es: 'es-ES',
  en: 'en-US',
  fr: 'fr-FR',
  it: 'it-IT',
  pt: 'pt-BR',
  de: 'de-DE',
};

interface I18nContextValue {
  language: LanguageCode;
  t: TranslationDict;
  formatTodayDate: () => string;
  tr: (template: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  language: 'es',
  t: TRANSLATIONS.es,
  formatTodayDate: () => '',
  tr: (s) => s,
});

export function I18nProvider({
  language,
  children,
}: {
  language: LanguageCode;
  children: React.ReactNode;
}) {
  const value = useMemo<I18nContextValue>(() => {
    const dict = (TRANSLATIONS[language] ?? TRANSLATIONS.es) as TranslationDict;
    return {
      language,
      t: dict,
      formatTodayDate: () => {
        try {
          const formatted = new Intl.DateTimeFormat(LOCALE_MAP[language], {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          }).format(new Date());
          return formatted.charAt(0).toUpperCase() + formatted.slice(1);
        } catch {
          return 'Hoy';
        }
      },
      tr: (template, vars) => {
        if (!vars) return template;
        return Object.entries(vars).reduce(
          (acc, [k, v]) => acc.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
          template
        );
      },
    };
  }, [language]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
