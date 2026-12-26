/** Torre 1º Congresso: 25 storeys of white wavy bands over the glazed base and its round columns. */
import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.31 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.5 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
};

const white = rgb('e6e5df');
const ledge = rgb('d6d3c8');
const underside = rgb('b5b2a8');
const roofTint = rgb('d3cfc1');
const officeGlass = rgb('6f828d');
const publicGlass = rgb('6a8084');
const recessGlass = rgb('2f3d41');
const pier = rgb('5f5a55');
const frame = rgb('39434a');
const mullion = rgb('a9b4b4');
const opening = rgb('2c3231');
const stone = rgb('8f8d86');

// ---- Tower ------------------------------------------------------------------------------------

const storeys = 25;
const firstBand = 13.1;
const height = 110;
const pitch = (height - firstBand) / storeys;
/** Half widths: band edge, solid corner, office glass, inner end of a band. */
const edge = 18.65;
const cornerEdge = 18.3;
const glassEdge = 17.2;
const inner = 16.8;
const cut = 1.6;
const wave = 0.55;

/** Band heights read from the street photograph; the storeys above it take the common value. */
function bandHeight(level) {
  if (level === storeys) return 0.9;
  if (level === 0) return 1.75;
  return level < 6 ? 2.15 : 1.85;
}

const sides = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

/** Points around the square plan, side by side, with the shallow wave of one band. */
function ring(level, half, detail, amplitude = 0) {
  const points = [];
  const steps = detail.steps;
  sides.forEach(([nx, nz], side) => {
    const phase = Math.PI + 0.55 * level + 2.1 * side;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const along = (2 * t - 1) * (half - cut);
      const out = half + amplitude * Math.sin(Math.PI * t) * Math.cos(phase);
      points.push([nx * out + nz * along, nz * out - nx * along]);
    }
    for (let j = 1; j <= detail.arc; j++) {
      const angle = (Math.PI / 2) * (j / (detail.arc + 1));
      const forward = half - cut + cut * Math.cos(angle);
      const right = half - cut + cut * Math.sin(angle);
      points.push([nx * forward + nz * right, nz * forward - nx * right]);
    }
  });
  return points;
}

const at = ([x, z], y) => [x, y, z];

function band(out, level, detail) {
  const y0 = level === storeys ? height - bandHeight(level) : firstBand + pitch * level;
  const y1 = y0 + bandHeight(level);
  const rim = ring(level, edge, detail, detail.steps > 1 ? wave : 0);
  const core = ring(level, inner, detail);
  loft(out, 'concrete', [rim.map((p) => at(p, y0)), rim.map((p) => at(p, y1))], white, {
    cap: false,
  });
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    const top = [rim[i], rim[j], core[j], core[i]].map((p) => at(p, y1));
    quad(out, 'concrete', top, [0, 1, 0], ledge);
    if (detail.far) continue;
    const low = [rim[j], rim[i], core[i], core[j]].map((p) => at(p, y0));
    quad(out, 'concrete', low, [0, -1, 0], underside);
  }
}

/** A flat panel on one side of the tower, `half` meters from the axis. */
function sidePanel(out, slot, [nx, nz], half, a0, a1, y0, y1, color) {
  const point = (a, y) => [nx * half + nz * a, y, nz * half - nx * a];
  const points = [point(a0, y0), point(a1, y0), point(a1, y1), point(a0, y1)];
  quad(out, slot, points, [nx, 0, nz], color);
}

const pierCenters = [-13, -7.8, -2.6, 2.6, 7.8, 13];

