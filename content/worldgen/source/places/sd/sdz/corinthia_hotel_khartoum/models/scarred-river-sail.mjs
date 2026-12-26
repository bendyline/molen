/**
 * Corinthia Hotel Khartoum (Burj Al-Fateh) as open photographs of 2010 to 2021 show it, before the
 * war: a rounded sail of cream bands and blue ribbon windows over a stone base, cut by a dark glass
 * slit on its north and south sides, with the low glass entrance hall on the south.
 *
 * Meters. The origin lies on the ground under the middle of the tower. Local +Z looks south, +X east.
 * The slit stands at SLIT; `x` below counts from there, east positive. Heights of the tower count from
 * the top of the stone base.
 */
import {
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: { graph: 'metal_painted', slot: 'wall', metallic: 0.05, roughness: 0.55 },
  stone: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.9 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.85 },
  rail: { graph: 'metal_painted', slot: 'trim', metallic: 0.35, roughness: 0.55 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'blue ribbon windows and curtain wall',
    slot: 'window',
    metallic: 0.25,
    roughness: 0.22,
  },
};
const cream = rgb('e6dfd0'),
  creamLow = rgb('ddd6c7'),
  capColor = rgb('ebe1cc'),
  soffit = rgb('b9b3a7'),
  stone = rgb('d6cab1'),
  joint = rgb('a99c84'),
  coping = rgb('ddd3bd'),
  grey = rgb('6f7374'),
  railLow = rgb('6a6e6f'),
  railTop = rgb('9a9d9c'),
  darkGrey = rgb('3c4043'),
  white = rgb('e4e4df'),
  tan = rgb('cdb78c'),
  sand = rgb('cfc0a0'),
  paving = rgb('bfb7a8'),
  blues = [rgb('2f5f8a'), rgb('366791')],
  panes = [rgb('274d63'), rgb('2b5369'), rgb('234759')],
  slitBlues = [rgb('2b5570'), rgb('1f3f55')],
  dark = rgb('1c2a35');

const SLIT = -8,
  FOOT = -4,
  P = 12.2,
  FLOOR = 3.4,
  FLOORS = 11,
  GAP = 2.4; // width of the slit

const table = (rows) => (y) => {
  if (y <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++) {
    const [y0, a] = rows[i - 1],
      [y1, b] = rows[i];
    if (y <= y1) return a + ((b - a) * (y - y0)) / (y1 - y0);
  }
  return rows.at(-1)[1];
};
/** Half depth north-south, reach of the shells west and east of the slit, and the outer edge of the rib. */
const half = table([[0, 19.9], [1.2, 20.4], [9.5, 21.9], [19, 22.3], [26.5, 22], [33, 21.4], [37.2, 20.3], [44.8, 17.8], [57.4, 11.1], [62.4, 8.4], [65, 7], [67, 5.5], [67.8, 4.2]]);
const west = table([[0, 22.2], [12, 22.5], [19, 21.6], [30, 18.8], [37.2, 16.3], [44.8, 12.6], [57.4, 6.4], [63, 4.4], [67, 3], [67.8, 2]]);
const east = table([[0, 36], [10, 40], [19, 41.5], [30, 39.5], [37.2, 36.5], [44.8, 31.5], [57.4, 19.5], [62, 12.5], [65, 8.6]]);
const rib = table([[0, 11], [10, 13.9], [20, 14.9], [37.2, 14.9], [44.8, 13.6], [51, 11], [57.4, 8.6], [65, 7.2]]);
const back = table([[0, 1.6], [36, 1.6], [44.8, 0.8], [50, 0.35], [65, 0.3]]);

