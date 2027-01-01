/**
 * Facial expressions for human figures, as morph targets. A body's face frame (`FigureBody.face`,
 * recorded by the head builder: landmarks and vertex ranges, see kernel/face.ts) is turned into
 * one position delta per channel and vertex; three.js blends them before skinning, so a face
 * smiles, frowns, raises or knits its brows and blinks on any pose, at any detail tier.
 *
 * Channels are small, combinable movements (`smile`, `frown`, `browsUp`, `browsDown`,
 * `browsInnerUp`, `blink`), each weighted 0..1; `FIGURE_EXPRESSIONS` names useful mixes
 * (`happy`, `delighted`, `sad`, `surprised`, `cross`, `worried`, `neutral`). The designer preview
 * uses them (`setExpression`, `blink`, a thumbnail's `expression`), and so do the Earth view's
 * actors (`view.actors.setExpression`, through ambient's figures); a host drawing a body itself
 * calls `attachFaceMorphs` on the geometry before it builds the mesh and `applyFaceWeights` per
 * frame, with `easeFaceWeights` and `blinkAmount` for the movement.
 *
 * Cosmetic and client-only: no kernel state, no determinism (plain `Math`). Each channel is
 * a smooth field over the face in head units (`x` head widths, `t` chin to crown), gated to the
 * front of the head so the back of the skull never moves; the blink moves only the upper lids,
 * from their margins (closed on the lower lid, standing a little forward of the eye) to their
 * folds (left where they are).
 *
 * Gotchas: morph targets add three floats per vertex and channel to a geometry (about 1 MB for a
 * near-detail body), so attach them only to bodies drawn close (a portrait, the designer), not
 * to crowds. A geometry shared by several meshes gets the targets for all of them: call
 * `mesh.updateMorphTargets()` on meshes built before. Animals have no face frame and no
 * expressions.
 */

import * as THREE from 'three';
import type { FigureBody } from '../kernel/body';
import type { FigureFaceFrame } from '../kernel/face';

/** One movement of the face, weighted 0..1. */
export type FigureFaceChannel =
  | 'smile'
  | 'frown'
  | 'browsUp'
  | 'browsDown'
  | 'browsInnerUp'
  | 'blink';

/** The channels in morph-target order. */
export const FIGURE_FACE_CHANNELS: readonly FigureFaceChannel[] = [
  'smile',
  'frown',
  'browsUp',
  'browsDown',
  'browsInnerUp',
  'blink',
];

/** Channel weights (absent = 0). */
export type FigureFaceWeights = Partial<Record<FigureFaceChannel, number>>;

/** Named expressions. */
export type FigureExpression =
  | 'neutral'
  | 'happy'
  | 'delighted'
  | 'sad'
  | 'surprised'
  | 'cross'
  | 'worried';

/** What each named expression is made of. */
export const FIGURE_EXPRESSIONS: Readonly<Record<FigureExpression, Readonly<FigureFaceWeights>>> = {
  neutral: {},
  happy: { smile: 0.75, browsUp: 0.15 },
  delighted: { smile: 1, browsUp: 0.6 },
  sad: { frown: 0.8, browsInnerUp: 0.9 },
  surprised: { browsUp: 1 },
  cross: { browsDown: 1, frown: 0.45 },
  worried: { browsInnerUp: 0.8, frown: 0.3 },
};

/** A named expression or explicit weights as clamped weights for every channel. */
export function faceWeightsOf(
  expression: FigureExpression | FigureFaceWeights | undefined,
): Record<FigureFaceChannel, number> {
  const source =
    expression === undefined
      ? {}
      : typeof expression === 'string'
        ? (FIGURE_EXPRESSIONS[expression] ?? {})
        : expression;
  const out = {} as Record<FigureFaceChannel, number>;
  for (const channel of FIGURE_FACE_CHANNELS) {
    const w = source[channel];
    out[channel] = typeof w === 'number' && Number.isFinite(w) ? Math.min(1, Math.max(0, w)) : 0;
  }
  return out;
}

/** Time constant of a face easing toward an expression, ms. */
const FACE_EASE_MS = 110;
/** How long a blink takes, ms: closing, closed, opening. */
const BLINK_CLOSE = 70;
const BLINK_HOLD = 30;
export const FIGURE_BLINK_MS = 170;

