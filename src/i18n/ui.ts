/**
 * Lingue del sito e testi dell'interfaccia.
 * I contenuti veri e propri stanno in src/data/.
 */

export const languages = {
  it: 'Italiano',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'it';

/** Un testo da scrivere in tutte le lingue del sito: { it: '…', en: '…' }. */
export type Localized<T = string> = Record<Lang, T>;

/** Codici della lingua per Open Graph (og:locale). */
export const ogLocales: Record<Lang, string> = {
  it: 'it_IT',
  en: 'en_US',
};

// L'italiano è la lingua di riferimento: le sue chiavi definiscono il tipo.
const it = {
  'nav.label': 'Profili e lingua',
  'nav.write': 'Scrivimi',
  'jobs.title': 'I miei lavori',
  // L'indirizzo della seconda vista: matteociancola.dev/#parole
  'words.id': 'parole',
  'words.back': 'Indietro',
  'notFound.title': 'Qui non c’è niente.',
  'notFound.text': 'La pagina che cerchi non esiste o è stata spostata.',
  'notFound.back': 'Torna all’inizio',
};

export type UiKey = keyof typeof it;

// Se qui manca una chiave presente in `it`, il type check fallisce
// e la build si ferma: nessuna traduzione dimenticata va online.
const en: Record<UiKey, string> = {
  'nav.label': 'Profiles and language',
  'nav.write': 'Email me',
  'jobs.title': 'My work',
  'words.id': 'words',
  'words.back': 'Back',
  'notFound.title': 'Nothing here.',
  'notFound.text': 'The page you are looking for doesn’t exist or has been moved.',
  'notFound.back': 'Back to the home page',
};

export const ui: Record<Lang, Record<UiKey, string>> = { it, en };
