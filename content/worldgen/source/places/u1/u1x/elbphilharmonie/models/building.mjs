/**
 * Elbphilharmonie, Hamburg (Herzog & de Meuron, 2017): the brick warehouse Kaispeicher A (Werner Kallmorgen,
 * 1966) with a glass body of the same plan on top, the open Plaza between the two and a roof of concave
 * bowls whose peaks rise from the city side to the western tip.
 *
 * Frame (footprint.json): +Z looks over the Elbe, along the normal of the long south front; +X runs along it
 * to the east; Y = 0 is the street. The plan is the mapped outline with the corners A north-west,
 * B north-east, C south-east, D south-west. Every front is addressed by s, metres from its left end seen from
 * outside. Heights, crest line, arches, loggias and openings were read through cameras fitted to four
 * photographs (spec.json). Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16, metallic: 0.3 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  roof: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.7 },
  dark: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.7, metallic: 0.1 },
};

const BRICK = rgb('9e5743'),
  BRICK_NEW = rgb('a65d47'),
  BRICK_DARK = rgb('8d4836'),
  PANE = [rgb('6f8ba0'), rgb('65819a'), rgb('7893a6'), rgb('6a869b')],
  // The coarse levels have no printed dots and lenses, which darken the panes of the closeup.
  PANE_FAR = [rgb('5b768c'), rgb('526d84'), rgb('637e92'), rgb('577187')],
  LENS = [rgb('3f566b'), rgb('364b60'), rgb('4a6277'), rgb('3a5167')],
  RING = rgb('567186'),
  EYE = rgb('1b242b'),
  MULLION = rgb('2b3843'),
  PLAZA = [rgb('3f5561'), rgb('4b626d')],
  WHITE = rgb('e6e2da'),
  SOFFIT = rgb('cfc8bd'),
  DARK = rgb('2a2d30'),
  STEEL = [rgb('3b3c3e'), rgb('47484a')],
  DECK = rgb('8d7a69'),
  ROOF = [rgb('c9c9c5'), rgb('c2c3c0'), rgb('d0cfca')],
  ROOF_FAR = [rgb('d6d5d0'), rgb('d0d0cc'), rgb('dbdad5')],
  PLATE = [rgb('ecebe6'), rgb('e4e4e0')];

const DEEP = -3;
const DECK_Y = 26.5;
const BRICK_TOP = 27.4;
const BODY = 31.1;
const STOREY = 3.345;
/** Corners of the mapped outline. */
const [A, B, C, D] = [
  [-68.98, 2.35],
  [24.5, -51.18],
  [66.1, 20.72],
  [-58.69, 20.72],
];

const pick = (detail, ...values) => values[detail];
const mix = (a, b, t) => a + (b - a) * t;
const hash = (...n) => {
  let v = 17;
  for (const k of n) v = Math.imul(v ^ (Math.round(k * 97) + 0x9e37), 0x5bd1e995) ^ (v >>> 13);
  return ((v ^ (v >>> 15)) >>> 0) / 4294967296;
};

/** A vertical front from a to b, left to right as seen from outside. */
function front(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n = [-e[1], e[0]];
  const p = (s, d = 0) => [a[0] + e[0] * s + n[0] * d, a[1] + e[1] * s + n[1] * d];
  return { L, p, at: (s, y, d = 0) => [p(s, d)[0], y, p(s, d)[1]] };
}
/** The outline moved inwards by a distance for each front (south, east, north, west). */
function inset([s, e, n, w]) {
  const move = (a, b, d) => {
    const f = front(a, b);
    return [f.p(0, -d), f.p(f.L, -d)];
  };
  const cross = ([p, q], [r, t]) => {
    const [ux, uz, vx, vz] = [q[0] - p[0], q[1] - p[1], t[0] - r[0], t[1] - r[1]];
    const k = ((r[0] - p[0]) * vz - (r[1] - p[1]) * vx) / (ux * vz - uz * vx);
    return [p[0] + ux * k, p[1] + uz * k];
  };
  const [S, E, N, W] = [move(D, C, s), move(C, B, e), move(B, A, n), move(A, D, w)];
  return { D: cross(W, S), C: cross(S, E), B: cross(E, N), A: cross(N, W) };
}
const fronts = (q) => ({ S: front(q.D, q.C), E: front(q.C, q.B), N: front(q.B, q.A), W: front(q.A, q.D) });
const GLASS = fronts({ A, B, C, D });
// The glass body overhangs the warehouse a little towards the river.
const BASE = inset([1, 0, 0, 0]);
const WALLS = fronts(BASE);

