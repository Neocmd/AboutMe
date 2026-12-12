import { getAbsoluteLocaleUrl, getRelativeLocaleUrl } from 'astro:i18n';
import type { YearMonth } from '../data/types';
import { defaultLang, languages, ui, type Lang, type UiKey } from './ui';

/**
 * Restituisce una funzione `t` che legge i testi nella lingua scelta:
 *   const t = useTranslations('en');
 *   t('skipLink'); // "Skip to main content"
 */
export function useTranslations(lang: Lang) {
  return (key: UiKey): string => ui[lang][key];
}

/** Le lingue diverse da quella corrente, con il link alla loro home. */
export function otherLanguages(lang: Lang) {
  return (Object.keys(languages) as Lang[])
    .filter((other) => other !== lang)
    .map((other) => ({
      lang: other,
      label: languages[other],
      href: getRelativeLocaleUrl(other),
    }));
}

/**
 * URL assoluti della stessa pagina in ogni lingua, per i tag hreflang.
 * Es. da "/en/" ricava { it: "https://…/", en: "https://…/en/" }.
 */
export function alternateUrls(pathname: string, lang: Lang) {
  const path = lang === defaultLang ? pathname : pathname.replace(`/${lang}/`, '/');
  return (Object.keys(languages) as Lang[]).map((other) => ({
    lang: other,
    href: getAbsoluteLocaleUrl(other, path),
  }));
}

/**
 * Formatta una data 'AAAA-MM' nella lingua della pagina:
 *   formatYearMonth('2024-09', 'it') // "set 2024"
 *   formatYearMonth('2024-09', 'en') // "Sep 2024"
 */
export function formatYearMonth(value: YearMonth, lang: Lang): string {
  const [year, month] = value.split('-').map(Number);
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  return new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    date,
  );
}