const point = (x, y, z) => [SLIT + x, P + y, z];
/** West shell from the north slit round the west end to the south slit, `d` meters inside. */
const westRing = (n, gap = 1.2) => (y, d = 0) => {
  const a = west(y) - d,
    b = half(y) - d,
    f = Math.asin(Math.min(0.9, gap / west(y)));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI - f - ((Math.PI - 2 * f) * i) / n;
    return point(-a * Math.sin(t), y, b * Math.cos(t));
  });
};
/** East shell from the south rib round the east end to the north rib. */
const eastRing = (n) => (y, d = 0) => {
  const a = east(y),
    b = half(y) - back(y),
    f = Math.asin(Math.min(0.98, rib(y) / a));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = f + ((Math.PI - 2 * f) * i) / n;
    return point((a - d) * Math.sin(t), y, (b - d) * Math.cos(t));
  });
};
const strip = (out, slot, lo, hi, color, from = 0, to = lo.length - 1) => {
  for (let i = from; i < to; i++) quad4(out, slot, lo[i], lo[i + 1], hi[i + 1], hi[i], typeof color === 'function' ? color(i) : color);
};
/** Window band set back by `d` between y0 and y1: sill, soffit, glass and both ends. */
function recess(out, ring, y0, y1, d, from, to, color) {
  const o0 = ring(y0),
    o1 = ring(y1),
    i0 = ring(y0, d),
    i1 = ring(y1, d);
  strip(out, 'shell', o0, i0, soffit, from, to);
  strip(out, 'shell', i1, o1, soffit, from, to);
  strip(out, 'glass', i0, i1, color, from, to);
  quad4(out, 'shell', i0[from], o0[from], o1[from], i1[from], creamLow);
  quad4(out, 'shell', o0[to], i0[to], i1[to], o1[to], creamLow);
}
/** Open steel ledge round the shell. */
function ledge(out, ring, y) {
  const a = ring(y, -0.2),
    b = ring(y, -1.15),
    c = ring(y + 0.14, -1.15),
    d = ring(y + 0.14, -0.2);
  strip(out, 'rail', a, b, railLow);
  strip(out, 'rail', b, c, railTop);
  strip(out, 'rail', c, d, railTop);
}
const sideOf = (s) => {
  const m = (p) => [p[0], p[1], p[2] * s];
  return (out, slot, a, b, c, d, color) => (s > 0 ? quad4(out, slot, a, b, c, d, color) : quad4(out, slot, m(b), m(a), m(d), m(c), color));
};

