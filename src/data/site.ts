import type { Localized } from '../i18n/ui';

/**
 * Dati generali del sito. Li usano la SEO (title, description, Open Graph)
 * e, più avanti, hero e contatti. Per cambiarli modifichi solo questo file.
 */
interface SiteData {
  name: string;
  role: Localized;
  /** Descrizione per i motori di ricerca: idealmente 120–160 caratteri. */
  description: Localized;
}

export const site: SiteData = {
  name: 'Matteo Ciancola',
  role: {
    it: 'Sviluppatore full-stack',
    en: 'Full-stack developer',
  },
  description: {
    it: "Matteo Ciancola, sviluppatore full-stack: software in C#, .NET e Java per l'automazione industriale, app web e mobile con Node.js, React e Flutter.",
    en: 'Matteo Ciancola, full-stack developer: C#, .NET and Java software for industrial automation, web and mobile apps with Node.js, React and Flutter.',
  },
};
