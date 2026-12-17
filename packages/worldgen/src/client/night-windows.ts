/**
 * Night emission over actual glass faces, drawn as a grid of windows: no extra lights and no
 * per-frame geometry work. The CPU joins glass into panes once; the fragment shader cuts each
 * pane into cells (a bay by a floor) and lights a cell by a stable hash against how full its
 * kind of building is at this hour (the renderer's night uniforms, `Renderer.night`).
 */
import {
  createNightUniforms,
  type NightScheduleClass,
  type NightUniforms,
  nightScheduleIndex,
} from '@bendyline/molen-client';
import { markUploadOnly } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import type { MeshBasicNodeMaterial, Node } from 'three/webgpu';
import type { ModelNight } from '../kernel/model-night';
import { createNightSurfaceGeometry, NIGHT_EFFECT_STRIDE } from './night-surfaces';

/** glTF material extras.molenNightLight. Separate disconnected panes get independent occupancy. */
export interface ModelNightLight {
  kind: 'window' | 'lamp';
  /** Fraction of windows lit at the evening peak, 0..1 (windows 0.55, lamps 1). */
  occupancy?: number;
  /** sRGB light colour; omitted windows vary between warm and neutral white. */
  color?: string;
  /** Width of one window bay on large connected glass, meters (default 3). */
  bay?: number;
  /** Height of one floor on large connected glass, meters (default 3.6). */
  floor?: number;
}

export interface NightWindowRange {
  start: number;
  count: number;
  light?: ModelNightLight;
}

/** Where a pane's window cells come from (see `NightWindowLighting.createGeometry`). */
export interface NightWindowGeometryOptions {
  /**
   * `uv` (default): the glass's own UVs, one unit a cell, as generated facades lay them out (a
   * ribbon of windows runs 0..bays, and a window of its own spans its bay's cell). `position`: a
   * frame on the glass itself, a cell every `bay` meters along a wall and every `floor` meters
   * up, for authored models whose UVs map a texture.
   */
  cells?: 'uv' | 'position';
  /** Meters per geometry unit, for `position` cells (a quantized model's scale). Default 1. */
  metersPerUnit?: number;
  /**
   * A vertex's night row (kernel `NIGHT_ROWS`, the renderer's schedule order): whose windows
   * these are, for how many are lit by the hour. Default homes (lamps always).
   */
  rowOf?: (vertex: number) => number;
  /**
   * A vertex's night seed, 1-65535, or 0 for none (kernel `MeshBuffers.nightSeeds`): a pane
   * whose first vertex has one lights its cells by it. Without one a pane's seed comes from where
   * it sits in the buffer (`nightPaneSeed`), and changes whenever the buffer is built again.
   */
  seedOf?: (vertex: number) => number;
  /** sRGB colour of glass the windows' light comes through (gold, emerald); default clear. */
  glassTint?: string;
}

/** One building's walls in a mesh of plain shells (`NightWindowLighting.createShellGeometry`). */
export interface NightShellWalls {
  /** Its walls' first vertex in the mesh, and how many: three a triangle, unindexed. */
  start: number;
  count: number;
  /** Share of its wall's cells lit at the evening peak, 0..1 (see `nightShellShare`). */
  share: number;
  /** Its night row (kernel `NIGHT_ROWS`, the renderer's schedule order). */
  row: number;
  /** A cell's width along the wall and height up it, meters (default 3 and 3.6). */
  bay?: number;
  floor?: number;
}

/** The overlay's per-vertex attributes. */
export const NIGHT_CELL_ATTRIBUTE: 'nightCell' = 'nightCell';
export const NIGHT_PANE_ATTRIBUTE: 'nightPane' = 'nightPane';
export const NIGHT_TINT_ATTRIBUTE: 'nightTint' = 'nightTint';

/**
 * Warm whites, a neutral and a rare cool one (linear); the shader picks one per window, by the
 * cumulative shares in `PICK`. Lit at 0.4-0.8 they peak below white: brighter, ACES took every
 * window to near white, and over glass that reflects the night sky they read blue.
 */
const PALETTE = ['#ffc06e', '#ffd398', '#ffe2bc', '#dfe8ff'].map((c) => new THREE.Color(c));
const PICK = [0.35, 0.7, 0.9] as const;
const INTENSITY = { min: 0.4, span: 0.4 } as const;
const MEAN = PALETTE.reduce(
  (sum, c, i) => sum.add(c.clone().multiplyScalar((PICK[i] ?? 1) - (PICK[i - 1] ?? 0))),
  new THREE.Color(0, 0, 0),
);
/** What a far facade shows for each lit share: the mean window, its brightness and frame. */
const FAR_SCALE = (INTENSITY.min + INTENSITY.span / 2) * 0.85;
/**
 * Far off, a facade shows this share of its windows' mean, in patches: blocks of four windows
 * and then of sixteen, each lit between FAR_PATCH[0] and FAR_PATCH[0] + FAR_PATCH[1] times the
 * mean (whole floors and wings are), until even a block of sixteen is under a pixel. At the full
 * mean, evenly, a tower a few kilometres off read as a lit slab.
 */
const FAR_DIM = 0.55;
const FAR_PATCH = [0.5, 1] as const;

/**
 * How much of its glass share a plain shell lights. A shell's cells cover its whole wall and are
 * about a pixel where shells are drawn, so it shows their dimmed mean (`FAR_DIM`) as an even
 * wash in patches. The buildings that replace it show most of their windows as panes of their
 * own (punched and grid windows), lit whole at any distance: twice the mean in linear light,
 * but in few pixels, which the tone curve and the display's encoding compress. Matched light for
 * light, shells glowed as cream slabs beside the window-dotted buildings before them; at their
 * glass share alone, a band of shells still read a fifth brighter than that band (mean luma
 * over Amsterdam at 20:30 from 270 m). At this share the two meet.
 */
const SHELL_SHARE = 0.6;

