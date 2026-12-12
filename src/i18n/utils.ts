import { getRelativeLocaleUrl } from 'astro:i18n';
import { languages, ui, type Lang, type UiKey } from './ui';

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
