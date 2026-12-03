import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  rock: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  treads: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  ruins: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  carving: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.95 },
};
const [grey, beige, old, crown, dark, chalk, olive] = [
  '9e988a',
  'aaa08c',
  '8d8774',
  'b8ad98',
  '776f5e',
  'c2b69f',
  '85836d',
].map(rgb);
const blocks = ['9b9382', 'a9a18e', 'b1a590', '96907d', 'a79d88', '888575', 'b5ac9c', '9d9889'].map(
  rgb,
);
const treadTones = ['a59b8a', '9d9280', 'b1a590', 'a49b8b', 'afa692', 'a69c89'].map(rgb);
const risers = ['8f8676', '8d8678', '9b917d', 'a09582', '8c8375', '958c7a'].map(rgb);
const mix = (a, b, u) => a + (b - a) * u;
const { east, south } = site.axes;
const [flank, grand, summitFlight] = site.stairs;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = ([x, z]) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const ring = (w, e, n, s) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
function volume(o, slot, perimeter, lo, hi, tint) {
  extrude(withFootprintCaps(o), slot, outwardRing(perimeter.map(Q)), lo, hi, tint, {
    bottom: true,
  });
}
const box = (o, slot, w, e, n, s, y, yy, tint) => volume(o, slot, ring(w, e, n, s), y, yy, tint);
function cap(o, perimeter, y, slot, tint) {
  if (
    !withFootprintCaps(o).addCap(
      slot,
      'palette:#ffffff',
      outwardRing(perimeter.map(Q)),
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      tint,
    )
  ) {
    throw new Error('Calakmul platform cap failed');
  }
}
function walkRing(w, e, n, s, flight) {
  const l = flight.x - flight.half,
    r = flight.x + flight.half,
    recess = flight.z1;
  return [
    [w, n],
    [w, s],
    [e, s],
    [e, n],
    [r, n],
    [r, recess],
    [l, recess],
    [l, n],
  ];
}
function skin(o, lower, upper, lo, hi, level, slot, tint, seed) {
  for (let a = 0; a < lower.length; a++) {
    const b = (a + 1) % lower.length;
    const len = Math.hypot(lower[b][0] - lower[a][0], lower[b][1] - lower[a][1]);
    const bands = hi - lo > 0.55 ? [1, 1, 3, 5][level] : 1;
    const pieces =
      level >= 2 && hi - lo > 0.55 ? Math.max(1, Math.floor(len / (level === 3 ? 1.02 : 2.8))) : 1;
    const at = (t, v) =>
      P(
        mix(mix(lower[a][0], lower[b][0], t), mix(upper[a][0], upper[b][0], t), v),
        mix(lo, hi, v),
        mix(mix(lower[a][1], lower[b][1], t), mix(upper[a][1], upper[b][1], t), v),
      );
    for (let y = 0; y < bands; y++) {
      const edge = (x) =>
        x <= 0
          ? 0
          : x >= pieces
            ? 1
            : (x + (((x * 7 + y * 11 + seed * 5) % 9) - 4) * 0.035) / pieces;
      for (let i = 0; i < pieces; i++) {
        const m = edge(i),
          n = edge(i + 1);
        const index = (y * 13 + i * 7 + a * 11 + a * y + i * y + seed) % blocks.length;
        quad4(
          o,
          slot,
          at(m, y / bands),
          at(n, y / bands),
          at(n, (y + 1) / bands),
          at(m, (y + 1) / bands),
          pieces > 1 ? blocks[index] : tint,
        );
      }
    }
  }
}