/** How far the lids are down `elapsed` ms into a blink: 0 before and after, 1 while closed. */
export function blinkAmount(elapsed: number): number {
  if (!(elapsed >= 0 && elapsed < FIGURE_BLINK_MS)) return 0;
  if (elapsed < BLINK_CLOSE) return elapsed / BLINK_CLOSE;
  if (elapsed < BLINK_CLOSE + BLINK_HOLD) return 1;
  return 1 - (elapsed - BLINK_CLOSE - BLINK_HOLD) / (FIGURE_BLINK_MS - BLINK_CLOSE - BLINK_HOLD);
}

/**
 * Move `face` toward `target` by `elapsed` ms (in place): most of the way in about a third of a
 * second. True while it is still on its way.
 */
export function easeFaceWeights(
  face: Record<FigureFaceChannel, number>,
  target: Readonly<Record<FigureFaceChannel, number>>,
  elapsed: number,
): boolean {
  const k = 1 - Math.exp(-Math.max(0, elapsed) / FACE_EASE_MS);
  let moving = false;
  for (const channel of FIGURE_FACE_CHANNELS) {
    const next = face[channel] + (target[channel] - face[channel]) * k;
    face[channel] = Math.abs(target[channel] - next) < 0.002 ? target[channel] : next;
    if (face[channel] !== target[channel]) moving = true;
  }
  return moving;
}

const g = (d: number): number => Math.exp(-d * d);
const smoothstep = (x: number): number => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/** A channel's displacement at a point, in head units: x (head widths), t, z (head widths). */
type Field = (
  ax: number,
  t: number,
  side: number,
  face: FigureFaceFrame,
) => [number, number, number];

const corner = (ax: number, t: number, face: FigureFaceFrame): number => {
  // Bend the short drawn mouth as one arc, keeping its middle still.
  if (face.style === 'stylized1') {
    const u = ax / face.mouth.half;
    return Math.min(1, u * u) * g(Math.max(0, u - 1)) * g((t - face.mouth.t - 0.016) / 0.08);
  }
  return g((ax - face.mouth.half) / 0.08) * g((t - face.mouth.t) / 0.06);
};

const FIELDS: Readonly<Record<Exclude<FigureFaceChannel, 'blink'>, Field>> = {
  // The corners of the mouth up, out and back; the cheeks lift and fill; the lower lids rise.
  smile(ax, t, side, face) {
    const c = corner(ax, t, face);
    const cheek = g((ax - 0.28) / 0.11) * g((t - 0.34) / 0.08);
    const lid =
      g((ax - face.eye.x) / 0.09) * g((t - (face.eye.t - face.eye.openLow - 0.01)) / 0.022);
    return [0.04 * c * side, 0.05 * c + 0.022 * cheek + 0.014 * lid, -0.02 * c + 0.018 * cheek];
  },
  // The corners of the mouth down and a little in.
  frown(ax, t, side, face) {
    const c = corner(ax, t, face);
    return [-0.01 * c * side, (face.style === 'stylized1' ? -0.06 : -0.04) * c, -0.006 * c];
  },
  // Both brows and the forehead up; the upper lids follow, so the eyes open wider.
  browsUp(ax, t, _side, face) {
    const band = g((ax - 0.2) / 0.17) * g((t - face.brow.t) / 0.07);
    return [0, 0.05 * band, -0.006 * band];
  },
  // The brows down and drawn together, most at their inner ends.
  browsDown(ax, t, side, face) {
    const inner = g((ax - 0.13) / 0.12) * g((t - face.brow.t) / 0.06);
    return [-0.02 * inner * side, -0.032 * inner, 0.006 * inner];
  },
  // The inner ends of the brows up (sorrow, worry).
  browsInnerUp(ax, t, side, face) {
    const inner = g((ax - 0.1) / 0.09) * g((t - face.brow.t) / 0.06);
    return [-0.006 * inner * side, 0.05 * inner, 0];
  },
};