/** The roof: concave bowls [x, z, lowest point, curvature] that meet in ridges; fitted to the crest line. */
const BOWLS = [
  [-30.4, 11.7, 82.7, 0.03],
  [11.1, 4.7, 64.7, 0.027],
  [53.2, 14.8, 68.8, 0.0214],
  [44.6, 4, 68.2, 0.0223],
  [25, -32.4, 68.5, 0.0156],
  [22.5, -31.3, 65.8, 0.0235],
  [-9, -15.9, 69.8, 0.0212],
  [-45.2, 4.5, 79.6, 0.0465],
  [-55, 4.6, 86.3, 0.0517],
];
const roofY = (x, z) => Math.min(...BOWLS.map(([u, w, y, k]) => y + k * ((x - u) ** 2 + (z - w) ** 2)));
/** The same with the ridges rounded over a metre or two, so that a coarse grid does not tear them into teeth. */
const roundedRoofY = (x, z) => {
  const ys = BOWLS.map(([u, w, y, k]) => y + k * ((x - u) ** 2 + (z - w) ** 2));
  const low = Math.min(...ys);
  return low - 0.6 * Math.log(ys.reduce((sum, y) => sum + Math.exp((low - y) / 0.6), 0));
};
const bowlAt = (x, z) => {
  const ys = BOWLS.map(([u, w, y, k]) => y + k * ((x - u) ** 2 + (z - w) ** 2));
  return ys.indexOf(Math.min(...ys));
};
const crest = (side, s) => roofY(...GLASS[side].p(s));

/** Peaks of the crest line along every front, and the arches of the Plaza [left foot, right foot, height, fullness]. */
const PEAKS = { S: [0, 41.5, 88.6, GLASS.S.L], E: [0, 44.8, GLASS.E.L], N: [0, 29.6, 76.3, GLASS.N.L], W: [0, 10.5, GLASS.W.L] };
const ARCH = { S: [57.5, 84.1, 5.1, 0.8], N: [27.7, 37.5, 15.2, 0.55] };
const COUNTS = {
  S: [[4, 4, 4], [6, 7, 5], [10, 11, 8], [10, 11, 8]],
  E: [[3, 3], [5, 5], [11, 9], [18, 16]],
  N: [[4, 4, 4], [5, 7, 6], [7, 11, 7], [7, 11, 7]],
  W: [[1, 1], [2, 2], [2, 3], [2, 3]],
};
const archY = (side, s) => {
  const a = ARCH[side];
  if (!a || s <= a[0] || s >= a[1]) return BODY;
  const t = (2 * s - a[0] - a[1]) / (a[1] - a[0]);
  return BODY + a[2] * Math.pow(1 - t * t, a[3]);
};
function stations(side, detail) {
  const out = [];
  COUNTS[side][detail].forEach((n, i) => {
    for (let k = 0; k < n; k++) out.push(mix(PEAKS[side][i], PEAKS[side][i + 1], k / n));
  });
  return [...out, GLASS[side].L];
}

/** Loggias of the flats as [column, storey] of the pane grid, from the left end; the large openings in metres. */
const LOGGIAS = {
  S: '0,6 0,9 0,12 0,14 0,16 1,4 1,5 1,7 1,8 1,10 1,11 1,13 1,15 1,17 2,8 2,9 2,12 2,14 2,16 3,6 3,7 3,10 3,11 3,15 4,5 4,9 4,13 4,16 5,8 5,12 5,13 5,14 6,9 6,14 7,11 7,15 8,12 8,13 9,14 19,2 26,10',
  N: '16,13 17,14 18,13 18,15 18,16 19,6 19,9 19,12 19,14 19,16 20,7 20,8 20,10 20,11 20,13 20,15 21,6 21,8 21,9 21,11 21,12 21,14 22,5 22,7 22,10 22,13 22,15 23,3 23,4',
  W: '0,5 0,8 0,11 0,15 1,4 1,7 1,10 1,13 2,2 2,3 2,5 2,7 2,8 2,11 2,13 2,15 2,16 3,4 3,6 3,9 3,12 3,14',
  E: '',
};
const LARGE = { S: [[80.2, 59.2], [78.1, 49.4], [67.6, 44.3]], N: [[68.8, 60.5], [32.5, 54.6], [75.3, 50.6]], E: [], W: [] };

/** Horizontal slices of a column [s0, s1] whose foot and head slope: polygons [[s, y], ...]. */
function slices(s0, s1, foot, head, lines) {
  const cut = (poly, y, keepAbove) => {
    const out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const [a, b] = [p[1] - y, q[1] - y];
      if (keepAbove ? a >= 0 : a <= 0) out.push(p);
      if (a * b < 0) out.push([mix(p[0], q[0], a / (a - b)), y]);
    });
    return out;
  };
  const whole = [[s0, foot[0]], [s1, foot[1]], [s1, head[1]], [s0, head[0]]];
  return lines.slice(0, -1).map((y, i) => cut(cut(whole, y, true), lines[i + 1], false));
}
const area = (p) => Math.abs(p.reduce((sum, a, i) => sum + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;

function polygon(out, slot, f, points, d, color) {
  for (let i = 1; i + 1 < points.length; i++)
    tri(out, slot, f.at(...points[0], d), f.at(...points[i], d), f.at(...points[i + 1], d), color);
}
const oval = (s, y, w, h, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + turn) * 2 * Math.PI) / n;
    // Fuller than an ellipse, like the printed openings.
    const full = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.8);
    return [s + w * full(Math.cos(a)), y + h * full(Math.sin(a))];
  });

