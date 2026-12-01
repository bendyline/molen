/** Low glazed Luzhniki arena below a twisting gold and silver roof. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.78, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.48, metallic: 0.17 },
  silver: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.28 },
  gold: {
    slot: 'roof',
    localRef: 'palette:#cfaa59',
    name: 'warm standing-seam ribbon',
    roughness: 0.43,
    metallic: 0.4,
  },
  underside: {
    slot: 'wall',
    localRef: 'palette:#9d8050',
    name: 'muted warm eave soffit',
    roughness: 0.68,
    metallic: 0.13,
  },
  glazing: {
    slot: 'window',
    localRef: 'palette:#809da8',
    name: 'glazed arena exterior',
    roughness: 0.24,
    metallic: 0.21,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.62],
    doubleSided: true,
  },
};
const gold = [0.76, 0.59, 0.27];
const silver = [0.61, 0.66, 0.65];
const goldShadow = [0.44, 0.32, 0.16];
const gray = [0.51, 0.51, 0.48];
const grayDark = [0.31, 0.33, 0.32];
const glass = [
  [0.32, 0.45, 0.48],
  [0.36, 0.49, 0.53],
  [0.39, 0.52, 0.53],
];
const crest = [19.8, 28.1, 38.9, 34.3, 22.1, 18.2, 28.7, 32.8, 26.4, 19.8];

function interpolated(list, t) {
  const u = t * (list.length - 1);
  const i = Math.floor(u);
  const f = u - i;
  const a = list[i],
    b = list[Math.min(i + 1, list.length - 1)];
  const m0 = (b - list[Math.max(0, i - 1)]) / 2;
  const m1 = (list[Math.min(list.length - 1, i + 2)] - a) / 2;
  return ((2 * (a - b) + m0 + m1) * f + (3 * (b - a) - 2 * m0 - m1)) * f * f + m0 * f + a;
}

function roofPoint(t, v) {
  const x = (t - 0.5) * 113;
  const z = -46 + 94 * v + Math.sin(t * Math.PI) * 5 * v * v;
  const wave = interpolated(crest, t) - 23.4;
  const y =
    23.4 +
    wave * (0.13 + 0.87 * Math.pow(v, 2.5)) +
    3.6 * Math.sin(v * Math.PI) +
    1.15 * Math.sin(t * 2 * Math.PI) * Math.sin(v * Math.PI);
  return [x, y, z];
}

function surface(out, slot, p, color, reverse = false) {
  const ordered = reverse ? [...p].reverse() : p;
  quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}

function ribbon(out, detail) {
  const sections = { master: 68, district: 34, skyline: 17 }[detail];
  const cross = { master: 10, district: 6, skyline: 4 }[detail];
  const drop = ([x, y, z]) => [x, y - 1.94, z];
  for (let i = 0; i < sections; i++) {
    const a = i / sections,
      b = (i + 1) / sections;
    for (let j = 0; j < cross; j++) {
      const v = j / cross,
        w = (j + 1) / cross;
      const strip = [roofPoint(a, v), roofPoint(a, w), roofPoint(b, w), roofPoint(b, v)];
      const isGold = j >= cross - 2 || tintedSide(a, j, cross);
      surface(out, isGold ? 'gold' : 'silver', strip, isGold ? gold : silver);
      if (j >= cross - 2) surface(out, 'underside', strip.map(drop), goldShadow, true);
    }
    const p = roofPoint(a, 1),
      q = roofPoint(b, 1);
    const behind = (point) => [point[0], point[1] - 2.65, point[2] - 1.15];
    surface(out, 'gold', [behind(p), behind(q), q, p], gold);
    if (detail === 'master') {
      const upper = p.map((v, n) => (n === 1 ? v + 0.034 : v));
      const end = roofPoint(a, 0.81).map((v, n) => (n === 1 ? v + 0.034 : v));
      surface(
        out,
        'gold',
        [end, upper, [upper[0] + 0.041, upper[1], upper[2]], [end[0] + 0.041, end[1], end[2]]],
        [0.67, 0.49, 0.2],
      );
    }
  }
  for (const t of [0, 1]) {
    const p = roofPoint(t, 0),
      q = roofPoint(t, 1);
    surface(out, 'silver', [drop(p), drop(q), q, p], silver, t === 0);
  }
}

function tintedSide(t, j, count) {
  return t > 0.69 && j > count * 0.49;
}

function court(out, detail) {
  box(out, 'base', [-57.1, 0, -47], [57.2, 0.45, 49], gray);
  box(out, 'panel', [-53.1, 0.45, -43.4], [53.1, 14.4, 28], grayDark);
  box(out, 'panel', [-52.8, 14.35, -43.3], [52.8, 19.9, 20], gray);
  box(out, 'panel', [-53.9, 0.45, 29.4], [53.9, 2.5, 42.5], grayDark);
  const count = { master: 56, district: 25, skyline: 15 }[detail];
  const rows = detail === 'master' ? 6 : detail === 'district' ? 4 : 2;
  const wall = (t, h) => {
    const [x, y, z] = roofPoint(t, 0.94);
    return [x, 0.55 + h * (y - 2.63), z - 0.7];
  };
  for (let i = 0; i < count; i++) {
    const t = i / count,
      u = (i + 1) / count;
    for (let j = 0; j < rows; j++) {
      const lo = j / rows,
        hi = (j + 1) / rows;
      const p = wall(t, lo),
        q = wall(u, lo),
        r = wall(u, hi),
        s = wall(t, hi);
      surface(out, 'glazing', [p, q, r, s], glass[(i + 2 * j) % glass.length]);
      const edge = ([x, y, z]) => [x, y, z + 0.066];
      const cap = ([x, y, z]) => [x, y + 0.065, z + 0.066];
      surface(out, 'trim', [edge(p), edge(q), cap(q), cap(p)], silver);
    }
    if (detail === 'skyline') continue;
    const p = wall(t, 0),
      q = wall(t, 1);
    const fixed = ([x, y, z]) => [x + 0.081, y, z + 0.11];
    surface(
      out,
      'trim',
      [[p[0], p[1], p[2] + 0.11], fixed(p), fixed(q), [q[0], q[1], q[2] + 0.11]],
      silver,
    );
  }
  for (const sign of [-1, 1]) {
    const x = sign * 54.3;
    box(out, 'glazing', [x - 0.04, 0.54, -43.7], [x + 0.05, 21.6, 32.8], glass[0]);
    if (detail === 'skyline') continue;
    for (let z = -42; z <= 31; z += 4)
      box(out, 'trim', [x - 0.09, 0.53, z], [x + 0.11, 21.62, z + 0.065], silver);
  }
  if (detail === 'skyline') return;
  for (let i = 0; i < 4; i++) {
    const x = -5 + i * 5.1;
    box(out, 'base', [x, 0.46, 48], [x + 4.24, 1.02, 52.4], gray);
  }
}

function palace(out, detail) {
  court(out, detail);
  ribbon(out, detail);
}
export const buildModel = (out) => palace(out, 'master');
export const buildDistrict = (out) => palace(out, 'district');
export const buildSkyline = (out) => palace(out, 'skyline');
