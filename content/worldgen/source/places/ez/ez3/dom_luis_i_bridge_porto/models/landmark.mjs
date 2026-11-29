import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.32 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.53, metallic: 0.37 },
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  verge: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
};
const steel = rgb('87969a');
const rib = rgb('8a989b');
const cool = rgb('5d7378');
const dark = rgb('566064');
const granite = rgb('a2957f');
const graniteCap = rgb('b5a68b');
const asphalt = rgb('6d6d68');

const [lower, upper] = controls.bridge.decks;

function deckFrame(route) {
  const [[x, z], [u, v]] = route.path;
  const dx = u - x,
    dz = v - z;
  const length = Math.hypot(dx, dz);
  const height = (t) => route.grade[0][1] + (route.grade[1][1] - route.grade[0][1]) * t;
  const at = (t, d = 0, y = height(t)) => [
    x + dx * t - (dz * d) / length,
    y,
    z + dz * t + (dx * d) / length,
  ];
  return { length, at, height };
}
const F = deckFrame(lower),
  U = deckFrame(upper);

function slab(out, f, width, thickness, elevated) {
  const w = width / 2;
  const low = (end, d) => f.at(end, d, f.height(end) - thickness);
  const a = f.at(0, -w),
    b = f.at(0, w),
    c = f.at(1, w),
    d = f.at(1, -w);
  quad4(out, 'deck', a, b, c, d, asphalt);
  quad4(out, 'iron', a, d, low(1, -w), low(0, -w), elevated ? steel : cool);
  quad4(out, 'iron', c, b, low(0, w), low(1, w), elevated ? steel : cool);
  quad4(out, 'deck', low(0, w), low(0, -w), low(1, -w), low(1, w), dark);
  for (const end of [0, 1]) {
    const t = end === 0 ? 1 : -1;
    quad4(
      out,
      'iron',
      f.at(end, t * w),
      f.at(end, -t * w),
      low(end, -t * w),
      low(end, t * w),
      dark,
    );
  }
}

function barriers(out, f, width, lod, lowerDeck) {
  const bays = lowerDeck ? [0, 8, 34, 72][lod] : [0, 11, 68, 118][lod];
  for (const side of [-1, 1]) {
    const edge = side * (width / 2 - 0.16);
    const height = lowerDeck ? 1.04 : 0.98;
    const rail = (t, y) => f.at(t, edge, f.height(t) + y);
    for (const h of lod < 2 ? [height] : [0.15, 0.53, height])
      beam(out, 'iron', rail(0, h), rail(1, h), 0.095, 0.087, steel);
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      beam(out, 'iron', rail(t, 0.045), rail(t, height), 0.09, 0.09, cool);
      if (lod >= 2 && lowerDeck && i < bays) {
        const next = (i + 1) / bays;
        const middle = (t + next) / 2;
        beam(out, 'iron', rail(t, 0.2), rail(middle, 0.77), 0.038, 0.042, steel);
        beam(out, 'iron', rail(middle, 0.77), rail(next, 0.2), 0.038, 0.042, steel);
      }
    }
    if (lod > 0) {
      const inner = side * (width / 2 - (lowerDeck ? 1.37 : 2.02));
      const curb = (t, d) => f.at(t, d, f.height(t) + 0.049);
      const outer = side * (width / 2);
      const left = Math.min(inner, outer),
        right = Math.max(inner, outer);
      quad4(out, 'verge', curb(0, left), curb(0, right), curb(1, right), curb(1, left), graniteCap);
    }
  }
}

function upperTruss(out, lod) {
  const count = [0, 18, 44, 69][lod];
  const deckY = (t) => U.height(t) - upper.thickness;
  const bottom = (t) => deckY(t) - 2.66;
  for (const d of [-4.73, 4.73]) {
    beam(out, 'iron', U.at(0, d, bottom(0)), U.at(1, d, bottom(1)), 0.35, 0.39, steel);
    if (!lod) continue;
    for (let i = 0; i < count; i++) {
      const a = i / count,
        b = (i + 1) / count;
      beam(out, 'iron', U.at(a, d, bottom(a)), U.at(b, d, deckY(b)), 0.19, 0.22, steel);
      if (lod >= 2)
        beam(out, 'iron', U.at(a, d, deckY(a)), U.at(b, d, bottom(b)), 0.15, 0.14, cool);
      if (lod > 1 && i % 2 === 0)
        beam(out, 'iron', U.at(a, -4.7, bottom(a)), U.at(a, 4.7, bottom(a)), 0.23, 0.18, steel);
    }
  }
}

