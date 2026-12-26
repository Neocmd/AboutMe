import type { Localized } from '../i18n/ui';

/**
 * I tre siti da provare, in fondo alla home. Le attività sono inventate, e qui va
 * sempre detto. I siti sono progetti a parte, solo in italiano: qui c’è la loro build,
 * in public/demo/<nome>/. Come aggiornarla è nel README.
 */
export interface Demo {
  /** La riga piccola: che attività è, e che è inventata. */
  label: Localized;
  name: string;
  /** Cosa ci guadagna il titolare, in una frase. */
  text: Localized;
  href: string;
}

export const demosText = {
  title: { it: 'Tre siti da provare', en: 'Three sites to try' },
  open: { it: 'Prova il sito', en: 'Try it, in Italian' },
} satisfies Record<string, Localized>;

export const demos: Demo[] = [
  {
    label: { it: 'Forno inventato', en: 'Made-up bakery' },
    name: 'Forno Taldeitali',
    text: {
      it: 'Gli ordini ti arrivano in un solo messaggio WhatsApp, già completi.',
      en: 'Orders reach you in a single WhatsApp message, already complete.',
    },
    href: '/demo/forno/',
  },
  {
    label: { it: 'Impresa inventata', en: 'Made-up renovation firm' },
    name: 'Pincopallino Ristrutturazioni',
    text: {
      it: 'Le richieste ti arrivano complete, invece di “quanto costa un bagno?”.',
      en: 'Requests reach you complete, instead of “how much is a bathroom?”',
    },
    href: '/demo/ristrutturazioni/',
  },
  {
    label: { it: 'Salone inventato', en: 'Made-up hair salon' },
    name: 'Salone Vattelapesca',
    text: {
      it: 'Il cliente vede prezzo e durata prima di chiedere l’appuntamento.',
      en: 'Clients see the price and how long it takes before asking for an appointment.',
    },
    href: '/demo/salone/',
  },
];
