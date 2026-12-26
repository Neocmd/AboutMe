import type { Localized } from '../i18n/ui';

/**
 * I testi del sito: la promessa, le cinque parole, come scriverti.
 * I lavori svolti stanno in jobs.ts.
 */
interface SiteData {
  name: string;
  /** Solo per i motori di ricerca: nella pagina non si vede. */
  role: Localized;
  /** Titolo della scheda del browser e dei risultati di ricerca. */
  title: Localized;
  /** Descrizione per i motori di ricerca: idealmente 120–160 caratteri. */
  description: Localized;
  /** La domanda piccola sopra il titolo. */
  question: Localized;
  /** Il titolo grande, in due righe. */
  headline: Localized<[string, string]>;
  /** La frase sotto il titolo: due righe sul computer, una sola che va a capo da sé sul telefono. */
  promise: Localized<[string, string]>;
  /** Il testo del pulsante. */
  action: Localized;
  /** Il link che manda in pezzi la lastra e mostra le cinque parole. */
  more: Localized;
  /** L'email che si apre dal pulsante, già iniziata. */
  mail: Localized<{ subject: string; body: string[] }>;
  /** La seconda vista. */
  words: Localized<{ title: string; items: { word: string; text: string }[] }>;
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
  title: {
    it: 'Matteo Ciancola: hai un’impresa? Ti faccio il sito',
    en: 'Matteo Ciancola: got a business? I’ll build your site',
  },
  description: {
    it: 'Hai un’impresa? Ti faccio il sito: semplice, e con il tuo marchio in primo piano. Chi arriva capisce subito chi sei e cosa fai.',
    en: 'Got a business? I’ll build your site: simple, with your brand up front. People see right away who you are and what you do.',
  },
  question: {
    it: 'Hai un’impresa?',
    en: 'Got a business?',
  },
  headline: {
    it: ['Ti faccio', 'il sito.'],
    en: ['I’ll build', 'your site.'],
  },
  promise: {
    it: ['Semplice, e con il tuo marchio in primo piano:', 'chi arriva capisce subito chi sei e cosa fai.'],
    en: ['Simple, with your brand up front: people see', 'right away who you are and what you do.'],
  },
  action: {
    it: 'Raccontami la tua impresa',
    en: 'Tell me about your business',
  },
  more: {
    it: 'Cosa ci metto',
    en: 'What goes in it',
  },
  mail: {
    it: {
      subject: 'La mia impresa',
      body: ['Ciao Matteo,', '', 'la mia impresa si chiama: ', 'Ci occupiamo di: ', 'Ci trovano a: ', '', ''],
    },
    en: {
      subject: 'My business',
      body: ['Hi Matteo,', '', 'my business is called: ', 'What we do: ', 'Where to find us: ', '', ''],
    },
  },
  words: {
    it: {
      title: 'Un sito semplice, in cinque parole.',
      items: [
        { word: 'Nome', text: 'il tuo marchio è la prima cosa che si vede, grande e senza niente attorno che lo disturbi.' },
        { word: 'Mestiere', text: 'che cosa fai, detto in una frase che capisce chiunque. I dettagli vengono dopo, solo se servono.' },
        { word: 'Carattere', text: 'i colori, le forme e le parole partono dalla tua impresa, così il sito assomiglia a te.' },
        { word: 'Posto', text: 'dove sei, quando sei aperto, come si arriva. Chi ti cerca dal telefono lo trova subito.' },
        { word: 'Contatto', text: 'un solo pulsante, sempre in vista, per chiamarti o scriverti.' },
      ],
    },
    en: {
      title: 'A simple site, in five words.',
      items: [
        { word: 'Name', text: 'your brand is the first thing people see, big, with nothing around it getting in the way.' },
        { word: 'Trade', text: 'what you do, in one sentence anyone understands. Details come later, and only if they’re needed.' },
        { word: 'Character', text: 'the colors, the shapes and the words start from your business, so the site looks like you.' },
        { word: 'Place', text: 'where you are, when you’re open, how to get there. Anyone searching on their phone finds it right away.' },
        { word: 'Contact', text: 'a single button, always in view, to call you or write to you.' },
      ],
    },
  },
  email: 'matteo.ciancola@gmail.com',
  links: {
    github: 'https://github.com/Neocmd',
    linkedin: 'https://www.linkedin.com/in/matteo-ciancola-963203157/',
  },
};