const { start, end, rise } = controls.bridge.arch;
const station = (u) => start + (end - start) * u;
const height = (u) => F.height(station(u)) + 0.74 + 4 * rise * u * (1 - u);
const depth = (u) => 5.1 + 3.7 * (2 * u - 1) * (2 * u - 1);
const separation = (u) => 4.01 + 2.75 * (2 * u - 1) * (2 * u - 1);
const chord = (t, side, top) =>
  F.at(station(t), side * separation(t), height(t) + (top ? depth(t) : 0));

function arch(out, lod) {
  const n = [7, 12, 27, 45][lod];
  for (const side of [-1, 1]) {
    const lowerChord = Array.from({ length: n + 1 }, (_, i) => chord(i / n, side, false));
    const upperChord = Array.from({ length: n + 1 }, (_, i) => chord(i / n, side, true));
    beamPath(out, 'iron', lowerChord, 0.59, 0.88, rib);
    beamPath(out, 'iron', upperChord, 0.59, 0.62, steel);
    if (lod > 0) {
      for (let i = 1; i <= n; i++) {
        beam(out, 'iron', lowerChord[i - 1], upperChord[i], 0.23, 0.27, steel);
        beam(out, 'iron', upperChord[i - 1], lowerChord[i], 0.23, 0.24, cool);
        if (lod >= 2 && i < n) beam(out, 'iron', lowerChord[i], upperChord[i], 0.14, 0.18, rib);
      }
    }
    const hangers =
      lod === 0
        ? [0.3, 0.67]
        : lod === 1
          ? [0.17, 0.39, 0.62, 0.83]
          : [0.16, 0.32, 0.5, 0.67, 0.83];
    for (const u of hangers) {
      const point = chord(u, side, false);
      const t = station(u);
      const d = side * 3.79;
      const foot = F.at(t, d, F.height(t) - 0.47);
      beam(out, 'iron', foot, point, 0.3, 0.34, steel);
      if (lod >= 1) {
        const other = F.at(t + 0.015, d, F.height(t) - 0.47);
        const head = chord(Math.min(0.96, u + 0.015), side, false);
        beam(out, 'iron', other, head, 0.18, 0.2, steel);
        for (let i = 0; i < 5; i++) {
          const q = i / 5,
            r = (i + 1) / 5;
          const blend = (A, B, v) => A.map((x, j) => x + (B[j] - x) * v);
          beam(out, 'iron', blend(foot, point, q), blend(other, head, r), 0.11, 0.14, cool);
          if (lod >= 2)
            beam(out, 'iron', blend(other, head, q), blend(foot, point, r), 0.1, 0.12, cool);
        }
      }
    }
  }
  if (lod >= 1) {
    for (let i = 1; i < n; i += lod === 1 ? 2 : 1) {
      const u = i / n,
        v = (i + 1) / n;
      beam(out, 'iron', chord(u, -1, false), chord(u, 1, false), 0.24, 0.26, steel);
      if (lod >= 2) beam(out, 'iron', chord(u, -1, false), chord(v, 1, false), 0.2, 0.22, cool);
    }
  }
}