const lowerStages = [
  [0, 4.16, 28.5, -43.65, 44.35],
  [4.16, 7.83, 26.9, -33.95, 42.5],
  [7.83, 11.42, 25.05, -29.83, 41.25],
  [11.42, 15.11, 22.45, -26.36, 39.8],
  [15.11, 18.92, 20.14, -21.45, 38.26],
  [18.92, 22.72, 18.82, -17.09, 36.53],
];
const upperStages = [
  [22.72, 26.85, 16.5, 4.0, 35.72],
  [26.85, 30.26, 14.96, 8.69, 34.57],
  [30.26, 34.41, 13.37, 12.18, 33.67],
  [34.41, 37.82, 11.46, 16.37, 32.75],
  [37.82, 41.46, 9.13, 20.47, 32.2],
  [41.46, 43.78, 7.91, 24.85, 31.97],
];
function masses(o, level) {
  volume(o, 'foundation', site.ring, -1.72, 0.006, old);
  for (const [index, [lo, hi, w, f, b]] of [...lowerStages, ...upperStages].entries()) {
    const flight = index === 0 ? flank : index < lowerStages.length ? grand : summitFlight;
    const c = index < lowerStages.length ? 0 : 1.12;
    const slope = index < lowerStages.length ? 0.55 : 0.69;
    const lower = walkRing(c - w, c + w, f, b, flight);
    const top = walkRing(c - w + slope, c + w - slope, f + 0.75, b - 0.64, flight);
    let last = top;
    if (level < 2) {
      skin(o, lower, top, lo, hi, level, 'rock', index % 4 === 1 ? grey : beige, index);
    } else {
      skin(o, lower, top, lo, hi - 0.24, level, 'rock', index % 4 === 1 ? grey : beige, index);
      last = walkRing(c - w + slope - 0.14, c + w - slope + 0.14, f + 0.61, b - 0.47, flight);
      skin(o, top, last, hi - 0.24, hi, 0, 'dressed', crown, index);
    }
    cap(o, last, hi, 'rock', index % 4 === 1 ? grey : old);
  }
}

function flightGeometry(o, flight, count, level) {
  const { z0, z1, y0, y1, x, half } = flight;
  const left = x - half,
    right = x + half;
  for (let i = 0; i < count; i++) {
    const f = i / count,
      g = (i + 1) / count,
      z = mix(z0, z1, f),
      zz = mix(z0, z1, g),
      y = mix(y0, y1, f),
      yy = mix(y0, y1, g);
    const panels = level >= 2 ? Math.max(3, Math.floor(half / (level === 3 ? 0.8 : 2.0))) : 1;
    for (let k = 0; k < panels; k++) {
      const a = mix(right, left, k / panels),
        b = mix(right, left, (k + 1) / panels),
        k0 = (i * 17 + k * 19 + i * k) % treadTones.length;
      quad4(o, 'rock', P(a, y, z), P(b, y, z), P(b, yy, z), P(a, yy, z), risers[k0]);
      quad4(o, 'treads', P(a, yy, z), P(b, yy, z), P(b, yy, zz), P(a, yy, zz), treadTones[k0]);
    }
  }
  for (const [side, inside] of [
    [-1, left],
    [1, right],
  ]) {
    const width = flight === grand ? 0.79 : 0.49;
    const edge = inside + side * width;
    const up = flight === grand ? 0.48 : 0.33;
    const top = [
      P(inside, y0 + up, z0),
      P(edge, y0 + up, z0),
      P(edge, y1 + up, z1),
      P(inside, y1 + up, z1),
    ];
    quad4(o, 'dressed', ...(side < 0 ? top : top.toReversed()), crown);
    const incline = [P(edge, y0 - 0.26, z0), P(edge, y0 - 0.26, z1), top[2], top[1]];
    quad4(o, 'rock', ...(side < 0 ? incline.toReversed() : incline), old);
    const inner = [P(inside, y0 - 0.25, z0), P(inside, y0 - 0.25, z1), top[3], top[0]];
    quad4(o, 'rock', ...(side < 0 ? inner : inner.toReversed()), dark);
  }
}
function stairs(o, level) {
  flightGeometry(o, flank, [5, 8, 12, 14][level], level);
  flightGeometry(o, grand, [12, 26, 42, 49][level], level);
  flightGeometry(o, summitFlight, [12, 24, 39, 51][level], level);
}

