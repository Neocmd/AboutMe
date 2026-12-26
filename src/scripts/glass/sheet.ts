/**
 * La stampa sul vetro: i testi del DOM, riga per riga, su una tela che le schegge
 * portano con sé. Posizioni, caratteri e misure si leggono dal CSS della pagina.
 */
import { CanvasTexture, NoColorSpace } from 'three';
import type { Box } from './cuts';
import { chase, clamp, mix } from './geometry';
import type { Piece } from './piece';

const { abs, min, max } = Math;

/** Una riga di testo, dove il browser l'ha messa davvero. */
interface Run {
  text: string;
  font: string;
  spacing: string;
  /** In alto, sullo schermo: serve a capire dove il testo va a capo. */
  top: number;
  /** Lettera per lettera, per i browser che non sanno spaziarle sulla tela. */
  chars: [char: string, x: number][];
  x: number;
  /** La linea di base. */
  y: number;
  right: number;
}

interface Item {
  element: HTMLElement;
  /** Quanto è acceso dal puntatore, da 0 a 1, e dove sta andando. */
  heat: number;
  target: number;
  box: Box;
  /** Il riquadro delle lettere: quello dell'elemento è spesso più largo. */
  tight: Box;
  alpha: number;
  radius: number;
  runs: Run[];
  /** La scheggia su cui sta. */
  piece?: Piece;
}

const measurer = document.createElement('canvas').getContext('2d')!;
const canSpace = 'letterSpacing' in measurer;

/** Le righe di testo di un elemento, dove il browser le ha messe davvero. */
function textRuns(element: HTMLElement, origin: DOMRect) {
  const runs: Run[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const style = getComputedStyle(node.parentElement!);
    const upper = style.textTransform === 'uppercase';
    const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    measurer.font = font;
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = measurer.measureText('x');
    let run: Run | null = null;
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getClientRects()[0];
      if (!rect || (!rect.width && !run)) continue;
      const char = upper ? node.data[i].toUpperCase() : node.data[i];
      if (!run || abs(rect.top - run.top) > 3) {
        run = {
          text: '', font, top: rect.top, chars: [],
          spacing: style.letterSpacing === 'normal' ? '0px' : style.letterSpacing,
          x: rect.left - origin.left,
          y: rect.top - origin.top + (rect.height * up) / (up + down),
          right: 0,
        };
        runs.push(run);
      }
      run.text += char;
      run.chars.push([char, rect.left - origin.left]);
      run.right = rect.right - origin.left;
    }
  }
  return runs;
}

/** Un foglio: la tela, gli elementi stampati e quanto ognuno è acceso. */
export class Sheet {
  x = 0;
  y = 0;
  width = 1;
  height = 1;
  readonly items: Item[];
  readonly uniforms: { map: { value: CanvasTexture } };
  private readonly canvas = document.createElement('canvas');
  private readonly context = this.canvas.getContext('2d')!;
  private readonly texture = new CanvasTexture(this.canvas);

  constructor(private readonly container: HTMLElement) {
    this.texture.colorSpace = NoColorSpace;
    this.texture.premultiplyAlpha = true;
    this.texture.anisotropy = 8;
    this.uniforms = { map: { value: this.texture } };
    this.items = [...container.querySelectorAll<HTMLElement>('.t')].map((element) => ({
      element,
      heat: 0,
      target: 0,
      box: { x: 0, y: 0, w: 0, h: 0 },
      tight: { x: 0, y: 0, w: 0, h: 0 },
      alpha: 1,
      radius: 0,
      runs: [],
    }));
    for (const item of this.items) {
      const hot = item.element.matches('a') ? item.element : item.element.querySelector<HTMLElement>('a');
      if (!hot) continue;
      const set = (on: number) => () => {
        item.target = on;
      };
      hot.addEventListener('pointerenter', (event) => event.pointerType !== 'touch' && set(1)());
      hot.addEventListener('pointerleave', set(0));
      hot.addEventListener('focus', () => hot.matches(':focus-visible') && set(1)());
      hot.addEventListener('blur', set(0));
    }
  }

