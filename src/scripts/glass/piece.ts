/** Il materiale delle schegge e i pezzi della lastra, con le loro molle. */
import {
  BufferGeometry,
  CustomBlending,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  OneFactor,
  OneMinusSrcAlphaFactor,
  Quaternion,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector3,
  Vector4,
  type Texture,
} from 'three';
import { centroid, chance, clamp, inset, inside, mix, refresh, rounded, type Point } from './geometry';
import type { Sheet } from './sheet';

const { abs, min, max } = Math;

/** Quello che ai pezzi serve sapere della pagina, in pixel CSS. */
export interface Layout {
  W: number;
  H: number;
  /** Una unità del disegno: 1 con la lastra larga 1730 pixel. */
  S: number;
  gap: number;
  radius: number;
  scroll: number;
}

const ENVIRONMENT = 0.42;
/** Condivisi da tutto il vetro: dov'è il puntatore, quanto è acceso il suo alone e quanto è largo. */
export const glow = { uPointer: { value: new Vector3() }, uGlow: { value: 0 }, uReach: { value: 300 } };

/**
 * text: dove c'è scritto qualcosa, nelle misure del pezzo (centro e mezzi lati).
 * near e far: quanto possono accendersi i riflessi lì, e lontano da lì.
 */
export function glass(environment: Texture, { iridescence = 0.55, lit = true } = {}) {
  const material = new MeshPhysicalMaterial({
    color: '#17171b',
    roughness: 0.36,
    metalness: 0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.12,
    specularIntensity: 0.7,
    iridescence,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [250, 650],
    envMap: environment,
    envMapIntensity: ENVIRONMENT,
  });
  // Gira appena lo studio: la luce del soffitto sfuma sulla parte alta delle facce.
  material.envMapRotation.set(0.11, 0, 0);
  const uniforms = { uText: { value: new Vector4() }, uNear: { value: 0.09 }, uFar: { value: 0.09 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, glow, uniforms, lit ? {} : { uGlow: { value: 0 } });
    const shared = '#include <common>\nvarying vec3 vPlace;\nvarying vec2 vPiece;\nvarying float vFace;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', shared)
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vPlace = (modelMatrix * vec4(transformed, 1.)).xyz;
        vPiece = position.xy;
        vFace = normal.z;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `${shared}
        uniform vec3 uPointer;
        uniform float uGlow;
        uniform float uReach;
        uniform vec4 uText;
        uniform float uNear;
        uniform float uFar;`,
      )
      // L'alone lavanda attorno al puntatore, dentro il vetro.
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float away = distance(vPlace, uPointer) / uReach;
        totalEmissiveRadiance += vec3(.42, .37, .62) * .16 * exp(-1.6 * away * away) * uGlow;`,
      )
      // Un tetto morbido ai riflessi, solo sulle facce e più basso vicino ai testi:
      // si devono leggere sempre. L'alone conta nel tetto, ma non viene schiacciato.
      // Poi un filo di luce sugli spigoli, anche su quelli che la lampada non vede.
      .replace(
        '#include <opaque_fragment>',
        `const vec3 LUMA = vec3(.2126, .7152, .0722);
        vec3 halo = totalEmissiveRadiance;
        outgoingLight = max(outgoingLight - halo, 0.);
        float apart = length((vPiece - uText.xy) / max(uText.zw, vec2(1.)));
        float top = mix(uNear, uFar, smoothstep(1.6, 4.2, apart));
        top = max(top * .3, top - dot(halo, LUMA));
        float light = dot(outgoingLight, LUMA);
        float knee = top * .45;
        float room = top - knee;
        float soft = light > knee ? knee + room * (1. - exp((knee - light) / room)) : light;
        outgoingLight *= mix(1., soft / max(light, 1e-4), smoothstep(.95, 1., vFace));
        outgoingLight += halo;
        outgoingLight += vec3(.62, .7, .82) * .18 * smoothstep(.25, .6, vFace) * (1. - smoothstep(.93, .995, vFace));
        #include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => 'smoked-glass';
  return { material, uniforms };
}

const ink = (uniforms: Sheet['uniforms']) =>
  new ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = texture2D(map, vUv, -.6); }',
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });

const spin = new Quaternion();

/** Un pezzo della lastra: il vetro, la sua fetta di stampa, le sue molle. */
export class Piece {
  readonly group = new Group();
  readonly uniforms;
  private readonly material;
  private readonly body;
  private readonly print;
  /** Sollevamento, inclinazioni, luce: valore e velocità. */
  private readonly springs = { lift: [0, 0], tipX: [0, 0], tipY: [0, 0], sheen: [0, 0] };
  private readonly axis;
  private readonly tumble;
  outline: Point[] = [];
  centre: Point = [0, 0];
  half: Point = [1, 1];
  /** Dove sta il testo di questo pezzo, nel mondo: centro e mezzi lati. */
  text: [x: number, y: number, w: number, h: number] | null = null;
  /** Quanto è lontano dal suo posto: 0 a casa, 1 fuori dallo schermo. */
  away = 1;

