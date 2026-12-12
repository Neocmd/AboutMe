/**
 * Lingue del sito e testi dell'interfaccia (link, pulsanti, etichette).
 * I contenuti veri e propri (chi sono, progetti, esperienze…) stanno in src/data/.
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
  'skipLink': 'Vai al contenuto principale',
  'hero.greeting': 'Ciao, sono',
  'hero.contact': 'Contattami',
  'nav.label': 'Sezioni della pagina',
  'section.about': 'Chi sono',
  'section.skills': 'Competenze',
  'section.projects': 'Progetti',
  'section.experience': 'Esperienza',
  'section.contact': 'Contatti',
  'period.present': 'oggi',
  'projects.tech': 'Tecnologie',
  'projects.repo': 'Codice sorgente',
  'projects.demo': 'Demo',
  'experience.education': 'Formazione',
  'contact.intro': 'Cerchi uno sviluppatore per il tuo team o hai un progetto da realizzare? Scrivimi: ti rispondo volentieri.',
  'footer.builtWith': 'Realizzato con',
  'notFound.title': 'Pagina non trovata',
  'notFound.text': 'La pagina che cerchi non esiste o è stata spostata.',
  'notFound.back': 'Torna alla home',
};

export type UiKey = keyof typeof it;

// Se qui manca una chiave presente in `it`, il type check fallisce
// e la build si ferma: nessuna traduzione dimenticata va online.
const en: Record<UiKey, string> = {
  'skipLink': 'Skip to main content',
  'hero.greeting': "Hi, I'm",
  'hero.contact': 'Get in touch',
  'nav.label': 'Page sections',
  'section.about': 'About',
  'section.skills': 'Skills',
  'section.projects': 'Projects',
  'section.experience': 'Experience',
  'section.contact': 'Contact',
  'period.present': 'present',
  'projects.tech': 'Technologies',
  'projects.repo': 'Source code',
  'projects.demo': 'Live demo',
  'experience.education': 'Education',
  'contact.intro': "Looking for a developer for your team, or have a project in mind? Drop me a line, I'll be glad to get back to you.",
  'footer.builtWith': 'Built with',
  'notFound.title': 'Page not found',
  'notFound.text': "The page you are looking for doesn't exist or has been moved.",
  'notFound.back': 'Back to home',
};

export const ui: Record<Lang, Record<UiKey, string>> = { it, en };
