/** Niemeyer's hollow red concrete triangle: two upright side walls, one leaning front and a full-width open base. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outline } from './plan.mjs';

export const surfaces = {
  enamel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  interior: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.97 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const red = rgb('cb4f49');
const redSide = rgb('bb4340');
const redLip = rgb('bd3834');
const grey = rgb('8d8779');
const greyDeep = rgb('6f6a5f');
const plaza = rgb('bba98a');
const white = rgb('e8e7e2');
const pane = rgb('b9c6cb');

const [A, B, C] = outline;
const HEIGHT = 36;
const FOOT = -3;
const WALL = 0.4;
const EAVE = 5;
const SAG = 0.5;
const apex = [A[0] + 0.2, HEIGHT, A[1] + 0.2];
const innerApex = [A[0] + WALL + 0.2, HEIGHT - 1.6, A[1] + WALL + 0.2];
const innerB = [B[0] - WALL, B[1] + WALL];
const innerC = [C[0] + WALL, C[1] - WALL];
const innerA = [A[0] + WALL, A[1] + WALL];
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const FRONT = [Math.SQRT1_2, 0, Math.SQRT1_2];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Triangle or flat quad; its winding is chosen so that the normal follows the hint. */
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const keep = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0;
  if (points.length === 4) {
    quad(out, slot, points, keep ? n : n.map((v) => -v), color);
    return;
  }
  const q = keep ? points : [points[0], points[2], points[1]];
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  out.addTriangle(slot, 'palette:#ffffff', q, normalFor(...q), uv, color);
}
/** Point at height y on the line from a ground corner to an apex. */
const climb = ([x, z], top, y) => mix([x, 0, z], top, y / top[1]);
/** Point on the front: across from the viewer's left (0) to right (1), d metres in front of the wall line. */
const across = (left, right, top, t, y, d = 0) => {
  const p = mix(climb(left, top, y), climb(right, top, y), t);
  return [p[0] + FRONT[0] * d, p[1], p[2] + FRONT[2] * d];
};
/** Ground point in the front frame: u to the viewer's right, d out of the opening. */
const spot = (u, d, y) => [
  (B[0] + C[0]) / 2 + Math.SQRT1_2 * (u + d),
  y,
  (B[1] + C[1]) / 2 + Math.SQRT1_2 * (d - u),
];
/** Upright box in the front frame. */
function block(out, slot, [u0, u1], [d0, d1], [y0, y1], color) {
  const right = [Math.SQRT1_2, 0, -Math.SQRT1_2];
  const back = FRONT.map((v) => -v);
  const left = right.map((v) => -v);
  const wall = (a, b, hint) =>
    face(out, slot, [spot(...a, y0), spot(...b, y0), spot(...b, y1), spot(...a, y1)], color, hint);
  wall([u0, d1], [u1, d1], FRONT);
  wall([u0, d0], [u1, d0], back);
  wall([u0, d0], [u0, d1], left);
  wall([u1, d0], [u1, d1], right);
  face(out, slot, [spot(u0, d0, y1), spot(u1, d0, y1), spot(u1, d1, y1), spot(u0, d1, y1)], color, UP);
}

function sideWalls(out) {
  for (const [corner, innerCorner, hint] of [
    [B, innerB, [0, 0, -1]],
    [C, innerC, [-1, 0, 0]],
  ]) {
    const inward = hint.map((v) => -v);
    const at = ([x, z], y) => [x, y, z];
    face(out, 'enamel', [at(A, 0), at(corner, 0), apex], redSide, hint);
    face(out, 'enamel', [at(A, FOOT), at(corner, FOOT), at(corner, 0), at(A, 0)], redSide, hint);
    face(out, 'interior', [at(innerA, 0), at(innerCorner, 0), innerApex], grey, inward);
    // Red end of the wall, seen beside the opening.
    const top = EAVE + 0.2;
    face(
      out,
      'enamel',
      [
        at(corner, 0),
        at(innerCorner, 0),
        climb(innerCorner, innerApex, top),
        climb(corner, apex, top),
      ],
      red,
      FRONT,
    );
  }
}

/** Leaning front above the opening; its lower edge hangs a little lower in the middle and carries a lip. */
function front(out, tier) {
  const n = [2, 6, 10, 16][tier];
  const eave = (t) => EAVE - SAG * Math.sin(Math.PI * t);
  const outer = (t, y, d) => across(C, B, apex, t, y, d);
  const inner = (t, y) => across(innerC, innerB, innerApex, t, y);
  const back = FRONT.map((v) => -v);
  const lip = (t) => 0.55 * Math.min(1, 8 * t, 8 * (1 - t));
  for (let i = 0; i < n; i++) {
    const [s, t] = [i / n, (i + 1) / n];
    face(out, 'enamel', [outer(s, eave(s)), outer(t, eave(t)), apex], red, FRONT);
    face(out, 'interior', [inner(s, eave(s)), inner(t, eave(t)), innerApex], greyDeep, back);
    face(
      out,
      'interior',
      [outer(s, eave(s)), outer(t, eave(t)), inner(t, eave(t)), inner(s, eave(s))],
      grey,
      DOWN,
    );
    if (!tier) continue;
    const edge = (at, up) => outer(at, eave(at) + up, lip(at) + 0.04);
    face(out, 'enamel', [edge(s, 0), edge(t, 0), edge(t, 0.42), edge(s, 0.42)], redLip, FRONT);
    face(
      out,
      'enamel',
      [edge(s, 0.42), edge(t, 0.42), outer(t, eave(t) + 0.85), outer(s, eave(s) + 0.85)],
      red,
      UP,
    );
    face(
      out,
      'enamel',
      [outer(s, eave(s)), outer(t, eave(t)), edge(t, 0), edge(s, 0)],
      redLip,
      DOWN,
    );
  }
}

/** Paved ground under and just round the monument. */
function pad(out) {
  const ring = [
    [A[0] - 2, A[1] - 2],
    [C[0] - 2, C[1] + 6],
    [B[0] + 6, B[1] - 2],
  ];
  face(
    out,
    'paving',
    ring.map(([x, z]) => [x, 0.02, z]),
    plaza,
    UP,
  );
  for (const [i, [x, z]] of ring.entries()) {
    const [X, Z] = ring[(i + 1) % 3];
    const hint = [(x + X) / 2, 0, (z + Z) / 2];
    face(out, 'paving', [[x, FOOT, z], [X, FOOT, Z], [X, 0.02, Z], [x, 0.02, z]], plaza, hint);
  }
}

function draw(out, tier) {
  sideWalls(out);
  front(out, tier);
  pad(out);
  if (tier < 1) return;
  // White parapet of the stairs down to the gallery, a low bench and the glazed lift door.
  block(out, 'white', [-9, 7.6], [-3.6, -3.4], [0, 1], white);
  if (tier < 2) return;
  block(out, 'paving', [-6, 10.5], [-1.9, -1.3], [0, 0.4], plaza);
  block(out, 'white', [7.7, 9.6], [-3.9, -2.4], [0, 2.7], white);
  face(
    out,
    'white',
    [spot(7.9, -2.35, 0.1), spot(9.4, -2.35, 0.1), spot(9.4, -2.35, 2.45), spot(7.9, -2.35, 2.45)],
    pane,
    FRONT,
  );
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
