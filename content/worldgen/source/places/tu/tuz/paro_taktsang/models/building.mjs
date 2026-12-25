/**
 * Paro Taktsang, the Tiger's Nest: the monastery of 1692 on its ledge in a granite cliff above the Paro
 * valley, as rebuilt after the fire of 1998. The gilded temple with its three stacked roofs stands on the
 * red-roofed main block with its court, gallery and curved white wall; a second temple, a lattice-windowed
 * gallery and the long tower house run back along the ledge under the overhang; a lodging house stands
 * on a fenced terrace below.
 *
 * The rock belongs to the model: the leaning cliff behind the roofs, the crags the houses stand on and the
 * terrace are closed bodies whose backs and feet sink many metres into the mapped slope, which is far too
 * coarse to hold a ledge. Nothing is graded and no ground is cut away.
 *
 * Frame (footprint.json): origin at the middle of the mapped main building, +Z to the classic viewpoint
 * across the ravine (west-northwest), -X into the cliff, +X out over the drop (south-southwest). Y = 0 is
 * the floor of the entrance court. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rock: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.75 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.82 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.4 },
};

const list = (text) => text.split(' ').map(rgb);
const WHITE = rgb('f3f0e8'),
  BAND = rgb('a65b4e'),
  BAND_DARK = rgb('8f4a40'),
  WOOD = rgb('8f6446'),
  WOOD_DARK = rgb('5f4233'),
  WOOD_LIGHT = rgb('b98a5c'),
  CREAM = rgb('ece0c4'),
  DARK = rgb('362d28'),
  PANE = rgb('4b4540'),
  OCHRE = rgb('d9a94a');
const GILT = rgb('e8c069'),
  GILT_LIGHT = rgb('eed28c'),
  GILT_DEEP = rgb('cf9c40'),
  RED = rgb('935c59'),
  RED_PALE = rgb('a06d69'),
  RED_DEEP = rgb('7f4b48'),
  SOFFIT = rgb('8a5a44');
const PAVE = rgb('b3a998'),
  MASONRY = rgb('a99c88'),
  COPING = rgb('7f7a72');
const ROCK = list('88837b 807b75 797570 8d877e'),
  ROCK_DARK = list('5a5754 54514d 605d58'),
  ROCK_WARM = list('998d79 958670 9c9280'),
  MOSS = list('8f9275 838a6b 9a9678');
const LEAF = list('88996f 7c8f67 96a478 728561'),
  FIR = list('6c8566 78916d 647b5f');

const TAU = Math.PI * 2;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * (3 - 2 * t);

/** A fixed pseudo-random number in 0..1 for three whole numbers. */
function chance(a, b = 0, c = 0) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 60493);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** Smooth noise in -1..1. */
function noise(x, y, seed) {
  const i = Math.floor(x),
    j = Math.floor(y),
    s = smooth(x - i),
    t = smooth(y - j);
  const at = (a, b) => chance(i + a, j + b, seed);
  return 2 * ((at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t) - 1;
}
const choose = (colors, ...key) => colors[Math.floor(chance(...key) * colors.length) % colors.length];

/** Piecewise-linear value of a table of [key, value...] rows with falling keys. */
function along(table, key) {
  if (key >= table[0][0]) return table[0].slice(1);
  for (let i = 0; i + 1 < table.length; i++)
    if (key >= table[i + 1][0]) {
      const t = (table[i][0] - key) / (table[i][0] - table[i + 1][0]);
      return table[i].slice(1).map((v, k) => v + (table[i + 1][k + 1] - v) * t);
    }
  return table.at(-1).slice(1);
}

// ---------------------------------------------------------------------------------------------
// Rock
// ---------------------------------------------------------------------------------------------

/** The colour of a piece of rock: grey granite with warm fresh faces, black water streaks, moss on ledges. */
function rockColor(a, b, c, u, seed) {
  const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const up = n[1] / (Math.hypot(...n) || 1);
  const y = (a[1] + b[1] + c[1]) / 3;
  const key = [Math.round(u * 7), Math.round(y * 3), seed];
  if (up > 0.6 && noise(u / 9, y / 9, seed + 12) > -0.25) return choose(MOSS, ...key);
  const step = (v, lo, hi) => smooth(clamp((v - lo) / (hi - lo)));
  const tone = 0.5 + 0.5 * noise(u / 7, y / 17, seed + 3);
  let color = mix(ROCK[0], ROCK[2], tone);
  color = mix(color, ROCK_WARM[1], 0.8 * step(noise(u / 5.5, y / 14, seed + 9), 0.05, 0.5));
  color = mix(color, ROCK_DARK[1], 0.85 * step(noise(u / 1.7, y / 34, seed + 5) + 0.35 * noise(u / 9, y / 12, seed + 6), 0.18, 0.6));
  if (up < -0.3) color = mix(color, ROCK_DARK[0], 0.45);
  return mix(color, chance(...key) > 0.5 ? ROCK[3] : ROCK_DARK[2], 0.14 * chance(key[1], key[0], seed));
}
function rockQuad(out, a, b, c, d, u, seed, flip) {
  const put = (p, q, r) => tri(out, 'rock', p, q, r, rockColor(p, q, r, u, seed));
  if (flip) {
    put(a, b, c);
    put(a, c, d);
  } else {
    put(a, b, d);
    put(b, c, d);
  }
}

/**
 * The cliff at stations along the ledge: where its foot stands, how far the face leans out, how high the
 * leaning face goes, a point on the slab above it, and the edge buried in the mapped hill.
 */
const CLIFF = [
  // z, foot x, lean, brow y, slab [x, y], buried edge [x, y]
  [84, -31, 0, 10, -36, 14, -40, 16],
  [74, -26, 0.5, 28, -37, 44, -51, 60],
  [60, -21, 0.8, 42, -33, 66, -51, 88],
  [46, -17.5, 1.2, 50, -31, 76, -49, 97],
  [32, -15.5, 1.6, 54, -30, 80, -47, 104],
  [20, -14, 2.4, 57, -29, 84, -47, 106],
  [8, -14, 3.4, 59, -29, 83, -47, 101],
  [-4, -13.2, 4.8, 57, -30, 77, -48, 93],
  [-13, -12.6, 6.6, 51, -31, 68, -47, 79],
  [-21, -11, 7.6, 44, -31, 56, -45, 62],
  [-27, -10.4, 5.6, 37, -29, 46, -43, 50],
  [-33, -12, 2.6, 29, -27, 35, -41, 38],
  [-41, -17, 0.6, 15, -25, 20, -35, 22],
  [-49, -25, 0, 3, -29, 7, -33, 10],
];
function cliff(out, stations, rows) {
  const rough = rows > 20 ? 1 : rows > 8 ? 0.8 : 0.4;
  const line = (i) => {
    const z = 84 - (133 * i) / stations;
    const [foot, lean, top, midX, midY, backX, backY] = along(CLIFF, z);
    const h = top + 16;
    const profile = [
      [1, backX, backY],
      [0.8, midX, midY],
      [0.62, foot - 6, top + 2],
      [0.56, foot - 1.6 + lean * 0.4, top - h * 0.06],
      [0.45, foot + lean * 0.8, top - h * 0.24],
      [0.34, foot + lean, top - h * 0.42],
      [0.25, foot + lean * 0.55, top - h * 0.55],
      [0.16, foot - 0.9, top - h * 0.7],
      [0.08, foot - 0.2, top - h * 0.85],
      [0, foot + 0.4, -16],
    ];
    const end = Math.min(1, Math.min(i, stations - i) / (stations * 0.07));
    return Array.from({ length: rows + 1 }, (_, k) => {
      const t = k / rows,
        [x, y] = along(profile, t);
      const free = end * rough * clamp((1 - t) * 5);
      const slab = clamp((t - 0.5) * 4);
      const crack = Math.pow(Math.abs(noise(z / 5.2 + y / 60, 0.5, 31)), 0.5) - 0.62;
      return [
        x +
          free *
            ((1.4 + 2.6 * slab) * noise(z / 13, y / 15, 1) +
              (0.75 + 0.8 * slab) * noise(z / 3.4, y / 7, 2) +
              1.7 * Math.min(0, crack)),
        y + free * (0.7 + 1.6 * slab) * noise(z / 4, y / 5, 3),
        z + free * 0.6 * noise(z / 2.4, y / 4.2, 4),
      ];
    });
  };
  const lines = Array.from({ length: stations + 1 }, (_, i) => line(i));
  for (let i = 0; i < stations; i++) {
    const a = lines[i],
      b = lines[i + 1];
    for (let k = 0; k < rows; k++)
      rockQuad(out, a[k], b[k], b[k + 1], a[k + 1], a[k][2], 11, chance(i, k, 7) > 0.5);
    // the buried back and foot, so the body is closed
    const A = [a[rows][0], -16, a[rows][2]],
      B = [b[rows][0], -16, b[rows][2]];
    quad4(out, 'rock', b[rows], B, A, a[rows], ROCK[1]);
    tri(out, 'rock', a[0], A, B, ROCK[1]);
    tri(out, 'rock', a[0], B, b[0], ROCK[1]);
  }
  for (const [l, sign] of [
    [lines[0], 1],
    [lines[stations], -1],
  ]) {
    const foot = [l[rows][0], -16, l[rows][2]];
    for (let k = 0; k < rows; k++) {
      const [p, q] = sign > 0 ? [l[k], l[k + 1]] : [l[k + 1], l[k]];
      tri(out, 'rock', foot, p, q, ROCK[1]);
    }
  }
}

/**
 * A crag: a closed body with a flat-ish top. `ring` gives [x, z, top y] round the edge (front left to front
 * right, then back), `drops` the share of the fall and the outward growth of each row down to `floor`.
 */
function crag(out, ring, floor, drops, spacing, seed, rough, middle) {
  const loop = [];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / spacing));
    for (let k = 0; k < n; k++) loop.push(p.map((v, j) => v + ((q[j] - v) * k) / n));
  });
  const count = loop.length;
  const rows = [[0, 0], ...drops].map(([fall, grow], row) =>
    loop.map((p, i) => {
      const before = loop[(i + count - 1) % count],
        after = loop[(i + 1) % count];
      const dx = after[0] - before[0],
        dz = after[1] - before[1],
        l = Math.hypot(dx, dz) || 1;
      const y = p[2] + (floor - p[2]) * fall;
      const free = row === 0 ? 0.12 : row === drops.length ? 0 : rough;
      const push =
        grow + free * (1.5 * noise(i * spacing * 0.17, y / 9, seed) + 0.8 * noise(i * spacing * 0.45, y / 4, seed + 1));
      return [p[0] - (dz / l) * push, y + (row ? free * 0.8 * noise(i * 0.7, y / 5, seed + 2) : 0), p[1] + (dx / l) * push];
    }),
  );
  for (let r = 0; r + 1 < rows.length; r++)
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      rockQuad(out, rows[r + 1][i], rows[r + 1][j], rows[r][j], rows[r][i], i * spacing, seed, chance(i, r, seed) > 0.5);
    }
  const [cx, cz, cy] = middle;
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    tri(out, 'rock', rows[0][i], rows[0][j], [cx, cy, cz], choose(MOSS, i, seed));
    tri(out, 'rock', rows.at(-1)[j], rows.at(-1)[i], [cx, floor, cz], ROCK[1]);
  }
}
const COURT_CRAG = [
  [-16, 12.5, -4.6],
  [-10.5, 14, -4.7],
  [-4, 14, -4.4],
  [1, 13.4, -3.2],
  [6, 12.4, -2.8],
  [10, 9.6, -2.6],
  [12, 5.5, -2.4],
  [12.6, 0, -1.6],
  [12.2, -5, -0.4],
  [9, -10, 0],
  [-16, -10, 0],
];
const LEDGE_CRAG = [
  [-15, -5.5, 8.4],
  [-3, -7, 8.4],
  [3.5, -9.6, 8.6],
  [7.6, -14.5, 8.7],
  [10.6, -19.4, 8.7],
  [13.2, -24.2, 8.5],
  [10.6, -29.5, 8.5],
  [5, -36, 8.4],
  [0.2, -40, 8.2],
  [-6.5, -38.5, 8.5],
  [-15, -30, 9],
];
const TERRACE_CRAG = [
  [-8, 37, -9.7],
  [-3, 39.4, -9.8],
  [3, 39, -9.85],
  [8.6, 36, -9.85],
  [11.4, 31, -9.85],
  [11, 25, -9.6],
  [9, 20, -8.8],
  [-9, 20, -8.8],
];
/** The smooth boulder wedged between the main block's roof and the upper ledge. */
function boulder(out, detail) {
  const sides = [5, 7, 10, 14][detail],
    rows = [
      [0.4, 0.55],
      [2.2, 0.86],
      [4.4, 1.04],
      [6.4, 1.02],
      [7.9, 0.82],
      [8.7, 0.45],
    ].filter((_, i) => detail || i === 0 || i === 3);
  const at = (k, i) => {
    const a = (i / sides) * TAU,
      [y, r] = rows[k],
      s = r * (1 + 0.09 * noise(i * 1.3, k * 1.1, 77));
    return [6.6 + 4.6 * s * Math.cos(a), y + 0.3 * noise(i, k, 78), -9.4 + 3.9 * s * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    for (let k = 0; k + 1 < rows.length; k++) {
      const c = mix(ROCK_DARK[2], ROCK[1], 0.25 + 0.5 * chance(i, k, 3));
      tri(out, 'rock', at(k, j), at(k, i), at(k + 1, i), c);
      tri(out, 'rock', at(k, j), at(k + 1, i), at(k + 1, j), c);
    }
    tri(out, 'rock', at(rows.length - 1, j), at(rows.length - 1, i), [6.6, 8.95, -9.4], ROCK[1]);
    tri(out, 'rock', at(0, i), at(0, j), [6.6, 0.2, -9.4], ROCK[1]);
  }
}

// ---------------------------------------------------------------------------------------------
// Trees and bushes that belong to the crags
// ---------------------------------------------------------------------------------------------
function bush(out, [x, y, z], r, key, detail) {
  const sides = detail === 3 ? 7 : 5;
  const p = (k, i) => {
    const a = (i / sides) * TAU + k * 0.4,
      s = [0.62, 1, 0.66][k] * r * (0.72 + 0.5 * chance(i, k, key));
    return [x + s * Math.cos(a), y + ([-0.45, 0.2, 0.72][k] + 0.24 * (chance(i, k, key + 3) - 0.5)) * r, z + s * Math.sin(a)];
  };
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    for (let k = 0; k < 2; k++) {
      const c = choose(LEAF, i, k, key);
      tri(out, 'green', p(k, j), p(k, i), p(k + 1, i), c);
      tri(out, 'green', p(k, j), p(k + 1, i), p(k + 1, j), c);
    }
    tri(out, 'green', p(2, j), p(2, i), [x, y + 1.02 * r, z], choose(LEAF, i, 5, key));
    tri(out, 'green', p(0, i), p(0, j), [x, y - 0.5 * r, z], LEAF[3]);
  }
}
function fir(out, x, z, y, height, wide, key, detail) {
  const tiers = [2, 3, 5, 7][detail],
    sides = [4, 5, 6, 8][detail];
  for (let t = 0; t < tiers; t++) {
    const low = y + height * (0.14 + (0.8 * t) / tiers),
      top = y + height * Math.min(1, 0.14 + (0.8 * (t + 1.75)) / tiers),
      r = wide * (1 - (0.86 * t) / tiers);
    const at = (i) => {
      const a = (i / sides) * TAU + t * 0.7,
        s = r * (0.82 + 0.36 * chance(i, t, key));
      return [x + s * Math.cos(a), low - 0.05 * height * chance(i, t, key + 1), z + s * Math.sin(a)];
    };
    for (let i = 0; i < sides; i++) {
      const c = choose(FIR, i, t, key);
      tri(out, 'green', at(i + 1), at(i), [x, top, z], c);
      tri(out, 'green', at(i), at(i + 1), [x, low - 0.03 * height, z], FIR[2]);
    }
  }
  if (detail > 1)
    lathe(
      out,
      'paint',
      [x, z],
      [
        [y - 3, 0.34, 0.34],
        [y + height * 0.3, 0.22, 0.22],
      ],
      5,
      WOOD_DARK,
    );
}