function shaft(out, detail) {
  const y0 = firstBand + 0.1;
  const y1 = height - 0.5;
  const plan = (y) => chamferedRectangle(0, y, 0, 2 * glassEdge, 2 * glassEdge, 0.1);
  loft(out, 'glass', [plan(y0), plan(y1)], officeGlass, { cap: false });
  quad(
    out,
    'roof',
    [
      [-inner - 0.1, y1, inner + 0.1],
      [inner + 0.1, y1, inner + 0.1],
      [inner + 0.1, y1, -inner - 0.1],
      [-inner - 0.1, y1, -inner - 0.1],
    ],
    [0, 1, 0],
    roofTint,
  );
  if (detail.far) return;
  const rim = ring(storeys, inner, detail);
  for (let i = 0; i < rim.length; i++) {
    const [a, b] = [rim[(i + 1) % rim.length], rim[i]];
    const points = [at(a, y1), at(b, y1), at(b, height), at(a, height)];
    quad(out, 'concrete', points, normalFor(...points), ledge);
  }
  for (const side of sides) {
    for (const a of pierCenters)
      sidePanel(out, 'trim', side, glassEdge + 0.07, a - 0.6, a + 0.6, y0, y1, pier);
    // The corner is solid between the bands: one splayed face with a short return on each side.
    const [nx, nz] = side;
    const turn = ([forward, right]) => [nx * forward + nz * right, nz * forward - nx * right];
    const corner = [
      [glassEdge - 0.1, 16.6],
      [cornerEdge, 16.6],
      [16.6, cornerEdge],
      [16.6, glassEdge - 0.1],
    ].map(turn);
    for (let i = 1; i < corner.length; i++) {
      const [a, b] = [corner[i - 1], corner[i]];
      const points = [at(a, y0), at(b, y0), at(b, y1), at(a, y1)];
      quad(out, 'trim', points, normalFor(...points), pier);
    }
    if (!detail.panes) continue;
    for (const center of [-10.4, -5.2, 0, 5.2, 10.4]) {
      for (const offset of [-1, 0, 1])
        sidePanel(
          out,
          'trim',
          side,
          glassEdge + 0.04,
          center + offset - 0.045,
          center + offset + 0.045,
          y0,
          y1,
          frame,
        );
    }
  }
}

// ---- Base -------------------------------------------------------------------------------------

const deckTop = 12.2;
const footing = -1.7;
/** The base outline from the solid west wall round the recessed front to the tip of the wing. */
const plan = {
  northWest: [19.85, -17.15],
  northEnd: [19.85, -9.4],
  northReturn: [14.2, -9.4],
  bend: [12.5, 9.75],
  kink: [-3.4, 13.1],
  tip: [-22.35, 24.4],
  southWest: [-22.35, -17.15],
};

const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A vertical panel from `a` to `b`, moved `proud` meters outward; the outside lies to the left. */
function wall(out, slot, a, b, y0, y1, color, proud = 0) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const normal = [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
  const move = (p) => [p[0] + normal[0] * proud, p[1] + normal[1] * proud];
  const [p, q] = [move(a), move(b)];
  const points = [at(p, y0), at(q, y0), at(q, y1), at(p, y1)];
  quad(out, slot, points, normalFor(...points), color);
}

/** Glass with its stone foot, dark frame, transoms and posts. */
function glazing(out, a, b, sill, transoms, detail) {
  wall(out, 'base', a, b, footing, sill, stone, 0.05);
  wall(out, 'glass', a, b, sill, deckTop, publicGlass);
  if (detail.far) return;
  wall(out, 'trim', a, b, sill, sill + 0.3, frame, 0.09);
  wall(out, 'trim', a, b, deckTop - 0.35, deckTop, frame, 0.09);
  for (const y of transoms) wall(out, 'trim', a, b, y, y + 0.14, mullion, 0.06);
  if (!detail.posts) return;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const count = Math.round(length / detail.posts);
  for (let i = 1; i < count; i++) {
    const half = 0.045 / length;
    const p = between(a, b, i / count - half);
    const q = between(a, b, i / count + half);
    wall(out, 'trim', p, q, sill + 0.3, deckTop - 0.35, mullion, 0.12);
  }
}