/**
 * The share of a plain shell's wall cells to light at the evening peak, for a building whose
 * upper floors are `glazing` window (worldgen `DistantLook.windows`): so that a district far off
 * glows about as its buildings do once they are generated (see `SHELL_SHARE`).
 */
export function nightShellShare(glazing: number): number {
  if (!(glazing > 0)) return 0;
  return Math.min(1, WINDOW_OCCUPANCY * Math.min(1, glazing) * SHELL_SHARE);
}

/** A tint's alpha: its own colour (lamps, lit surfaces), or glass the windows' light comes through. */
export const NIGHT_TINT_OWN = 255;
export const NIGHT_TINT_GLASS = 128;
/** Glass smaller than this (m²) is one window: a punched pane, a shop door. */
const SINGLE_PANE_AREA = 12;
const DEFAULT_BAY = 3;
const DEFAULT_FLOOR = 3.6;
/** Share of a building's windows lit at the evening peak, where its glass names none. */
const WINDOW_OCCUPANCY = 0.55;
/** Shell vertices `shellGeometrySteps` works through between pauses: under a millisecond. */
const SHELL_SLICE_VERTICES = 16_384;
/** A single window's coordinate within its cell: the middle, with no gradient to cut it. */
const ONE_CELL = 0.5;

function hash(value: number): number {
  let h = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * The PCG hash the shaders use (three's TSL `hash`), on a 32-bit key, in [0, 1). Exported so the
 * CPU drops exactly the single windows the GPU would leave dark.
 */
export function nightWindowHash(key: number): number {
  const state = (Math.imul(key >>> 0, 747796405) + 2891336453) >>> 0;
  const word = Math.imul(((state >>> ((state >>> 28) + 4)) ^ state) >>> 0, 277803737) >>> 0;
  return (((word >>> 22) ^ word) >>> 0) / 4294967296;
}

/** A window cell's key: its pane's 16-bit seed and its integer cell. */
export function nightCellKey(seed: number, x: number, y: number): number {
  return (
    (Math.imul(seed >>> 0, 73856093) ^
      Math.imul((x + 32768) >>> 0, 19349663) ^
      Math.imul((y + 32768) >>> 0, 83492791)) >>>
    0
  );
}

const hashFloat = new Float32Array(1);
const hashBits = new Uint32Array(hashFloat.buffer);

/** A hash of a position: equal coordinates hash alike, 0 with -0 among them. */
function positionHash(x: number, y: number, z: number): number {
  hashFloat[0] = x + 0;
  let h = Math.imul(hashBits[0] as number, 73856093);
  hashFloat[0] = y + 0;
  h ^= Math.imul(hashBits[0] as number, 19349663);
  hashFloat[0] = z + 0;
  return h ^ Math.imul(hashBits[0] as number, 83492791);
}

/**
 * A pane's 16-bit seed, from its first vertex's index and position and its range: independent
 * of floating origin and of daytime material upgrades, and unlike the index alone, not the same
 * for the first pane of every model.
 */
export function nightPaneSeed(
  vertex: number,
  rangeStart: number,
  x: number,
  y: number,
  z: number,
): number {
  const h = hash((vertex + rangeStart * 31) ^ positionHash(x, y, z));
  return (h ^ (h >>> 16)) & 0xffff;
}

/**
 * The cell a single window's UVs span from `low` to `high`: the floor of their middle, as the
 * shader cuts it. A window's UVs span one cell; anything else is read at its middle too.
 */
function singleCell(low: number, high: number): number {
  const middle = Math.floor((low + high) / 2);
  return Number.isFinite(middle) && Math.abs(middle) < 32_768 ? middle : 0;
}

/** Equal as their text is (the key these positions once had): 0 is -0, and NaN is NaN. */
function sameNumber(a: number, b: number): boolean {
  return a === b || (Number.isNaN(a) && Number.isNaN(b));
}

const GLSL_VERTEX = /* glsl */ `
  attribute vec2 ${NIGHT_CELL_ATTRIBUTE};
  attribute vec4 ${NIGHT_PANE_ATTRIBUTE};
  attribute vec4 ${NIGHT_TINT_ATTRIBUTE};
  varying vec2 vNightCell;
  varying vec4 vNightPane;
  varying vec4 vNightTint;
`;

/** Seconds a `cycle` surface's hue takes to turn once. */
const CYCLE_SECONDS = 60;
/** Bands a second past a point of a `chase`, and seconds its hue takes to turn once. */
const CHASE_RATE = 0.15;
const CHASE_HUE_SECONDS = 40;
const TAU = '6.2831853';

const glslColor = (c: THREE.Color): string =>
  `vec3(${c.r.toFixed(6)}, ${c.g.toFixed(6)}, ${c.b.toFixed(6)})`;

const GLSL_FRAGMENT = /* glsl */ `
  uniform float molenNightShare[8];
  uniform vec4 molenNight;
  varying vec2 vNightCell;
  varying vec4 vNightPane;
  varying vec4 vNightTint;

  float molenNightPcg(uint v) {
    uint state = v * 747796405u + 2891336453u;
    uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
    return float((word >> 22u) ^ word) * (1.0 / 4294967296.0);
  }

  // A cell's key: its pane's seed and its integer coordinates (nightCellKey).
  uint molenNightKey(float seed, vec2 cell) {
    return (uint(seed) * 73856093u) ^ (uint(int(cell.x) + 32768) * 19349663u)
      ^ (uint(int(cell.y) + 32768) * 83492791u);
  }

  vec3 molenNightHue(float h) {
    return clamp(abs(fract(h + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
  }

  // A model's night surface on the night clock (effect 1-4: wash, cycle, chase, screen). The
  // tint is its light; the effects keep only its brightness. Nothing changes faster than about
  // a fifth of a second, and no surface flashes as a whole.
  vec3 molenNightEffect(float effect) {
    vec3 tint = vNightTint.rgb;
    float level = max(max(tint.r, tint.g), tint.b);
    float t = molenNight.z;
    vec2 c = vNightCell;
    vec3 color = effect < 1.5 ? tint : molenNightHue(t / ${CYCLE_SECONDS.toFixed(1)} + c.y / 48.0) * level;
    if (effect > 2.5) {
      float band = fract(c.x / 8.0 - t * ${CHASE_RATE.toFixed(3)});
      float pulse = 0.3 + 0.7 * smoothstep(0.0, 0.2, band) * (1.0 - smoothstep(0.35, 0.7, band));
      color = molenNightHue(t / ${CHASE_HUE_SECONDS.toFixed(1)} + 0.15 * sin(${TAU} * c.x / 16.0)) * level * pulse;
    }
    if (effect > 3.5) {
      float swirl = sin(${TAU} * (c.x / 16.0 + 0.1 * sin(c.y / 6.0 + t * 0.2)));
      float glow = 0.55 + 0.45 * sin(${TAU} * (c.y / 12.0 - t / 10.0) + swirl);
      color = molenNightHue(t / 30.0 + c.y / 24.0 + 0.08 * swirl) * level * glow;
    }
    return color;
  }

  // One window's light: lit by hour, in one of the whites (or the pane's own color), framed by
  // dark mullions; where a cell is under a pixel, the mean of many, so far facades don't sparkle.
  vec3 molenNightWindow() {
    float code = floor(vNightPane.w * 255.0 + 0.5);
    float effect = floor(code / ${NIGHT_EFFECT_STRIDE.toFixed(1)});
    if (effect > 0.5) return molenNightEffect(effect);
    float seed = floor(vNightPane.x * 255.0 + 0.5) + 256.0 * floor(vNightPane.y * 255.0 + 0.5);
    int kind = int(code);
    float threshold = vNightPane.z * molenNightShare[kind];
    vec2 c = vNightCell * 0.9999 + 0.00005;
    vec2 cell = floor(c);
    uint key = molenNightKey(seed, cell);
    float lit = 1.0 - step(threshold, molenNightPcg(key));
    float pick = molenNightPcg(key + 1u);
    vec3 white = pick < ${PICK[0]} ? ${glslColor(PALETTE[0] as THREE.Color)}
      : pick < ${PICK[1]} ? ${glslColor(PALETTE[1] as THREE.Color)}
      : pick < ${PICK[2]} ? ${glslColor(PALETTE[2] as THREE.Color)}
      : ${glslColor(PALETTE[3] as THREE.Color)};
    // A tint of its own replaces the whites; glass the light comes through colours them.
    vec3 glass = vNightTint.a > 0.25 && vNightTint.a < 0.75 ? vNightTint.rgb : vec3(1.0);
    vec3 tint = vNightTint.a > 0.75 ? vNightTint.rgb : white * glass;
    float intensity = ${INTENSITY.min.toFixed(3)} + molenNightPcg(key + 2u) * ${INTENSITY.span.toFixed(3)};
    vec2 fw = max(fwidth(vNightCell), vec2(1e-5));
    vec2 f = fract(c);
    vec2 edge = min(f, 1.0 - f);
    float frame = smoothstep(0.05, 0.05 + fw.x, edge.x) * smoothstep(0.06, 0.06 + fw.y, edge.y);
    float span = max(fw.x, fw.y);
    float far = smoothstep(0.35, 1.0, span);
    // Partly lowered blinds in resolved bays. Never shade a lamp or a single
    // point sample, and dissolve the blind before the frame is a pixel wide.
    float blind = (1.0 - smoothstep(0.04, 0.12, span)) * step(0.00002, span) *
      (1.0 - step(0.75, vNightTint.a)) * smoothstep(0.48 + pick, 0.54 + pick, f.y);
    vec3 near = tint * intensity * lit * frame * (1.0 - 0.58 * blind);
    // Far off: the windows' mean, dimmer, in patches of four windows, then of sixteen.
    float patch4 = ${FAR_PATCH[0].toFixed(3)} + ${FAR_PATCH[1].toFixed(3)} * molenNightPcg(molenNightKey(seed, floor(c / 4.0)) + 3u);
    float patch16 = ${FAR_PATCH[0].toFixed(3)} + ${FAR_PATCH[1].toFixed(3)} * molenNightPcg(molenNightKey(seed, floor(c / 16.0)) + 4u);
    float patches = mix(mix(patch4, patch16, smoothstep(2.0, 4.0, span)), 1.0, smoothstep(10.0, 16.0, span));
    vec3 meanColor = vNightTint.a > 0.75 ? vNightTint.rgb : ${glslColor(MEAN)} * glass;
    vec3 mean = meanColor * (${(FAR_SCALE * FAR_DIM).toFixed(4)} * threshold * patches);
    return mix(near, mean, far);
  }
`;

/** WebGL night windows over `uniforms` (`Renderer.night`, or a set of their own). */
export function createNightWindowMaterial(
  uniforms: NightUniforms = createNightUniforms(),
): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial(MATERIAL_PARAMETERS);
  material.name = 'worldgen:night-windows';
  // Added light: the renderer's haze dims it rather than adding its fog color (molen-client
  // haze), so lit windows deep in the haze are not tinted the fog's color twice over.
  material.defines = { MOLEN_FOG_DIMS: '' };
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (a Molen renderer's haze and fog) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `${GLSL_VERTEX}${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vNightCell = ${NIGHT_CELL_ATTRIBUTE};
       vNightPane = ${NIGHT_PANE_ATTRIBUTE};
       vNightTint = ${NIGHT_TINT_ATTRIBUTE};`,
    );
    shader.fragmentShader = `${GLSL_FRAGMENT}${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       diffuseColor.rgb *= molenNightWindow();`,
    );
  };
  material.customProgramCacheKey = (): string => 'worldgen-night-windows@5';
  return material;
}

const MATERIAL_PARAMETERS: THREE.MeshBasicMaterialParameters = {
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
  polygonOffsetUnits: -1,
  opacity: 0,
  visible: false,
};

/** Night windows for an initialized renderer's backend; WebGPU builds the same as nodes. */
export async function createNightWindowMaterialAsync(
  backend: 'webgl' | 'webgpu',
  uniforms: NightUniforms = createNightUniforms(),
): Promise<THREE.MeshBasicMaterial | MeshBasicNodeMaterial> {
  if (backend === 'webgl') return createNightWindowMaterial(uniforms);
  const [{ MeshBasicNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);
  const {
    abs,
    attribute,
    clamp,
    float,
    floor,
    fract,
    fwidth,
    hash: pcg,
    int,
    max,
    min,
    mix,
    renderGroup,
    select,
    sin,
    smoothstep,
    step,
    uint,
    uniform,
    uniformArray,
    vec2,
    vec3,
    vec4,
  } = tsl;
  type F = Node<'float'>;
  const constant = (c: THREE.Color): Node<'vec3'> => vec3(c.r, c.g, c.b) as Node<'vec3'>;
  const cells = attribute(NIGHT_CELL_ATTRIBUTE, 'vec2') as unknown as Node<'vec2'>;
  const pane = attribute(NIGHT_PANE_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  const tintIn = attribute(NIGHT_TINT_ATTRIBUTE, 'vec4') as unknown as Node<'vec4'>;
  const shares = uniformArray(uniforms.molenNightShare.value, 'float').setGroup(renderGroup);
  const clock = uniform(uniforms.molenNight.value).setGroup(renderGroup) as unknown as Node<'vec4'>;
  const seed = floor(pane.x.mul(255).add(0.5)).add(floor(pane.y.mul(255).add(0.5)).mul(256));
  const code = floor(pane.w.mul(255).add(0.5)) as unknown as F;
  const effect = floor(code.div(NIGHT_EFFECT_STRIDE)) as unknown as F;
  // Plain windows only: an effect's code would index past the shares.
  const kind = int(code.sub(effect.mul(NIGHT_EFFECT_STRIDE)));
  const threshold = pane.z.mul(shares.element(kind) as unknown as F) as unknown as F;
  const c = cells.mul(0.9999).add(0.00005);
  const cell = floor(c);
  const keyOf = (at: Node<'vec2'>) =>
    uint(seed)
      .mul(uint(73856093))
      .bitXor(uint(int(at.x).add(int(32768))).mul(uint(19349663)))
      .bitXor(uint(int(at.y).add(int(32768))).mul(uint(83492791)));
  const key = keyOf(cell as unknown as Node<'vec2'>);
  const lit = select(pcg(key).lessThan(threshold), float(1), float(0));
  const pick = pcg(key.add(uint(1)));
  const white = select(
    pick.lessThan(PICK[0]),
    constant(PALETTE[0] as THREE.Color),
    select(
      pick.lessThan(PICK[1]),
      constant(PALETTE[1] as THREE.Color),
      select(
        pick.lessThan(PICK[2]),
        constant(PALETTE[2] as THREE.Color),
        constant(PALETTE[3] as THREE.Color),
      ),
    ),
  );
  // A tint of its own replaces the whites; glass the light comes through colours them.
  const own = tintIn.w.greaterThan(0.75);
  const glass = select(
    tintIn.w.greaterThan(0.25).and(tintIn.w.lessThan(0.75)),
    tintIn.xyz,
    vec3(1, 1, 1),
  ) as unknown as Node<'vec3'>;
  const tint = select(own, tintIn.xyz, white.mul(glass));
  const intensity = pcg(key.add(uint(2)))
    .mul(INTENSITY.span)
    .add(INTENSITY.min);
  const fw = max(fwidth(cells), vec2(1e-5, 1e-5));
  const f = fract(c);
  const edge = min(f, vec2(1, 1).sub(f));
  const frame = smoothstep(0.05, fw.x.add(0.05), edge.x).mul(
    smoothstep(0.06, fw.y.add(0.06), edge.y),
  );
  const span = max(fw.x, fw.y) as unknown as F;
  const far = smoothstep(0.35, 1, span);
  const blind = smoothstep(0.04, 0.12, span)
    .oneMinus()
    .mul(step(0.00002, span))
    .mul(step(0.75, tintIn.w).oneMinus())
    .mul(smoothstep(pick.add(0.48), pick.add(0.54), f.y));
  const near = tint.mul(intensity).mul(lit).mul(frame).mul(blind.mul(0.58).oneMinus());
  // Far off: the windows' mean, dimmer, in patches of four windows, then of sixteen.
  const patchAt = (size: number, salt: number): F =>
    pcg(keyOf(floor(c.div(size)) as unknown as Node<'vec2'>).add(uint(salt)))
      .mul(FAR_PATCH[1])
      .add(FAR_PATCH[0]) as unknown as F;
  const patches = mix(
    mix(patchAt(4, 3), patchAt(16, 4), smoothstep(2, 4, span)),
    float(1),
    smoothstep(10, 16, span),
  );
  const meanColor = select(own, tintIn.xyz, constant(MEAN).mul(glass));
  const mean = meanColor.mul(threshold.mul(FAR_SCALE * FAR_DIM).mul(patches));
  // A model's night surface (molenNightEffect in the GLSL above).
  const hue = (h: F): Node<'vec3'> =>
    clamp(
      abs(
        fract(vec3(h, h, h).add(vec3(0, 2 / 3, 1 / 3)))
          .mul(6)
          .sub(3),
      ).sub(1),
      0,
      1,
    ) as unknown as Node<'vec3'>;
  const tintRgb = tintIn.xyz as unknown as Node<'vec3'>;
  const level = max(max(tintIn.x, tintIn.y), tintIn.z) as unknown as F;
  const t = clock.z as unknown as F;
  const cycled = hue(t.div(CYCLE_SECONDS).add(cells.y.div(48)) as unknown as F).mul(level);
  const band = fract(cells.x.div(8).sub(t.mul(CHASE_RATE))) as unknown as F;
  const pulse = smoothstep(0, 0.2, band)
    .mul(float(1).sub(smoothstep(0.35, 0.7, band)))
    .mul(0.7)
    .add(0.3);
  const chased = hue(
    t.div(CHASE_HUE_SECONDS).add(sin(cells.x.mul(Math.PI / 8)).mul(0.15)) as unknown as F,
  )
    .mul(level)
    .mul(pulse);
  const swirl = sin(
    cells.x
      .div(16)
      .add(sin(cells.y.div(6).add(t.mul(0.2))).mul(0.1))
      .mul(Math.PI * 2),
  ) as unknown as F;
  const screenGlow = sin(
    cells.y
      .div(12)
      .sub(t.div(10))
      .mul(Math.PI * 2)
      .add(swirl),
  )
    .mul(0.45)
    .add(0.55);
  const screened = hue(t.div(30).add(cells.y.div(24)).add(swirl.mul(0.08)) as unknown as F)
    .mul(level)
    .mul(screenGlow);
  const surface = select(
    effect.greaterThan(3.5),
    screened,
    select(effect.greaterThan(2.5), chased, select(effect.greaterThan(1.5), cycled, tintRgb)),
  );
  const material = new MeshBasicNodeMaterial(MATERIAL_PARAMETERS);
  material.name = 'worldgen:night-windows';
  material.colorNode = vec4(select(effect.greaterThan(0.5), surface, mix(near, mean, far)), 1);
  return material;
}

/**
 * Whether an attribute is a plain array of `size` numbers a vertex, all of them present: not
 * interleaved, not normalized, and not let go once uploaded.
 */
function plainAttribute(
  attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined,
  size: number,
): attribute is THREE.BufferAttribute {
  return (
    attribute !== undefined &&
    (attribute as THREE.BufferAttribute).isBufferAttribute === true &&
    !attribute.normalized &&
    attribute.itemSize === size &&
    attribute.array.length >= attribute.count * size
  );
}

/** What one pane becomes in the overlay. */
interface PaneLayout {
  seed: number;
  /** `shared`: the pane's vertices as they are; `faces`: three of its own a triangle. */
  mode: 'shared' | 'faces' | 'dark';
  /** For shared panes: the single cell, or the source UVs as cells. */
  cells: 'one' | 'uv';
  /**
   * A single window's cell, at its middle: the cell its UVs span (a facade's window is its bay's
   * cell of its floor's row, lit as it is in a strip of that row), or (0, 0) without UVs.
   */
  cellX: number;
  cellY: number;
  /** Its schedule class (night row). */
  row: number;
}

/**
 * One shared emission material per view. The generated overlay owns compact geometry, borrows
 * this material, follows the parent mesh's transforms/LOD and is absent from daytime draws.
 */
export class NightWindowLighting {
  readonly material: THREE.Material;

  /**
   * `material`: from `createNightWindowMaterialAsync` for a WebGPU renderer (default: the WebGL
   * material over `uniforms`, a view's `Renderer.night`, or a set of its own).
   */
  constructor(options: { material?: THREE.Material; uniforms?: NightUniforms } = {}) {
    this.material = options.material ?? createNightWindowMaterial(options.uniforms);
    this.ownsMaterial = options.material === undefined;
  }

  /** A material the caller passed stays the caller's to dispose. */
  private readonly ownsMaterial: boolean;

  setNightFactor(factor: number): void {
    if (!Number.isFinite(factor)) throw new Error('Night factor must be finite');
    this.material.opacity = Math.max(0, Math.min(1, factor));
    this.material.visible = this.material.opacity > 0;
  }

  /**
   * Per-vertex scratch for `createGeometry`, kept between calls and all -1 outside one: each
   * vertex's parent in the panes' union-find, its place in the overlay, and the next vertex
   * whose position hashes alike.
   */
  private parents = new Int32Array(0);
  private places = new Int32Array(0);
  private alike = new Int32Array(0);

  /**
   * Indices are source ranges, before material batching reorders them.
   *
   * This runs on the main thread for every cell of buildings as it is assembled, and a dense
   * cell holds tens of thousands of window vertices. The panes are found with integer arrays
   * and a numeric hash of each position: with a `Map` per vertex and a string key for its
   * position, this was 44 ms of each second while a dense city streamed in, and its garbage
   * more.
   *
   * A pane that is one window (one cell) and stays dark at its evening peak is left out. A pane
   * of many windows (a ribbon, a curtain wall) is kept whole and the shader lights its cells.
   */
  createGeometry(
    source: THREE.BufferGeometry,
    ranges: readonly NightWindowRange[],
    options: NightWindowGeometryOptions = {},
  ): THREE.BufferGeometry | undefined {
    const position = source.getAttribute('position');
    if (!position) return undefined;
    const byPosition = options.cells === 'position';
    const uv = byPosition ? undefined : source.getAttribute('uv');
    const meters = options.metersPerUnit ?? 1;
    // Straight from the arrays where an accessor would only index them.
    const index = source.index;
    const indexArray = index !== null && !index.normalized ? index.array : undefined;
    const indexAt = (i: number): number =>
      indexArray !== undefined ? (indexArray[i] ?? i) : (index?.getX(i) ?? i);
    const plain =
      (position as THREE.BufferAttribute).isBufferAttribute === true &&
      (position as unknown as { isInterleavedBufferAttribute?: boolean })
        .isInterleavedBufferAttribute !== true &&
      !position.normalized;
    const array = position.array;
    const size = position.itemSize;
    const x = (v: number): number => (plain ? (array[v * size] as number) : position.getX(v));
    const y = (v: number): number => (plain ? (array[v * size + 1] as number) : position.getY(v));
    const z = (v: number): number => (plain ? (array[v * size + 2] as number) : position.getZ(v));
    if (this.parents.length < position.count) {
      const length = Math.max(position.count, this.parents.length * 2);
      this.parents = new Int32Array(length).fill(-1);
      this.places = new Int32Array(length).fill(-1);
      this.alike = new Int32Array(length).fill(-1);
    }
    const parent = this.parents;
    const place = this.places;
    const alike = this.alike;
    const root = (v: number): number => {
      let p = parent[v] as number;
      while (p !== parent[p]) p = parent[p] as number;
      let next = v;
      while (next !== p) {
        const old = parent[next] as number;
        parent[next] = p;
        next = old;
      }
      return p;
    };
    const join = (a: number, b: number): void => {
      const from = root(b);
      parent[from] = root(a);
    };
    const positions: number[] = [],
      cells: number[] = [],
      panes: number[] = [],
      tints: number[] = [],
      indices: number[] = [];
    /** The vertices of the range under way, in the order met. */
    const seen: number[] = [];
    const tint = new THREE.Color();
    const glass = options.glassTint !== undefined ? new THREE.Color(options.glassTint) : undefined;
    if (glass !== undefined) {
      // The brightest channel passes whole: glass colours the light, it does not dim it.
      const top = Math.max(glass.r, glass.g, glass.b) || 1;
      glass.multiplyScalar(1 / top);
    }
    const a3 = new THREE.Vector3(),
      b3 = new THREE.Vector3(),
      c3 = new THREE.Vector3(),
      normal = new THREE.Vector3();
    for (const range of ranges) {
      const light = range.light;
      const occupancy = light?.occupancy ?? (light?.kind === 'lamp' ? 1 : WINDOW_OCCUPANCY);
      if (!Number.isFinite(occupancy) || occupancy <= 0) continue;
      const share = Math.round(Math.min(1, occupancy) * 255);
      const schedule: NightScheduleClass = light?.kind === 'lamp' ? 'always' : 'home';
      const kind = nightScheduleIndex(schedule);
      const tinted = light?.color !== undefined;
      if (tinted) tint.set(light.color as string);
      const bay = (light?.bay ?? DEFAULT_BAY) / meters;
      const floorHeight = (light?.floor ?? DEFAULT_FLOOR) / meters;
      // Connectivity keeps the two triangles of a pane in the same room. Welding positions
      // also supports exported non-indexed glass. Only vertices in marked ranges participate.
      // The first vertex met at each position, by a hash of it; `alike` chains those that share one.
      const heads = new Map<number, number>();
      for (let i = range.start; i < range.start + range.count; i += 3) {
        const a = indexAt(i);
        for (let j = 0; j < 3; j++) {
          const v = indexAt(i + j);
          if (parent[v] === -1) {
            parent[v] = v;
            seen.push(v);
            const vx = x(v),
              vy = y(v),
              vz = z(v);
            const key = positionHash(vx, vy, vz);
            const head = heads.get(key);
            let same = head ?? -1;
            while (
              same !== -1 &&
              !(sameNumber(x(same), vx) && sameNumber(y(same), vy) && sameNumber(z(same), vz))
            )
              same = alike[same] as number;
            if (same !== -1) join(same, v);
            else {
              alike[v] = head ?? -1;
              heads.set(key, v);
            }
          }
          join(a, v);
        }
      }
      // Each pane's first vertex (by index), its UV span or its area.
      const first = new Map<number, number>();
      const span = new Map<number, [number, number, number, number]>();
      for (const v of seen) {
        const r = root(v);
        const known = first.get(r);
        if (known === undefined || v < known) first.set(r, v);
        if (uv !== undefined) {
          const u = uv.getX(v),
            w = uv.getY(v);
          const box = span.get(r);
          if (box === undefined) span.set(r, [u, w, u, w]);
          else {
            box[0] = Math.min(box[0], u);
            box[1] = Math.min(box[1], w);
            box[2] = Math.max(box[2], u);
            box[3] = Math.max(box[3], w);
          }
        }
      }
      const area = new Map<number, number>();
      if (byPosition)
        for (let i = range.start; i < range.start + range.count; i += 3) {
          const ia = indexAt(i),
            ib = indexAt(i + 1),
            ic = indexAt(i + 2);
          a3.set(x(ia), y(ia), z(ia));
          b3.set(x(ib), y(ib), z(ib)).sub(a3);
          c3.set(x(ic), y(ic), z(ic)).sub(a3);
          const r = root(ia);
          area.set(r, (area.get(r) ?? 0) + (b3.cross(c3).length() / 2) * meters * meters);
        }
      const layouts = new Map<number, PaneLayout>();
      for (const [r, v] of first) {
        const given = options.seedOf?.(v) ?? 0;
        const seed =
          given > 0 && given <= 0xffff ? given : nightPaneSeed(v, range.start, x(v), y(v), z(v));
        const paneRow =
          light?.kind === 'lamp' || options.rowOf === undefined ? kind : options.rowOf(v);
        const box = span.get(r);
        const many = byPosition
          ? (area.get(r) ?? 0) > SINGLE_PANE_AREA
          : box !== undefined && (box[2] - box[0] > 1.5 || box[3] - box[1] > 1.5);
        // A single window's cell: the one its UVs span (unit UVs, as most models have, span 0).
        const cellX = box !== undefined && !byPosition ? singleCell(box[0], box[2]) : 0;
        const cellY = box !== undefined && !byPosition ? singleCell(box[1], box[3]) : 0;
        const dark =
          !many && nightWindowHash(nightCellKey(seed, cellX, cellY)) >= share / 255 + 1e-6;
        layouts.set(r, {
          seed,
          mode: dark ? 'dark' : many && byPosition ? 'faces' : 'shared',
          cells: many ? 'uv' : 'one',
          cellX,
          cellY,
          row: paneRow,
        });
      }
      const push = (
        vx: number,
        vy: number,
        vz: number,
        cx: number,
        cy: number,
        { seed, row }: PaneLayout,
      ) => {
        positions.push(vx, vy, vz);
        cells.push(cx, cy);
        panes.push(seed & 0xff, seed >>> 8, share, row);
        if (tinted)
          tints.push(
            Math.round(Math.min(1, tint.r) * 255),
            Math.round(Math.min(1, tint.g) * 255),
            Math.round(Math.min(1, tint.b) * 255),
            NIGHT_TINT_OWN,
          );
        else if (glass !== undefined && light?.kind !== 'lamp')
          tints.push(
            Math.round(glass.r * 255),
            Math.round(glass.g * 255),
            Math.round(glass.b * 255),
            NIGHT_TINT_GLASS,
          );
        else tints.push(0, 0, 0, 0);
        return positions.length / 3 - 1;
      };
      for (let i = range.start; i < range.start + range.count; i += 3) {
        const ia = indexAt(i),
          ib = indexAt(i + 1),
          ic = indexAt(i + 2);
        const layout = layouts.get(root(ia)) as PaneLayout;
        if (layout.mode === 'dark') continue;
        if (layout.mode === 'faces') {
          // A frame on this face: along the wall and up it, or across a flat roof of glass.
          a3.set(x(ia), y(ia), z(ia));
          b3.set(x(ib), y(ib), z(ib));
          c3.set(x(ic), y(ic), z(ic));
          normal.subVectors(b3, a3).cross(c3.clone().sub(a3)).normalize();
          const level = Math.abs(normal.y) > 0.9;
          const tx = level ? 1 : normal.z,
            tz = level ? 0 : -normal.x;
          const length = Math.hypot(tx, tz) || 1;
          for (const p of [a3, b3, c3]) {
            const along = (p.x * tx + p.z * tz) / length / bay;
            const up = level ? p.z / bay : p.y / floorHeight;
            indices.push(push(p.x, p.y, p.z, along, up, layout));
          }
          continue;
        }
        for (const v of [ia, ib, ic]) {
          if (place[v] === -1)
            place[v] =
              layout.cells === 'uv' && uv !== undefined
                ? push(x(v), y(v), z(v), uv.getX(v), uv.getY(v), layout)
                : push(x(v), y(v), z(v), layout.cellX + ONE_CELL, layout.cellY + ONE_CELL, layout);
          indices.push(place[v] as number);
        }
      }
      // The scratch as it was found, for the next range (a vertex may be in several) and call.
      for (const v of seen) {
        parent[v] = -1;
        place[v] = -1;
        alike[v] = -1;
      }
      seen.length = 0;
    }
    if (!indices.length) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute(NIGHT_CELL_ATTRIBUTE, new THREE.Float32BufferAttribute(cells, 2));
    geometry.setAttribute(
      NIGHT_PANE_ATTRIBUTE,
      new THREE.BufferAttribute(new Uint8Array(panes), 4, true),
    );
    geometry.setAttribute(
      NIGHT_TINT_ATTRIBUTE,
      new THREE.BufferAttribute(new Uint8Array(tints), 4, true),
    );
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    return geometry;
  }

  /**
   * Windows over plain shells: the walls of extruded footprints, whose UVs are meters along the
   * wall and up from its foot (terrain's `onBuildingWalls`). Each building's walls are one pane,
   * cut into cells a bay wide and a storey high and lit by its own share and night row. Where
   * shells are drawn the cells are about a pixel, and the shader shows their dimmed mean in
   * patches of four and sixteen windows, as it does a curtain wall's far off. Built from
   * `source` before it is uploaded: a shell's UVs may be let go once they are on the GPU.
   *
   * A wall's two triangles repeat two of its corners, and it shares two more with the wall
   * before it round the ring. Each vertex takes the place of an equal one among the five before
   * it, so the overlay keeps about two vertices a wall and an index: over Amsterdam from 270 m,
   * 4.4 MB for the 4,300 shells in view where their triangles' own vertices took 9.7 MB.
   */
  createShellGeometry(
    source: THREE.BufferGeometry,
    walls: readonly NightShellWalls[],
  ): THREE.BufferGeometry | undefined {
    const steps = this.shellGeometrySteps(source, walls);
    for (;;) {
      const step = steps.next();
      if (step.done) return step.value;
    }
  }

  /**
   * `createShellGeometry` a piece at a time: it pauses after each `SHELL_SLICE_VERTICES` of the
   * shells' vertices, so a host can spread a batch of shells across frames: a batch of 60,000
   * took up to 6 ms in one go, and takes 1.6 ms at most a step. Its arrays are its own: an abandoned
   * walk leaves nothing to release.
   */
  *shellGeometrySteps(
    source: THREE.BufferGeometry,
    walls: readonly NightShellWalls[],
  ): Generator<void, THREE.BufferGeometry | undefined, void> {
    const position = source.getAttribute('position');
    const uv = source.getAttribute('uv');
    // A shell's own arrays, read straight: tens of thousands of vertices a batch, on the page.
    if (!plainAttribute(position, 3) || !plainAttribute(uv, 2)) return undefined;
    const xyz = position.array;
    const st = uv.array;
    const vertices = Math.min(position.count, uv.count);
    const share = (w: NightShellWalls): number =>
      w.share > 0 ? Math.round(Math.min(1, w.share) * 255) : 0;
    /** Its vertices to draw: whole triangles within the source, for walls with a share. */
    const span = (w: NightShellWalls): number => {
      const count =
        w.start >= 0 && share(w) > 0
          ? Math.max(0, Math.min(w.start + w.count, vertices) - w.start)
          : 0;
      return count - (count % 3);
    };
    let total = 0;
    for (const w of walls) total += span(w);
    if (total === 0) return undefined;
    const index = total > 65535 ? new Uint32Array(total) : new Uint16Array(total);
    let unique = 0;
    let at = 0;
    let due = SHELL_SLICE_VERTICES;
    for (const w of walls) {
      const count = span(w);
      if (at >= due) {
        yield;
        due = at + SHELL_SLICE_VERTICES;
      }
      for (let k = 0; k < count; k++, at++) {
        const v = w.start + k;
        let place = -1;
        for (let back = 1; back <= 5 && back <= k; back++) {
          const u = v - back;
          if (
            xyz[u * 3] === xyz[v * 3] &&
            xyz[u * 3 + 1] === xyz[v * 3 + 1] &&
            xyz[u * 3 + 2] === xyz[v * 3 + 2] &&
            st[u * 2] === st[v * 2] &&
            st[u * 2 + 1] === st[v * 2 + 1]
          ) {
            place = index[at - back] as number;
            break;
          }
        }
        index[at] = place < 0 ? unique++ : place;
      }
    }
    const positions = new Float32Array(unique * 3);
    const cells = new Float32Array(unique * 2);
    const panes = new Uint8Array(unique * 4);
    // Places are handed out in order: a vertex is new where its place is the next one.
    let next = 0;
    at = 0;
    due = 0;
    for (const w of walls) {
      const count = span(w);
      if (count === 0) continue;
      if (at >= due) {
        yield;
        due = at + SHELL_SLICE_VERTICES;
      }
      const lit = share(w);
      const row = Math.max(0, Math.min(NIGHT_EFFECT_STRIDE - 1, Math.round(w.row) || 0));
      const bay = w.bay !== undefined && w.bay > 0 ? w.bay : DEFAULT_BAY;
      const floor = w.floor !== undefined && w.floor > 0 ? w.floor : DEFAULT_FLOOR;
      const v0 = w.start;
      const seed = nightPaneSeed(
        v0,
        0,
        xyz[v0 * 3] as number,
        xyz[v0 * 3 + 1] as number,
        xyz[v0 * 3 + 2] as number,
      );
      for (let k = 0; k < count; k++, at++) {
        if (index[at] !== next) continue;
        const v = v0 + k;
        positions[next * 3] = xyz[v * 3] as number;
        positions[next * 3 + 1] = xyz[v * 3 + 1] as number;
        positions[next * 3 + 2] = xyz[v * 3 + 2] as number;
        cells[next * 2] = (st[v * 2] as number) / bay;
        cells[next * 2 + 1] = (st[v * 2 + 1] as number) / floor;
        panes[next * 4] = seed & 0xff;
        panes[next * 4 + 1] = seed >>> 8;
        panes[next * 4 + 2] = lit;
        panes[next * 4 + 3] = row;
        next++;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute(NIGHT_CELL_ATTRIBUTE, new THREE.BufferAttribute(cells, 2));
    geometry.setAttribute(NIGHT_PANE_ATTRIBUTE, new THREE.BufferAttribute(panes, 4, true));
    geometry.setAttribute(
      NIGHT_TINT_ATTRIBUTE,
      new THREE.BufferAttribute(new Uint8Array(unique * 4), 4, true),
    );
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    geometry.computeBoundingSphere();
    // Only the shader reads them again.
    markUploadOnly(geometry, [NIGHT_CELL_ATTRIBUTE, NIGHT_PANE_ATTRIBUTE, NIGHT_TINT_ATTRIBUTE]);
    return geometry;
  }

  mesh(geometry: THREE.BufferGeometry): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.name = 'worldgen:night-windows';
    mesh.userData.worldgenOwnedGeometry = true;
    mesh.userData.walkIgnore = true;
    mesh.userData.shadowCaster = false;
    return mesh;
  }

  /**
   * Attach before replacing glTF shared surfaces, so source material extras and names are still
   * present. `night`, a placement's authored night look: whose windows its glass is, and the
   * surfaces laid over its faces (its beams and glows are the placement's, not the model's).
   */
  attachModel(scene: THREE.Object3D, night?: ModelNight): void {
    const meshes: THREE.Mesh[] = [];
    scene.updateWorldMatrix(true, true);
    scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) meshes.push(object as THREE.Mesh);
    });
    const inverse = scene.matrixWorld.clone().invert();
    const local = new THREE.Matrix4();
    const scale = new THREE.Vector3();
    const row = night?.windows !== undefined ? nightScheduleIndex(night.windows) : undefined;
    const rowOf = row !== undefined ? () => row : undefined;
    for (const mesh of meshes) {
      if (
        (mesh as THREE.InstancedMesh).isInstancedMesh ||
        mesh.name === 'worldgen:night-windows' ||
        mesh.name === 'worldgen:night-surfaces'
      )
        continue;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const groups = mesh.geometry.groups.length
        ? mesh.geometry.groups
        : [
            {
              start: 0,
              count: mesh.geometry.index?.count ?? mesh.geometry.getAttribute('position').count,
              materialIndex: 0,
            },
          ];
      const ranges: NightWindowRange[] = [];
      for (const group of groups) {
        const material = materials[group.materialIndex ?? 0];
        const tag = material?.userData.molenNightLight as ModelNightLight | undefined;
        const shared = material?.userData.molenSurface as { slot?: string } | undefined;
        if (tag?.kind === 'window' || tag?.kind === 'lamp') ranges.push({ ...group, light: tag });
        else if (shared?.slot === 'window') ranges.push(group);
        else if (material?.name && night?.glass?.includes(material.name)) ranges.push(group);
      }
      local.multiplyMatrices(inverse, mesh.matrixWorld);
      if (night?.surfaces?.length) {
        const overlay = createNightSurfaceGeometry(
          {
            geometry: mesh.geometry,
            toModel: local,
            materialName: (i) => materials[i]?.name || undefined,
          },
          night.surfaces,
        );
        if (overlay) {
          const layer = this.mesh(overlay);
          layer.name = 'worldgen:night-surfaces';
          layer.userData.worldgenOwnedGeometry = false;
          mesh.add(layer);
        }
      }
      if (!ranges.length) continue;
      // A quantized model draws its geometry scaled: cells are measured in the model's meters.
      local.decompose(new THREE.Vector3(), new THREE.Quaternion(), scale);
      const metersPerUnit = (Math.abs(scale.x) + Math.abs(scale.y) + Math.abs(scale.z)) / 3 || 1;
      const geometry = this.createGeometry(mesh.geometry, ranges, {
        cells: 'position',
        metersPerUnit,
        ...(rowOf !== undefined ? { rowOf } : {}),
        ...(night?.glassTint !== undefined ? { glassTint: night.glassTint } : {}),
      });
      if (geometry) {
        const layer = this.mesh(geometry);
        // Structure instances borrow the source library's geometry. Removing one placement
        // must not dispose a layer that another placement (or a later LOD swap) still uses.
        layer.userData.worldgenOwnedGeometry = false;
        mesh.add(layer);
      }
    }
  }

  dispose(): void {
    if (this.ownsMaterial) this.material.dispose();
  }
}