// ---------------------------------------------------------------------------------------------
// Walls, windows, roofs
// ---------------------------------------------------------------------------------------------

/** A turned frame: local x to the right, local z to the front. */
const frame = (cx, cz, degrees = 0) => {
  const c = Math.cos((degrees * Math.PI) / 180),
    s = Math.sin((degrees * Math.PI) / 180);
  return (x, z) => [cx + x * c + z * s, cz - x * s + z * c];
};
const HERE = frame(0, 0);
/** A rectangle's corners: front left, front right, back right, back left. */
const box = (T, x0, z0, x1, z1) => [T(x0, z1), T(x1, z1), T(x1, z0), T(x0, z0)];

/** One side of a house whose walls lean in by `lean` from y0 to y1: P(u, y, d) lies d in front of the leaning face. */
function side(a, b, y0, y1, lean) {
  const f = wallFace(a, b),
    slope = lean / (y1 - y0);
  return {
    length: f.length,
    y0,
    y1,
    edge: (y) => slope * (y - y0),
    P: (u, y, d = 0) => f.P(u, y, d - slope * (y - y0)),
  };
}
const sides = (ring, y0, y1, lean) => ring.map((p, i) => side(p, ring[(i + 1) % ring.length], y0, y1, lean));
const flat = (out, slot, W, a, b, y, Y, d, color) =>
  quad4(out, slot, W.P(a, y, d), W.P(b, y, d), W.P(b, Y, d), W.P(a, Y, d), color);
