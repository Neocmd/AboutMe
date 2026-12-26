import type { Localized } from '../i18n/ui';

/**
 * I lavori svolti, nell'ordine in cui si leggono: l'ultimo è quello di oggi.
 * Sono quattro perché ognuno sta su una scheggia della lastra. Per cambiarne il
 * numero vanno ridisegnati i tagli (src/scripts/glass/cuts.ts).
 */
export interface Job {
  /** La riga piccola in alto: per chi, o che tipo di progetto. */
  label: Localized;
  title: Localized;
  /** Una frase sola, breve: deve stare nella sua scheggia. */
  text: Localized;
}

export const jobs: [Job, Job, Job, Job] = [
  {
    label: { it: 'Per STMicroelectronics', en: 'For STMicroelectronics' },
    title: { it: 'Automazione industriale', en: 'Industrial automation' },
    text: {
      it: 'Ho sviluppato software che fa dialogare i macchinari con i sistemi di fabbrica.',
      en: 'I developed software that lets production machines talk to factory systems.',
    },
  },
  {
    label: { it: 'Progetto interno', en: 'Internal project' },
    title: { it: 'CRM aziendale', en: 'Company CRM' },
    text: {
      it: 'Ho aggiunto funzioni e l’ho reso più stabile e veloce.',
      en: 'I added features and made it faster and more stable.',
    },
  },
  {
    label: { it: 'Progetto cloud', en: 'Cloud project' },
    title: { it: 'Servizi Azure', en: 'Azure services' },
    text: {
      it: 'Ho sviluppato chatbot con i servizi cloud di Microsoft.',
      en: 'I developed chatbots with Microsoft’s cloud services.',
    },
  },
  {
    label: { it: 'Oggi, per FlexyGrid', en: 'Today, for FlexyGrid' },
    title: { it: 'Settore energetico', en: 'Energy sector' },
    text: {
      it: 'Lavoro nella flessibilità energetica italiana.',
      en: 'I work in energy flexibility in Italy.',
    },
  },
];
