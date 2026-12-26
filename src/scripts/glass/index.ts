/**
 * La pagina in vetro. Una lastra di vetro fumé, tagliata in cinque schegge più la
 * barra in alto: si inclina verso il puntatore, la scheggia sotto il puntatore si
 * solleva, i tagli si muovono piano, e "Cosa ci metto" manda tutto in pezzi per
 * mostrare la seconda vista.
 *
 * Una unità della scena vale un pixel CSS sul piano z = 0, che è la faccia in alto
 * del vetro. I testi si leggono dal DOM e si stampano su una tela che ogni scheggia
 * porta con sé (sheet.ts); il DOM, trasparente, resta sopra per selezionare,
 * leggere e premere.
 *
 * Sugli schermi larghi il messaggio e i quattro lavori stanno ognuno sulla sua
 * scheggia, in una sola schermata. Dove non c'è posto le schegge si mettono in
 * colonna (classe "tall"). La lastra scorre con la pagina: sotto ci sono i siti da
 * provare, che sono HTML normale.
 */
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  Raycaster,
  Scene,
  Shape,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Matrix4,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CELLS, CORNERS, JOB_PIECES, JOINT, POINTS, holdCuts, type Box, type CutPoint, type Texts } from './cuts';
import { area, chance, chase, clamp, inside, matrix3d, rounded, type Point } from './geometry';
import { Piece, glass, glow, type Layout } from './piece';
import { Sheet } from './sheet';

const { PI, sin, tan, exp, min, max, abs, hypot } = Math;

const root = document.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const canvas = $<HTMLCanvasElement>('#glass');
const home = $('#home');
const navEl = $('.nav');
const panelEl = $('.panel');
const headline = $('h1');
const jobs = [...document.querySelectorAll('.job')];
const moreLink = $<HTMLAnchorElement>('#more');
const words = $('.words');
const demos = $('.demos');
const title = $('#words-title');
const backButton = $('#back');

interface PageLayout extends Layout {
  /** Schegge in colonna, più alte dello schermo. */
  tall: boolean;
  /** Dove finisce la lastra, con il suo margine, e cominciano i siti da provare. */
  page: number;
  /** Le misure con cui è stata disposta: se non cambiano, non si rifà. */
  size: string;
  nav: Box;
  panel: Box;
  /** Quanto un taglio deve stare lontano dai testi piccoli. */
  margin: number;
  texts: Texts;
  /** I tagli a riposo, in pixel (schermi larghi). */
  base: Record<CutPoint, Point>;
  /** Le altezze dei tagli (in colonna). */
  seams: number[];
  /** La scheggia "Indietro". */
  shard: { outline: Point[]; y: number; half: Point };
}

interface State {
  /** Cosa si vede: "moving" mentre i pezzi volano. */
  view: 'home' | 'words' | 'moving';
  /** Cosa ha chiesto chi guarda, anche a metà volo. */
  want: 'home' | 'words';
  flight: { out: boolean; at: number } | null;
  returning: boolean;
  showSliver: boolean;
  sliver: number;
  nudge: Point;
  /** Quanti pixel si disegnano, rispetto al massimo, e i conti per deciderlo. */
  effort: number;
  slow: number;
  pace: number;
  before: number;
  settled: boolean;
  /** La lastra è uscita dallo schermo, e la tela è già stata svuotata. */
  gone: boolean;
  /** Dov'era la pagina prima che il vetro la coprisse (ricarica, ritorno da un altro sito). */
  scroll: number | null;
}

/** Un punto per ogni capo dei tagli. */
const byName = (make: (name: CutPoint) => Point) =>
  Object.fromEntries((Object.keys(POINTS) as CutPoint[]).map((name) => [name, make(name)])) as Record<CutPoint, Point>;

/** Torna alla pagina ferma, che è completa: qualunque cosa succeda, si legge e si preme. */
function stayStill() {
  root.classList.remove('waiting', 'live', 'tall');
  root.classList.add('still');
  delete root.dataset.view;
  home.inert = words.inert = demos.inert = false;
  words.classList.remove('open', 'near');
  const styled = document.querySelectorAll('.t, .nav, .panel');
  [root, home, words, backButton, ...styled].forEach((element) => element.removeAttribute('style'));
}