function chamber(o, w, e, n, s, y, wallHeight, doorShift, level, seed) {
  const t = 0.71,
    open = 0.94,
    mid = (w + e) / 2 + doorShift;
  const wall = (a, b, c, d, yy, h, tint) => box(o, 'rock', a, b, c, d, yy, yy + h, tint);
  wall(w, w + t, n, s, y, wallHeight, old);
  wall(e - t, e, n, s, y, wallHeight - 0.16, beige);
  wall(w + t, e - t, s - t, s, y, wallHeight - 0.36, grey);
  wall(w + t, mid - open, n, n + t, y, wallHeight, crown);
  wall(mid + open, e - t, n, n + t, y, wallHeight, beige);
  wall(mid - open, mid + open, n, n + t, y + wallHeight - 0.5, 0.5, crown);
  if (level < 2) return;
  wall(w + t, mid - open, n - 0.16, n + 0.035, y + 0.05, 0.46, old);
  wall(mid + open, e - t, n - 0.17, n + 0.036, y + 0.05, 0.42, old);
  wall(mid - open - 0.21, mid - open, n - 0.23, n + 0.028, y + 0.08, wallHeight - 0.18, crown);
  wall(mid + open, mid + open + 0.21, n - 0.22, n + 0.027, y + 0.09, wallHeight - 0.23, beige);
  if (level !== 3) return;
  const top = y + wallHeight;
  for (let k = 0; k < 7; k++) {
    const x = mix(w + 0.38, e - 0.61, (k + 0.5) / 7);
    const center = (w + e) / 2;
    const yH = ((k * 7 + seed) % 9) * 0.057;
    if (Math.abs(x - center) > 1.31) {
      box(
        o,
        'ruins',
        x,
        x + 0.33,
        n + 0.045,
        n + 0.55,
        top - 0.07,
        top + 0.05 + yH,
        blocks[(k + seed) % blocks.length],
      );
    }
  }
}

function remains(o, level) {
  const crest = 22.72;
  chamber(o, -14.83, -7.51, -7.68, -1.64, crest, 2.83, 0.12, level, 1);
  chamber(o, -6.2, -1.71, -7.3, -2.34, crest, 2.11, -0.24, level, 2);
  chamber(o, 3.19, 10.92, -7.56, -0.86, crest, 2.59, 0.19, level, 5);
  chamber(o, 12.25, 16.62, -4.61, 0.34, crest, 1.97, -0.17, level, 1);
  const top = 43.78;
  chamber(o, -5.21, 0.63, 29.05, 31.17, top, 1.48, 0.11, level, 3);
  chamber(o, 1.51, 6.98, 29.18, 31.27, top, 2.19, -0.07, level, 4);
  if (level === 0) return;
  for (const [x, z, y, wide, deep] of [
    [-18, -35.63, 4.16, 2.6, 1.55],
    [18.11, -35.49, 4.16, 2.72, 1.41],
    [-15.55, -31.44, 7.83, 2.24, 1.41],
    [15.3, -31.34, 7.83, 2.12, 1.43],
    [-13.1, -23.4, 15.11, 1.81, 1.31],
    [13.12, -23.6, 15.11, 1.84, 1.34],
  ]) {
    box(o, 'ruins', x - wide, x + wide, z + 0.12, z + deep, y, y + 1.07, old);
    box(
      o,
      'foundation',
      x - wide * 0.82,
      x + wide * 0.82,
      z + 0.32,
      z + deep - 0.08,
      y + 1.06,
      y + 1.46,
      beige,
    );
    box(
      o,
      'carving',
      x - wide * 0.7,
      x + wide * 0.72,
      z - 0.01,
      z + 0.15,
      y + 0.17,
      y + 0.92,
      crown,
    );
    if (level === 3) {
      for (const [shift, h] of [
        [-0.46, 0.48],
        [0.01, 0.49],
        [0.48, 0.35],
      ]) {
        const u = x + wide * shift;
        box(o, 'carving', u - 0.2, u + 0.2, z - 0.05, z + 0.02, y + 0.16, y + 0.16 + h, grey);
      }
    }
  }
}

export function buildLevel(out, level) {
  masses(out, level);
  stairs(out, level);
  remains(out, level);
}
export const buildSkyline = (out) => buildLevel(out, 0);
export const buildDistrict = (out) => buildLevel(out, 1);
export const buildStreet = (out) => buildLevel(out, 2);
export const buildCloseup = (out) => buildLevel(out, 3);
export const buildMaster = buildCloseup;
