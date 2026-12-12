import type { Localized } from '../i18n/ui';
import type { Period } from './types';

/**
 * Linea del tempo della sezione "Esperienza", dalla più recente.
 * Qui restano solo dove, cosa e quando: i dettagli tecnici dei singoli
 * lavori stanno nelle card dei progetti (src/data/projects.ts).
 */
export interface ExperienceEntry {
  kind: 'work' | 'education';
  organization: string;
  role: Localized;
  period: Period;
  description?: Localized;
}

export const experience: ExperienceEntry[] = [
  {
    kind: 'work',
    organization: 'Elis Innovation Hub',
    role: {
      it: 'Software Developer',
      en: 'Software Developer',
    },
    period: { start: '2023-07' },
    description: {
      it: 'Sviluppo software presso clienti e su progetti interni: connettori SECS/GEM e automazione MQTT in .NET per ST Microelectronics, il Tool di Staffing in Java e Spring, chatbot su Azure per Alten Italia.',
      en: 'Software development for clients and internal projects: SECS/GEM connectors and MQTT automation in .NET for ST Microelectronics, the Staffing Tool in Java and Spring, Azure chatbots for Alten Italia.',
    },
  },
  {
    kind: 'education',
    organization: 'Cefi Informatica srl',
    role: {
      it: 'Diploma di Analista Programmatore',
      en: 'Analyst Programmer Diploma',
    },
    period: { start: '2022-09', end: '2023-04' },
  },
];
