import type { ImageMetadata } from 'astro';
import type { Localized } from '../i18n/ui';
import forno from '../assets/demos/forno.png';
import ristrutturazioni from '../assets/demos/ristrutturazioni.png';
import salone from '../assets/demos/salone.png';

/**
 * I tre siti da provare, in fondo alla home. Le attività sono inventate, e qui va
 * sempre detto. I siti sono progetti a parte, solo in italiano: qui c’è la loro build,
 * in public/demo/<nome>/. Come aggiornarla è nel README.
 */
export interface Demo {
  /** L'inizio della pagina, 2080×1224. */
  image: ImageMetadata;
  /** Cosa si vede nell'immagine, per chi usa un lettore di schermo. */
  alt: Localized;
  /** La riga piccola: che attività è, e che è inventata. */
  label: Localized;
  name: string;
  /** Cosa ci guadagna il titolare, in una frase. */
  text: Localized;
  href: string;
}

export const demosText = {
  title: { it: 'Tre siti da provare', en: 'Three sites to try' },
  intro: {
    it: 'Le attività sono inventate, i siti funzionano: aprili e provali. Nessun ordine e nessuna richiesta parte davvero.',
    en: 'The businesses are made up, the sites work: open them and try them. No order or request is really sent. They’re in Italian.',
  },
  open: { it: 'Prova il sito', en: 'Try the site' },
} satisfies Record<string, Localized>;

export const demos: Demo[] = [
  {
    image: forno,
    alt: {
      it: 'La pagina del forno: “Ordina dal telefono, ritira al banco.”',
      en: 'The bakery’s page, in Italian: “Order from your phone, pick up at the counter.”',
    },
    label: { it: 'Forno inventato', en: 'Made-up bakery' },
    name: 'Forno Taldeitali',
    text: {
      it: 'Gli ordini ti arrivano in un solo messaggio WhatsApp, già completi.',
      en: 'Orders reach you in a single WhatsApp message, already complete.',
    },
    href: '/demo/forno/',
  },
  {
    image: ristrutturazioni,
    alt: {
      it: 'La pagina dell’impresa: “Rifacciamo bagni, cucine e appartamenti.”',
      en: 'The renovation firm’s page, in Italian: “We redo bathrooms, kitchens and flats.”',
    },
    label: { it: 'Impresa inventata', en: 'Made-up renovation firm' },
    name: 'Pincopallino Ristrutturazioni',
    text: {
      it: 'Le richieste ti arrivano complete, invece di “quanto costa un bagno?”.',
      en: 'Requests reach you complete, instead of “how much is a bathroom?”',
    },
    href: '/demo/ristrutturazioni/',
  },
  {
    image: salone,
    alt: {
      it: 'La pagina del salone: “Il prezzo lo sai prima di sederti.”',
      en: 'The hair salon’s page, in Italian: “You know the price before you sit down.”',
    },
    label: { it: 'Salone inventato', en: 'Made-up hair salon' },
    name: 'Salone Vattelapesca',
    text: {
      it: 'Il cliente vede prezzo e durata prima di chiedere l’appuntamento.',
      en: 'Clients see the price and how long it takes before asking for an appointment.',
    },
    href: '/demo/salone/',
  },
];
