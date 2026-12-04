/** Low hibiscus-petal canopy on the east peninsula of Yinggui Lake. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_stainless_beadblasted', roughness: 0.58, metallic: 0.18 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.11 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  bamboo: {
    slot: 'trim',
    localRef: 'palette:#ae926d',
    name: 'warm curved soffits',
    roughness: 0.77,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#64848b',
    name: 'blue-green gallery glass',
    roughness: 0.27,
    metallic: 0.16,
  },
  garden: {
    slot: 'roof',
    localRef: 'palette:#77845b',
    name: 'planted low storage roof',
    roughness: 0.95,
    metallic: 0,
  },
};
const light = [0.73, 0.74, 0.71];
const plaster = [0.57, 0.57, 0.51];
const bronze = [0.51, 0.45, 0.34];
const paving = [0.53, 0.55, 0.51];
const hills = [0.37, 0.44, 0.28];
const silk = [
  [0.66, 0.69, 0.67],
  [0.68, 0.71, 0.69],
  [0.71, 0.73, 0.71],
  [0.73, 0.75, 0.72],
];
const glazings = [
  [0.26, 0.38, 0.4],
  [0.29, 0.43, 0.45],
  [0.31, 0.44, 0.45],
  [0.24, 0.36, 0.41],
];
const petals = [
  [0.04, 22, 0.27],
  [0.71, 32, 0.23],
  [1.49, 43, 0.31],
  [2.27, 35, 0.29],
  [3.16, 20, 0.24],
];

function face(out, slot, q, color) {
  quad(out, slot, q, normalFor(...q.slice(0, 3)), color);
}
function petalAt(a, t) {
  let spread = 0;
  for (const [theta, reach, width] of petals)
    spread += reach * Math.exp(-(1 - Math.cos(a - theta)) / (width * width));
  const x0 = (15.4 + (69 + spread - 15.4) * t) * Math.cos(a);
  const z0 = (11.5 + (42 + spread * 0.96 - 11.5) * t) * Math.sin(a);
  const fold = Math.sin(a * 2 - 0.4) * 2.5 * Math.sin(t * Math.PI);
  const y = 15 + 4.2 * Math.sin(t * Math.PI) - 4.1 * t - 0.103 * spread * t * t + fold;
  return [x0 + 2.6 * t, y, z0 + 2 * t];
}
function canopy(out, detail) {
  const count = { master: 96, district: 52, skyline: 24 }[detail];
  const bands =
    detail === 'master'
      ? [0, 0.15, 0.3, 0.46, 0.62, 0.77, 0.89, 1]
      : detail === 'district'
        ? [0, 0.25, 0.49, 0.72, 0.9, 1]
        : [0, 0.37, 0.67, 1];
  const shape = bands.map((t) =>
    Array.from({ length: count }, (_, i) => petalAt((-2 * Math.PI * i) / count, t)),
  );
  const soffit = (p, t) => [p[0], p[1] - 1.62 + 0.83 * t, p[2]];
  for (let j = 1; j < shape.length; j++) {
    const a = shape[j - 1],
      b = shape[j];
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      face(out, 'roof', [a[i], b[i], b[k], a[k]], silk[(i + Math.floor(j / 2)) % silk.length]);
      if (detail !== 'skyline')
        face(
          out,
          'bamboo',
          [
            soffit(a[i], bands[j - 1]),
            soffit(a[k], bands[j - 1]),
            soffit(b[k], bands[j]),
            soffit(b[i], bands[j]),
          ],
          bronze,
        );
    }
  }
  const perimeter = shape.at(-1);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(
      out,
      'edge',
      [soffit(perimeter[i], 1), soffit(perimeter[k], 1), perimeter[k], perimeter[i]],
      light,
    );
  }
}
function hall(out, detail) {
  const count = { master: 68, district: 34, skyline: 16 }[detail];
  const level = (y, scale) =>
    Array.from({ length: count }, (_, i) => {
      const a = (-2 * Math.PI * i) / count;
      const [x, , z] = petalAt(a, scale);
      return [x, y, z];
    });
  const terrace = level(2.11, 0.83);
  loft(out, 'foundation', [level(0, 0.82), terrace], paving, { cap: false });
  const court = radialRing(2.11, 15.2, 11.3, count);
  const courtBase = radialRing(0.15, 15.2, 11.3, count);
  loft(out, 'foundation', [courtBase, radialRing(0.26, 15.1, 11.2, count)], paving);
  const foot = level(2.16, 0.65),
    mid = level(6.08, 0.67);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    const a = (-2 * Math.PI * i) / count,
      b = (-2 * Math.PI * k) / count;
    const [x0, y0, z0] = petalAt(a, 0.68),
      [x1, y1, z1] = petalAt(b, 0.68);
    const hip = [x0, y0 - 0.69, z0],
      hipNext = [x1, y1 - 0.69, z1];
    face(out, 'foundation', [court[i], terrace[i], terrace[k], court[k]], paving);
    face(out, 'wall', [courtBase[k], courtBase[i], court[i], court[k]], plaster);
    const tone = glazings[i % glazings.length];
    face(out, 'glass', [foot[i], foot[k], mid[k], mid[i]], tone);
    face(out, 'glass', [mid[i], mid[k], hipNext, hip], glazings[(i + 2) % glazings.length]);
    if (detail === 'skyline') continue;
    const offset = (p, dy) => [p[0] * 1.004, p[1] + dy, p[2] * 1.004];
    face(
      out,
      'edge',
      [offset(mid[i], -0.18), offset(mid[k], -0.18), offset(mid[k], 0.15), offset(mid[i], 0.15)],
      light,
    );
  }
  const inner = radialRing(14.65, 15.1, 11.3, count);
  for (let i = 0; i < count; i++) {
    const k = (i + 1) % count;
    face(out, 'glass', [court[k], court[i], inner[i], inner[k]], glazings[i % glazings.length]);
  }
}

function plantedCourt(out, detail) {
  const arms = detail === 'skyline' ? 12 : 28;
  const c = [0, -51];
  loft(out, 'wall', [radialRing(0, 59, 24, arms, c), radialRing(5.4, 54, 22, arms, c)], plaster);
  loft(
    out,
    'garden',
    [radialRing(5.32, 54, 22, arms, c), radialRing(6.07, 50, 22.1, arms, c)],
    hills,
  );
  box(out, 'foundation', [-11.7, 0, -77], [13.2, 2.12, -38], paving);
}
function build(out, detail) {
  plantedCourt(out, detail);
  hall(out, detail);
  canopy(out, detail);
}
export const buildModel = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
