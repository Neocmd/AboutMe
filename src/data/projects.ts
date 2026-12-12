import type { Localized } from '../i18n/ui';
import type { Period } from './types';

/**
 * Progetti mostrati nella sezione "Progetti", nell'ordine in cui compaiono
 * (dal più recente). Per aggiungerne uno copia un blocco e modificalo.
 */
export interface Project {
  title: Localized;
  /** Cliente o contesto in cui è nato il progetto. */
  organization: string;
  period: Period;
  /** Una o due frasi: che cos'è e a cosa serve. */
  summary: Localized;
  /** Il tuo contributo, in 2–3 punti brevi. */
  highlights: Localized<string[]>;
  tech: string[];
  /** Link facoltativi: i progetti aziendali di solito non li hanno. */
  links?: {
    repo?: string;
    demo?: string;
  };
}

export const projects: Project[] = [
  {
    title: {
      it: 'Connettori SECS/GEM per la produzione di semiconduttori',
      en: 'SECS/GEM connectors for semiconductor manufacturing',
    },
    organization: 'ST Microelectronics',
    period: { start: '2024-09' },
    summary: {
      it: "Servizi Windows e connettori in C# (.NET Framework 4.7.2) che fanno dialogare i macchinari di produzione con i sistemi di fabbrica secondo lo standard SECS/GEM, nell'area Testing & Production Automation.",
      en: "Windows services and connectors in C# (.NET Framework 4.7.2) that let manufacturing equipment talk to factory systems through the SECS/GEM standard, within the Testing & Production Automation area.",
    },
    highlights: {
      it: [
        'Connessioni TCP/IP e HSMS affidabili tra macchinari e host',
        'Ottimizzazione delle prestazioni e messa in sicurezza delle comunicazioni',
        'Test funzionali e di validazione, con analisi del traffico di rete in Wireshark',
      ],
      en: [
        'Reliable TCP/IP and HSMS connections between equipment and host',
        'Performance tuning and hardening of the communication layer',
        'Functional and validation testing, with network traffic analysis in Wireshark',
      ],
    },
    tech: ['C#', '.NET Framework 4.7.2', 'SECS/GEM', 'HSMS', 'TCP/IP', 'SQLite', 'Windows Services'],
  },
  {
    title: {
      it: 'Tool di Staffing',
      en: 'Staffing Tool',
    },
    organization: 'Elis Innovation Hub',
    period: { start: '2024-04', end: '2025-06' },
    summary: {
      it: 'Applicazione interna in Java 17 e Spring per la gestione dello staffing, su cui ho lavorato in due fasi tra il 2024 e il 2025.',
      en: 'Internal Java 17 and Spring application for staffing management, which I worked on in two phases between 2024 and 2025.',
    },
    highlights: {
      it: [
        'Nuove funzionalità sviluppate a partire dalle specifiche',
        'Correzione di anomalie, con miglioramenti a stabilità e prestazioni',
        'Individuazione e aggiornamento delle dipendenze Maven vulnerabili',
      ],
      en: [
        'New features built from the functional specifications',
        'Bug fixing that improved stability and performance',
        'Detection and remediation of vulnerable Maven dependencies',
      ],
    },
    tech: ['Java 17', 'Spring', 'Maven'],
  },
  {
    title: {
      it: 'AgentCore',
      en: 'AgentCore',
    },
    organization: 'ST Microelectronics',
    period: { start: '2023-12', end: '2024-03' },
    summary: {
      it: 'Software di automazione in C# (.NET Framework 4.7.2) che scambia messaggi e dati tramite il protocollo MQTT.',
      en: 'Automation software in C# (.NET Framework 4.7.2) that exchanges messages and data over the MQTT protocol.',
    },
    highlights: {
      it: [
        'Sviluppo e test della messaggistica MQTT: lettura, scrittura e ricezione',
        'Debugging approfondito per individuare e correggere bug e anomalie',
        'Supporto tecnico agli utenti finali',
      ],
      en: [
        'Development and testing of MQTT messaging: read, write and receive',
        'In-depth debugging to find and fix bugs and malfunctions',
        'Technical support for end users',
      ],
    },
    tech: ['C#', '.NET Framework 4.7.2', 'MQTT'],
  },
  {
    title: {
      it: 'Chatbot con Azure Cognitive Services',
      en: 'Chatbots with Azure Cognitive Services',
    },
    organization: 'Alten Italia',
    period: { start: '2023-07', end: '2023-11' },
    summary: {
      it: "Software in C# e .NET che integra i Cognitive Services di Azure per offrire chatbot dall'interazione naturale e intuitiva.",
      en: 'C# and .NET software that integrates Azure Cognitive Services to deliver natural, intuitive chatbots.',
    },
    highlights: {
      it: [
        "Integrazione dei servizi cognitivi di Azure nell'applicazione",
        'Testing e debugging approfondito per garantire la qualità del software',
      ],
      en: [
        'Integration of Azure cognitive services into the application',
        'Thorough testing and debugging to ensure software quality',
      ],
    },
    tech: ['C#', '.NET', 'Azure Cognitive Services'],
  },
];