/** A loggia: a white bar above a U-shaped frame, dark inside. */
function loggia(out, f, s, y, w, h, detail) {
  if (detail < 2) {
    polygon(out, 'white', f, [[s - w * 0.7, y - h * 0.62], [s + w * 0.7, y - h * 0.62], [s + w * 0.95, y + h], [s - w * 0.95, y + h]], 0.1, rgb('a9aaa6'));
    return;
  }
  const n = detail === 3 ? 8 : 5;
  const rim = (k) => [[s - w * k, y + h], ...Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI + (i * Math.PI) / n;
    return [s + w * k * Math.cos(a), y + h * 0.1 + h * (1.1 - (1 - k)) * Math.sin(a)];
  }), [s + w * k, y + h]];
  const [outer, inner] = [rim(1), rim(0.84)];
  polygon(out, 'dark', f, [...inner].map((p) => [p[0], Math.min(p[1], y + h - 0.05)]), 0.06, DARK);
  const half = Math.floor(inner.length / 2);
  polygon(out, 'glass', f, inner.slice(2, -2), 0.1, PANE[half % 4]);
  const d = 0.22;
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, c, e] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
    polygon(out, 'white', f, [a, b, c, e], d, WHITE);
    if (detail === 3) {
      quad4(out, 'white', f.at(...a, -0.05), f.at(...b, -0.05), f.at(...b, d), f.at(...a, d), WHITE);
      quad4(out, 'white', f.at(...e, d), f.at(...c, d), f.at(...c, 0), f.at(...e, 0), SOFFIT);
    }
  }
  const [l, r, t, b] = [s - w * 1.05, s + w * 1.05, y + h + 0.16, y + h - 0.12];
  polygon(out, 'white', f, [[l, b], [r, b], [r, t], [l, t]], d + 0.05, WHITE);
  if (detail === 3) {
    quad4(out, 'white', f.at(l, t, d + 0.05), f.at(r, t, d + 0.05), f.at(r, t, 0), f.at(l, t, 0), WHITE);
    quad4(out, 'white', f.at(l, b, 0), f.at(r, b, 0), f.at(r, b, d + 0.05), f.at(l, b, d + 0.05), SOFFIT);
  }
}

/** A window that bulges out at one edge like a tuning fork, with the dark slit beside it. */
function eye(out, f, s, y) {
  const n = 4;
  const p = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return { y: y - 1.15 + 2.3 * t, d: 0.05 + 0.5 * Math.sin(Math.PI * t), w: 0.32 * Math.sin(Math.PI * t), r: 0.1 + 0.85 * Math.sin(Math.PI * t) };
  });
  for (let i = 0; i < n; i++) {
    const [a, b] = [p[i], p[i + 1]];
    polygon(out, 'dark', f, [[s - a.w, a.y], [s + 0.02, a.y], [s + 0.02, b.y], [s - b.w, b.y]].filter((q, k, l) => k === 0 || Math.hypot(q[0] - l[k - 1][0], q[1] - l[k - 1][1]) > 0.03), 0.05, EYE);
    const at = (q, u, d) => f.at(u, q.y, d);
    quad4(out, 'glass', at(a, s + 0.02, a.d), at(a, s + a.r, 0.05), at(b, s + b.r, 0.05), at(b, s + 0.02, b.d), LENS[(i + 1) % 4]);
    if (i === 0) tri(out, 'dark', at(a, s + 0.02, 0.05), at(b, s + 0.02, b.d), at(b, s + 0.02, 0.05), EYE);
    else if (i === n - 1) tri(out, 'dark', at(a, s + 0.02, 0.05), at(a, s + 0.02, a.d), at(b, s + 0.02, 0.05), EYE);
    else quad4(out, 'dark', at(a, s + 0.02, 0.05), at(a, s + 0.02, a.d), at(b, s + 0.02, b.d), at(b, s + 0.02, 0.05), EYE);
  }
}