  /** Legge dal DOM dove sta ogni testo. */
  measure() {
    const origin = this.container.getBoundingClientRect();
    this.x = origin.left;
    this.y = origin.top + scrollY;
    this.width = origin.width;
    this.height = origin.height;
    for (const item of this.items) {
      const rect = item.element.getBoundingClientRect();
      const style = getComputedStyle(item.element);
      item.box = { x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height };
      item.alpha = +style.getPropertyValue('--alpha') || +style.getPropertyValue('--from') || 1;
      item.radius = parseFloat(style.borderTopLeftRadius) || 0;
      item.runs = textRuns(item.element, origin);
      const left = min(...item.runs.map((run) => run.x), item.radius ? item.box.x : Infinity);
      const right = max(...item.runs.map((run) => run.right), item.radius ? item.box.x + item.box.w : 0);
      item.tight = { x: left, y: item.box.y, w: max(0, right - left), h: item.box.h };
      item.element.style.transformOrigin = `${-item.box.x}px ${-item.box.y}px`;
    }
  }

  /** Dà alla tela la misura giusta e la disegna. */
  prepare() {
    // Un po' più fitta dello schermo: le schegge si avvicinano e si inclinano.
    const ratio = clamp(devicePixelRatio, 1.5, 2);
    const canvasWidth = Math.round(this.width * ratio);
    const canvasHeight = Math.round(this.height * ratio);
    if (this.canvas.width !== canvasWidth || this.canvas.height !== canvasHeight) {
      this.canvas.width = canvasWidth;
      this.canvas.height = canvasHeight;
      this.texture.dispose();
    }
    this.draw();
  }

  /** Sfuma il passaggio del puntatore; ridisegna solo se qualcosa cambia. */
  update(dt: number) {
    let changed = false;
    for (const item of this.items) {
      if (item.heat === item.target) continue;
      item.heat = chase(item.heat, item.target, dt, 0.06);
      if (abs(item.heat - item.target) < 0.01) item.heat = item.target;
      changed = true;
    }
    if (changed) this.draw();
  }

  private draw() {
    const c = this.context;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / this.height, 0, 0);
    c.textBaseline = 'alphabetic';
    for (const { element, box, runs, alpha, heat, radius } of this.items) {
      const pill = element.classList.contains('pill');
      if (pill) {
        const channel = (a: number, b: number) => Math.round(mix(a, b, heat));
        c.fillStyle = `rgb(${channel(230, 54)} ${channel(230, 214)} ${channel(234, 126)})`;
        c.beginPath();
        c.roundRect(box.x, box.y, box.w, box.h, radius);
        c.fill();
        c.fillStyle = '#101014';
      } else if (element.matches('h1')) {
        const shade = c.createLinearGradient(0, box.y, 0, box.y + box.h);
        shade.addColorStop(0, '#dcdce0');
        shade.addColorStop(1, '#bdbdc3');
        c.fillStyle = shade;
      } else {
        c.fillStyle = `rgb(255 255 255 / ${mix(alpha, 1, heat)})`;
      }
      if (element.classList.contains('brand')) this.mark(element, box);
      for (const run of runs) {
        c.font = run.font;
        if (canSpace) {
          c.letterSpacing = run.spacing;
          c.fillText(run.text, run.x, run.y);
        } else {
          run.chars.forEach(([char, x]) => c.fillText(char, x, run.y));
        }
        if (heat && (element.classList.contains('more') || element.classList.contains('foot'))) {
          c.fillRect(run.x, run.y + 4, (run.right - run.x) * heat, 1.25);
        }
      }
    }
    this.texture.needsUpdate = true;
  }

  /** Il segno accanto al nome: un quadrato in tre schegge. */
  private mark(element: HTMLElement, box: Box) {
    const size = parseFloat(getComputedStyle(element).fontSize) * 1.2;
    const c = this.context;
    c.save();
    c.translate(box.x, box.y + (box.h - size) / 2);
    c.scale(size / 16, size / 16);
    c.fill(new Path2D(element.querySelector('path')!.getAttribute('d')!));
    c.restore();
  }
}