/** A strip from corner to corner of a leaning side. */
const strip = (out, slot, W, y, Y, d, color) =>
  quad4(
    out,
    slot,
    W.P(W.edge(y) - d, y, d),
    W.P(W.length - W.edge(y) + d, y, d),
    W.P(W.length - W.edge(Y) + d, Y, d),
    W.P(W.edge(Y) - d, Y, d),
    color,
  );

function shell(out, slot, walls, y0, y1, color) {
  for (const W of walls)
    quad4(out, slot, W.P(0, y0), W.P(W.length, y0), W.P(W.length - W.edge(y1), y1), W.P(W.edge(y1), y1), color);
  const top = walls.map((W) => W.P(W.edge(y1), y1));
  fan(out, slot, top, color);
  fan(
    out,
    slot,
    walls.map((W) => W.P(0, y0)).reverse(),
    color,
  );
}

/** A row of pale blocks on a dark board: the moulding that lines every band, window and cornice. */
function dentils(out, W, u0, u1, y, h, d, detail, step = 0.34) {
  const deep = 0.09;
  if (detail < 2) return;
  fbox(out, 'paint', W, u0, u1, y, y + h, d - 0.06, d + deep, WOOD_DARK, { bottom: true });
  if (detail < 3) return;
  const n = Math.max(2, Math.round((u1 - u0) / step));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.5)) / n;
    flat(out, 'paint', W, u - step * 0.24, u + step * 0.24, y + h * 0.2, y + h * 0.8, d + deep + 0.02, CREAM);
  }
}

/** The dark red band under the eaves with its gilt discs. */
function band(out, W, y, Y, discs, detail) {
  strip(out, 'paint', W, y, Y, 0.05, BAND);
  dentils(out, W, W.edge(y) - 0.05, W.length - W.edge(y) + 0.05, y - 0.16, 0.18, 0.03, detail);
  dentils(out, W, W.edge(Y) - 0.05, W.length - W.edge(Y) + 0.05, Y - 0.02, 0.18, 0.03, detail);
  if (detail < 1) return;
  const r = (Y - y) * 0.36,
    n = detail === 3 ? 14 : detail === 2 ? 8 : 5,
    c = (y + Y) / 2 + 0.02;
  for (const u of discs) {
    const ring = (s, d) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU;
        return W.P(u + s * Math.cos(a), c + s * Math.sin(a), d);
      });
    fan(out, 'paint', ring(r, 0.1), GILT);
    if (detail === 3) fan(out, 'paint', ring(r * 0.72, 0.13), GILT_LIGHT);
  }
}

/** A pointed pane. */
function pane(out, W, u, y, w, h, d, color) {
  fan(
    out,
    'paint',
    [
      [-0.5, 0],
      [0.5, 0],
      [0.5, 0.62],
      [0.34, 0.84],
      [0, 1],
      [-0.34, 0.84],
      [-0.5, 0.62],
    ].map(([a, b]) => W.P(u + a * w, y + b * h, d)),
    color,
  );
}

/** A plain painted window: dark lights between white shutters under a stepped lintel. */
function casement(out, W, u, y, w, h, detail) {
  if (detail < 1) return;
  if (detail === 1) return flat(out, 'paint', W, u - w / 2, u + w / 2, y, y + h, 0.08, WOOD_DARK);
  fbox(out, 'paint', W, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.08, y + h, -0.05, 0.12, WOOD, { bottom: true });
  fbox(out, 'paint', W, u - w / 2 - 0.22, u + w / 2 + 0.22, y + h, y + h + 0.14, -0.05, 0.24, WOOD_DARK, {
    bottom: true,
  });
  if (detail === 2) return flat(out, 'paint', W, u - w / 2, u + w / 2, y + 0.05, y + h - 0.06, 0.15, PANE);
  fbox(out, 'paint', W, u - w / 2 - 0.32, u + w / 2 + 0.32, y + h + 0.14, y + h + 0.26, -0.05, 0.34, WOOD_LIGHT, {
    bottom: true,
  });
  const lights = w > 1 ? 2 : 1,
    rows = h > 1.2 ? 2 : 1;
  for (let i = 0; i < 2; i++) {
    const v = u + (i ? 1 : -1) * (w / 2 - w * 0.13);
    for (let r = 0; r < rows; r++)
      flat(out, 'paint', W, v - w * 0.1, v + w * 0.1, y + 0.06 + (h * r) / rows, y - 0.08 + (h * (r + 1)) / rows, 0.15, CREAM);
  }
  for (let i = 0; i < lights; i++)
    for (let r = 0; r < rows; r++)
      pane(
        out,
        W,
        u + (i - (lights - 1) / 2) * w * 0.27,
        y + 0.06 + (h * r) / rows,
        (w * 0.46) / lights,
        h / rows - 0.14,
        0.15,
        PANE,
      );
}

