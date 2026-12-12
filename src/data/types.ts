/**
 * Tipi condivisi dai file di dati.
 */

/** Anno e mese nel formato 'AAAA-MM', es. '2024-09'. */
export type YearMonth = `${number}-${number}`;

/**
 * Un intervallo di tempo. Se `end` manca, l'attività è in corso
 * (sul sito apparirà "oggi" / "present").
 * Le date si scrivono una volta sola: il sito le formatta nella lingua
 * della pagina (es. "set 2024" in italiano, "Sep 2024" in inglese).
 */
export interface Period {
  start: YearMonth;
  end?: YearMonth;
}