async function start() {
  // Il nome vero del carattere lo decide Astro: si legge dalla pagina. Solo il primo
  // dell'elenco: il ripiego si appoggia ad Arial, che su Android non c'è, e chiederlo
  // darebbe errore. Se il carattere non arriva, il vetro si stampa con il ripiego.
  const [family] = getComputedStyle(document.body).fontFamily.split(',');
  await Promise.all([400, 500].map((weight) => document.fonts.load(`${weight} 16px ${family}`).catch(() => {})));
  // Troppo tardi: qualcuno sta già leggendo la pagina ferma.
  if (!root.classList.contains('waiting')) return;

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor('#050507', 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 10, 10000);
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  // La luce principale, bianca e un po' azzurra, da in alto a sinistra: accende i
  // bordi, ma di sbieco, così il suo riflesso non copre mai i testi.
  const key = new DirectionalLight('#dfe8ff', 2.1);
  key.position.set(-0.75, 0.95, 0.9);
  scene.add(key);

  // block si inclina attorno al centro dello schermo; slab, dentro, scorre con la pagina.
  const block = new Group();
  const slab = new Group();
  block.add(slab);
  scene.add(block);

  // Aprendo l'indirizzo delle cinque parole il browser è già sceso fin lì: non conta.
  const keep = location.hash === moreLink.hash ? 0 : scrollY;
  root.classList.remove('still');
  root.classList.add('live');

  const navSheet = new Sheet(navEl);
  const panelSheet = new Sheet(panelEl);
  const pieces = Array.from({ length: 6 }, (_, i) => new Piece(i, i ? panelSheet : navSheet, environment));
  pieces.forEach((piece) => slab.add(piece.group));
  /** Quanto può accendersi ogni pezzo lontano dai testi. Di più si vedrebbe una
      macchia scura attorno alle scritte, dove il tetto resta basso. */
  const FAR = [0.09, 0.09, 0.11, 0.12, 0.14, 0.12];

  const sliver = new Mesh(new BufferGeometry(), glass(environment, { iridescence: 0.35, lit: false }).material);
  sliver.visible = false;
  scene.add(sliver);

  /** Fitta almeno 1,5 anche sugli schermi normali, o i bordi sottili si
      spezzano. Se la scheda grafica non regge, scende da sola (vedi frame). */
  const quality = () => max(1, clamp(devicePixelRatio, 1.5, 2) * state.effort);

  const layout: PageLayout = {
    W: 1, H: 1, S: 1, gap: 14, radius: 20, scroll: 0,
    tall: false,
    page: 0,
    size: '',
    nav: { x: 0, y: 0, w: 1, h: 1 },
    panel: { x: 0, y: 0, w: 1, h: 1 },
    margin: 0,
    texts: {},
    base: {} as PageLayout['base'],
    seams: [],
    shard: { outline: [], y: 0, half: [1, 1] },
  };
  const pointer = { x: 0, y: 0, inside: false, presence: 0, soft: [0.5, 0.5] as Point };
  const tilt = { x: 0, y: 0 };
  const state: State = {
    view: 'home', want: 'home', flight: null, returning: false,
    showSliver: false, sliver: 0, nudge: [0, 0],
    effort: 1, slow: 0, pace: 0, before: 0, settled: false, gone: false,
    scroll: keep,
  };

  let running = true;

  /* Misure. */
  const roomy = () => {
    const { clientWidth: w, clientHeight: h } = root;
    return w / h >= 0.82 && w >= 900 && h >= 500;
  };
  // La larghezza si legge dalla radice: girando il telefono la tela si allarga
  // insieme ai testi, che per un attimo hanno ancora la misura di prima.
  const sizeNow = () => [root.clientWidth, canvas.clientHeight, roomy(), devicePixelRatio].join();

  function measure() {
    if (!running) return;
    // Cambiando forma cambia anche l'altezza della pagina: poi si torna dov'era.
    const keep = state.scroll ?? scrollY;
    state.scroll = null;
    home.classList.add('measuring');
    // Prima tutto in una schermata; se i testi non ci stanno, con il titolo un po'
    // più piccolo; se non basta neanche così, le schegge in colonna.
    if (!roomy() || ![1, 0.82, 0.7].some((size) => arrange(false, size))) arrange(true, 1);
    home.classList.remove('measuring');
    layout.size = sizeNow();
    const { W, H, S, tall } = layout;
    scrollTo({ top: keep, behavior: 'instant' });

    // La scheggia "Indietro", in frazioni dello schermo.
    const k = max(W / 1918, 0.55);
    const points: Point[] = [[0.147, 0.243], [0.252, 0.169], [0.287, 0.277], [0.151, 0.258]];
    let shard = points.map(([x, y]): Point => [x * W, y * H]);
    let label: Point = [0.219 * W, 0.238 * H];
    if (tall || W < 900 || H < 560) {
      // Su schermi piccoli tiene la forma, ma sta in alto a sinistra.
      const width = 190;
      const x0 = tall ? 18 : 24;
      const y0 = tall ? 26 : 22;
      shard = points.map(([x, y]): Point => [x0 + ((x - 0.147) / 0.14) * width, y0 + ((y - 0.169) / 0.108) * 96]);
      label = [x0 + (0.072 / 0.14) * width, y0 + (0.069 / 0.108) * 96];
    }
    const world = shard.map(toWorld).reverse();
    const [cx, cy] = toWorld(label);
    const depth = 11 * k;
    const bevel = 2.4 * k;
    const geometry = new ExtrudeGeometry(
      new Shape(rounded(world.map(([x, y]): Point => [x - cx, y - cy]), 14 * k)),
      { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 1 },
    );
    geometry.translate(0, 0, -depth - bevel);
    sliver.geometry.dispose();
    sliver.geometry = geometry;
    sliver.position.set(cx, cy, 0);
    layout.shard = { outline: shard, y: cy, half: [(shard[2][0] - shard[0][0]) / 2, (shard[2][1] - shard[1][1]) / 2] };
    words.style.setProperty('--back-x', `${label[0]}px`);
    words.style.setProperty('--back-y', `${label[1]}px`);
    words.style.setProperty('--back-w', '104px');

    // Il titolo ha la base al 35,9% dell'altezza, se poi il testo ci sta.
    const column = $('.words > div');
    const lead = parseFloat(getComputedStyle(title).fontSize);
    const wanted = 0.359 * H - lead;
    const lowest = tall ? 142 : 24;
    words.style.setProperty('--words-top', `${max(lowest, min(wanted, H - column.offsetHeight - 24))}px`);

    camera.aspect = W / H;
    camera.position.z = H / 2 / tan((15 * PI) / 180);
    camera.near = camera.position.z / 20;
    camera.far = camera.position.z * 4;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(quality());
    renderer.setSize(W, H, false);
    glow.uReach.value = 300 * max(S, 0.55);

    navSheet.prepare();
    panelSheet.prepare();
    layout.scroll = scrollY;
    pieces.forEach((piece, i) => {
      piece.uniforms.uFar.value = tall ? 0.078 : FAR[i];
      piece.uniforms.uNear.value = tall ? 0.078 : 0.09;
      piece.text = null;
    });
    if (!tall) {
      Object.entries(layout.texts).forEach(([i, boxes]) => {
        if (!boxes.length) return;
        const left = min(...boxes.map((box) => box.x));
        const right = max(...boxes.map((box) => box.x + box.w));
        const top = min(...boxes.map((box) => box.y));
        const bottom = max(...boxes.map((box) => box.y + box.h));
        const [x, y] = toWorld([layout.panel.x + (left + right) / 2, layout.panel.y + (top + bottom) / 2]);
        pieces[+i].text = [x, y, (right - left) / 2, (bottom - top) / 2];
      });
    }
    cut(performance.now() / 1000);
    assign();
    // Cambiare misura svuota la tela: si ridisegna subito, o lampeggia di nero.
    scene.updateMatrixWorld();
    renderer.render(scene, camera);
  }

  /** Mette ogni cosa al suo posto. Risponde se i testi piccoli stanno tutti
      interi sulla loro scheggia. */
  function arrange(tall: boolean, size: number) {
    root.classList.toggle('tall', tall);
    const W = root.clientWidth;
    const H = canvas.clientHeight;
    const phone = min(W, H) < 560;
    const mx = phone ? 16 : W * 0.055;
    const my = phone ? 16 : tall ? mx : H * 0.085;
    const bw = W - 2 * mx;
    const bh = H - 2 * my;
    const nav = tall ? (phone ? 62 : 74) : max(bh * 0.108, 60);
    const gap = 14;
    // Sul telefono lo spessore del vetro non può seguire la larghezza: sparirebbe.
    const S = max(bw / 1730, tall ? 0.52 : 0.4);
    Object.assign(layout, { W, H, tall, S, gap: 14 * S, radius: 20 * S });
    layout.nav = { x: mx, y: my, w: bw, h: nav };
    const panel: Box = (layout.panel = { x: mx, y: my + nav + gap, w: bw, h: tall ? 0 : bh - nav - gap });

    const place = (element: HTMLElement, { x, y, w, h }: Box) =>
      Object.assign(element.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: h ? `${h}px` : 'auto' });
    place(navEl, layout.nav);
    place(panelEl, panel);
    const { w } = panel;
    const set = (name: string, value: string) =>
      (value ? home.style.setProperty(name, value) : home.style.removeProperty(name));
    set('--s', `${bw / 1730}px`);
    set('--pad', tall ? '' : `${max(24, 58 * S)}px`);
    set('--h1', `${tall ? min(w * 0.205, 52 + w * 0.07) : min(w * 0.078, panel.h * 0.2) * size}px`);
    if (tall) panel.h = panelEl.offsetHeight;
    layout.page = panel.y + panel.h + my;
    root.style.setProperty('--page', `${layout.page}px`);
    set('--panel-h', `${panel.h}px`);
    // Il primo lavoro sta a fianco del titolo, mai sopra.
    set('--job-x', tall ? '' : `${max(0.33 * w, headline.offsetLeft + headline.offsetWidth + 26)}px`);

    navSheet.measure();
    panelSheet.measure();
    return tall ? stack() : settle();
  }

  /** Schegge in colonna: un taglio a metà di ogni spazio tra un testo e l'altro. */
  function stack() {
    const top = panelEl.getBoundingClientRect().top;
    const blocks = [...panelEl.querySelectorAll('.actions, .job')].map((element) => element.getBoundingClientRect());
    layout.seams = blocks.slice(1).map((rect, i) => (blocks[i].bottom + rect.top) / 2 - top);
    return true;
  }

  /** Una schermata: sposta i tagli misurati finché ogni testo piccolo ci sta, con
      un po' d'aria per farli muovere. Solo il titolo può essere attraversato. */
  function settle() {
    // Finestre basse: il pulsante non deve finire sull'email in fondo.
    const [actions, mail] = ['.actions', '.foot'].map((part) => panelEl.querySelector(part)!.getBoundingClientRect());
    if (actions.bottom + 10 > mail.top) return false;
    const { w, h } = layout.panel;
    const texts: Texts = (layout.texts = { 1: [], 2: [], 3: [], 4: [], 5: [] });
    let feet = 0;
    for (const { element, tight } of panelSheet.items) {
      if (!tight.w || !tight.h || element === headline) continue;
      const job = element.closest('.job');
      if (job) texts[JOB_PIECES[jobs.indexOf(job)]].push(tight);
      else texts[element.matches('.foot') && feet++ ? 5 : 1].push(tight);
    }
    layout.margin = 9.6 * layout.S + 12;
    // Con quattordici punti d'aria i tagli si muovono liberi; con tre si fermano prima.
    return [14, 3].some((air) => {
      const base = byName((name) => [POINTS[name][0] * w, POINTS[name][1] * h]);
      const left = holdCuts(base, texts, layout.margin + air, 200);
      layout.base = base;
      // I giunti devono restare in ordine, o le schegge si accavallano.
      return left < 1 && base.J1[0] - base.J0[0] > 24 && base.J2[0] - base.J1[0] > 60;
    });
  }

  /** Il punto del mondo (y verso l'alto) per un punto dello schermo. */
  const toWorld = ([x, y]: Point): Point => [x - layout.W / 2, layout.H / 2 - y];

  /* I tagli si muovono piano, e si scostano dal puntatore. */
  function cut(time: number) {
    const { x, y, w, h } = layout.panel;
    // I bordi esterni restano dritti: si allargano della mezza fessura che poi si toglie.
    const g = layout.gap / 2;
    const place = ([px, py]: Point) =>
      toWorld([x + (px <= 0 ? -g : px >= w ? w + g : px), y + (py <= 0 ? -g : py >= h ? h + g : py)]);
    (layout.tall ? strips(time) : shards(time)).forEach((points, i) => {
      const outline = points.map(place);
      if (area(outline) < 0) outline.reverse();
      pieces[i + 1].shape(outline, layout);
    });
  }

  function shards(time: number): Point[][] {
    const { w, h } = layout.panel;
    const [px, py] = pointer.soft;
    const at = byName((name) => {
      const [, , kind, period, phase] = POINTS[name];
      const joint = kind === JOINT;
      const turn = (2 * PI * time) / period + phase;
      let qx = layout.base[name][0] / w + 0.03 * sin(turn);
      let qy = layout.base[name][1] / h + (joint ? 0.05 * sin(turn * 0.83 + phase * 2) : 0);
      const dx = qx - px;
      const dy = qy - py;
      const d = hypot(dx, dy);
      if (d < 0.6 && d > 1e-4) {
        const push = 0.05 * sin((PI * d) / 0.6) * pointer.presence;
        qx += (dx / d) * push;
        if (joint) qy += (dy / d) * push;
      }
      return [qx * w, qy * h];
    });
    holdCuts(at, layout.texts, layout.margin, 40);
    const spot = (name: CutPoint | keyof typeof CORNERS): Point =>
      name in CORNERS
        ? [CORNERS[name as keyof typeof CORNERS][0] * w, CORNERS[name as keyof typeof CORNERS][1] * h]
        : at[name as CutPoint];
    return CELLS.map((names) => names.map(spot));
  }

  /** In colonna i tagli sono spezzate che attraversano la lastra, mai dritte. */
  function strips(time: number): Point[][] {
    const { w, h } = layout.panel;
    const [px, py] = [pointer.soft[0] * w, pointer.soft[1] * h];
    const lines = layout.seams.map((middle, i) => {
      const lean = i % 2 ? -1 : 1;
      const bend = (0.34 + 0.32 * chance(i + 61)) * w;
      return [[0, 4], [bend, -14], [w, 4]].map(([x, offset], j): Point => {
        const y = middle + offset * lean + 4 * sin((2 * PI * time) / (11 + 2.3 * j + i) + i * 2 + j);
        const dy = y - py;
        const push = 5 * exp(-(((x - px) / 220) ** 2) - (dy / 160) ** 2) * (dy / (abs(dy) + 24));
        return [x, y + push * pointer.presence];
      });
    });
    const edges: Point[][] = [[[0, 0], [w, 0]], ...lines, [[0, h], [w, h]]];
    return edges.slice(1).map((below, i) => [...edges[i], ...[...below].reverse()]);
  }

  function cutNav() {
    const { x, y, w, h } = layout.nav;
    const g = layout.gap / 2;
    pieces[0].shape(
      ([[x - g, y - g], [x - g, y + h + g], [x + w + g, y + h + g], [x + w + g, y - g]] as Point[]).map(toWorld),
      layout,
    );
  }

  /** Ogni testo segue il pezzo su cui sta: quello sotto il suo centro. */
  function assign() {
    cutNav();
    for (const sheet of [navSheet, panelSheet]) {
      for (const item of sheet.items) {
        const [x, y] = toWorld([sheet.x + item.box.x + item.box.w / 2, sheet.y + item.box.y + item.box.h / 2]);
        item.piece = pieces.find((piece) => piece.sheet === sheet && piece.contains(x, y)) ?? pieces[sheet === navSheet ? 0 : 1];
      }
    }
  }

  const corner = new Vector3();
  const project = (matrix: Matrix4, x: number, y: number) => {
    corner.set(x, y, 0).applyMatrix4(matrix).project(camera);
    return { x: ((corner.x + 1) / 2) * layout.W, y: ((1 - corner.y) / 2) * layout.H };
  };

  /** Porta il DOM trasparente esattamente sopra la stampa. */
  function pinText() {
    const planes = new Map<Piece, string>();
    for (const sheet of [navSheet, panelSheet]) {
      const { x, y, width, height } = sheet;
      for (const { element, piece } of sheet.items) {
        if (!piece) continue;
        if (!planes.has(piece)) {
          const [cx, cy] = piece.centre;
          const [l, t] = toWorld([x, y]);
          const matrix = piece.group.matrixWorld;
          const quad = [[l, t], [l + width, t], [l + width, t - height], [l, t - height]].map(([a, b]) => {
            const point = project(matrix, a - cx, b - cy);
            return { x: point.x - x, y: point.y - (y - layout.scroll) };
          });
          planes.set(piece, matrix3d(width, height, quad));
        }
        element.style.transform = planes.get(piece)!;
      }
    }
  }

  /* Puntatore. */
  const ray = new Raycaster();
  const plane = new Plane();
  const hit = new Vector3();
  const local = new Vector3();
  const ndc = new Vector2();
  const flat = new Vector3();

  /** Il pezzo sotto il puntatore. Si cerca sulla lastra a riposo: così un pezzo
      che si solleva non sfugge da sotto il puntatore. */
  function under(): { piece: Piece; at: Point } | null {
    ndc.set((pointer.x / layout.W) * 2 - 1, 1 - (pointer.y / layout.H) * 2);
    ray.setFromCamera(ndc, camera);
    plane.setFromNormalAndCoplanarPoint(flat.set(0, 0, 1).applyQuaternion(block.quaternion), hit.set(0, 0, 0));
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    glow.uPointer.value.copy(hit);
    slab.worldToLocal(local.copy(hit));
    const piece = pieces.find((one) => one.contains(local.x, local.y));
    if (!piece) return null;
    const [cx, cy] = piece.centre;
    return { piece, at: [clamp((local.x - cx) / piece.half[0], -1, 1), clamp((local.y - cy) / piece.half[1], -1, 1)] };
  }

  const follow = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.inside = true;
  };
  const leave = () => {
    pointer.inside = false;
  };
  addEventListener('pointermove', follow);
  addEventListener('pointerdown', follow);
  document.addEventListener('pointerleave', leave);
  addEventListener('pointerup', (event) => event.pointerType === 'touch' && leave());
  addEventListener('pointercancel', leave);
  addEventListener('blur', leave);

  /* Passaggi: via tutto, poi di nuovo insieme. */
  const FLIGHT = 0.72;
  const STAGGER = 0.03;
  const easeIn = (t: number) => t * t * t;
  const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  let timers: number[] = [];
  const later = (seconds: number, job: () => void) => timers.push(window.setTimeout(job, seconds * 1000));

  function setView(view: State['view']) {
    state.view = view;
    root.dataset.view = view;
    home.inert = demos.inert = view !== 'home';
    words.inert = view === 'home';
  }

  function shatter() {
    state.want = 'words';
    if (state.view !== 'home' || state.flight) return;
    pointer.inside = false;
    words.scrollTop = 0;
    state.flight = { out: true, at: performance.now() / 1000 };
    setView('moving');
    timers.forEach(clearTimeout);
    timers = [];
    // Quando i testi in volo sono quasi usciti, o si incrociano con questi.
    later(0.48, () => words.classList.add('open'));
    later(0.46, () => {
      state.showSliver = true;
    });
  }

  function gather() {
    // Premuto mentre i pezzi volano ancora via: si torna appena finito (vedi fly).
    state.want = 'home';
    if (state.view !== 'words') return;
    words.classList.remove('open');
    state.showSliver = false;
    setView('moving');
    state.flight = { out: false, at: performance.now() / 1000 + 0.12 };
  }

  function fly(now: number) {
    if (!state.flight) return;
    const { out, at } = state.flight;
    let busy = false;
    pieces.forEach((piece, i) => {
      const t = clamp((now - at - i * STAGGER) / FLIGHT);
      if (t < 1) busy = true;
      piece.away = out ? easeIn(t) : 1 - easeOutBack(t);
    });
    if (busy) return;
    state.flight = null;
    setView(out ? 'words' : 'home');
    // Nel frattempo ha cambiato idea.
    if (state.want !== state.view) return out ? gather() : shatter();
    if (out) title.focus({ preventScroll: true });
    else if (state.returning) moreLink.focus({ preventScroll: true });
    state.returning = true;
  }

  /* La seconda vista ha il suo indirizzo: il tasto Indietro del browser la chiude. */
  const WORDS = moreLink.hash;
  moreLink.addEventListener('click', (event) => {
    if (!running || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (state.view !== 'home' || state.flight) return;
    history.pushState({ words: true }, '', WORDS);
    shatter();
  });
  function goBack() {
    if (!running || location.hash !== WORDS) return;
    if (history.state?.words) return history.back();
    history.replaceState(null, '', location.pathname + location.search);
    gather();
  }
  addEventListener('popstate', () => running && (location.hash === WORDS ? shatter() : gather()));
  /** Tutta la scheggia "Indietro" si preme, non solo la scritta. */
  const onSliver = (x: number, y: number) => state.showSliver && inside(layout.shard.outline, x, y + words.scrollTop);
  words.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('a')) return;
    if (target.closest('#back') || onSliver(event.clientX, event.clientY)) goBack();
  });
  addEventListener('keydown', (event) => event.key === 'Escape' && goBack());

  /** Sotto i 40 fotogrammi al secondo per un po': meno pixel, stesso disegno. Se
      non serve (a volte è il telefono che risparmia batteria) si torna nitidi. */
  function easeOff(dt: number) {
    // Durante i voli il ritmo non conta: è lo scatto dell'avvio, non la scheda grafica.
    if (state.settled || state.flight) return;
    state.pace = state.pace ? chase(state.pace, dt, dt, 0.4) : dt;
    state.slow = clamp(state.slow + (dt > 1 / 40 ? dt : -dt * 0.5), 0, 2);
    if (state.slow < 1.2) return;
    state.slow = 0;
    if (state.before && state.pace > state.before * 0.9) {
      state.effort /= 0.75;
      state.settled = true;
    } else if (state.effort > 0.6) {
      state.before = state.pace;
      state.effort *= 0.75;
    } else {
      state.settled = true;
    }
    renderer.setPixelRatio(quality());
  }

  /* Ogni fotogramma. */
  let last = performance.now();
  let sinceCut = 0;
  function frame(ms: number) {
    // Con la lastra fuori dallo schermo non c'è niente da muovere: si disegna una
    // volta vuoto, e basta.
    const gone = scrollY > layout.page - 2 && state.view === 'home' && !state.flight;
    if (gone && state.gone) {
      last = ms;
      return;
    }
    state.gone = gone;
    slab.visible = !gone;

    const now = ms / 1000;
    const real = clamp((ms - last) / 1000, 0.001, 0.2);
    const dt = min(real, 0.05);
    last = ms;
    easeOff(real);

    fly(now);
    const home = state.view === 'home';
    const hover = pointer.inside && home ? under() : null;

    // La lastra si inclina come premuta nel punto del puntatore.
    const nx = pointer.inside ? clamp((pointer.x / layout.W) * 2 - 1, -1, 1) : 0;
    const ny = pointer.inside ? clamp(1 - (pointer.y / layout.H) * 2, -1, 1) : 0;
    tilt.y = chase(tilt.y, nx * 7 - 1.2, dt, 0.3);
    tilt.x = chase(tilt.x, -ny * 5.5 + 0.8, dt, 0.3);
    block.rotation.set((tilt.x * PI) / 180, (tilt.y * PI) / 180, 0);
    layout.scroll = scrollY;
    slab.position.y = layout.scroll;
    block.updateMatrixWorld();

    pointer.presence = chase(pointer.presence, hover ? 1 : 0, dt, 0.25);
    glow.uGlow.value = pointer.presence;
    if (hover) {
      const { panel, W, H } = layout;
      const target: Point = [(local.x + W / 2 - panel.x) / panel.w, (H / 2 - local.y - panel.y) / panel.h];
      pointer.soft = [chase(pointer.soft[0], target[0], dt, 0.12), chase(pointer.soft[1], target[1], dt, 0.12)];
    }

    if (state.view !== 'words') {
      sinceCut += dt;
      if (sinceCut >= 1 / 45) {
        sinceCut %= 1 / 45;
        cut(now);
      }
      navSheet.update(dt);
      panelSheet.update(dt);
    }
    pieces.forEach((piece) => piece.move(dt, hover?.piece === piece ? hover.at : null, layout));

    // La scheggia "Indietro": cresce, dondola appena, si inclina verso il puntatore.
    state.sliver = chase(state.sliver, state.showSliver ? 1 : 0, dt, state.showSliver ? 0.13 : 0.07);
    sliver.visible = state.sliver > 0.01;
    if (sliver.visible) {
      const { y, half } = layout.shard;
      sliver.position.y = y + words.scrollTop;
      const wx = pointer.x - layout.W / 2 - sliver.position.x;
      const wy = layout.H / 2 - pointer.y - sliver.position.y;
      const near = pointer.inside && onSliver(pointer.x, pointer.y);
      words.classList.toggle('near', near);
      backButton.style.transform = `scale(${state.sliver.toFixed(3)})`;
      const goal: Point = near ? [clamp(wx / half[0], -1, 1) * 0.14, -clamp(wy / half[1], -1, 1) * 0.14] : [0, 0];
      state.nudge = [chase(state.nudge[0], goal[0], dt, 0.12), chase(state.nudge[1], goal[1], dt, 0.12)];
      sliver.scale.setScalar(state.sliver);
      sliver.rotation.set(0.08 + state.nudge[1] + 0.03 * sin(now * 5.6), -0.16 + state.nudge[0] + 0.04 * sin(now * 6.4 + 1), 0);
    }

    scene.updateMatrixWorld();
    if (home) pinText();
    renderer.render(scene, camera);
  }

  function loop(ms: number) {
    if (!running) return;
    try {
      frame(ms);
    } catch (error) {
      console.error(error);
      return stop();
    }
    requestAnimationFrame(loop);
  }

  function stop() {
    const reading = state.want === 'words' ? words : scrollY > layout.page / 2 ? demos : null;
    running = false;
    timers.forEach(clearTimeout);
    stayStill();
    // Chi stava leggendo le cinque parole, o guardando i siti da provare, li ritrova.
    reading?.scrollIntoView();
  }

  /* Avvio. */
  measure();
  // Chi apre l'indirizzo dei siti da provare: la pagina ferma, da cui il browser ha
  // preso la misura, è più lunga. Ricaricando, invece, vale il punto in cui si era.
  const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (location.hash === `#${demos.id}` && visit?.type === 'navigate') demos.scrollIntoView({ behavior: 'instant' });
  let resizing = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizing);
    // Sul telefono la barra degli indirizzi va e viene: se le misure non cambiano, niente.
    resizing = requestAnimationFrame(() => sizeNow() !== layout.size && measure());
  });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => location.reload());
  // Senza scheda grafica, o per stampare su carta, si torna alla pagina ferma.
  canvas.addEventListener('webglcontextlost', stop);
  addEventListener('beforeprint', () => running && stop());

  // Prepara subito anche la scheggia "Indietro": altrimenti il primo clic si inceppa.
  sliver.visible = true;
  renderer.render(scene, camera);
  sliver.visible = false;

  if (location.hash === WORDS) {
    state.want = 'words';
    state.showSliver = true;
    words.classList.add('open');
    setView('words');
  } else {
    setView('moving');
    state.flight = { out: false, at: performance.now() / 1000 + 0.1 };
  }
  root.classList.remove('waiting');
  requestAnimationFrame(loop);
}

start().catch((error) => {
  console.error(error);
  stayStill();
});