/** A rabsel: the projecting timber bay of a temple, tiers of pointed lights under a gilt cornice. */
function rabsel(out, W, u, y, w, h, { bays = 3, tiers = 2, deep = 0.5, white = true, canopy = 0 } = {}, detail) {
  const a = u - w / 2,
    b = u + w / 2;
  if (detail === 0) return w > 2 && flat(out, 'paint', W, a, b, y, y + h, 0.12, WOOD);
  if (detail === 1) {
    flat(out, 'paint', W, a, b, y, y + h, 0.12, WOOD);
    flat(out, 'gold', W, a - 0.3, b + 0.3, y + h, y + h + 0.34, 0.2, GILT_DEEP);
    return;
  }
  fbox(out, 'paint', W, a, b, y, y + h, -0.1, deep, WOOD, { bottom: true });
  fbox(out, 'paint', W, a + 0.18, b - 0.18, y - 0.16, y, -0.1, deep - 0.12, WOOD_LIGHT, { bottom: true });
  fbox(out, 'paint', W, a + 0.42, b - 0.42, y - 0.3, y - 0.16, -0.1, deep - 0.26, WOOD_DARK, { bottom: true });
  dentils(out, W, a - 0.1, b + 0.1, y + h, 0.2, deep, detail, 0.26);
  fbox(out, 'gold', W, a - 0.36, b + 0.36, y + h + 0.2, y + h + 0.52, -0.1, deep + 0.3, GILT, { bottom: true });
  if (canopy) {
    const top = y + h + 1.02,
      low = y + h + 0.72,
      d = deep + canopy;
    const p = (v, Y, e) => W.P(v, Y, e);
    const l = a - 0.75,
      r = b + 0.75;
    quad4(out, 'roof', p(l, low, d), p(r, low, d), p(r, top, -0.1), p(l, top, -0.1), RED);
    quad4(out, 'roof', p(r, low - 0.1, d), p(l, low - 0.1, d), p(l, top - 0.1, -0.1), p(r, top - 0.1, -0.1), SOFFIT);
    quad4(out, 'roof', p(l, low - 0.1, d), p(r, low - 0.1, d), p(r, low, d), p(l, low, d), RED_DEEP);
    quad4(out, 'roof', p(l, top - 0.1, -0.1), p(l, low - 0.1, d), p(l, low, d), p(l, top, -0.1), RED_DEEP);
    quad4(out, 'roof', p(r, low - 0.1, d), p(r, top - 0.1, -0.1), p(r, top, -0.1), p(r, low, d), RED_DEEP);
  }
  const lights = detail === 3 ? bays : Math.min(bays, 3),
    pad = white ? w * 0.13 : 0.06,
    step = (w - pad * 2) / lights,
    rise = h / tiers;
  for (let t = 0; t < tiers; t++) {
    const low = y + t * rise;
    if (detail === 3) {
      fbox(out, 'paint', W, a - 0.03, b + 0.03, low, low + 0.1, deep - 0.02, deep + 0.08, WOOD_LIGHT, { bottom: true });
      for (let i = 0; i < lights; i++)
        flat(
          out,
          'paint',
          W,
          a + pad + step * (i + 0.2),
          a + pad + step * (i + 0.8),
          low + 0.15,
          low + rise * 0.3,
          deep + 0.03,
          i % 2 ? OCHRE : BAND,
        );
    }
    for (let i = 0; i < lights; i++)
      pane(out, W, a + pad + step * (i + 0.5), low + rise * 0.36, step * 0.62, rise * 0.56, deep + 0.03, DARK);
    if (white && detail === 3)
      for (const v of [a + pad * 0.5, b - pad * 0.5]) {
        flat(out, 'paint', W, v - pad * 0.32, v + pad * 0.32, low + 0.16, low + rise * 0.5, deep + 0.03, CREAM);
        flat(out, 'paint', W, v - pad * 0.32, v + pad * 0.32, low + rise * 0.56, low + rise * 0.94, deep + 0.03, CREAM);
      }
  }
  if (detail === 3) {
    for (let i = 0; i <= lights; i++) {
      const v = a + pad + step * i;
      fbox(out, 'paint', W, v - 0.05, v + 0.05, y + 0.1, y + h, deep - 0.02, deep + 0.06, WOOD_LIGHT);
    }
    // the cheeks of the bay
    for (const [v, s] of [
      [a - 0.02, -1],
      [b + 0.02, 1],
    ]) {
      const q = [W.P(v, y + h * 0.3, deep * 0.2), W.P(v, y + h * 0.3, deep * 0.8), W.P(v, y + h * 0.8, deep * 0.8), W.P(v, y + h * 0.8, deep * 0.2)];
      quad4(out, 'paint', ...(s < 0 ? q : q.reverse()), CREAM);
    }
  }
}

/**
 * A low hipped roof: eave rectangle [x0, z0, x1, z1] at height y in frame T, rising to a smaller rectangle.
 * A closed body with a boarded underside; the corners turn up.
 */
function hip(out, slot, T, eave, y, rise, inner, color, detail, { thick = 0.16, lift = 0.22, seams = 0, horns = 0, under = SOFFIT, rim } = {}) {
  const stops = detail >= 2 ? [0, 0.12, 0.88, 1] : [0, 1];
  const ends = (r) => box(T, ...r);
  const E = ends(eave),
    I = ends(inner);
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const middle = lerp(E[0], E[2], 0.5);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const at = (t) => {
      const e = lerp(E[i], E[j], t),
        n = lerp(I[i], I[j], t),
        up = detail >= 1 && (t === 0 || t === 1) ? lift : 0;
      return { low: [e[0], y + up, e[1]], edge: [e[0], y + thick + up, e[1]], top: [n[0], y + rise, n[1]] };
    };
    for (let k = 0; k + 1 < stops.length; k++) {
      const p = at(stops[k]),
        q = at(stops[k + 1]);
      tri(out, slot, p.edge, q.edge, q.top, color[i % color.length]);
      tri(out, slot, p.edge, q.top, p.top, color[i % color.length]);
      tri(out, slot, p.low, q.low, q.edge, rim ?? color[0]);
      tri(out, slot, p.low, q.edge, p.edge, rim ?? color[0]);
      tri(out, 'paint', q.low, p.low, [middle[0], y + 0.02, middle[1]], under);
    }
    if (seams && detail === 3) {
      const length = Math.hypot(E[j][0] - E[i][0], E[j][1] - E[i][1]),
        n = Math.floor((length * 0.76) / seams);
      for (let s = 0; s <= n; s++) {
        const t = 0.12 + (0.76 * s) / n,
          w = 0.045 / length;
        const a = at(t - w),
          b = at(t + w),
          up = (p) => [p[0], p[1] + 0.045, p[2]];
        a.edge[1] = b.edge[1] = y + thick;
        quad4(out, slot, up(a.edge), up(b.edge), up(b.top), up(a.top), mix(color[i % color.length], [0.45, 0.3, 0.12, 1].slice(0, color[0].length), 0.22));
      }
    }
    if (horns && detail >= 2) {
      const c = at(0).edge,
        o = [c[0] - middle[0], c[2] - middle[1]],
        l = Math.hypot(...o),
        n = [o[0] / l, o[1] / l],
        r = 0.16 * horns;
      const tip = [c[0] + n[0] * 0.42 * horns, c[1] + 0.5 * horns, c[2] + n[1] * 0.42 * horns];
      const ring = [
        [c[0] + n[1] * r, c[1] - 0.02, c[2] - n[0] * r],
        [c[0] - n[0] * 1.1 * horns, c[1] + 0.32, c[2] - n[1] * 1.1 * horns],
        [c[0] - n[1] * r, c[1] - 0.02, c[2] + n[0] * r],
      ];
      for (let k = 0; k < 3; k++) tri(out, 'gold', ring[k], ring[(k + 1) % 3], tip, GILT);
      tri(out, 'gold', ring[2], ring[1], ring[0], GILT);
    }
  }
  if ((inner[2] - inner[0]) * (inner[3] - inner[1]) > 0.01)
    fan(
      out,
      slot,
      I.map(([x, z]) => [x, y + rise, z]),
      color[0],
    );
}

/** Rafter ends in a row under an eave. */
function rafters(out, W, y, reach, detail, step = 0.8) {
  if (detail < 3) return;
  const n = Math.max(2, Math.round((W.length - 0.4) / step));
  for (let i = 0; i < n; i++) {
    const u = 0.2 + ((W.length - 0.4) * (i + 0.5)) / n;
    fbox(out, 'paint', W, u - 0.08, u + 0.08, y - 0.2, y, -0.3, reach, i % 2 ? BAND_DARK : WOOD, { bottom: true });
  }
}

/** The gilt lantern storey between two roofs, with a row of gilt arches and a stepped cornice. */
function lantern(out, T, cx, cz, half, y0, y1, arches, detail) {
  const ring = box(T, cx - half, cz - half, cx + half, cz + half);
  const walls = sides(ring, y0, y1, 0);
  shell(out, 'paint', walls, y0, y1, WOOD);
  const h = y1 - y0;
  for (const W of walls) {
    if (detail === 0) continue;
    if (detail === 1) {
      flat(out, 'gold', W, 0.1, W.length - 0.1, y0 + h * 0.2, y0 + h * 0.6, 0.05, GILT_DEEP);
      continue;
    }
    const step = W.length / arches;
    for (let i = 0; i < arches; i++) {
      pane(out, W, step * (i + 0.5), y0 + h * 0.14, step * 0.7, h * 0.46, 0.06, detail === 3 ? BAND_DARK : OCHRE);
      if (detail === 3) pane(out, W, step * (i + 0.5), y0 + h * 0.16, step * 0.52, h * 0.39, 0.09, OCHRE);
    }
    dentils(out, W, -0.1, W.length + 0.1, y0 + h * 0.66, h * 0.1, 0.1, detail, 0.24);
    fbox(out, 'gold', W, -0.3, W.length + 0.3, y0 + h * 0.78, y1 - h * 0.02, 0, 0.3, GILT, { bottom: true });
  }
}