function glassFront(out, side, detail) {
  const f = GLASS[side];
  const seed = 'SENW'.indexOf(side) + 1;
  const ss = stations(side, detail);
  const arch = ARCH[side];
  // The arch needs its own points, close enough to look round; they divide only the panes it cuts.
  const own = arch ? Array.from({ length: pick(detail, 2, 4, 10, 16) + 1 }, (_, i, n = pick(detail, 2, 4, 10, 16)) => mix(arch[0], arch[1], (1 - Math.cos((Math.PI * i) / n)) / 2)) : [];
  const step = STOREY * pick(detail, 9, 3, 1, 1);
  const lines = [BODY];
  while (lines[lines.length - 1] < 101) lines.push(lines[lines.length - 1] + step);
  const tones = detail < 2 ? PANE_FAR : PANE;
  const small = LOGGIAS[side] ? LOGGIAS[side].split(' ').map((v) => v.split(',').map(Number)) : [];
  const pitch = f.L / { S: 29, E: 20, N: 25, W: 5 }[side];
  const spots = small.map(([c, r]) => [(c + 0.5) * pitch, BODY + (r + 0.5) * STOREY]);
  const nearSpot = (s, y) => spots.some(([a, b]) => Math.abs(a - s) < 1.9 && Math.abs(b - y) < 1.6) || LARGE[side].some(([a, b]) => Math.abs(a - s) < 3.9 && Math.abs(b - y) < 3.6);
  for (let i = 0; i + 1 < ss.length; i++) {
    const [s0, s1] = [ss[i], ss[i + 1]];
    const head = [crest(side, s0), crest(side, s1)];
    const foot = [archY(side, s0), archY(side, s1)];
    const cuts = [s0, ...own.filter((s) => s > s0 + 0.05 && s < s1 - 0.05), s1];
    const sill = Math.max(...cuts.map((s) => archY(side, s)));
    slices(s0, s1, [BODY, BODY], head, lines).forEach((p, row) => {
      if (p.length < 3 || area(p) < 0.02) return;
      const tone = tones[Math.floor(hash(seed, i, row) * 4)];
      if (lines[row] > sill - 0.01) polygon(out, 'glass', f, p, 0, tone);
      else
        for (let k = 0; k + 1 < cuts.length; k++) {
          const [a, b] = [cuts[k], cuts[k + 1]];
          const roofs = [a, b].map((s) => mix(head[0], head[1], (s - s0) / (s1 - s0)));
          const q = slices(a, b, [archY(side, a), archY(side, b)], roofs, lines)[row];
          if (q.length > 2 && area(q) > 0.01) polygon(out, 'glass', f, q, 0, tone);
        }
      if (detail < 2) return;
      // The clear opening of every pane, wide or narrow, in its printed ring.
      const w = s1 - s0;
      const [sm, ym] = [(s0 + s1) / 2, lines[row] + STOREY / 2];
      if (w < 1.4 || Math.min(...head) < lines[row + 1] + 0.05 || sill > lines[row] + 0.05 || nearSpot(sm, ym)) return;
      const g = hash(seed, i, row, 5);
      const pair = side === 'E' || (side === 'S' && s0 > 74) || (side === 'N' && s1 < 36);
      const half = side === 'E' && detail === 3 ? 0.4 : 0.3 + g * 0.14;
      const lean = pair ? (i % 2 ? -0.06 : 0.06) : (hash(seed, i, row, 9) - 0.5) * 0.08;
      if (detail === 3) polygon(out, 'glass', f, oval(sm + lean * w, ym, w * half + 0.12, 1.32, 10, 0.5), 0.05, RING);
      polygon(out, 'glass', f, oval(sm + lean * w, ym, w * half - (detail === 3 ? 0.12 : 0), detail === 3 ? 1.02 : 1.15, detail === 3 ? 8 : 6, detail === 3 ? 0.5 : 0), detail === 3 ? 0.1 : 0.06, LENS[Math.floor(hash(seed, i, row, 3) * 4)]);
    });
    if (detail === 3) {
      // Eyes at every other joint of the hotel and the eastern flats, a few around the concert hall.
      const often = side === 'E' ? 0.9 : side === 'S' && s0 > 84.5 ? 0.62 : side === 'N' && s0 > 3 && s0 < 27 ? 0.6 : 0.07;
      if ((side === 'E' ? i % 2 === 1 : i > 0) && s1 - s0 > 1.8)
        for (let row = 0; row < 20; row++) {
          const y = BODY + (row + 0.5) * STOREY;
          if (y + 1.8 > Math.min(crest(side, s0 - 1), head[0], head[1]) || y - 1.7 < Math.max(archY(side, s0 - 0.5), foot[0], foot[1])) continue;
          if (hash(seed, i, row, 21) < often && (side === 'E' || (i + row) % 2 === 0) && !nearSpot(s0 + 1, y) && !nearSpot(s0 - 1, y)) eye(out, f, s0, y);
        }
    }
    if (detail >= 2 && i > 0) {
      const w = detail === 3 ? 0.045 : 0.07;
      const q = [[s0 - w, foot[0]], [s0 + w, foot[0]], [s0 + w, head[0] - 0.05], [s0 - w, head[0] - 0.05]];
      polygon(out, 'dark', f, q, 0.03, MULLION);
    }
    // Storey lines, one strip for every column so that they end at the crest and at the arches.
    if (detail === 3)
      for (let r = 1; r < lines.length; r++) {
        const y = lines[r];
        if (y + 0.1 > Math.min(...head) || y - 0.1 < sill) continue;
        polygon(out, 'dark', f, [[s0, y - 0.045], [s1, y - 0.045], [s1, y + 0.045], [s0, y + 0.045]], 0.03, MULLION);
      }
    // The coping: a dark line along the crest and its inner side above the roof.
    if (detail >= 1) {
      const d = pick(detail, 0, 0.6, 0.35, 0.3);
      const up = pick(detail, 0, 0.45, 0.35, 0.3);
      const top = (s, y, e) => f.at(s, y + up, e);
      quad4(out, 'dark', f.at(s0, head[0], 0.02), f.at(s1, head[1], 0.02), top(s1, head[1], 0.02), top(s0, head[0], 0.02), MULLION);
      quad4(out, 'dark', top(s0, head[0], 0.02), top(s1, head[1], 0.02), top(s1, head[1], -d), top(s0, head[0], -d), MULLION);
      quad4(out, 'white', top(s1, head[1], -d), f.at(s1, head[1] - 0.6, -d), f.at(s0, head[0] - 0.6, -d), top(s0, head[0], -d), SOFFIT);
    }
  }
  for (const [s, y] of spots) if (y + 1.4 < Math.min(crest(side, s - 1.4), crest(side, s + 1.4))) loggia(out, f, s, y, 1.3, 1.25, detail);
  for (const [s, y] of LARGE[side]) loggia(out, f, s, y, 2.55, 2.3, detail);
}