/** Slit, window panel and rib on one side (s = 1 south, -1 north). */
function middle(out, s, tier) {
  const q = sideOf(s);
  const at = (x, y, d = 0) => point(x, y, half(y) * Math.sqrt(1 - (x / 44) ** 2) - d);
  const wall = (x0, x1, y0, y1, color = cream, n = tier === 2 ? 3 : 1) => {
    // x0 and x1 may depend on the height
    const X = (x, y) => (typeof x === 'function' ? x(y) : x);
    for (let i = 0; i < n; i++) {
      const u = (k, y) => X(x0, y) + ((X(x1, y) - X(x0, y)) * k) / n;
      q(out, 'shell', at(u(i, y0), y0), at(u(i + 1, y0), y0), at(u(i + 1, y1), y1), at(u(i, y1), y1), color);
    }
  };
  const hole = (x0, x1, y0, y1, d, color) => {
    const X = (x, y) => (typeof x === 'function' ? x(y) : x);
    const [a, b, c, e] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [X(x, y), y]);
    if (tier < 2) return q(out, 'glass', at(...a), at(...b), at(...c), at(...e), color);
    const o = [a, b, c, e].map((p) => at(...p)),
      i = [a, b, c, e].map((p) => at(...p, d));
    q(out, 'glass', i[0], i[1], i[2], i[3], color);
    q(out, 'shell', o[0], o[1], i[1], i[0], soffit);
    q(out, 'shell', i[3], i[2], o[2], o[3], soffit);
    q(out, 'shell', o[0], i[0], i[3], o[3], creamLow);
    q(out, 'shell', i[1], o[1], o[2], i[2], creamLow);
  };
  const L = GAP + 1.4,
    R = (y) => rib(y) - 2.2;
  // Frame strip west of the slit: the west shell ends 1.2 m before it.
  const edge = (y) => point(-1.2, y, half(y) * Math.sqrt(1 - (1.2 / west(y)) ** 2));
  const frame = (y0, y1) => q(out, 'shell', edge(y0), at(0, y0), at(0, y1), edge(y1), cream);
  if (tier === 0) {
    const lv = [0, 19, 37.2, 44.8];
    for (let i = 0; i < 3; i++) {
      frame(lv[i], lv[i + 1]);
      hole(0, GAP, lv[i], lv[i + 1], 0, slitBlues[0]);
      wall(GAP, rib, lv[i], lv[i + 1]);
      q(out, 'shell', at(rib(lv[i]), lv[i]), at(rib(lv[i]), lv[i], 2.6), at(rib(lv[i + 1]), lv[i + 1], 2.6), at(rib(lv[i + 1]), lv[i + 1]), cream);
    }
    wall(0, rib, 44.8, 65);
    return;
  }
  // Floors
  wall(GAP, rib, 0, 0.3);
  for (let f = 0; f < FLOORS; f++) {
    const y0 = FLOOR * f + 0.3,
      y1 = y0 + 1.4,
      y2 = f === FLOORS - 1 ? 37.2 : y0 + FLOOR;
    hole(L, R, y0, y1, 0.8, blues[f % 2]);
    wall(GAP, L, y0, y1, cream, 1);
    wall(R, rib, y0, y1, cream, 1);
    wall(GAP, rib, y1, y2);
  }
  for (let f = 0; f <= FLOORS; f++) {
    const y0 = f ? FLOOR * f - 1.7 : 0,
      y1 = f === FLOORS ? 36.4 : FLOOR * (f + 1) - 1.7,
      e0 = Math.min(y0, 36.4);
    if (y1 <= e0) continue;
    frame(e0, y1);
    if (tier === 2) {
      hole(0, GAP, e0, e0 + 1.4 < y1 ? e0 + 1.4 : y1, 0.6, slitBlues[1]);
      if (e0 + 1.4 < y1) hole(0, GAP, e0 + 1.4, y1, 0.6, slitBlues[0]);
    } else hole(0, GAP, e0, y1, 0, slitBlues[0]);
  }
  // Closed zone with the dark opening, then the glazed top of the panel.
  frame(36.4, 44.8);
  wall(0, GAP, 36.4, 38.2, cream, 1);
  hole(0, GAP, 38.2, 43.6, 1, dark);
  wall(0, GAP, 43.6, 45.6, cream, 1);
  wall(GAP, rib, 37.2, 41);
  wall(GAP, rib, 41, 45.6);
  const G = 4.4,
    rows = tier === 2 ? [45.6, 47.8, 49.4, 51.4, 53, 54.6, 56.2] : [45.6, 50, 56.2];
  hole(0.5, G - 0.6, 45.6, 56.2, 0.5, slitBlues[0]);
  wall(0, 0.5, 45.6, 56.2, cream, 1);
  wall(G - 0.6, G, 45.6, 56.2, cream, 1);
  for (let i = 0; i + 1 < rows.length; i++) {
    if (i % 2 === 0) {
      hole(G, (y) => rib(y) - 1.6, rows[i], rows[i + 1], 0.4, slitBlues[1]);
      wall((y) => rib(y) - 1.6, rib, rows[i], rows[i + 1], cream, 1);
    } else wall(G, rib, rows[i], rows[i + 1], cream, 1);
  }
  for (const [a, b] of [[56.2, 57.4], [57.4, 61], [61, 65]]) wall(0, rib, a, b);
  // The rib stands proud of the east shell.
  const lv = tier === 2 ? [0, 5, 10, 15, 20, 28, 37.2, 44.8, 51, 57.4, 65] : [0, 10, 20, 37.2, 44.8, 57.4, 65];
  for (let i = 0; i + 1 < lv.length; i++) {
    const [a, b] = [lv[i], lv[i + 1]],
      d = (y) => half(y) * Math.sqrt(1 - (rib(y) / 44) ** 2) - (half(y) - back(y)) * Math.sqrt(1 - Math.min(0.98, rib(y) / east(y)) ** 2) + (y < 40 ? 3 : 0.4);
    q(out, 'shell', at(rib(a), a), at(rib(a), a, d(a)), at(rib(b), b, d(b)), at(rib(b), b), cream);
  }
}