/** The gilt pinnacle: a bell, discs and a flame. */
function pinnacle(out, [x, z], y, h, detail) {
  const s = h / 1.7,
    n = [4, 5, 7, 10][detail];
  const full = [
    [0, 0.34],
    [0.16, 0.36],
    [0.22, 0.2],
    [0.34, 0.16],
    [0.44, 0.3],
    [0.6, 0.27],
    [0.72, 0.11],
    [0.82, 0.18],
    [0.95, 0.15],
    [1.05, 0.07],
    [1.3, 0.09],
    [1.7, 0.012],
  ];
  const rows = detail === 3 ? full : detail === 2 ? full.filter((_, i) => i % 2 === 0 || i === 11) : [full[0], full[4], full[11]];
  lathe(
    out,
    'gold',
    [x, z],
    rows.map(([a, r]) => [y + a * s, r * s, r * s]),
    n,
    GILT,
    { capBottom: true },
  );
}

/** A closed sheet of roofing between an eave line and an upper line of the same number of points [x, y, z]. */
function apron(out, outer, inner, color, thick = 0.18) {
  const down = ([x, y, z]) => [x, y - thick, z];
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      c = color[i % color.length];
    const [a, b, B, A] = [outer[i], outer[j], inner[j], inner[i]];
    tri(out, 'roof', a, b, B, c);
    tri(out, 'roof', a, B, A, c);
    tri(out, 'paint', down(b), down(a), down(A), SOFFIT);
    tri(out, 'paint', down(b), down(A), down(B), SOFFIT);
    quad4(out, 'roof', down(a), down(b), b, a, RED_DEEP);
  }
}

// ---------------------------------------------------------------------------------------------
// The houses
// ---------------------------------------------------------------------------------------------

/** The golden temple on the roof of the main block. */
function temple(out, detail) {
  const ring = box(HERE, -4.6, -5.6, 3.6, 2.6);
  const walls = sides(ring, 5.6, 10.6, 0.22);
  shell(out, 'wall', walls, 5.6, 10.6, WHITE);
  const [front, right, back, left] = walls;
  for (const W of [front, right, left, back]) {
    if (W === back && detail === 0) continue;
    const discs = W === front ? [0.95, 2.15, 5.75, 7.05] : W === right ? [0.45, 5.45, 7.6] : [1.2, 3.1, 5.1, 7];
    band(out, W, 9.02, 10.02, W === back && detail < 3 ? [] : discs, detail);
  }
  rabsel(out, front, 3.95, 6.98, 2.1, 2.85, { bays: 3, tiers: 3, canopy: 0.85 }, detail);
  rabsel(out, right, 2.95, 6.9, 2.5, 2.95, { bays: 5, tiers: 3, canopy: 0.85 }, detail);
  if (detail) {
    casement(out, right, 6.55, 7.7, 1, 2, detail);
    casement(out, left, 4.1, 7.4, 1, 1.5, detail);
  }
  for (const W of walls) rafters(out, W, 10.86, 1.05, detail);
  if (detail === 3)
    for (const W of walls) fbox(out, 'gold', W, 0.5, W.length - 0.5, 10.6, 10.8, -0.6, -0.2, GILT_DEEP);
  // three gilded roofs, each on its lantern
  const T = HERE,
    x = -0.5,
    z = -1.5;
  const roof = (half, y, rise, inner, horns, seams) =>
    hip(
      out,
      'gold',
      T,
      [x - half, z - half, x + half, z + half],
      y,
      rise,
      [x - inner, z - inner, x + inner, z + inner],
      [GILT, GILT_LIGHT, GILT, GILT_LIGHT],
      detail,
      { horns, seams, rim: GILT_DEEP, lift: 0.2 * horns },
    );
  if (detail) extrude(out, 'paint', box(HERE, x - 3.3, z - 3.3, x + 3.3, z + 3.3), 10.4, 10.95, WOOD_DARK, { bottom: true });
  roof(5.75, 10.86, 1.35, 1.75, 1, 0.62);
  lantern(out, T, x, z, 1.62, 12.05, 13.75, 4, detail);
  roof(2.95, 13.7, 0.85, 0.95, 0.8, 0.5);
  if (detail) lantern(out, T, x, z, 0.86, 14.4, 15.5, 3, detail);
  else lathe(out, 'paint', [x, z], [[14.4, 1.1, 1.1], [15.5, 1.1, 1.1]], 4, WOOD, { capTop: false, rotation: Math.PI / 4 });
  roof(1.55, 15.46, 0.85, 0.16, 0.6, 0.4);
  pinnacle(out, [x, z], 16.2, 1.75, detail);
}

/** A small gilt pavilion riding on a red roof. */
function pavilion(out, T, x, z, y, half, detail) {
  if (detail === 0) return pinnacle(out, T(x, z), y, 2.6, detail);
  lantern(out, T, x, z, half, y - 0.6, y + 1.35, 3, detail);
  hip(
    out,
    'gold',
    T,
    [x - half * 2, z - half * 2, x + half * 2, z + half * 2],
    y + 1.3,
    0.72,
    [x - 0.12, z - 0.12, x + 0.12, z + 0.12],
    [GILT, GILT_LIGHT, GILT, GILT_LIGHT],
    detail,
    { horns: 0.6, rim: GILT_DEEP, lift: 0.14 },
  );
  pinnacle(out, T(x, z), y + 1.95, 1.3, detail);
}

