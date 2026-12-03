/** Ancient running ground, surviving stone terrace rows and the cut hillside banks. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  earth: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  stones: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
};
const [c, s] = site.axis;
const { stations, lateral, heights } = site.gradeProfiles;
const paint = Object.fromEntries(
  Object.entries({
    track: 'ac987d',
    worn: 'a08b6f',
    grass: '788452',
    grassLight: '828e58',
    edge: '838461',
    stone: 'c2c4bd',
    chalk: 'c9c7ba',
    post: '858278',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const shade = (a, f) => a.map((v) => v * f);
const map = (x, y, z) => [x * c - z * s, y, x * s + z * c];
const patch = { west: -110, east: 103, north: -34, south: 32 };
const track = { west: -103, east: 78, north: -17.75, south: 5.7, center: -6.025 };

function interval(values, n) {
  const found = values.findIndex((v) => v > n);
  const i = Math.max(0, found < 0 ? values.length - 2 : found - 1);
  return [i, (n - values[i]) / (values[i + 1] - values[i])];
}
function native(x, z) {
  const [i, u] = interval(stations, x),
    [j, v] = interval(lateral, z);
  return mix(
    mix(heights[i][j], heights[i + 1][j], u),
    mix(heights[i][j + 1], heights[i + 1][j + 1], u),
    v,
  );
}
const gate = (x, start, end, feather) =>
  smooth((x - start) / feather) * smooth((end - x) / feather);
const floor = (x) => native(x, track.center) - 2.05 * gate(x, -80, 101, 40);
function surfaceY(x, z) {
  const dx = Math.min(x - patch.west, patch.east - x),
    dz = Math.min(z - patch.north, patch.south - z);
  const reach = smooth(dx / 11) * smooth(dz / 6);
  const bank = Math.max(track.north - z, 0, z - track.south);
  const height = Math.min(3.35, bank * 0.302) * gate(x, -45, 95, 22);
  const entry = gate(x, 34.4, 39.2, 1.6) * gate(-z, 19, 31, 3.2);
  const grade = floor(x) + height * (1 - entry * 0.8);
  return mix(native(x, z) + 0.035, grade, reach);
}

function fieldColor(x, z) {
  const trackDepth = Math.min(x - track.west, track.east - x, z - track.north, track.south - z);
  const grass = blend(
    paint.grass,
    paint.grassLight,
    0.47 + 0.29 * Math.sin(x * 0.14 + z * 0.44) * Math.cos(x * 0.17),
  );
  const ruts = blend(paint.track, paint.worn, 0.48 + 0.28 * Math.sin(z * 0.63 + x * 0.08));
  const wear = smooth(trackDepth / 4) * (0.64 + 0.2 * Math.sin(x * 0.18 - z * 0.24));
  const edge = smooth((Math.min(z - patch.north, patch.south - z) - 1) / 5);
  return blend(paint.edge, blend(grass, ruts, wear), edge);
}

function capTriangle(out, slot, color, a, b, d) {
  const p = [a, b, d];
  const n = normalFor(...p);
  if (n[1] < 0) p.reverse();
  out.addTriangle(slot, 'palette:#ffffff', p, normalFor(...p), undefined, color);
}

function ground(out, tier) {
  const count = [14, 29, 52, 76][tier];
  const xs = Array.from({ length: count + 1 }, (_, i) => mix(patch.west, patch.east, i / count));
  const zs = [
    patch.north,
    -29,
    -24,
    -20,
    track.north,
    -12,
    track.center,
    0,
    track.south,
    10,
    16,
    23,
    patch.south,
  ];
  if (tier > 1) {
    xs.push(33.8, 34.4, 36, 38, 39.2, 42, track.east);
    zs.push(-30.9, -28, -22, -19, 8, 12, 19, 28);
  }
  const ordered = (values) =>
    values.sort((a, b) => a - b).filter((x, i, arr) => i === 0 || x - arr[i - 1] > 0.015);
  const vec = (x, z) => map(x, surfaceY(x, z), z);
  const a = ordered(xs),
    b = ordered(zs);
  for (let i = 1; i < a.length; i++)
    for (let j = 1; j < b.length; j++) {
      const x = a[i - 1],
        u = a[i],
        z = b[j - 1],
        v = b[j];
      const col = fieldColor((x + u) * 0.5, (z + v) * 0.5);
      capTriangle(out, 'earth', col, vec(x, z), vec(x, v), vec(u, v));
      capTriangle(out, 'earth', col, vec(x, z), vec(u, v), vec(u, z));
    }
}

function noise(i) {
  const v = Math.imul(i + 131, 139067177);
  return ((Math.imul(v ^ (v >>> 15), 16777619) >>> 0) & 65535) / 65535;
}

function slab(
  out,
  slot,
  x,
  z,
  length,
  width,
  height,
  seed,
  tier,
  color = slot === 'stones' ? paint.stone : paint.chalk,
) {
  const rx = length * 0.5,
    rz = width * 0.5;
  const k = tier > 1 ? Math.min(rz * 0.3, rx * 0.15, 0.095) : 0;
  const square =
    k === 0
      ? [
          [-rx, -rz],
          [-rx, rz],
          [rx, rz],
          [rx, -rz],
        ]
      : [
          [-rx + k, -rz],
          [-rx, -rz + k],
          [-rx, rz - k],
          [-rx + k, rz],
          [rx - k, rz],
          [rx, rz - k],
          [rx, -rz + k],
          [rx - k, -rz],
        ];
  const ring = (h, t) =>
    square.map(([a, b]) => {
      const u = x + a * t,
        v = z + b * t;
      return map(u, surfaceY(u, v) + h, v);
    });
  loft(out, slot, [ring(-0.065, 1), ring(height, 0.98)], shade(color, 0.84 + 0.18 * noise(seed)));
}

const stands = [
  {
    side: 1,
    toe: 6.32,
    from: -4,
    to: 78,
    rows: 9,
    step: 0.99,
    gaps: [
      [19, 23],
      [48, 52],
    ],
  },
  {
    side: -1,
    toe: -18.31,
    from: 15,
    to: 73,
    rows: 10,
    step: 0.91,
    gaps: [
      [34.4, 39.2],
      [56, 58],
    ],
  },
];
function fragments(out, tier) {
  for (const { side, toe, from, to, rows, step, gaps } of stands) {
    const detail = tier === 0 ? 3 : tier === 1 ? 2 : 1;
    for (let r = 0; r < rows; r += detail) {
      const z = toe + side * step * r;
      const west = from + r * (side === 1 ? 0.88 : 0.62),
        east = to - r * (side === 1 ? 0.62 : 1.07);
      const runs = [west, ...gaps.flat().filter((x) => x > west && x < east), east];
      for (let i = 1; i < runs.length; i++) {
        const a = runs[i - 1],
          b = runs[i];
        if (gaps.some(([l, h]) => (a + b) * 0.5 > l && (a + b) * 0.5 < h) || b - a < 0.25) continue;
        const n = Math.ceil((b - a) / [14, 6, 3.25, 1.69][tier]);
        for (let j = 0; j < n; j++) {
          const seed = (side + 1) * 1651 + 103 * r + 31 * i + j;
          const x = mix(a, b, (j + 0.5) / n);
          if (tier > 1 && noise(seed + 896) < 0.078) continue;
          const extent = (b - a) / n - (tier === 3 ? 0.095 : 0.045);
          slab(
            out,
            'stones',
            x,
            z,
            extent,
            0.39 + noise(seed + 33) * 0.14,
            0.18 + noise(seed + 84) * 0.16,
            seed,
            tier,
          );
        }
      }
    }
  }
  if (tier < 1) return;
  for (const side of [-1, 1]) {
    const z = side === -1 ? track.north + 0.51 : track.south - 0.51;
    const count = [0, 16, 32, 49][tier];
    for (let i = 0; i < count; i++) {
      const x = mix(-74, 76, (i + 0.5) / count);
      if (i % 13 === 8 || i % 13 === 9) continue;
      slab(out, 'carved', x, z, 148 / count, 0.18, 0.08, i + 987 + side, tier - 1);
    }
  }
}

function finishLines(out, tier) {
  const count = tier > 1 ? 12 : 5,
    length = track.south - track.north - 1.55;
  for (const x of [track.west + 1, track.east]) {
    for (let i = 0; i < count; i++) {
      const z = track.north + 0.78 + ((i + 0.5) * length) / count;
      if (x < 0 && tier > 0 && (i === 2 || i === 6 || i === 7)) continue;
      slab(out, 'carved', x, z, 0.47, length / count - 0.052, 0.085, 241 + i, tier - 1);
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = track.north + 2.14 + i * 3.02;
    slab(
      out,
      'stones',
      track.east + 0.1,
      z,
      0.27,
      0.27,
      0.64 + (i % 3) * 0.07,
      350 + i,
      tier,
      paint.post,
    );
  }
}

export function buildModel(out, level) {
  const tier = { skyline: 0, district: 1, street: 2, closeup: 3, master: 3 }[level];
  if (tier === undefined) throw Error(`Unknown stadium tier ${level}`);
  ground(out, tier);
  fragments(out, tier);
  finishLines(out, tier);
}
export const buildSkyline = (out) => buildModel(out, 'skyline');
export const buildDistrict = (out) => buildModel(out, 'district');
export const buildStreet = (out) => buildModel(out, 'street');
export const buildCloseup = (out) => buildModel(out, 'closeup');
export const buildMaster = buildCloseup;