function upperSupports(out, lod) {
  const u0 = upper.path[0],
    u1 = upper.path[1];
  const dt = (x, z) =>
    ((x - u0[0]) * (u1[0] - u0[0]) + (z - u0[1]) * (u1[1] - u0[1])) / (U.length * U.length);
  const north = [0.25, 27.9, 2.26];
  const ring = [
    U.at(0.25 - 2.75 / U.length, -4.89),
    U.at(0.25 + 2.75 / U.length, -4.89),
    U.at(0.25 + 2.75 / U.length, 4.89),
    U.at(0.25 - 2.75 / U.length, 4.89),
  ].map(([x, , z]) => [x, z]);
  extrude(withFootprintCaps(out), 'stone', ring, 22.8, north[1], granite);
  const array = [north, [0.886, 27.4, 2.35]];
  for (const [t, base, half] of array) {
    const high = U.height(t) - 3.5;
    const ribs = lod === 0 ? [0] : [-half, half];
    for (const d of [-4.15, 4.15]) {
      const point = (s, y) => U.at(t + s / U.length, d, y);
      for (const dx of ribs)
        beam(
          out,
          'iron',
          point(dx, base),
          point(dx * 0.72, high),
          lod === 0 ? 0.77 : 0.47,
          0.45,
          steel,
        );
      if (!lod) continue;
      const n = [0, 4, 6, 8][lod];
      for (let k = 0; k < n; k++) {
        const y = base + ((high - base) * k) / n;
        const next = base + ((high - base) * (k + 1)) / n;
        const width = half * (1 - (0.28 * k) / n);
        beam(out, 'iron', point(-width, y), point(width, next), 0.16, 0.16, cool);
        if (lod >= 2) beam(out, 'iron', point(width, y), point(-width, next), 0.15, 0.16, cool);
      }
    }
    if (lod > 0)
      for (const y of [base + (high - base) * 0.44, high - 0.5])
        beam(out, 'iron', U.at(t, -4.15, y), U.at(t, 4.15, y), 0.27, 0.3, steel);
  }
  for (const t of [0.19, 0.49, 0.79]) {
    for (const side of [-1, 1]) {
      const base = chord(t, side, true);
      const support = dt(base[0], base[2]);
      const high = U.at(support, side * 4.15, U.height(support) - 3.45);
      beam(out, 'iron', base, high, 0.42, 0.46, steel);
      if (lod > 0) {
        const other = chord(t + 0.025, side, true);
        const tip = U.at(support + 0.009, side * 4.15, U.height(support + 0.009) - 3.45);
        beam(out, 'iron', other, tip, 0.34, 0.39, steel);
        beam(out, 'iron', base, tip, 0.189, 0.21, cool);
        if (lod > 1) beam(out, 'iron', other, high, 0.17, 0.18, cool);
      }
    }
  }
}

function electrification(out, lod) {
  if (lod < 2) return;
  for (const d of [-2.23, -0.795, 0.795, 2.23])
    beam(
      out,
      'steel',
      U.at(0, d, U.height(0) + 0.047),
      U.at(1, d, U.height(1) + 0.047),
      0.065,
      0.069,
      dark,
    );
  const intervals = lod === 2 ? 12 : 19;
  const base = (t, d, h) => U.at(t, d, U.height(t) + h);
  for (let i = 1; i < intervals; i++) {
    const t = i / intervals;
    const side = i % 2 === 0 ? 1 : -1;
    beam(out, 'iron', base(t, side * 3.42, 0), base(t, side * 3.42, 5.55), 0.175, 0.18, steel);
    beam(out, 'iron', base(t, side * 3.42, 5.49), base(t, side * 0.68, 5.31), 0.09, 0.1, cool);
    if (lod === 3)
      beam(out, 'iron', base(t, side * 3.42, 5.13), base(t, side * 1.16, 5.4), 0.069, 0.071, cool);
  }
  for (const d of [-1.51, 1.51])
    beam(out, 'iron', base(0, d, 5.25), base(1, d, 5.25), 0.042, 0.043, dark);
}

function build(out, lod) {
  const cap = withFootprintCaps(out);
  slab(out, F, lower.width, lower.thickness, false);
  slab(out, U, upper.width, upper.thickness, true);
  arch(out, lod);
  upperTruss(out, lod);
  upperSupports(out, lod);
  for (const s of controls.bridge.supports) {
    extrude(cap, 'stone', s.outline, s.bottom, s.top, granite);
    if (lod > 0)
      extrude(cap, 'stone', s.outline, s.top - 0.001, s.top + 0.42, graniteCap, { bottom: false });
  }
  if (lod > 0) {
    barriers(out, F, lower.width, lod, true);
    barriers(out, U, upper.width, lod, false);
  }
  electrification(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