/** The main block: the tall left wing, the galleried recess, the right pavilion, under one red roof. */
function mainBlock(out, detail) {
  // the wing at the cliff
  const bay = sides(box(HERE, -13.4, -3, -10, 4.8), -5, 5.1, 0.25);
  shell(out, 'wall', bay, -5, 5.1, WHITE);
  strip(out, 'paint', bay[0], 0.7, 1.7, 0.05, BAND);
  dentils(out, bay[0], 0.1, bay[0].length - 0.1, 1.7, 0.16, 0.03, detail);
  rabsel(out, bay[0], 1.75, 2.2, 2.6, 2.1, { bays: 4, tiers: 2, deep: 0.4 }, detail);
  const wing = sides(box(HERE, -10.3, 2.4, -4.2, 10), -5.2, 5.1, 0.7);
  shell(out, 'wall', wing, -5.2, 5.1, WHITE);
  const [front, right, , left] = wing;
  band(out, front, 3.2, 4.4, [1.35, 2.7, 3.9, 5.2].slice(0, 4), detail);
  band(out, right, 3.2, 4.4, [1.1, 6.4], detail);
  if (detail) band(out, left, 3.2, 4.4, [], detail);
  if (detail) {
    for (const u of [0.95, 2.35, 3.75, 5.15]) casement(out, front, u, 0.7, 0.72, 1.5, detail);
    for (const u of [2, 4.6]) casement(out, front, u, 3.35, 0.9, 0.9, detail);
    casement(out, right, 6.6, 0.2, 0.7, 1.3, detail);
  }
  rabsel(out, right, 3.7, 2.3, 3, 1.9, { bays: 4, tiers: 2, deep: 0.35 }, detail);

  // the recess: a white back wall, a gallery on posts with its prayer wheels
  const recess = sides([HERE(-4.4, 2.4), HERE(3.6, 2.4), HERE(3.6, -3), HERE(-4.4, -3)], -0.6, 5.1, 0);
  shell(out, 'wall', recess, -0.6, 5.1, WHITE);
  if (detail >= 1) {
    const W = side(HERE(-4.3, 5.5), HERE(3.4, 5.5), 0, 5, 0),
      L = W.length;
    fbox(out, 'paint', W, 0, L, 2.1, 2.42, -3.1, 0, WOOD_DARK, { bottom: true });
    fbox(out, 'paint', W, 0, L, 4.36, 4.94, -0.5, 0.06, WOOD, { bottom: true });
    if (detail >= 2) {
      dentils(out, W, 0, L, 4.62, 0.2, 0.04, detail, 0.3);
      fbox(out, 'paint', W, 0, L, 2.5, 3.2, -0.12, 0.02, WOOD, { bottom: true });
      fbox(out, 'paint', W, 0, L, 3.62, 3.72, -0.14, 0.04, WOOD_LIGHT, { bottom: true });
      for (const u of [0.25, 2.55, 5, 7.4]) {
        fbox(out, 'paint', W, u - 0.13, u + 0.13, -0.1, 4.4, -0.3, -0.06, WOOD_DARK);
        fbox(out, 'paint', W, u - 0.4, u + 0.4, 4.14, 4.36, -0.32, -0.02, WOOD_LIGHT, { bottom: true });
      }
    }
    if (detail === 3) {
      const n = 19;
      for (let i = 0; i < n; i++) {
        const u = (L * (i + 0.5)) / n;
        const [x, , z] = W.P(u, 0, -0.05);
        lathe(
          out,
          'gold',
          [x, z],
          [
            [3.24, 0.12, 0.12],
            [3.6, 0.12, 0.12],
          ],
          6,
          i % 5 === 2 ? GILT_DEEP : GILT,
        );
        flat(out, 'paint', W, u - 0.13, u + 0.13, 2.62, 2.8, 0.05, i % 2 ? OCHRE : BAND);
        flat(out, 'paint', W, u - 0.13, u + 0.13, 2.88, 3.1, 0.05, DARK);
      }
    }
  }

  // the right pavilion over the drop
  const T = frame(6.2, 5.4, 6);
  const house = sides(box(T, -2.8, -9.4, 2.9, 0), -3.2, 5.1, 0.45);
  shell(out, 'wall', house, -3.2, 5.1, WHITE);
  const [face, flank] = house;
  band(out, face, 3.05, 4.3, [0.95, 5.05], detail);
  band(out, flank, 3.05, 4.3, [0.9, 2.2, 7.9], detail);
  rabsel(out, face, 2.95, 2.0, 2.5, 2.2, { bays: 4, tiers: 1, deep: 0.45, white: false }, detail);
  rabsel(out, flank, 5.2, 2.1, 2.1, 2.5, { bays: 3, tiers: 2, deep: 0.55 }, detail);
  if (detail) {
    flat(out, 'paint', flank, 3.3, 3.75, -1.8, 3, 0.07, BAND);
    casement(out, flank, 5.2, -1.2, 0.8, 1.3, detail);
    // the entrance
    flat(out, 'paint', face, 2.3, 3.4, 0, 1.45, 0.06, DARK);
  }
  if (detail >= 2) {
    for (const u of [2.2, 3.5]) fbox(out, 'gold', face, u - 0.12, u + 0.12, 0, 1.5, 0, 0.22, GILT_DEEP);
    fbox(out, 'gold', face, 1.9, 3.8, 1.5, 1.72, 0, 0.4, GILT, { bottom: true });
  }

  // the flight of steps from the court to the gallery
  if (detail >= 2) {
    const S = side(HERE(0.9, 6.5), HERE(3.9, 6.5), 0, 5, 0),
      n = detail === 3 ? 10 : 5;
    const ramp = (d0, d1, w, color) => {
      const p = (u, y, d) => S.P(u, y, d);
      quad4(out, 'paint', p(0, 2.3, d1), p(3, 0, d1), p(3, w, d1), p(0, 2.3 + w, d1), color);
      quad4(out, 'paint', p(3, 0, d0), p(0, 2.3, d0), p(0, 2.3 + w, d0), p(3, w, d0), color);
      quad4(out, 'paint', p(0, 2.3 + w, d1), p(3, w, d1), p(3, w, d0), p(0, 2.3 + w, d0), color);
      quad4(out, 'paint', p(3, 0, d1), p(0, 2.3, d1), p(0, 2.3, d0), p(3, 0, d0), color);
      quad4(out, 'paint', p(0, 2.3, d0), p(0, 2.3, d1), p(0, 2.3 + w, d1), p(0, 2.3 + w, d0), color);
      quad4(out, 'paint', p(3, 0, d1), p(3, 0, d0), p(3, w, d0), p(3, w, d1), color);
    };
    ramp(-0.08, 0, 0.3, WOOD_DARK);
    ramp(-0.98, -0.9, 0.3, WOOD_DARK);
    for (let i = 0; i < n; i++) {
      const u = (3 * (i + 0.5)) / n,
        y = 2.3 * (1 - (i + 0.5) / n) + 0.16;
      fbox(out, 'paint', S, u - 0.14, u + 0.14, y - 0.05, y, -0.9, -0.08, WOOD_LIGHT, { bottom: true });
    }
    fbox(out, 'paint', W0(1.7), 0, 1.5, 2.1, 2.42, -1.02, 0, WOOD_DARK, { bottom: true });
  }

  // the red roof, gathered up to the foot of the golden temple
  const up = [
    [-4.5, 2.5],
    [-4.5, 2.5],
    [-4.5, 2.5],
    [-2.4, 2.5],
    [-1.7, 2.5],
    [1.4, 2.5],
    [2, 2.5],
    [3.5, 2.5],
    [3.5, -4.6],
    [3.5, -5.5],
    [-4.5, -5.5],
    [-4.5, -3],
  ].map(([x, z]) => [x, 7, z]);
  const eave = [
    [-14.6, 5, 6],
    [-11.4, 5, 6.1],
    [-11.6, 4.95, 11.3],
    [-3.1, 5.05, 11.3],
    [-2.3, 5.2, 7.1],
    [2.6, 5.25, 6.9],
    [2.95, 5.3, 7],
    [10.6, 5.35, 6.1],
    [11.5, 5.75, -5],
    [6.4, 6.4, -8.6],
    [-4.5, 7.2, -9.4],
    [-14.6, 6.7, -7.4],
  ];
  const keep = (_, i) => detail || [0, 2, 3, 7, 8, 10, 11].includes(i);
  const colors = [RED_DEEP, RED, RED, RED_PALE, RED, RED_PALE, RED, RED_PALE, RED, RED_DEEP, RED_DEEP, RED_DEEP];
  apron(out, eave.filter(keep), up.filter(keep), colors.filter(keep));
  for (const W of [front, right, face, flank, bay[0]]) rafters(out, W, 5.02, 0.85, detail, 0.9);
  pavilion(out, HERE, -9.6, -0.6, 6.7, 0.75, detail);
}
/** The gallery's landing over the head of the steps. */
const W0 = (x) => side(HERE(x - 2.2, 6.5), HERE(x + 2, 6.5), 0, 5, 0);