function shells(out, tier) {
  const nW = [6, 12, 30][tier],
    nE = [6, 12, 30][tier];
  const W = westRing(nW),
    E = eastRing(nE);
  const flat = (R, f, y0, y1) => strip(out, 'glass', R(y0), R(y1), blues[f % 2]);
  for (const [R, isEast, n] of [
    [W, false, nW],
    [E, true, nE],
  ]) {
    strip(out, 'shell', R(0), R(0.3), cream);
    for (let f = 0; f < FLOORS; f++) {
      const y0 = FLOOR * f + 0.3,
        y1 = y0 + 1.4,
        y2 = f === FLOORS - 1 ? 37.2 : y0 + FLOOR;
      if (tier < 2) flat(R, f, y0, y1);
      else {
        const pane = (i) => blues[(i + f) % 2];
        if (!isEast) recess(out, R, y0, y1, 0.9, 0, n, pane);
        else {
          recess(out, R, y0, y1, 0.9, 1, n - 1, pane);
          // Balconies beside the rib: deeper, with a rail in place of the parapet.
          for (const [a, b] of [[0, 1], [n - 1, n]]) {
            recess(out, R, y0 - 0.9, y1, 2.4, a, b, dark);
            for (const y of [y0 - 0.45, y0 - 0.02, y0 + 0.25]) {
              const [lo, hi] = [R(y, 0.1), R(y + 0.07, 0.1)];
              strip(out, 'rail', lo, hi, grey, a, b);
              strip(out, 'rail', hi.map((_, i) => lo[i]).reverse(), hi.slice().reverse(), grey, n - b, n - a);
            }
          }
        }
      }
      const top = f + 1 < FLOORS && tier === 2 && isEast ? y2 - 0.9 : y2;
      if (top === y2) strip(out, 'shell', R(y1), R(y2), cream);
      else {
        strip(out, 'shell', R(y1), R(y2), cream, 1, n - 1);
        strip(out, 'shell', R(y1), R(top), cream, 0, 1);
        strip(out, 'shell', R(y1), R(top), cream, n - 1, n);
      }
    }
  }
  // Cream belt, glazed collar and cap of the west shell. Above 44.8 m it reaches the slit itself.
  const U = westRing(nW, 0);
  const belt = tier === 2 ? [37.2, 41, 44.8] : [37.2, 44.8];
  for (let i = 0; i + 1 < belt.length; i++) strip(out, 'shell', W(belt[i]), W(belt[i + 1]), capColor);
  const rows = [[44.8, 57.4], [44.8, 51, 57.4], [44.8, 47.9, 51.1, 54.2, 57.4]][tier];
  for (let r = 0; r + 1 < rows.length; r++) strip(out, 'glass', U(rows[r]), U(rows[r + 1]), (i) => blues[(i + r) % 2]);
  const cap = [[57.4, 65, 67.8], [57.4, 65, 67, 67.8], [57.4, 60, 62.4, 65, 67, 67.8]][tier];
  for (let i = 0; i + 1 < cap.length; i++) strip(out, 'shell', U(cap[i]), U(cap[i + 1]), capColor);
  fan(out, 'shell', U(67.8), capColor);
  // The cap ends in a wall over the lower east part.
  for (const [a, b] of [[65, 67], [67, 67.8]])
    quad4(out, 'shell', point(0, a, half(a)), point(0, a, -half(a)), point(0, b, -half(b)), point(0, b, half(b)), capColor);
  // East shell above the floors, closed cream.
  const up = [[37.2, 44.8, 57.4, 65], [37.2, 44.8, 51, 57.4, 62, 65], [37.2, 41, 44.8, 49, 53, 57.4, 60, 62.5, 65]][tier];
  for (let i = 0; i + 1 < up.length; i++) strip(out, 'shell', E(up[i]), E(up[i + 1]), capColor);
  const z = (x) => half(65) * Math.sqrt(1 - (x / 44) ** 2),
    lid = [point(0, 65, z(0)), point(rib(65), 65, z(rib(65))), ...E(65), point(rib(65), 65, -z(rib(65))), point(0, 65, -z(0))],
    c = point(3, 65, 0);
  for (let i = 0; i + 1 < lid.length; i++) tri(out, 'shell', c, lid[i], lid[i + 1], capColor);
  tri(out, 'shell', c, lid.at(-1), lid[0], capColor);
  if (tier === 2) {
    ledge(out, W, 37.2);
    ledge(out, E, 37.2);
    for (const y of [44.8, 57.4]) {
      ledge(out, U, y);
      ledge(out, E, y);
    }
    lettering(out);
  }
}
/** CORINTHIA in raised strokes on the west end of the belt. */
function lettering(out) {
  const strokes = {
    C: [[0, 0, 0, 5], [0, 0, 3, 0], [0, 5, 3, 5]],
    O: [[0, 0, 0, 5], [3, 0, 3, 5], [0, 0, 3, 0], [0, 5, 3, 5]],
    R: [[0, 0, 0, 5], [0, 5, 3, 5], [0, 2.5, 3, 2.5], [3, 2.5, 3, 5], [2.4, 0, 2.4, 2.5]],
    I: [[1.5, 0, 1.5, 5]],
    N: [[0, 0, 0, 5], [3, 0, 3, 5], [0.8, 3, 0.8, 5], [1.6, 1, 1.6, 3]],
    T: [[1.5, 0, 1.5, 5], [0, 5, 3, 5]],
    H: [[0, 0, 0, 5], [3, 0, 3, 5], [0, 2.5, 3, 2.5]],
    A: [[0, 0, 0, 5], [3, 0, 3, 5], [0, 2.5, 3, 2.5], [0, 5, 3, 5]],
  };
  const y = 40.4,
    k = 0.3,
    step = 1.35,
    word = 'CORINTHIA';
  // Read from outside: the viewer in the west has north on the left.
  const P3 = (u, v) => {
    const yy = y + v * k,
      z = u,
      b = half(yy);
    return point(-(west(yy) + 0.12) * Math.sqrt(1 - (z / b) ** 2), yy, z);
  };
  [...word].forEach((ch, i) => {
    const z0 = (i - (word.length - 1) / 2) * step - 0.45;
    for (const [a, b, c, d] of strokes[ch]) {
      const w = 0.35;
      const [u0, u1, v0, v1] = a === c ? [a - w, a + w, b, d + w] : [a, c, b - w / 2, b + w];
      quad4(out, 'rail', P3(z0 + u0 * k, v0), P3(z0 + u1 * k, v0), P3(z0 + u1 * k, v1), P3(z0 + u0 * k, v1), grey);
    }
  });
}

