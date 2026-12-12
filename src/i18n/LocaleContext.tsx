import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  TRANSLATIONS,
  type TranslationStrings,
  type UiLocale,
} from './translations';

const LOCALE_STORAGE_KEY = 'kindle-vocab-ui-locale';

function detectInitialLocale(): UiLocale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh-TW' || saved === 'ja') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }

  const navLang = (navigator.language || 'en').toLowerCase();
  if (navLang.startsWith('zh')) return 'zh-TW';
  if (navLang.startsWith('ja')) return 'ja';
  return 'en';
}

interface LocaleContextValue {
  locale: UiLocale;
  setLocale: (next: UiLocale) => void;
  t: TranslationStrings;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<UiLocale>(detectInitialLocale);

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale, t]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t]);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useI18n(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useI18n must be used within LocaleProvider');
  }
  return ctx;
}