/** The roof as a grid between the south and the north crest, its lines running from peak to peak. */
function roof(out, detail) {
  const [n, m] = [pick(detail, [4, 4, 4], [6, 7, 5], [10, 11, 8], [14, 16, 12]), pick(detail, [3, 3], [5, 5], [8, 7], [14, 12])];
  const along = (side, i) => {
    const peaks = PEAKS[side];
    let k = 0;
    let j = i;
    const counts = side === 'S' ? n : [...n].reverse();
    while (k < 2 && j > counts[k]) j -= counts[k++];
    return mix(peaks[k], peaks[k + 1], j / counts[k]);
  };
  const total = n[0] + n[1] + n[2];
  const rows = m[0] + m[1];
  const middle = PEAKS.E[1] / GLASS.E.L;
  const v = (j) => (j <= m[0] ? (middle * j) / m[0] : mix(middle, 1, (j - m[0]) / m[1]));
  const d = detail === 0 ? 0 : 0.25;
  const point = (i, j) => {
    const [s, t] = [GLASS.S.p(along('S', i), -d), GLASS.N.p(along('N', total - i), -d)];
    let [x, z] = [mix(s[0], t[0], v(j)), mix(s[1], t[1], v(j))];
    if (i === 0 || i === total) {
      const g = i ? GLASS.E : GLASS.W;
      [x, z] = i ? g.p(v(j) * g.L, -d) : g.p((1 - v(j)) * g.L, -d);
    }
    return [x, detail < 2 || j === 0 || j === rows || i === 0 || i === total ? roofY(x, z) : roundedRoofY(x, z), z];
  };
  for (let i = 0; i < total; i++)
    for (let j = 0; j < rows; j++) {
      const [a, b, c, e] = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
      const color = (detail === 3 ? ROOF : ROOF_FAR)[Math.floor(hash(i, j, 77) * 3)];
      // Folded along the diagonal that stays inside the bowl.
      if (a[1] + c[1] < b[1] + e[1]) {
        tri(out, 'roof', a, b, c, color);
        tri(out, 'roof', a, c, e, color);
      } else {
        tri(out, 'roof', a, b, e, color);
        tri(out, 'roof', b, c, e, color);
      }
      if (detail < 3) continue;
      // The round white plates that cover the membrane.
      const at = (u, w) => {
        const [x, z] = [mix(mix(a[0], b[0], u), mix(e[0], c[0], u), w), mix(mix(a[2], b[2], u), mix(e[2], c[2], u), w)];
        return [x, roundedRoofY(x, z) + 0.2, z];
      };
      const ring = Array.from({ length: 6 }, (_, k) => at(0.5 + 0.4 * Math.cos((k * Math.PI) / 3 + hash(i, j)), 0.5 - 0.4 * Math.sin((k * Math.PI) / 3 + hash(i, j))));
      // None on the ridges, where a flat plate would stand out.
      if (new Set([a, b, c, e].map((p) => bowlAt(p[0], p[2]))).size > 1) continue;
      const plate = PLATE[(i + j) % 2];
      tri(out, 'roof', ring[0], ring[2], ring[4], plate);
      for (const k of [0, 2, 4]) tri(out, 'roof', ring[k], ring[k + 1], ring[(k + 2) % 6], plate);
    }
}

