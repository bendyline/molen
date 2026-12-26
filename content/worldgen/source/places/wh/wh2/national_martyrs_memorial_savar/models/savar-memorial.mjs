/** Savar's seven nested V-shaped concrete walls behind one front line, on a two-step brick terrace. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { prism, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.91, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
};

/** Published 150 ft, taken from the brick terrace at the feet of the walls to the top of the metal point. */
export const heightMeters = 45.72;
/** The terrace stands this far above the paved court (model zero). */
export const terraceY = 1.4;
export const foundationDepthMeters = 6;

const ref = 'palette:#ffffff';
const weathered = [0.485, 0.462, 0.42];
const inner = [0.43, 0.41, 0.375];
const rake = [0.63, 0.605, 0.55];
const paving = [0.45, 0.165, 0.118];
const riser = [0.36, 0.115, 0.08];
const iron = [0.06, 0.06, 0.062];
const tint = (color, k) => color.map((c) => c * k);

// Fitted to four open photographs (aerial, front, two sides) with OSM way 174845812 as the scale: all
// fourteen feet stand on the mapped front edge, every fold is a vertical line on the axis, and feet, folds
// and heights step evenly from the narrow, tall front wall to the wide, low rear one.
const frontLine = 14.97;
const wallCount = 7;
const step = (a, b, i) => a + ((b - a) * i) / (wallCount - 1);
export const walls = Array.from({ length: wallCount }, (_, i) => ({
  half: step(3.64, 28.36, i),
  fold: step(9.21, -15.42, i),
  height: step(44.2, 5.9, i),
}));
/** Width of a wall's cut front edge, measured along the front line. */
const edgeWidth = 1.15;
const lift = 3.2;

function face(out, slot, points, outward, color) {
  let n = normalFor(...points.slice(0, 3));
  if (n[0] * outward[0] + n[1] * outward[1] + n[2] * outward[2] < 0) {
    points = points.toReversed();
    n = n.map((v) => -v);
  }
  if (points.length === 4) quad(out, slot, points, n, color);
  else out.addTriangle(slot, ref, points, n, [[0, 0], [1, 0], [0.5, 1]], color);
}

/** One side of a V: a vertical triangle from the fold to the foot, in pours about 3.2 m high. */
function wing(out, side, half, fold, top, normal, color, base, index) {
  const at = (t, y) => [side * half * t, y, fold + (frontLine - fold) * t];
  const reach = (y) => 1 - (y - terraceY) / (top - terraceY);
  face(out, 'concrete', [at(0, base), at(1, base), at(1, terraceY), at(0, terraceY)], normal, color);
  const rows = Math.max(1, Math.round((top - terraceY) / lift));
  for (let j = 0; j < rows; j++) {
    const lo = terraceY + ((top - terraceY) * j) / rows;
    const hi = terraceY + ((top - terraceY) * (j + 1)) / rows;
    const points = [at(0, lo), at(reach(lo), lo), at(reach(hi), hi), at(0, hi)];
    if (j === rows - 1) points.splice(2, 1);
    face(out, 'concrete', points, normal, tint(color, 0.93 + ((j * 5 + index * 3) % 7) * 0.02));
  }
}

function wall(out, { half, fold, height }, index) {
  const top = terraceY + height;
  const share = (half - edgeWidth) / half;
  const innerFold = frontLine - (frontLine - fold) * share;
  const innerTop = terraceY + height * share;
  // Only the rear wall shows below the terrace; the others end just under the paving.
  const base = index === wallCount - 1 ? -foundationDepthMeters : terraceY - 0.3;
  for (const side of [-1, 1]) {
    wing(out, side, half, fold, top, [side, 0, -1], weathered, base, index);
    wing(out, side, half - edgeWidth, innerFold, innerTop, [-side, 0, 1], inner, terraceY - 0.3, index + 2);
    // The sloping front edge between the two faces, down to its foot in the paving.
    const foot = (x, y) => [side * x, y, frontLine];
    face(
      out,
      'concrete',
      [[0, top, fold], foot(half, terraceY), foot(half - edgeWidth, terraceY), [0, innerTop, innerFold]],
      [0, 0.2, 1],
      rake,
    );
    face(
      out,
      'concrete',
      [foot(half, terraceY - 0.3), foot(half - edgeWidth, terraceY - 0.3), foot(half - edgeWidth, terraceY), foot(half, terraceY)],
      [0, 0, 1],
      rake,
    );
  }
}

/** Dark metal point on a crest. */
function point(out, { fold, height }, rise, half) {
  const y = terraceY + height - 0.9;
  const z = fold + 0.16;
  const ring = [[-half, z - half], [half, z - half], [half, z + half], [-half, z + half]];
  ring.forEach(([x, v], i) => {
    const [u, w] = ring[(i + 1) % 4];
    face(out, 'metal', [[x, y, v], [u, y, w], [0, terraceY + height + rise, z]], [x + u, 0.2, v + w - 2 * z], iron);
  });
}