/** Stone base under the tower with tall window fields. */
function base(out, tier) {
  // Angles from the south slit over east, north and west; `true` marks a window field up to the next angle.
  const south = [[-20, 0], [-6, 1], [6, 0], [14, 1], [26, 0], [36, 1], [46, 0], [58, 1], [66, 0], [80, 1]];
  const ring = [];
  ring.push(...south);
  for (const [t, w] of [[100, 0], [114, 1], [122, 0], [134, 1], [144, 0], [154, 1], [166, 0], [176, 1], [190, 0], [200, 1], [212, 0], [222, 1], [236, 0], [248, 1], [292, 0], [304, 1], [318, 0], [326, 1]]) ring.push([t, w]);
  const full = [];
  if (tier === 2)
    for (let i = 0; i < ring.length; i++) {
      const [t, w] = ring[i],
        e = i + 1 < ring.length ? ring[i + 1][0] : 340,
        n = Math.max(1, Math.round((e - t) / 9));
      for (let k = 0; k < n; k++) full.push([t + ((e - t) * k) / n, w]);
    }
  else for (let i = 0, n = [10, 20][tier]; i < n; i++) full.push([(360 * i) / n - 20, i % 2]);
  const xz = (t, d = 0) => {
    const r = (t * Math.PI) / 180,
      a = Math.sin(r) > 0 ? 37.4 : 23.4;
    return [SLIT + (a - d) * Math.sin(r), (21.3 - d) * Math.cos(r)];
  };
  const V = ([x, z], y) => [x, y, z];
  const top = P - 0.02;
  for (let i = 0; i < full.length; i++) {
    const [t, w] = full[i],
      e = (i + 1 < full.length ? full[i + 1][0] : full[0][0] + 360),
      [a, b] = [xz(t), xz(e)];
    if (tier === 2 && w) {
      const [c, d] = [xz(t, 0.5), xz(e, 0.5)],
        lo = 1.2,
        hi = 9.6;
      quad4(out, 'stone', V(a, FOOT), V(b, FOOT), V(b, lo), V(a, lo), stone);
      quad4(out, 'stone', V(a, hi), V(b, hi), V(b, top), V(a, top), stone);
      quad4(out, 'stone', V(a, lo), V(b, lo), V(d, lo), V(c, lo), coping);
      quad4(out, 'stone', V(c, hi), V(d, hi), V(b, hi), V(a, hi), joint);
      quad4(out, 'glass', V(c, lo), V(d, lo), V(d, hi), V(c, hi), blues[i % 2]);
      if (!full[(i + full.length - 1) % full.length][1]) quad4(out, 'stone', V(a, lo), V(c, lo), V(c, hi), V(a, hi), stone);
      if (!full[(i + 1) % full.length][1]) quad4(out, 'stone', V(d, lo), V(b, lo), V(b, hi), V(d, hi), stone);
    } else {
      quad4(out, 'stone', V(a, FOOT), V(b, FOOT), V(b, top), V(a, top), stone);
      if (tier === 1 && w) {
        const [c, d] = [xz(t + 3, -0.06), xz(e - 3, -0.06)];
        quad4(out, 'glass', V(c, 1.2), V(d, 1.2), V(d, 9.6), V(c, 9.6), blues[0]);
      }
      if (tier === 2)
        for (const y of [1.2, 2.6, 4, 5.4, 6.8, 8.2]) {
          const [c, d] = [xz(t, -0.04), xz(e, -0.04)];
          quad4(out, 'stone', V(c, y), V(d, y), V(d, y + 0.14), V(c, y + 0.14), joint);
        }
    }
    if (tier === 2) {
      const [c, d] = [xz(t, -0.25), xz(e, -0.25)];
      quad4(out, 'stone', V(c, P - 0.9), V(d, P - 0.9), V(d, top), V(c, top), coping);
      quad4(out, 'stone', V(a, P - 0.9), V(b, P - 0.9), V(d, P - 0.9), V(c, P - 0.9), joint);
      quad4(out, 'stone', V(c, top), V(d, top), V(b, top), V(a, top), coping);
    }
  }
  fan(out, 'stone', full.map(([t]) => V(xz(t), top)), paving);
}