function base(out, detail) {
  const { northWest, northEnd, northReturn, bend, kink, tip, southWest } = plan;
  // Traversed with the outside on the left hand: tip, kink, bend, then round the north end.
  glazing(out, tip, kink, 3.2, [7.7], detail);
  glazing(out, kink, bend, 0.12, [4, 8.1], detail);
  glazing(out, bend, northReturn, 0.12, [4, 8.1], detail);
  wall(out, 'concrete', northReturn, northEnd, footing, deckTop, white);
  glazing(out, northEnd, northWest, 4, [8.1], detail);
  wall(out, 'concrete', northWest, southWest, footing, deckTop, white);
  glazing(out, southWest, tip, 3.2, [7.7], detail);

  const roof = [
    [southWest, tip, kink, [kink[0], southWest[1]]],
    [[kink[0], southWest[1]], kink, bend, [bend[0], southWest[1]]],
    [[bend[0], southWest[1]], bend, northReturn, [northReturn[0], southWest[1]]],
    [[northReturn[0], southWest[1]], northReturn, northEnd, northWest],
  ];
  for (const points of roof)
    quad(
      out,
      'roof',
      points.map((p) => at(p, deckTop)),
      [0, 1, 0],
      roofTint,
    );

  // Dark neck between the roof of the base and the slab that carries the tower.
  const neck = [
    [-17.1, 17.1],
    [-10.4, 16.95],
    [-3.45, 12.8],
    [12.25, 9.5],
    [13.95, -9.65],
    [17.1, -9.65],
    [17.1, -15.9],
    [-17.1, -15.9],
  ];
  for (let i = 0; i < neck.length; i++)
    wall(out, 'glass', neck[i], neck[(i + 1) % neck.length], deckTop - 0.02, firstBand, recessGlass);
  // The underside ends where the underside of the first band begins.
  out.addConvexPolygon(
    'concrete',
    'palette:#ffffff',
    ring(0, inner, { ...detail, steps: 1 })
      .toReversed()
      .map((p) => at(p, firstBand)),
    [0, -1, 0],
    ([x, , z]) => [x, z],
    underside,
  );

  for (const [x, z] of [
    [15.35, 15.32],
    [15.35, 7.66],
    [15.35, 0],
    [15.35, -7.66],
    [7.66, 15.32],
    [0, 15.32],
  ])
    tube(out, 'concrete', [x, footing, z], [x, firstBand + 0.05, z], 0.7, white, detail.columns);

  // Garage mouth in the stone foot of the north end.
  wall(out, 'trim', [19.85, -10.2], [19.85, -16.3], footing, 3.3, opening, 0.12);
  if (detail.far) return;
  // Entrance doors under a flat canopy, in the bend that faces the avenue.
  const door = (t) => between(kink, bend, t);
  wall(out, 'trim', door(0.12), door(0.46), 0.05, 2.75, opening, 0.17);
  wall(out, 'trim', door(0.11), door(0.47), 2.75, 3.05, mullion, 0.26);
  if (!detail.panes) return;
  for (let i = 0; i <= 5; i++) {
    const t = 0.12 + (0.34 * i) / 5;
    wall(out, 'trim', door(t - 0.003), door(t + 0.003), 0.05, 2.75, mullion, 0.22);
  }
}

function build(out, detail) {
  base(out, detail);
  shaft(out, detail);
  for (let level = 0; level <= storeys; level++) band(out, level, detail);
}

export const buildSkyline = (out) => build(out, { steps: 1, arc: 0, columns: 3, far: true });
export const buildDistrict = (out) => build(out, { steps: 2, arc: 0, columns: 8 });
export const buildStreet = (out) =>
  build(out, { steps: 6, arc: 1, columns: 12, posts: 2.3, panes: true });
export const buildCloseup = (out) =>
  build(out, { steps: 10, arc: 2, columns: 20, posts: 1.15, panes: true });