/** The Plaza: deck, recessed glazing, the pale ceiling under the glass body and the two vaults. */
function plaza(out, detail) {
  const core = inset([3.6, 3.4, 3.6, 3.4]);
  const Q = fronts(core);
  const P = [BASE.D, BASE.C, BASE.B, BASE.A].map(([x, z]) => [x, DECK_Y, z]);
  quad4(out, 'dark', ...P, DECK);
  for (const side of ['S', 'E', 'N', 'W']) {
    const [f, q] = [GLASS[side], Q[side]];
    const arch = ARCH[side];
    const onCore = (s) => {
      // The point of the inner line straight behind s.
      const [x, z] = f.p(s);
      const o = q.p(0);
      const e = q.p(1);
      return Math.max(0, Math.min(q.L, (x - o[0]) * (e[0] - o[0]) + (z - o[1]) * (e[1] - o[1])));
    };
    const spans = arch ? [[0, arch[0]], [arch[1], f.L]] : [[0, f.L]];
    for (const [a, b] of spans) {
      const [u, w] = [a === 0 ? 0 : onCore(a), b === f.L ? q.L : onCore(b)];
      quad4(out, 'white', q.at(u, BODY), q.at(w, BODY), f.at(b, BODY), f.at(a, BODY), SOFFIT);
      const n = Math.max(1, Math.round((w - u) / pick(detail, 200, 40, 9, 4.3)));
      for (let i = 0; i < n; i++) quad4(out, 'glass', q.at(mix(u, w, i / n), DECK_Y), q.at(mix(u, w, (i + 1) / n), DECK_Y), q.at(mix(u, w, (i + 1) / n), BODY), q.at(mix(u, w, i / n), BODY), PLAZA[i % 2]);
      if (detail === 3)
        for (let i = 0; i <= n; i++) polygon(out, 'dark', q, [[mix(u + 0.1, w - 0.1, i / n) - 0.06, DECK_Y], [mix(u + 0.1, w - 0.1, i / n) + 0.06, DECK_Y], [mix(u + 0.1, w - 0.1, i / n) + 0.06, BODY], [mix(u + 0.1, w - 0.1, i / n) - 0.06, BODY]], 0.05, MULLION);
    }
    if (!arch) continue;
    // The vault behind the arch comes down to the ceiling of the Plaza at the back of a deep bay.
    const deep = side === 'S' ? 15 : 11;
    const n = pick(detail, 2, 4, 8, 14);
    const m = pick(detail, 1, 1, 3, 5);
    const at = (i, j) => {
      const s = mix(arch[0], arch[1], (1 - Math.cos((Math.PI * i) / n)) / 2);
      const t = j / m;
      return f.at(s, BODY + (archY(side, s) - BODY) * Math.sqrt(1 - t * t), -deep * t);
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const [a, b, c, e] = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
        tri(out, 'white', a, b, e, SOFFIT);
        tri(out, 'white', b, c, e, SOFFIT);
      }
    const [u, w] = [onCore(arch[0]), onCore(arch[1])];
    const from = side === 'S' ? 3.6 : 3.6;
    quad4(out, 'glass', f.at(arch[0], DECK_Y, -deep), f.at(arch[1], DECK_Y, -deep), f.at(arch[1], BODY, -deep), f.at(arch[0], BODY, -deep), PLAZA[0]);
    quad4(out, 'glass', q.at(u, DECK_Y), f.at(arch[0], DECK_Y, -deep), f.at(arch[0], BODY, -deep), q.at(u, BODY), PLAZA[1]);
    quad4(out, 'glass', f.at(arch[1], DECK_Y, -deep), q.at(w, DECK_Y), q.at(w, BODY), f.at(arch[1], BODY, -deep), PLAZA[1]);
    if (side === 'S' && detail > 1)
      for (const s of [70.4, 82.4]) {
        const k = detail === 3 ? 8 : 5;
        const [x, z] = f.p(s, -from + 0.6);
        const ring = (r, y, dx) => Array.from({ length: k }, (_, i) => [x + dx + r * Math.cos((i * 2 * Math.PI) / k), y, z + r * Math.sin((i * 2 * Math.PI) / k)]);
        const [lo, hi] = [ring(0.55, DECK_Y, 0), ring(0.55, s < 80 ? 35 : 33, s < 80 ? -0.6 : 0.4)];
        for (let i = 0; i < k; i++) quad4(out, 'white', lo[(i + 1) % k], lo[i], hi[i], hi[(i + 1) % k], WHITE);
      }
  }
}

