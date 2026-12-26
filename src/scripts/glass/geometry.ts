/** Conti e geometria piana: poligoni, angoli arrotondati, omografie. */
import { Vector2, type BufferGeometry, type Mesh } from 'three';

export type Point = [x: number, y: number];
interface Spot {
  x: number;
  y: number;
}

const { exp, min, max, hypot, sin, tan } = Math;
export const clamp = (n: number, a = 0, b = 1) => min(b, max(a, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Avvicina a → b, uguale a ogni frequenza dello schermo. */
export const chase = (a: number, b: number, dt: number, tau: number) => b + (a - b) * exp(-dt / tau);

/** Un numero "a caso", ma sempre lo stesso: ogni pezzo vola sempre allo stesso modo. */
export const chance = (seed: number) => {
  const n = sin(seed * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Con il segno: positiva se i punti girano in senso antiorario. */
export const area = (points: Point[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0) / 2;

export function centroid(points: Point[]): Point {
  let x = 0;
  let y = 0;
  const a = area(points) * 6;
  points.forEach(([px, py], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    const cross = px * ny - nx * py;
    x += (px + nx) * cross;
    y += (py + ny) * cross;
  });
  return [x / a, y / a];
}

/** Se un punto sta dentro un poligono. */
export function inside(points: Point[], x: number, y: number) {
  let yes = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) yes = !yes;
  }
  return yes;
}

/** Stringe un poligono di d, un lato alla volta. I punti girano in senso antiorario. */
export function inset(points: Point[], d: number): Point[] {
  const n = points.length;
  const normals = points.map(([x, y], i): Point => {
    const [nx, ny] = points[(i + 1) % n];
    const l = hypot(nx - x, ny - y) || 1;
    return [-(ny - y) / l, (nx - x) / l];
  });
  return points.map(([x, y], i) => {
    const [ax, ay] = normals[(i + n - 1) % n];
    const [bx, by] = normals[i];
    const k = d / max(0.25, 1 + ax * bx + ay * by);
    return [x + (ax + bx) * k, y + (ay + by) * k];
  });
}

const CORNER_STEPS = 7;
/** Arrotonda gli angoli con archi veri; il numero di punti non cambia mai. */
export function rounded(points: Point[], radius: number) {
  const n = points.length;
  const out: Vector2[] = [];
  points.forEach(([x, y], i) => {
    const [px, py] = points[(i + n - 1) % n];
    const [qx, qy] = points[(i + 1) % n];
    const l1 = hypot(px - x, py - y);
    const l2 = hypot(qx - x, qy - y);
    const u = [(px - x) / l1, (py - y) / l1];
    const v = [(qx - x) / l2, (qy - y) / l2];
    const half = Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) / 2;
    const t = min(radius / tan(half), l1 * 0.45, l2 * 0.45);
    const a: Point = [x + u[0] * t, y + u[1] * t];
    const b: Point = [x + v[0] * t, y + v[1] * t];
    const w = sin(half);
    for (let k = 0; k <= CORNER_STEPS; k++) {
      const s = k / CORNER_STEPS;
      const c0 = (1 - s) ** 2;
      const c1 = 2 * s * (1 - s) * w;
      const c2 = s * s;
      const sum = c0 + c1 + c2;
      out.push(new Vector2((a[0] * c0 + x * c1 + b[0] * c2) / sum, (a[1] * c0 + y * c1 + b[1] * c2) / sum));
    }
  });
  return out;
}

/** Copia una geometria nuova nei buffer di quella in uso, se hanno la stessa forma. */
export function refresh(mesh: Mesh, fresh: BufferGeometry) {
  const old = mesh.geometry;
  const same =
    old.attributes.position?.count === fresh.attributes.position.count && old.index?.count === fresh.index?.count;
  if (!same) {
    old.dispose();
    mesh.geometry = fresh;
    return;
  }
  for (const name of ['position', 'normal', 'uv']) {
    old.attributes[name].array.set(fresh.attributes[name].array);
    old.attributes[name].needsUpdate = true;
  }
  if (fresh.index && old.index) {
    old.index.array.set(fresh.index.array);
    old.index.needsUpdate = true;
  }
}

/* Omografia: dal rettangolo w × h ai quattro angoli visti sullo schermo. ---- */

export function matrix3d(w: number, h: number, [p0, p1, p2, p3]: Spot[]) {
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [
    (p1.x - p0.x + g * p1.x) / w, (p1.y - p0.y + g * p1.y) / w, 0, g / w,
    (p3.x - p0.x + k * p3.x) / h, (p3.y - p0.y + k * p3.y) / h, 0, k / h,
    0, 0, 1, 0,
    p0.x, p0.y, 0, 1,
  ];
  return `matrix3d(${m.map((n) => +n.toFixed(9)).join()})`;
}