/** The entrance court behind its curved, red-banded wall. */
const COURT = [
  [-4.6, 9.6],
  [-1.6, 10.4],
  [1.6, 10.7],
  [4.6, 10.3],
  [7.4, 9.1],
  [9.3, 7.2],
  [9.9, 5],
  [9.4, 4],
  [-4.6, 4],
];
function court(out, detail) {
  extrude(out, 'wall', COURT, -5.4, 0, WHITE, { bottom: true, topSlot: 'stone', topColor: PAVE });
  const normal = COURT.map((p, i) => {
    const a = COURT[Math.max(0, i - 1)],
      b = COURT[Math.min(6, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, d, y) => [COURT[i][0] + normal[i][0] * d, y, COURT[i][1] + normal[i][1] * d];
  for (let i = 0; i < 6; i++) {
    const j = i + 1;
    quad4(out, 'paint', at(i, 0.05, -0.75), at(j, 0.05, -0.75), at(j, 0.05, 0.12), at(i, 0.05, 0.12), BAND);
    // parapet: outer face, inner face, coping
    if (detail === 0) continue;
    quad4(out, 'wall', at(i, 0, 0), at(j, 0, 0), at(j, 0, 0.92), at(i, 0, 0.92), WHITE);
    quad4(out, 'wall', at(j, -0.4, 0), at(i, -0.4, 0), at(i, -0.4, 0.92), at(j, -0.4, 0.92), WHITE);
    quad4(out, 'stone', at(i, 0.12, 1.06), at(j, 0.12, 1.06), at(j, -0.52, 1.06), at(i, -0.52, 1.06), COPING);
    quad4(out, 'stone', at(i, 0.12, 0.9), at(j, 0.12, 0.9), at(j, 0.12, 1.06), at(i, 0.12, 1.06), COPING);
    quad4(out, 'stone', at(j, -0.52, 0.9), at(i, -0.52, 0.9), at(i, -0.52, 1.06), at(j, -0.52, 1.06), COPING);
    quad4(out, 'stone', at(j, 0.12, 0.9), at(i, 0.12, 0.9), at(i, -0.52, 0.9), at(j, -0.52, 0.9), COPING);
  }
  if (detail === 0) return;
  const end = (i) => [at(i, 0.12, 0), at(i, -0.52, 0), at(i, -0.52, 1.06), at(i, 0.12, 1.06)];
  quad4(out, 'wall', ...end(6), WHITE);
  quad4(out, 'wall', ...end(0).reverse(), WHITE);
  if (detail < 2) return;
  // a little roofed shrine at the wing's foot
  const T = frame(-2.6, 8.2);
  extrude(out, 'wall', box(T, -0.9, -0.7, 0.9, 0.7), 0, 1.5, WHITE);
  hip(out, 'roof', T, [-1.5, -1.3, 1.5, 1.3], 1.5, 0.5, [-0.5, -0.1, 0.5, 0.1], [RED_DEEP, RED], detail, { lift: 0 });
  pinnacle(out, T(0, 0), 1.98, 0.8, detail);
}

/** The upper ledge, turned 40 degrees to the cliff: second temple, lattice gallery, steps and tower house. */
const UPPER = frame(7.4, -22.4, 40);
function upperRow(out, detail) {
  // the second temple
  const hall = sides(box(UPPER, -20.6, -4.8, -10.6, 1.6), 8, 14.5, 0.25);
  shell(out, 'wall', hall, 8, 14.5, WHITE);
  const [front, flank] = hall;
  band(out, front, 12.6, 13.7, [2.2, 8.6], detail);
  band(out, flank, 12.6, 13.7, [1, 5], detail);
  rabsel(out, front, 5.6, 10.2, 4.4, 2.9, { bays: 6, tiers: 2, canopy: 0.9 }, detail);
  if (detail) casement(out, front, 9, 9.9, 0.8, 2.3, detail);
  for (const W of hall.slice(0, 2)) rafters(out, W, 14.72, 1, detail);
  hip(out, 'roof', UPPER, [-22, -6, -9.2, 3.1], 14.7, 1.5, [-18.5, -1.9, -12.5, -1.1], [RED, RED_PALE, RED_DEEP, RED_DEEP], detail, {
    lift: 0,
    rim: RED_DEEP,
  });
  if (detail) extrude(out, 'paint', box(UPPER, -20, -4.2, -11.2, 1), 14.3, 14.78, WOOD_DARK, { bottom: true });
  pavilion(out, UPPER, -15.4, -1.4, 16.4, 0.95, detail);

  // the lattice-windowed gallery
  const gallery = sides(box(UPPER, -10.8, -4.8, -4.4, 0.2), 8, 12.9, 0.1);
  shell(out, 'wall', gallery, 8, 12.9, WHITE);
  rabsel(out, gallery[0], 2.7, 9.7, 4.2, 2.6, { bays: 7, tiers: 2, deep: 0.35, white: false }, detail);
  if (detail) flat(out, 'paint', gallery[0], 5.2, 6.1, 9, 11.4, 0.06, DARK);
  hip(out, 'roof', UPPER, [-11.2, -5.4, -3.9, 1.5], 12.95, 1, [-10, -3.4, -5, -2.8], [RED_DEEP, RED, RED_DEEP, RED_DEEP], detail, {
    lift: 0,
    rim: RED_DEEP,
  });
  // the white chorten between the roofs
  if (detail >= 1) {
    const [x, z] = UPPER(-8.4, -1.2);
    lathe(
      out,
      'wall',
      [x, z],
      [
        [13.2, 0.7, 0.7],
        [14.2, 0.62, 0.62],
        [14.7, 0.8, 0.8],
        [15.15, 0.55, 0.55],
        [15.35, 0.18, 0.18],
      ],
      [4, 5, 8, 12][detail],
      WHITE,
    );
    pinnacle(out, [x, z], 15.3, 1.3, detail);
  }
  // steps up to the tower house
  const S = side(UPPER(-4.4, 0.2), UPPER(-3, 0.2), 0, 5, 0),
    n = [0, 1, 7, 14][detail];
  for (let i = 0; i < n; i++)
    fbox(out, 'stone', S, 0, S.length, 8, 9 + (3 * (i + 1)) / n, -(4 * (i + 1)) / n, -(4 * i) / n, MASONRY);

  // the tower house
  const tower = sides(box(UPPER, -3.1, -14.6, 3.1, 0), 7.6, 16.4, 0.62);
  shell(out, 'wall', tower, 7.6, 16.4, WHITE);
  const [face, long, , near] = tower;
  band(out, face, 14.3, 15.5, [1.25, 4.95], detail);
  band(out, long, 14.3, 15.5, [1.4, 3.3, 5.2, 7.4, 9.6, 11.5, 13.2], detail);
  if (detail) band(out, near, 14.3, 15.5, [2, 6, 10], detail);
  rabsel(out, face, 3.1, 13, 2.2, 2.4, { bays: 3, tiers: 2, white: false }, detail);
  rabsel(out, face, 3.1, 10.2, 1.4, 1.9, { bays: 2, tiers: 1, deep: 0.3, white: false }, detail);
  if (detail) {
    for (const u of [2.4, 6.3, 10.4, 13]) casement(out, long, u, 13, 1, 1.9, detail);
    for (const u of [2.4, 5.6]) casement(out, long, u, 10.1, 0.9, 1.5, detail);
    for (const u of [9.8, 12.6]) casement(out, long, u, 10.4, 0.9, 1.5, detail);
  }
  for (const W of [face, long, near]) rafters(out, W, 16.7, 1, detail);
  if (detail) extrude(out, 'paint', box(UPPER, -2.1, -13.6, 2.1, -1), 16.2, 16.78, WOOD_DARK, { bottom: true });
  hip(out, 'roof', UPPER, [-4.1, -15.6, 4.1, 1.4], 16.7, 0.9, [-1.9, -12.8, 1.9, -1.2], [RED, RED_PALE, RED_DEEP, RED], detail, {
    lift: 0.1,
    rim: RED_DEEP,
  });
  // its two upper storeys: the front one gilded, the rear one taller
  lantern(out, UPPER, 0.3, -3, 1.5, 17.3, 18.75, 4, detail);
  hip(out, 'gold', UPPER, [-2.4, -5.7, 3, -0.3], 18.7, 0.8, [0.2, -3.1, 0.4, -2.9], [GILT, GILT_LIGHT, GILT, GILT_LIGHT], detail, {
    horns: 0.7,
    seams: 0.5,
    rim: GILT_DEEP,
    lift: 0.15,
  });
  pinnacle(out, UPPER(0.3, -3), 19.4, 1.6, detail);
  const rear = sides(box(UPPER, -2.4, -13.4, 2.2, -6.6), 17.2, 19.2, 0.1);
  shell(out, 'wall', rear, 17.2, 19.2, WHITE);
  if (detail) for (const W of rear) strip(out, 'paint', W, 18, 18.9, 0.05, BAND);
  if (detail) {
    casement(out, rear[1], 2, 17.7, 0.9, 1.2, detail);
    casement(out, rear[1], 4.8, 17.7, 0.9, 1.2, detail);
    casement(out, rear[0], 2.2, 17.7, 0.9, 1.2, detail);
  }
  hip(out, 'roof', UPPER, [-3.5, -14.5, 3.3, -5.5], 19.3, 0.9, [-0.3, -11.4, 0.1, -8.6], [RED, RED_PALE, RED_DEEP, RED], detail, {
    lift: 0.1,
    rim: RED_DEEP,
  });
  pinnacle(out, UPPER(-0.1, -10), 20.1, 1.5, detail);

  // the stone parapet and retaining wall along the ledge
  const edge = [UPPER(-20, 3.2), UPPER(-11, 3.6), UPPER(-4.6, 2.4), UPPER(-3.4, 1.4)];
  for (let i = 0; detail && i + 1 < edge.length; i++) {
    const W = side(edge[i], edge[i + 1], 7, 9.5, 0);
    fbox(out, 'stone', W, -0.1, W.length + 0.1, 5.6, 9.35, -0.7, 0, i % 2 ? MASONRY : PAVE, { bottom: true });
    if (detail >= 2) fbox(out, 'stone', W, -0.15, W.length + 0.15, 9.35, 9.5, -0.8, 0.1, COPING, { bottom: true });
  }
}

/** The lodging house on its fenced terrace, with the tall prayer flag. */
function lodge(out, detail) {
  const T = frame(0, 26.2, -4);
  const house = sides(box(T, -5.2, -3, 5, 3), -11, -3.2, 0.25);
  shell(out, 'wall', house, -11, -3.2, WHITE);
  const [front, right] = house;
  if (detail) {
    for (const u of [1.1, 2.6, 4.1, 5.6]) casement(out, front, u, -5.4, 0.75, 1.35, detail);
    rabsel(out, front, 8.2, -5.6, 2.6, 1.8, { bays: 4, tiers: 1, deep: 0.35, white: false }, detail);
    flat(out, 'paint', front, 7.7, 8.6, -9.6, -7.6, 0.06, DARK);
    casement(out, right, 3, -5.4, 0.8, 1.3, detail);
  }
  for (const W of [front, right]) rafters(out, W, -2.98, 0.8, detail);
  if (detail) extrude(out, 'paint', box(T, -4.4, -2.2, 4.2, 2.2), -3.4, -2.94, WOOD_DARK, { bottom: true });
  hip(out, 'roof', T, [-6.4, -4.2, 6.2, 4.2], -3, 1.5, [-3.6, -0.3, 3.4, 0.3], [RED, RED_PALE, RED_DEEP, RED_DEEP], detail, {
    lift: 0,
    rim: RED_DEEP,
  });
  // annexes to both sides
  const small = (x0, z0, x1, z1, top, color) => {
    if (detail === 0) return;
    const w = sides(box(T, x0, z0, x1, z1), -11, top, 0.1);
    shell(out, 'wall', w, -11, top, WHITE);
    if (detail) casement(out, w[0], (x1 - x0) / 2, top - 1.6, 1.3, 1, detail);
    if (detail >= 2) dentils(out, w[0], 0.1, x1 - x0 - 0.1, top - 0.3, 0.16, 0.02, detail);
    hip(out, 'roof', T, [x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.7], top, 0.7, [x0 + 0.6, z0 + 0.7, x1 - 0.6, z0 + 0.9], [color], detail, {
      lift: 0,
      rim: RED_DEEP,
    });
  };
  small(-7.6, 0.2, -5, 3.4, -5.7, RED_DEEP);
  small(4.8, 0.4, 8, 4.4, -6.7, RED_PALE);
  // the terrace: a white fence round the edge and the flag mast
  if (detail < 1) return;
  const fence = [
    [-7.6, 35.6],
    [-3.6, 37.8],
    [1.8, 37.6],
    [6.4, 35],
    [8.9, 31],
    [8.9, 31],
  ];
  for (let i = 0; i + 2 < fence.length; i++) {
    const W = side(fence[i], fence[i + 1], -10, -8, 0);
    fbox(out, 'wall', W, -0.06, W.length + 0.06, -9.2, -9.05, -0.1, 0.02, WHITE, { bottom: true });
    if (detail < 2) continue;
    const n = Math.round(W.length / (detail === 3 ? 0.9 : 1.8));
    for (let k = 0; k <= n; k++) {
      const u = (W.length * k) / n;
      fbox(out, 'wall', W, u - 0.1, u + 0.1, -10.2, -8.85, -0.16, 0.06, WHITE);
    }
  }
  lathe(
    out,
    'wall',
    [2.6, 34],
    [
      [-10.2, 0.16, 0.16],
      [-1.2, 0.09, 0.09],
    ],
    detail === 3 ? 8 : 4,
    WHITE,
  );
  pinnacle(out, [2.6, 34], -1.25, 1, Math.min(detail, 2));
  if (detail >= 2) {
    const F = side([2.68, 34], [3.4, 34], 0, 1, 0);
    fbox(out, 'paint', F, 0, 0.62, -9, -1.6, -0.02, 0.02, WHITE, { bottom: true });
  }
}

/** The cliff, crags and what grows on them. */
function site(out, detail) {
  const [stations, rows] = [
    [8, 5],
    [22, 13],
    [50, 28],
    [96, 56],
  ][detail];
  cliff(out, stations, rows);
  const spacing = [13, 6, 2.8, 1.5][detail],
    rough = [0.2, 0.5, 0.9, 1][detail];
  const falls = (n, grow) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i + 1) / n;
      return [t, grow * (0.25 + 0.75 * t) - 0.3 * Math.sin(t * 7)];
    });
  const n = [1, 4, 8, 16][detail];
  const ring = (points) => points.filter((_, i) => detail || i % 2 === 0);
  crag(out, ring(COURT_CRAG), -44, falls(n, 5.5), spacing, 41, rough, [-2, 0, -0.6]);
  crag(out, ring(LEDGE_CRAG), -56, falls(n + 1, 6.5), spacing, 57, rough, [-1, -22, 8.5]);
  crag(out, ring(TERRACE_CRAG), -34, falls(Math.max(2, n - 2), 5), spacing, 73, rough, [0, 30, -9.8]);
  boulder(out, detail);
  if (detail >= 1) {
    fir(out, 13.6, -9.6, -21.5, 27.5, 3.6, 5, detail);
    fir(out, 16, -13, -31.5, 32.5, 3.8, 6, detail);
    fir(out, 12.4, -14.6, -12, 17, 2.7, 7, detail);
    fir(out, -11.4, 17.5, -8, 13, 2.4, 8, detail);
    fir(out, -9.8, 21.4, -9, 11, 2, 9, detail);
  }
  if (detail >= 2) {
    const bushes = [
      [-8, 15.4, -5],
      [-5, 15, -4.8],
      [-2, 14.8, -4.6],
      [1, 14.4, -4],
      [4, 14, -4],
      [7, 12.8, -3.8],
      [10.2, 10.6, -3.8],
      [-3.4, 16.8, -7],
      [0.2, 17, -7.4],
      [4, 16.4, -8],
      [8, 15, -8],
      [9.6, 22, -9.6],
      [10.6, 27, -10.6],
      [10.4, 33.6, -10.8],
      [6, 38.6, -10.8],
      [0, 40.4, -11],
      [-6, 39.8, -11],
      [10.2, -16.8, 7],
      [12.4, -20, 6.6],
      [9, -13.4, 6],
      [14.6, -25.6, 5],
      [12.6, 13.6, -11],
      [2, 19.4, -9.4],
      [-6.6, 19.2, -8.6],
    ];
    bushes.forEach(([x, z, y], i) => {
      const r = 0.8 + 0.6 * chance(i, 3, 19);
      for (let k = 0; k < (detail === 3 ? 4 : 1); k++)
        bush(
          out,
          [x + (k ? 1.5 * r * (chance(i, k, 5) - 0.5) * 2 : 0), y - 0.25 * k * r, z + (k ? 1.3 * r * (chance(i, k, 6) - 0.5) * 2 : 0)],
          r * (1 - 0.13 * k),
          i * 5 + k,
          detail,
        );
    });
  }
}

const draw = (detail) => (out) => {
  site(out, detail);
  mainBlock(out, detail);
  court(out, detail);
  temple(out, detail);
  upperRow(out, detail);
  lodge(out, detail);
};
const raw = { skyline: draw(0), district: draw(1), street: draw(2), closeup: draw(3) };
const wrap = (body, maxTriangles) =>
  layered(outward(body, { maxTriangles }), { over: ['rock', 'stone', 'green', 'wall', 'roof', 'paint', 'gold'] });
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
