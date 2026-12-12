import type { UiKey } from '../i18n/ui';

/**
 * Le sezioni della home, nell'ordine della pagina. L'header costruisce il
 * menu da questo elenco; ogni sezione usa lo stesso `id` come ancora
 * (es. /#projects, /en/#projects).
 */
export const sections = [
  { id: 'about', label: 'section.about' },
  { id: 'skills', label: 'section.skills' },
  { id: 'projects', label: 'section.projects' },
  { id: 'experience', label: 'section.experience' },
  { id: 'contact', label: 'section.contact' },
] as const satisfies ReadonlyArray<{ id: string; label: UiKey }>;

export type SectionId = (typeof sections)[number]['id'];