/** Horizontal concrete slab and brick wedge inside the front wall, both seen from the approach. */
function threshold(out) {
  const { half, fold, height } = walls[0];
  const share = (half - edgeWidth) / half;
  const inside = frontLine - (frontLine - fold) * share;
  const level = (h) => {
    const t = 1 - h / (height * share);
    return [(half - edgeWidth) * t, inside + (frontLine - inside) * t];
  };
  const [x, z] = level(13.9);
  const slab = [[-x, z + 0.25], [x, z + 0.25], [0, inside]];
  prism(out, 'concrete', slab.toReversed(), terraceY + 13.1, terraceY + 13.9, rake);
  const w = half - edgeWidth;
  const [y0, y1, y2] = [terraceY - 0.1, terraceY + 0.7, terraceY + 1.9];
  const front = frontLine - 0.35;
  const [l, r, apex] = [[-w, y1, front], [w, y1, front], [0, y2, inside]];
  face(out, 'brick', [l, r, apex], [0, 1, 0.2], paving);
  face(out, 'brick', [[-w, y0, front], [w, y0, front], r, l], [0, 0, 1], riser);
}

const upper = (d) => [
  [0, -14.9],
  [27.8 + 1.1 * d, 15],
  [12.9 + 0.4 * d, 28 + d],
  [-12.9 - 0.4 * d, 28 + d],
  [-27.8 - 1.1 * d, 15],
];
// The lower tier: 45 degree sides that meet the ends of the rear wall, and a straight front to the pool court.
const tier = [[29.5, 13.4], [29.5, 15], [8.3, 36.2], [-8.3, 36.2], [-29.5, 15], [-29.5, 13.4]];
const tierY = 0.6;

function terrace(out) {
  const steps = 4;
  for (let i = 0; i < steps; i++) {
    const y = terraceY - ((terraceY - tierY) * i) / steps;
    // Each tread is a full slab under the next one; the lowest stands on the tier floor.
    prism(out, 'brick', upper(i * 0.38), tierY - 0.05 - i * 0.01, y, i ? tint(riser, 1.12) : paving);
  }
  prism(out, 'brick', tier, -foundationDepthMeters, tierY, tint(paving, 0.94));
}

/** Low brick wall round the lower tier, open where the two side flights go down to the court. */
function parapet(out) {
  const [top, width] = [terraceY - 0.05, 0.6];
  const run = (a, b) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    const n = [dz / l, 0, -dx / l]; // points out of the terrace for a run in the tier's own order
    const sign = n[0] * (a[0] + b[0]) + n[2] * (a[1] + b[1] - 30) > 0 ? 1 : -1;
    const o = [n[0] * sign, 0, n[2] * sign];
    const p = ([x, z], y, d) => [x + o[0] * d, y, z + o[2] * d];
    const [u, v] = [0, -width];
    face(out, 'brick', [p(a, tierY, u), p(b, tierY, u), p(b, top, u), p(a, top, u)], o, riser);
    face(out, 'brick', [p(a, tierY, v), p(b, tierY, v), p(b, top, v), p(a, top, v)], [-o[0], 0, -o[2]], riser);
    face(out, 'brick', [p(a, top, u), p(b, top, u), p(b, top, v), p(a, top, v)], [0, 1, 0], paving);
    for (const [q, s] of [[a, -1], [b, 1]])
      face(out, 'brick', [p(q, tierY, u), p(q, tierY, v), p(q, top, v), p(q, top, u)], [(s * dx) / l, 0, (s * dz) / l], riser);
  };
  for (const side of [-1, 1]) {
    const m = ([x, z]) => [side * x, z];
    run(m([29.5, 13.4]), m([29.5, 15]));
    run(m([29.5, 15]), m([19.7, 24.8]));
    run(m([15.3, 29.2]), m([8.3, 36.2]));
    // Side flight: three risers from the tier floor to the court.
    for (let i = 0; i < 3; i++) {
      const [near, far] = [i * 0.36, (i + 1) * 0.36];
      const y = tierY - (tierY * (i + 1)) / 4;
      const plan = [[19.7 + near, 24.8 + near], [19.7 + far, 24.8 + far], [15.3 + far, 29.2 + far], [15.3 + near, 29.2 + near]].map(m);
      prism(out, 'brick', side > 0 ? plan : plan.toReversed(), -foundationDepthMeters + 0.1 + 0.1 * i, y, tint(riser, 1.12));
    }
  }
  run([-8.3, 36.2], [8.3, 36.2]);
}

export function buildMemorial(out) {
  terrace(out);
  parapet(out);
  walls.forEach((entry, index) => wall(out, entry, index));
  threshold(out);
  point(out, walls[0], heightMeters - walls[0].height, 0.2);
  point(out, walls[1], 0.7, 0.15);
}

// The complete geometry is already below the skyline ceiling. Keep all seven folded pairs.
export function buildSkyline(out) {
  buildMemorial(out);
}