/** The upper lid margin, its fold and the lower margin at u (−1 inner corner, 1 outer). */
function lidsAt(face: FigureFaceFrame, u: number): { upper: number; fold: number; lower: number } {
  const { t, tilt, openUp, openLow, fold } = face.eye;
  const k = Math.max(0, 1 - u * u);
  const upper = t + tilt * u + openUp * k ** 0.6 * (1 - 0.15 * u);
  const lower = t + tilt * u - openLow * k ** 0.8 * (1 + 0.2 * u);
  return { upper, fold: upper + fold * Math.sqrt(k) + 0.002, lower };
}

/**
 * Position deltas per channel (three floats per vertex, meters, figure space at rest) for a body
 * with a face; undefined for one without (animals).
 */
export function faceMorphDeltas(
  body: FigureBody,
): Record<FigureFaceChannel, Float32Array> | undefined {
  const face = body.face;
  if (face === undefined) return undefined;
  const positions = body.buffers.positions;
  const count = body.buffers.vertexCount;
  const out = {} as Record<FigureFaceChannel, Float32Array>;
  for (const channel of FIGURE_FACE_CHANNELS) out[channel] = new Float32Array(count * 3);
  const { W, L, baseY } = face;
  const [start, end] = face.range;
  const write = (channel: FigureFaceChannel, v: number, d: [number, number, number]): void => {
    const target = out[channel];
    target[v * 3] = d[0] * W;
    target[v * 3 + 1] = d[1] * L;
    target[v * 3 + 2] = d[2] * W;
  };
  for (let v = Math.max(0, start); v < Math.min(end, count); v++) {
    const px = positions[v * 3] as number;
    const x = px / W;
    const t = ((positions[v * 3 + 1] as number) - baseY) / L;
    const z = (positions[v * 3 + 2] as number) / W;
    // Only the front of the head moves: the skull behind the ears stays put.
    const front = smoothstep((z - 0.05) / 0.15);
    if (front <= 0) continue;
    const ax = Math.abs(x);
    const side = Math.sign(x);
    for (const channel of FIGURE_FACE_CHANNELS) {
      if (channel === 'blink') continue;
      const [dx, dt, dz] = FIELDS[channel](ax, t, side, face);
      write(channel, v, [dx * front, dt * front, dz * front]);
    }
  }
  // The blink: margins (and lashes) close onto the lower lid, standing forward of the eye; the
  // lid between eases toward its fold, which stays.
  for (const [a, b] of face.lids) {
    for (let v = Math.max(0, a); v < Math.min(b, count); v++) {
      const ax = Math.abs((positions[v * 3] as number) / W);
      const t = ((positions[v * 3 + 1] as number) - baseY) / L;
      const u = Math.min(1, Math.max(-1, (ax - face.eye.x) / face.eye.half));
      const lid = lidsAt(face, u);
      const span = lid.fold - lid.upper;
      const f =
        t <= lid.upper + 1e-4 || span <= 1e-6 ? 1 : Math.min(1, Math.max(0, (lid.fold - t) / span));
      // Cover the catchlights even at the top of a round eye, where the fold stays in place.
      const lift = face.style === 'stylized1' ? 0.012 : 0.008 * f;
      write('blink', v, [0, (lid.lower - lid.upper - 0.002) * f, lift]);
    }
  }
  return out;
}

/**
 * Give a body's geometry its face as morph targets (relative, in `FIGURE_FACE_CHANNELS` order).
 * True when the geometry has them (now or already); false for a body without a face.
 */
export function attachFaceMorphs(geometry: THREE.BufferGeometry, body: FigureBody): boolean {
  if (geometry.morphAttributes.position !== undefined) return true;
  const deltas = faceMorphDeltas(body);
  if (deltas === undefined) return false;
  geometry.morphAttributes.position = FIGURE_FACE_CHANNELS.map(
    (channel) => new THREE.BufferAttribute(deltas[channel], 3),
  );
  geometry.morphTargetsRelative = true;
  return true;
}

/** Write channel weights into a mesh built over a geometry with face morphs. */
export function applyFaceWeights(
  mesh: THREE.Mesh,
  weights: Readonly<Record<FigureFaceChannel, number>>,
): void {
  const influences = mesh.morphTargetInfluences;
  if (influences === undefined) return;
  for (let i = 0; i < FIGURE_FACE_CHANNELS.length; i++)
    influences[i] = weights[FIGURE_FACE_CHANNELS[i] as FigureFaceChannel];
}