/** Entrance hall: glass front leaning out to the west, stone walls and a waving roof. */
function entrance(out, tier) {
  const n = [2, 5, 14][tier];
  const S = (t) => [0.4 + 52.9 * t, 66.1 - 13.4 * t + 4.4 * Math.sin(Math.PI * t)],
    N = (t) => [-5.2 + 54.2 * t, 45.8 - 11.4 * t];
  // The south edge moved out by d meters.
  const O = (t, d) => {
    const dx = 52.9,
      dz = -13.4 + 4.4 * Math.PI * Math.cos(Math.PI * t),
      l = Math.hypot(dx, dz),
      p = S(t);
    return [p[0] - (dz / l) * d, p[1] + (dx / l) * d];
  };
  const high = table([[0, 13.1], [0.12, 11.6], [0.28, 9.9], [0.45, 9.2], [0.65, 9.7], [0.82, 9.4], [1, 7.4]]),
    low = table([[0, 13.1], [0.15, 9.6], [0.35, 7.4], [0.6, 6.6], [1, 6]]);
  const stoneTop = (t) => Math.min(8.9 - 2.2 * t, high(t) - 0.7);
  const V = ([x, z], y) => [x, y, z];
  // The glass front stands 3.2 m further in at the ground than under the roof.
  const lean = 3.2;
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 1) / n],
      a = S(t),
      b = S(u),
      c = N(t),
      d = N(u),
      A = O(t, 0.6),
      B = O(u, 0.6);
    quad4(out, 'stone', V(A, FOOT), V(B, FOOT), V(B, stoneTop(u)), V(A, stoneTop(t)), stone);
    quad4(out, 'stone', V(A, stoneTop(t)), V(B, stoneTop(u)), V(b, stoneTop(u)), V(a, stoneTop(t)), coping);
    quad4(out, 'shell', V(a, stoneTop(t)), V(b, stoneTop(u)), V(b, high(u)), V(a, high(t)), i < n * 0.15 ? tan : white);
    if (tier === 2) {
      const F = wallFace(A, B),
        L = F.length;
      for (const y of [1.3, 2.6, 3.9, 5.2, 6.5]) quad4(out, 'stone', F.P(0, y, 0.04), F.P(L, y, 0.04), F.P(L, y + 0.13, 0.04), F.P(0, y + 0.13, 0.04), joint);
      if (i % 3 === 1 && i < n - 1) quad4(out, 'glass', F.P(L / 2 - 1.1, 0.1, 0.08), F.P(L / 2 + 1.1, 0.1, 0.08), F.P(L / 2 + 1.1, 3.2, 0.08), F.P(L / 2 - 1.1, 3.2, 0.08), dark);
    }
    // North wall
    quad4(out, 'stone', V(d, FOOT), V(c, FOOT), V(c, low(t)), V(d, low(u)), stone);
    // Roof in one or three strips across, with a dark edge.
    const m = tier === 2 ? 3 : 1;
    for (let k = 0; k < m; k++) {
      const mix = (p, q, w) => p.map((v, j) => v + (q[j] - v) * w);
      const [p0, p1, q0, q1] = [V(a, high(t)), V(b, high(u)), V(c, low(t)), V(d, low(u))];
      quad4(out, 'roof', mix(p0, q0, k / m), mix(p1, q1, k / m), mix(p1, q1, (k + 1) / m), mix(p0, q0, (k + 1) / m), sand);
    }
    if (tier) {
      const [e, g] = [O(t, 0.9), O(u, 0.9)],
        [i0, i1] = [O(t, -0.2), O(u, -0.2)];
      quad4(out, 'rail', V(e, high(t) - 0.35), V(g, high(u) - 0.35), V(g, high(u) + 0.12), V(e, high(t) + 0.12), darkGrey);
      quad4(out, 'rail', V(e, high(t) + 0.12), V(g, high(u) + 0.12), V(i1, high(u) + 0.12), V(i0, high(t) + 0.12), darkGrey);
      quad4(out, 'rail', V(i0, high(t) - 0.35), V(i1, high(u) - 0.35), V(g, high(u) - 0.35), V(e, high(t) - 0.35), darkGrey);
    }
  }
  // East end
  const [e0, e1] = [S(1), N(1)];
  quad4(out, 'stone', V(e0, FOOT), V(e1, FOOT), V(e1, low(1)), V(e0, high(1)), stone);
  const [x0, x1] = [O(0, 0.6), O(1, 0.6)];
  quad4(out, 'stone', V(x1, FOOT), V(e0, FOOT), V(e0, stoneTop(1)), V(x1, stoneTop(1)), stone);
  quad4(out, 'stone', V(S(0), FOOT), V(x0, FOOT), V(x0, stoneTop(0)), V(S(0), stoneTop(0)), coping);
  // Leaning glass front with its triangular cheeks
  const [w1, w0] = [S(0), N(0)],
    W = wallFace(w0, w1),
    L = W.length,
    G = (u, y) => W.P(u, y, -lean * (1 - (y - 0) / 13.1));
  const cols = [1, 4, 9][tier],
    rows = [1, 2, 5][tier];
  for (let i = 0; i < cols; i++)
    for (let r = 0; r < rows; r++) {
      const [u0, u1, y0, y1] = [(L * i) / cols, (L * (i + 1)) / cols, (13.1 * r) / rows, (13.1 * (r + 1)) / rows];
      quad4(out, 'glass', G(u0, y0), G(u1, y0), G(u1, y1), G(u0, y1), panes[(i * 2 + r) % 3]);
    }
  quad4(out, 'stone', G(0, FOOT), G(L, FOOT), G(L, 0), G(0, 0), stone);
  tri(out, 'stone', G(L, 0), W.P(L, 0), W.P(L, 13.1), coping);
  tri(out, 'stone', W.P(0, 0), G(0, 0), W.P(0, 13.1), coping);
  quad4(out, 'stone', G(L, FOOT), W.P(L, FOOT), W.P(L, 0), G(L, 0), coping);
  quad4(out, 'stone', W.P(0, FOOT), G(0, FOOT), G(0, 0), W.P(0, 0), coping);
  if (tier) {
    fbox(out, 'rail', W, -0.6, L + 0.9, 12.9, 13.35, -0.6, 0.5, darkGrey, { bottom: true });
    // Stone porch in front of the doors
    const B = facadeShift(W, -lean);
    fbox(out, 'stone', B, L / 2 - 2.6, L / 2 + 2.6, FOOT, 3.3, 0, 4.2, coping);
    quad4(out, 'glass', B.P(L / 2 - 1.6, 0.1, 4.26), B.P(L / 2 + 1.6, 0.1, 4.26), B.P(L / 2 + 1.6, 2.5, 4.26), B.P(L / 2 - 1.6, 2.5, 4.26), dark);
  }
}
/** Lower parts that the mapped outline shows round the base: lobby block in the south, terrace wing in the north. */
function annexes(out, tier) {
  const V = ([x, z], y) => [x, y, z];
  const block = (ring, open, h, color, pitch, width, y0, y1) => {
    for (let i = 0; i < ring.length - 1; i++) {
      const F = wallFace(ring[i], ring[i + 1]),
        L = F.length;
      quad4(out, 'stone', F.P(0, FOOT), F.P(L, FOOT), F.P(L, h), F.P(0, h), color);
      if (tier < 2) continue;
      fbox(out, 'stone', F, 0, L, h - 0.5, h, 0, 0.2, coping, { bottom: true });
      if (!open.includes(i)) continue;
      const n = Math.max(1, Math.floor((L - 1) / pitch));
      for (let k = 0; k < n; k++) {
        const u = (L * (k + 0.5)) / n;
        quad4(out, 'glass', F.P(u - width / 2, y0, 0.06), F.P(u + width / 2, y0, 0.06), F.P(u + width / 2, y1, 0.06), F.P(u - width / 2, y1, 0.06), blues[k % 2]);
      }
    }
    fan(
      out,
      'stone',
      ring.map((p) => V(p, h)),
      paving,
    );
  };
  const south = [
    [-18.7, 17],
    [-17.8, 32.7],
    [-5.8, 37.6],
    [44, 34],
    [45.4, 25.8],
    [40.9, 12.9],
    [33, 6],
  ];
  block(south, [0, 1, 3, 4], 11.9, stone, 6, 3.2, 1.2, 9.4);
  const passage = [
    [-5.4, 36],
    [-5, 46.6],
    [48, 36],
    [44, 32],
  ];
  block(passage, [], 5.4, stone, 6, 1, 0, 1);
  const north = [
    [28.6, -15],
    [31.8, -33.5],
    [16, -38.7],
    [-1, -40.2],
    [-14.2, -37.6],
    [-26.5, -33.8],
    [-23.7, -15],
  ];
  block(north, [1, 2, 3, 4], 5, stone, 3.4, 1.6, 1, 3.4);
}
const facadeShift = (F, d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, e + d) });

function build(out, tier) {
  base(out, tier);
  shells(out, tier);
  middle(out, 1, tier);
  middle(out, -1, tier);
  entrance(out, tier);
  annexes(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 24000 });
