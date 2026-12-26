/** Dove passano i tagli della lastra, sugli schermi larghi. */
import { clamp, type Point } from './geometry';

const { max, hypot } = Math;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** I riquadri dei testi piccoli, pezzo per pezzo. */
export type Texts = Record<number, Box[]>;

const EDGE = 'edge';
export const JOINT = 'joint';
/**
 * Punti misurati sul pannello (x verso destra, y verso il basso, da 0 a 1), poi
 * il periodo in secondi e la fase con cui oscillano.
 */
export const POINTS = {
  tAB: [0.22, 0, EDGE, 13.1, 0.4],
  tBC: [0.515, 0, EDGE, 16.7, 2.1],
  tCE: [0.84, 0, EDGE, 11.9, 4.4],
  bAD: [0.34, 1, EDGE, 14.8, 1.3],
  bDE: [0.865, 1, EDGE, 18.3, 5.2],
  J0: [0.385, 0.72, JOINT, 12.4, 3.3],
  J1: [0.48, 0.62, JOINT, 15.6, 0.9],
  J2: [0.716, 0.49, JOINT, 19.2, 2.7],
} as const;
export type CutPoint = keyof typeof POINTS;
export const CORNERS = { TL: [0, 0], TR: [1, 0], BR: [1, 1], BL: [0, 1] } as const;

/** Le cinque schegge, dalla prima a sinistra: i punti che fanno il loro contorno. */
export const CELLS: (CutPoint | keyof typeof CORNERS)[][] = [
  ['TL', 'tAB', 'J0', 'bAD', 'BL'],
  ['tAB', 'tBC', 'J1', 'J0'],
  ['tBC', 'tCE', 'J2', 'J1'],
  ['J0', 'J1', 'J2', 'bDE', 'bAD'],
  ['tCE', 'TR', 'BR', 'bDE', 'J2'],
];

/** I tagli interni: due punti, il pezzo a sinistra (o sopra), quello dall'altra parte. */
const CUTS: [CutPoint, CutPoint, number, number][] = [
  ['tAB', 'J0', 1, 2],
  ['J0', 'bAD', 1, 4],
  ['tBC', 'J1', 2, 3],
  ['tCE', 'J2', 3, 5],
  ['J2', 'bDE', 4, 5],
  ['J1', 'J0', 2, 4],
  ['J2', 'J1', 3, 4],
];
/** Su quale pezzo va ogni lavoro, nell'ordine in cui è scritto nella pagina. */
export const JOB_PIECES = [2, 3, 5, 4];

/**
 * Tiene i tagli fuori dai testi piccoli: se un taglio passa a meno di margin da
 * un riquadro, i suoi due estremi si scostano quanto basta. I punti sui bordi
 * scorrono solo in orizzontale. Restituisce quanto manca ancora (0: tutto a posto).
 */
export function holdCuts(at: Record<CutPoint, Point>, texts: Texts, margin: number, rounds: number) {
  let worst = 0;
  for (let round = 0; round < rounds; round++) {
    worst = 0;
    for (const [from, to, before, after] of CUTS) {
      const p = at[from];
      const q = at[to];
      const pFree = POINTS[from][2] === JOINT ? 1 : 0;
      const qFree = POINTS[to][2] === JOINT ? 1 : 0;
      for (const [piece, side] of [[before, 1], [after, -1]] as const) {
        for (const { x, y, w, h } of texts[piece] ?? []) {
          for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
            const dx = q[0] - p[0];
            const dy = q[1] - p[1];
            const l = hypot(dx, dy) || 1;
            const nx = -dy / l;
            const ny = dx / l;
            const lack = margin - side * ((cx - p[0]) * nx + (cy - p[1]) * ny);
            if (lack <= 0) continue;
            worst = max(worst, lack);
            const b = clamp(((cx - p[0]) * dx + (cy - p[1]) * dy) / (l * l));
            const a = 1 - b;
            const give = a * a * (nx * nx + ny * ny * pFree) + b * b * (nx * nx + ny * ny * qFree) + 1e-3;
            const shift = clamp((-side * lack) / give, -80, 80);
            p[0] += nx * a * shift;
            p[1] += ny * a * shift * pFree;
            q[0] += nx * b * shift;
            q[1] += ny * b * shift * qFree;
          }
        }
      }
    }
    if (!worst) break;
  }
  return worst;
}
