import type { Localized } from '../i18n/ui';

/**
 * Competenze raggruppate per area. L'ordine dei gruppi e delle voci è
 * quello mostrato nella pagina: metti per prime le cose che conosci meglio.
 * I nomi delle tecnologie non si traducono, i titoli dei gruppi sì.
 */
export interface SkillGroup {
  title: Localized;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    title: { it: 'Linguaggi', en: 'Languages' },
    items: ['C#', 'Java', 'TypeScript', 'JavaScript', 'Dart', 'SQL'],
  },
  {
    title: { it: 'Backend', en: 'Backend' },
    items: ['.NET (Framework / Core)', 'Spring', 'Node.js', 'NestJS'],
  },
  {
    title: { it: 'Frontend e mobile', en: 'Frontend & mobile' },
    items: ['React', 'Flutter'],
  },
  {
    title: { it: 'Database', en: 'Databases' },
    items: ['SQL Server', 'MySQL', 'SQLite'],
  },
  {
    title: { it: 'Protocolli e integrazione', en: 'Protocols & integration' },
    items: ['SECS/GEM', 'HSMS', 'TCP/IP', 'MQTT'],
  },
  {
    title: { it: 'Cloud e strumenti', en: 'Cloud & tools' },
    items: ['Azure', 'Git', 'Maven', 'Jira', 'Postman', 'Wireshark'],
  },
];