/** The warehouse: brick between dark loading slots, small square windows, the entrance front to the city. */
const SLOTS = { S: [[13, 18], [43.4, 48.4], [73.4, 78.4], [103.4, 108.4]], N: [[21, 26], [51, 56], [81, 86]], E: [], W: [] };
const HOLES = { E: [[20, 50, 0.02, 2.6]], W: [[4.6, 11.6, 17.4, 23]], S: [[22, 30, 0.02, 4.2]], N: [] };
function warehouse(out, detail) {
  for (const side of ['S', 'E', 'N', 'W']) {
    const f = WALLS[side];
    const slot = SLOTS[side];
    const edges = [0, ...slot.flat(), f.L];
    const bands = detail > 0 ? [DEEP, 23, BRICK_TOP] : [DEEP, BRICK_TOP];
    for (let i = 0; i < edges.length; i += 2) {
      const [a, b] = [edges[i], edges[i + 1]];
      const holes = detail > 0 ? HOLES[side].filter((h) => h[0] > a && h[1] < b) : [];
      for (let k = 0; k + 1 < bands.length; k++) {
        const color = k ? BRICK_NEW : BRICK;
        const inBand = holes.filter((h) => h[2] < bands[k + 1] && h[3] <= bands[k + 1] + 0.01);
        const wall = (s, t, y, Y) => {
          if (t - s > 0.01 && Y - y > 0.01) polygon(out, 'brick', f, [[s, y], [t, y], [t, Y], [s, Y]], 0, color);
        };
        if (!inBand.length || k) wall(a, b, bands[k], bands[k + 1]);
        else {
          const [h] = inBand;
          wall(a, h[0], bands[k], bands[k + 1]);
          wall(h[1], b, bands[k], bands[k + 1]);
          wall(h[0], h[1], bands[k], h[2]);
          wall(h[0], h[1], h[3], bands[k + 1]);
          recess(out, f, h, detail);
        }
      }
      quad4(out, 'brick', f.at(a, BRICK_TOP), f.at(b, BRICK_TOP), f.at(b, BRICK_TOP, -0.45), f.at(a, BRICK_TOP, -0.45), BRICK_DARK);
      quad4(out, 'brick', f.at(b, DECK_Y, -0.45), f.at(a, DECK_Y, -0.45), f.at(a, BRICK_TOP, -0.45), f.at(b, BRICK_TOP, -0.45), BRICK_DARK);
    }
    for (const [i, [a, b]] of slot.entries()) {
      const back = -0.8;
      const n = pick(detail, 1, 1, 7, 7);
      for (let k = 0; k < n; k++) {
        const [y, Y] = [k ? mix(DEEP, BRICK_TOP, 0.12 + (0.88 * k) / n) : DEEP, k === n - 1 ? BRICK_TOP : mix(DEEP, BRICK_TOP, 0.12 + (0.88 * (k + 1)) / n)];
        polygon(out, 'dark', f, [[a, y], [b, y], [b, Y], [a, Y]], back, STEEL[(k + i) % 2]);
        if (detail === 3 && k) {
          polygon(out, 'dark', f, [[a, y - 0.15], [b, y - 0.15], [b, y + 0.15], [a, y + 0.15]], back + 0.12, rgb('5a5c5e'));
          polygon(out, 'dark', f, [[a + 1.1, y + 0.7], [b - 1.1, y + 0.7], [b - 1.1, Y - 0.6], [a + 1.1, Y - 0.6]], back + 0.05, DARK);
        }
      }
      quad4(out, 'brick', f.at(a, DEEP), f.at(a, DEEP, back), f.at(a, BRICK_TOP, back), f.at(a, BRICK_TOP), BRICK_DARK);
      quad4(out, 'brick', f.at(b, DEEP, back), f.at(b, DEEP), f.at(b, BRICK_TOP), f.at(b, BRICK_TOP, back), BRICK_DARK);
      quad4(out, 'dark', f.at(a, BRICK_TOP, back), f.at(b, BRICK_TOP, back), f.at(b, BRICK_TOP, back - 0.4), f.at(a, BRICK_TOP, back - 0.4), STEEL[1]);
      quad4(out, 'dark', f.at(b, DECK_Y, back - 0.4), f.at(a, DECK_Y, back - 0.4), f.at(a, BRICK_TOP, back - 0.4), f.at(b, BRICK_TOP, back - 0.4), STEEL[1]);
      if (detail > 1 && side === 'S' && i < 3) box(out, 'dark', f, a - 0.3, b + 0.3, [17, 5.2, 20.6][i], [18.8, 7, 22.4][i], back, 1.3, DARK);
    }
    if (detail < 2) continue;
    windows(out, f, side, detail);
  }
}

