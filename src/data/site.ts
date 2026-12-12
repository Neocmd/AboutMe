import type { Localized } from '../i18n/ui';

/**
 * Dati generali del sito: chi sei, come presentarti e come contattarti.
 * Li usano la SEO (title, description, Open Graph), l'hero, la sezione
 * "Chi sono" e i contatti. Per cambiarli modifichi solo questo file.
 */
interface SiteData {
  name: string;
  role: Localized;
  /** Frase breve sotto al nome, nell'hero. */
  tagline: Localized;
  /** Descrizione per i motori di ricerca: idealmente 120–160 caratteri. */
  description: Localized;
  /** Sezione "Chi sono": un elemento dell'array per ogni paragrafo. */
  about: Localized<string[]>;
  email: string;
  links: {
    github: string;
    linkedin: string;
  };
}

export const site: SiteData = {
  name: 'Matteo Ciancola',
  role: {
    it: 'Sviluppatore full-stack',
    en: 'Full-stack developer',
  },
  tagline: {
    it: 'Costruisco software affidabile: dai sistemi industriali in .NET e Java alle app web e mobile.',
    en: 'I build reliable software, from .NET and Java industrial systems to web and mobile apps.',
  },
  description: {
    it: "Matteo Ciancola, sviluppatore full-stack: software in C#, .NET e Java per l'automazione industriale, app web e mobile con Node.js, React e Flutter.",
    en: 'Matteo Ciancola, full-stack developer: C#, .NET and Java software for industrial automation, web and mobile apps with Node.js, React and Flutter.',
  },
  about: {
    it: [
      'Sono Matteo, sviluppatore full-stack. Dal 2023 lavoro in Elis Innovation Hub, dove sviluppo software per clienti come ST Microelectronics: servizi e connettori in C# e .NET che fanno dialogare i macchinari con i sistemi di produzione, oltre ad applicazioni in Java e Spring.',
      'Mi piace il lavoro che rende un software affidabile: capire un protocollo fino al singolo pacchetto, scrivere test che danno fiducia, risolvere un problema alla radice invece di aggirarlo.',
      'Oltre ai progetti per i clienti, sviluppo per il web e per il mobile con Node.js, NestJS, React e Flutter.',
    ],
    en: [
      "I'm Matteo, a full-stack developer. Since 2023 I've been working at Elis Innovation Hub, building software for clients such as ST Microelectronics: C# and .NET services and connectors that let manufacturing equipment talk to factory systems, as well as Java and Spring applications.",
      'I enjoy the work that makes software reliable: understanding a protocol down to the single packet, writing tests you can trust, and fixing problems at the root instead of working around them.',
      'Beyond client projects, I build web and mobile apps with Node.js, NestJS, React and Flutter.',
    ],
  },
  email: 'matteo.ciancola@gmail.com',
  links: {
    github: 'https://github.com/Neocmd',
    linkedin: 'https://www.linkedin.com/in/matteo-ciancola-963203157/',
  },
};