  constructor(readonly index: number, readonly sheet: Sheet, environment: Texture) {
    ({ material: this.material, uniforms: this.uniforms } = glass(environment));
    this.body = new Mesh(new BufferGeometry(), this.material);
    this.print = new Mesh(new BufferGeometry(), ink(sheet.uniforms));
    this.print.renderOrder = 1;
    this.group.add(this.body, this.print);
    this.axis = new Vector3(chance(index + 1) - 0.5, chance(index + 9) - 0.5, (chance(index + 17) - 0.5) * 0.8).normalize();
    this.tumble = mix(2, 3.6, chance(index + 23));
  }

  /** outline: il contorno nel mondo, in senso antiorario, senza fessure. */
  shape(outline: Point[], layout: Layout) {
    const { S, gap } = layout;
    const depth = 13 * S;
    const bevel = 2.6 * S;
    const [cx, cy] = centroid(outline);
    this.centre = [cx, cy];
    const xs = outline.map(([x]) => x);
    const ys = outline.map(([, y]) => y);
    this.half = [(max(...xs) - min(...xs)) / 2, (max(...ys) - min(...ys)) / 2];
    this.outline = outline;
    const [tx, ty, tw, th] = this.text ?? [cx, cy, 0, 0];
    this.uniforms.uText.value.set(tx - cx, ty - cy, tw, th);

    const local = outline.map(([x, y]): Point => [x - cx, y - cy]);
    const edge = rounded(inset(local, gap / 2), layout.radius);
    const body = new ExtrudeGeometry(new Shape(edge), {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel,
      bevelSegments: 3,
      curveSegments: 1,
      steps: 1,
    });
    body.translate(0, 0, -depth - bevel);
    refresh(this.body, body);

    const face = rounded(inset(local, gap / 2 + bevel), max(1, layout.radius - bevel));
    const print = new ShapeGeometry(new Shape(face), 1);
    const { position, uv } = print.attributes;
    const { x, y, width, height } = this.sheet;
    for (let i = 0; i < position.count; i++) {
      const px = position.getX(i) + cx + layout.W / 2 - x;
      const py = layout.H / 2 - (position.getY(i) + cy) - y;
      uv.setXY(i, px / width, 1 - py / height);
      position.setZ(i, 0.4);
    }
    refresh(this.print, print);
  }

  contains(x: number, y: number) {
    return inside(this.outline, x, y);
  }

  private spring(name: keyof typeof this.springs, target: number, dt: number) {
    const state = this.springs[name];
    const steps = max(1, Math.ceil(dt / 0.008));
    for (let i = 0; i < steps; i++) {
      state[1] += (170 * (target - state[0]) - 19 * state[1]) * (dt / steps);
      state[0] += state[1] * (dt / steps);
    }
    return state[0];
  }

  /** hover: dov'è il puntatore sul pezzo, da -1 a 1, oppure null. */
  move(dt: number, hover: Point | null, layout: Layout) {
    const { S, W, H, scroll } = layout;
    const nav = this.index === 0;
    const [hw, hh] = this.half;
    // Un pezzo lungo e stretto si inclina meno per il lungo: ai capi sarebbe troppo.
    const alongX = clamp((1.6 * hh) / hw, 0.35, 1);
    const alongY = min(1, (1.6 * hw) / hh);
    const lift = this.spring('lift', hover ? (nav ? 32 : 50) * S : 0, dt);
    const tipY = this.spring('tipY', hover ? hover[0] * 0.24 * alongX : 0, dt);
    const tipX = this.spring('tipX', hover ? -hover[1] * 0.24 * alongY : 0, dt);
    const sheen = clamp(this.spring('sheen', hover ? 1 : 0, dt), 0, 1.2);
    this.material.iridescence = mix(0.55, 1, min(1, sheen));
    this.material.envMapIntensity = ENVIRONMENT * mix(1, 1.9, sheen);

    // Il volo: verso l'esterno, verso chi guarda e poi giù, girando su sé stesso.
    const p = this.away;
    const [cx, cy] = this.centre;
    const i = this.index;
    const outward = (cx / (W / 2)) * W * 0.62 + (chance(i + 31) - 0.5) * W * 0.16;
    // Quanto è in alto sullo schermo, contando di quanto è scesa la pagina.
    const above = clamp(cy + scroll, -0.8 * H, 0.8 * H);
    const up = above * 0.68;
    const fall = H * mix(1.35, 1.7, chance(i + 41)) + max(0, above);
    this.group.position.set(
      cx + outward * p,
      cy + up * p - fall * p * abs(p),
      lift + mix(420, 800, chance(i + 53)) * S * p,
    );
    this.group.rotation.set(tipX, tipY, 0);
    this.group.quaternion.multiply(spin.setFromAxisAngle(this.axis, this.tumble * p));
    this.group.visible = p < 1;
  }
}