function box(out, slot, f, s, t, y, Y, d0, d1, color) {
  polygon(out, slot, f, [[s, y], [t, y], [t, Y], [s, Y]], d1, color);
  quad4(out, slot, f.at(s, Y, d1), f.at(t, Y, d1), f.at(t, Y, d0), f.at(s, Y, d0), color);
  quad4(out, slot, f.at(s, y, d0), f.at(t, y, d0), f.at(t, y, d1), f.at(s, y, d1), color);
  quad4(out, slot, f.at(s, y, d0), f.at(s, y, d1), f.at(s, Y, d1), f.at(s, Y, d0), color);
  quad4(out, slot, f.at(t, y, d1), f.at(t, y, d0), f.at(t, Y, d0), f.at(t, Y, d1), color);
}

/** An opening with its dark back: the entrance, the loading door, the great window to the west. */
function recess(out, f, [s, t, y, Y], detail) {
  const d = -1.2;
  polygon(out, 'dark', f, [[s, y], [t, y], [t, Y], [s, Y]], d, DARK);
  quad4(out, 'brick', f.at(s, y), f.at(s, y, d), f.at(s, Y, d), f.at(s, Y), BRICK_DARK);
  quad4(out, 'brick', f.at(t, y, d), f.at(t, y), f.at(t, Y), f.at(t, Y, d), BRICK_DARK);
  quad4(out, 'brick', f.at(s, Y, d), f.at(t, Y, d), f.at(t, Y), f.at(s, Y), BRICK_DARK);
  quad4(out, 'brick', f.at(s, y), f.at(t, y), f.at(t, y, d), f.at(s, y, d), BRICK_DARK);
  if (detail < 2) return;
  const n = Math.round((t - s) / 2.6);
  for (let i = 0; i < n; i++) polygon(out, 'glass', f, [[mix(s, t, i / n) + 0.12, y + 0.1], [mix(s, t, (i + 1) / n) - 0.12, y + 0.1], [mix(s, t, (i + 1) / n) - 0.12, Y - 0.2], [mix(s, t, i / n) + 0.12, Y - 0.2]], d + 0.08, PLAZA[i % 2]);
}

function windows(out, f, side, detail) {
  const hole = (s, y, w, h) => {
    const p = (k) => [[s - w - k, y - h - k], [s + w + k, y - h - k], [s + w + k, y + h + k], [s - w - k, y + h + k]];
    if (detail === 3) polygon(out, 'brick', f, p(0.12), 0.04, BRICK_DARK);
    polygon(out, 'dark', f, p(0), detail === 3 ? 0.08 : 0.05, EYE);
  };
  const rows = [4.4, 8.6, 12.8, 16.9, 21, 25.1];
  if (side === 'S' || side === 'N') {
    const edges = [0, ...SLOTS[side].flat(), f.L];
    for (let i = 0; i < edges.length; i += 2) {
      const [a, b] = [edges[i], edges[i + 1]];
      const n = Math.max(2, Math.round((b - a) / 4.9));
      for (let k = 0; k < n; k++)
        for (const y of rows) {
          const s = mix(a, b, (k + 0.5) / n);
          if (HOLES[side].some((h) => s > h[0] - 1 && s < h[1] + 1 && y < h[3] + 1)) continue;
          hole(s, y, 0.4, 0.55);
        }
    }
  } else if (side === 'W') {
    for (const y of rows) hole(18.4, y, 0.4, 0.55);
    for (const y of rows.slice(0, 2)) hole(8, y, 0.4, 0.55);
  } else {
    for (let k = 0; k < 46; k++) hole(7.2 + 1.62 * k, 24.5, 0.27, 0.42);
    for (let k = 0; k < 16; k++) for (const y of [20.4, 16.4, 12.3]) hole(7.4 + 4.85 * k, y, 0.4, 0.55);
    for (const k of [0, 1, 11, 12, 13, 14, 15]) hole(7.4 + 4.85 * k, 4, 0.4, 0.55);
    for (let k = 0; k < 16; k++) {
      const s = 15.8 + 2.45 * k;
      const p = (w) => [[s - w, 7.2 - w], [s + w, 7.2 - w], [s + w, 7.2 + w], [s - w, 7.2 + w]];
      polygon(out, 'white', f, p(0.88), 0.05, WHITE);
      polygon(out, 'glass', f, p(0.74), 0.1, LENS[k % 4]);
    }
    if (detail === 3)
      for (let k = 0; k < 15; k++) {
        const s = 7.1 + 0.48 * k;
        polygon(out, 'white', f, [[s, 8.3], [s + 0.34, 8.3], [s + 0.34, 9.05], [s, 9.05]], 0.1, WHITE);
      }
  }
}

function build(out, detail) {
  warehouse(out, detail);
  plaza(out, detail);
  for (const side of ['S', 'E', 'N', 'W']) glassFront(out, side, detail);
  roof(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'dark', 'glass', 'white', 'roof'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
