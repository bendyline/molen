/**
 * Rogers Centre (SkyDome), Toronto, with the roof closed. Roof, walls and hotel follow the open 1 m
 * lidar survey of 2023; bays and rows were solved from openly licensed photographs.
 * Local +Z is north (hotel and rail corridor), -X east (CN Tower). All round parts turn about
 * [0, CZ]. y = 0 is 81.2 m above the sea, 0.8 m over the southern paving; the northern decks lie about 8 m higher.
 */
import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.92, metallic: 0 },
  plain: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  louvre: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.6, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.7, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.5 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16, metallic: 0.2 },
};

const C = {
  wall: rgb('aca598'),
  panel: rgb('b6afa2'),
  shade: rgb('8b857a'),
  joint: rgb('8f897d'),
  dark: rgb('3d3c3a'),
  deck: rgb('98948a'),
  louvre: rgb('9f9d96'),
  strip: rgb('c8c7c1'),
  vent: rgb('6f6e6a'),
  box: rgb('aeb1b0'),
  white: rgb('ebeeee'),
  whiteShade: rgb('d3d8d9'),
  seam: rgb('c3c9ca'),
  fascia: rgb('b9bfc0'),
  gasket: rgb('2b2c2d'),
  gravel: rgb('8d8a82'),
  steel: rgb('7c8184'),
  mullion: rgb('a9adad'),
  red: rgb('cf2430'),
  blue: rgb('1d418c'),
  gold: rgb('b08a45'),
};
const GLASS = ['2c3f55', '39546f', '24344a', '466886'].map((c) => rgb(c));
const TONES = [2, 0, 1, 3, 0, 1, 2, 0, 3, 1, 0];
const HOTEL = ['414e61', '4b596c', '38465a'].map((c) => rgb(c));
const PANE = ['6c8189', '61757f', '758a90', '596d79'].map((c) => rgb(c));

const CZ = -9.3;
const FOOT = -4.2;
const RW = 105.4; // drum wall
const RB = 108.4; // concrete blocks between the glass bays
const HP = 33.5; // drum parapet
const LT = 29.1; // louvre band
const LB = 24.4;
const GT = 21.3; // head of the tall glass bays
const XW = 109.4; // long side walls
const YT = 41.6;
const ZS = -65.2;
const DA = 7.63;
const south = (a, r, y) => [r * Math.sin((a * Math.PI) / 180), y, CZ - r * Math.cos((a * Math.PI) / 180)];
const north = (a, r, y) => [r * Math.sin((a * Math.PI) / 180), y, CZ + r * Math.cos((a * Math.PI) / 180)];
/** Pier angles of the drum, west (+) to east (-): thirteen bays and a shorter one at each end. */
const PIERS = [57.75, ...Array.from({ length: 14 }, (_, k) => -0.6 + DA * (6.5 - k)), -57.75];
const GROUPS = [
  [1, 4],
  [6, 9],
  [11, 14],
];

const at = (table, v) => {
  let i = 0;
  while (i < table.length - 2 && v > table[i + 1][0]) i++;
  const [x0, y0] = table[i];
  const [x1, y1] = table[i + 1];
  const [xa, ya] = table[i - 1] ?? [2 * x0 - x1, 2 * y0 - y1];
  const [xb, yb] = table[i + 2] ?? [2 * x1 - x0, 2 * y1 - y0];
  const t = Math.min(1, Math.max(0, (v - x0) / (x1 - x0)));
  const m0 = ((y1 - ya) / (x1 - xa)) * (x1 - x0);
  const m1 = ((yb - y0) / (xb - x0)) * (x1 - x0);
  return (2 * t ** 3 - 3 * t * t + 1) * y0 + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * y1 + (t ** 3 - t * t) * m1;
};
const lerp = (a, b, t) => a + (b - a) * t;

/** Radial profiles of the two quarter domes and the two arched panels, metres. */
const DOME_S = [[54, 70.2], [57, 68.5], [60, 66.9], [63, 65], [66, 63], [69, 61], [72, 58.8], [75, 56.6], [78, 54.2], [81, 51.6], [84, 48.9], [87, 46.1], [90, 43.3], [93, 40.3], [96, 37.1], [100.4, 32.1]];
const DOME_N = [[52, 59.1], [56, 57.3], [59, 56], [62, 54.5], [65, 52.8], [68, 51.1], [71, 49.2], [74, 47.3], [77, 45.3], [80, 43.2], [83, 41], [86, 38.6], [89, 36.1], [92, 33.5], [94, 31.8]];
const col = (h, end) => [...h.map((y, i) => [i * 8, y]), ...end];
const A_ROWS = [
  [-58.8, col([87.2, 86.8, 86.1, 84.7, 83, 80.6, 77.8, 74.4, 70.7, 66.4, 61.5, 55.9, 50.2, 44.3], [[109, 43]])],
  [-47, col([87, 86.7, 85.9, 84.7, 82.9, 80.6, 77.9, 74.5, 70.8, 66.6, 61.7, 56.4, 50.6, 44.3], [[109, 43]])],
  [-35, col([86.5, 86.3, 85.5, 84.3, 82.5, 80.3, 77.6, 74.3, 70.5, 66.4, 61.5, 56.3, 50.6, 44.3], [[109, 43]])],
  [-22, col([85.7, 85.4, 84.7, 83.5, 81.9, 79.7, 77, 73.7, 70, 65.9, 61.2, 55.9, 50.3, 44.1], [[109, 43]])],
  [-9.6, col([84.4, 84.2, 83.5, 82.3, 80.6, 78.6, 76, 72.9, 69.3, 65.2, 60.6, 55.6, 50.1, 44.1], [[109, 43]])],
];
const B_ROWS = [
  [-4.4, col([78, 77.8, 77.1, 75.9, 74.2, 72, 69.4, 66.3, 62.7, 58.5, 53.8, 48.8, 43.3, 39.4], [[106, 39.4]])],
  [8, col([76, 75.7, 75.1, 73.9, 72.3, 70.2, 67.6, 64.7, 61.2, 57.4, 52.8, 47.9, 42.7, 39.4], [[106, 39.4]])],
  [18, col([73.7, 73.5, 72.8, 71.7, 70.2, 68.2, 65.9, 63.1, 59.8, 56.1, 52, 47.4, 42.3, 39.4], [[106, 39.4]])],
  [28, col([70.8, 70.6, 70, 69, 67.6, 65.8, 63.6, 61, 58, 54.6, 50.8, 46.7, 42.1, 39.4], [[106, 39.4]])],
  [39.6, col([66.3, 66.1, 65.6, 64.7, 63.4, 61.9, 59.8, 57.5, 54.9, 52, 48.6, 45, 41.2, 39.3], [[106, 39.3]])],
];

const levels = {
  skyline: { step: 17.4, rows: 1, dome: 14.2, rings: 2 },
  district: { step: 8, rows: 2, dome: 8, rings: 4, bays: true, letters: 1, hotel: 1 },
  street: { step: 4, rows: 4, dome: 4.7, rings: 7, bays: true, seams: true, letters: 2, hotel: 2, relief: true },
  closeup: { step: 4, rows: 4, dome: 4.7, rings: 7, bays: true, seams: true, letters: 3, hotel: 3, relief: true, fine: true },
};

const flat = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

// ---------------------------------------------------------------- roof

function steps(L, max) {
  const xs = [];
  for (let x = 0; x < max - 0.5; x += L.step) xs.push(x);
  xs.push(max);
  return [...xs.slice(1).reverse().map((x) => -x), ...xs];
}

/** Loft over rows of [z, height(x)] from south to north, facing up. */
function loft(out, slot, xs, rows, color) {
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < xs.length; i++) {
      const p = (k, x) => [x, rows[k][1](x), rows[k][0]];
      const tone = typeof color === 'function' ? color(j) : color;
      quad4(out, slot, p(j + 1, xs[i]), p(j + 1, xs[i + 1]), p(j, xs[i + 1]), p(j, xs[i]), tone);
    }
}

function panel(out, L, table, max) {
  const xs = steps(L, max);
  const keep = L.rows === 1 ? [0, 4] : L.rows === 2 ? [0, 2, 4] : [0, 1, 2, 3, 4];
  const rows = keep.map((k) => [table[k][0], (x) => at(table[k][1], Math.abs(x))]);
  loft(out, 'roof', xs, rows, C.white);
  if (!L.seams) return;
  // upright seams of the roof sheets run along the arch
  const z0 = table[0][0];
  const z1 = table[4][0];
  const n = Math.round((z1 - z0) / 5.6);
  const h = (x, z) => {
    let k = 0;
    while (k < 3 && z > table[k + 1][0]) k++;
    return lerp(at(table[k][1], Math.abs(x)), at(table[k + 1][1], Math.abs(x)), (z - table[k][0]) / (table[k + 1][0] - table[k][0]));
  };
  for (let s = 1; s < n; s++) {
    const z = lerp(z0, z1, s / n);
    for (let i = 0; i + 1 < xs.length; i++) {
      const q = (x, dz) => [x, h(x, z + dz) + 0.07, z + dz];
      quad4(out, 'metal', q(xs[i], 0.16), q(xs[i + 1], 0.16), q(xs[i + 1], -0.16), q(xs[i], -0.16), C.seam);
    }
  }
}

/** Quarter dome cut by the plane at distance `cut` from the axis of the round parts. */
function quarterDome(out, L, P, table, cut, rEnd, flip) {
  const max = (Math.acos(cut / rEnd) * 180) / Math.PI;
  const n = 2 * Math.round(max / L.dome);
  const angle = (i) => lerp(-max, max, i / n);
  const r = (i, j) => lerp(Math.min(rEnd, cut / Math.cos((angle(i) * Math.PI) / 180)), rEnd, j / L.rings);
  const p = (i, j, up = 0) => {
    const q = r(i, j);
    return P(angle(i), q, at(table, q) + up);
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < L.rings; j++) {
      const v = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)];
      const ring = flip ? v.slice().reverse() : v;
      if (i === 0) tri(out, 'roof', ...(flip ? [v[3], v[2], v[1]] : [v[1], v[2], v[3]]), C.white);
      else if (i === n - 1) tri(out, 'roof', ...(flip ? [v[2], v[1], v[0]] : [v[0], v[1], v[2]]), C.white);
      else quad4(out, 'roof', ...ring, C.white);
    }
  if (!L.seams) return;
  for (let i = 1; i < n; i++)
    for (let j = 0; j < L.rings; j++) {
      const w = (k, s) => {
        const q = r(i, k);
        return P(angle(i) + (s * 0.14 * 180) / Math.PI / q, q, at(table, q) + 0.07);
      };
      const v = [w(j, -1), w(j + 1, -1), w(j + 1, 1), w(j, 1)];
      quad4(out, 'metal', ...(flip ? v.reverse() : v), C.seam);
    }
}

function roof(out, L) {
  const hA = (x) => at(A_ROWS[0][1], Math.abs(x));
  const hA2 = (x) => at(A_ROWS[4][1], Math.abs(x));
  const hB = (x) => at(B_ROWS[0][1], Math.abs(x));
  const hB2 = (x) => at(B_ROWS[4][1], Math.abs(x));
  const dome = (table, cut, end, low) => (x) => {
    const r = Math.hypot(x, cut);
    return r > end ? low : at(table, r);
  };
  const foot = dome(DOME_S, 55.1, 100.4, 32.1);
  const back = dome(DOME_N, 53.4, 94, 31.4);
  panel(out, L, A_ROWS, 109);
  panel(out, L, B_ROWS, 106);
  // tall fascia over the southern quarter dome: white lip, grey ribbed face, white skirt
  const xs = steps(L, 104);
  const grey = (x) => Math.max(hA(x) - 12.4, foot(x) + (hA(x) - foot(x)) * 0.24, 37.6);
  const zAt = (x, y) => lerp(-61.1, -64.4, (hA(x) - 3.2 - y) / (hA(x) - 3.2 - foot(x)));
  const strip = (slot, top, bottom, color, x0 = xs) => {
    for (let i = 0; i + 1 < x0.length; i++) quad4(out, slot, top(x0[i]), top(x0[i + 1]), bottom(x0[i + 1]), bottom(x0[i]), color);
  };
  const lip = (x) => [x, hA(x) - 1.3, -60.4];
  const lip2 = (x) => [x, hA(x) - 3.2, -61.1];
  const g = (x) => [x, grey(x), zAt(x, grey(x))];
  const base = (x) => [x, foot(x), -64.4];
  strip('roof', (x) => [x, hA(x), -58.8], lip, C.white);
  strip('roof', lip, lip2, C.white);
  strip('louvre', lip2, g, C.fascia);
  strip('roof', g, base, C.whiteShade);
  if (L.relief) {
    const push = (f, dy, dz) => (x) => {
      const [a, b, c] = f(x);
      return [a, b + dy, c - dz];
    };
    strip('metal', push(g, 0.2, 0.06), push(g, -0.2, 0.1), C.steel);
    strip('metal', push(base, 0.5, 0.07), push(base, 0.02, 0.12), C.gasket, xs.filter((x) => Math.abs(x) < 88));
    for (let i = 1; i < 18; i++) {
      const x = lerp(-96, 96, i / 18);
      const a = push(lip2, 0, 0.05);
      const b = push(g, 0, 0.05);
      quad4(out, 'metal', a(x - 0.12), a(x + 0.12), b(x + 0.12), b(x - 0.12), C.steel);
    }
  }
  // steps down to the second arch and to the fixed northern quarter dome
  strip('roof', (x) => [x, hA2(x) - 1.1, -8.1], (x) => [x, hA2(x), -9.6], C.white);
  strip('louvre', (x) => [x, Math.min(hB(x), hA2(x) - 1.2), -4.4], (x) => [x, hA2(x) - 1.1, -8.1], C.whiteShade);
  strip('roof', (x) => [x, hB2(x) - 1.7, 41.1], (x) => [x, hB2(x), 39.6], C.white);
  strip('louvre', (x) => [x, Math.min(back(x), hB2(x) - 1.8), 44.1], (x) => [x, hB2(x) - 1.7, 41.1], C.whiteShade);
  // the higher arch ends 4 m above the ledges beside the second one
  for (const s of [-1, 1]) {
    const v = [[104, 39.4, -9.6], [109, 39.4, -9.6], [109, 43, -9.6], [104, 44.1, -9.6]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'roof', ...(s > 0 ? v : v.reverse()), C.whiteShade);
    const w = [[109, 39.4, -58.8], [104, 39.4, -58.8], [104, 44.3, -58.8], [109, 43, -58.8]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'roof', ...(s > 0 ? w : w.reverse()), C.whiteShade);
    const l = [[95, 39.3, -4.3], [106, 39.3, -4.3], [106, 39.3, -9.6], [95, 39.3, -9.6]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'plain', ...(s > 0 ? l : l.reverse()), C.deck);
    // outer ends of the southern fascia and of the step between the arches
    const ends = [
      [[-58.8, 39.4], [-61.4, 39.4], [-61.1, 41.1], [-60.4, 43], [-58.8, 44.3]],
      [[-4.4, 39.35], [-9.6, 39.35], [-9.6, 44.1], [-8.1, 43]],
    ];
    for (const e of ends) {
      const p = e.map(([z, y]) => [s * 104, y, z]);
      for (let i = 1; i + 1 < p.length; i++) tri(out, 'roof', ...(s > 0 ? [p[0], p[i], p[i + 1]] : [p[0], p[i + 1], p[i]]), C.whiteShade);
    }
  }
  quarterDome(out, L, south, DOME_S, 54.6, 100.4, true);
  quarterDome(out, L, north, DOME_N, 52.8, 94, false);
}

// ---------------------------------------------------------------- walls

/** Wall in frame F with rectangular openings; every opening gets a reveal and what `fill` draws. */
function openWall(out, F, u0, u1, y0, y1, holes, color) {
  const us = [...new Set([u0, u1, ...holes.flatMap((o) => [o.u0, o.u1])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < us.length; i++) {
    const mid = (us[i] + us[i + 1]) / 2;
    const cut = holes.filter((o) => o.u0 < mid && o.u1 > mid).sort((a, b) => a.y0 - b.y0);
    let y = y0;
    for (const o of [...cut, { y0: y1, y1 }]) {
      if (o.y0 - y > 1e-6) flat(out, 'concrete', F, us[i], us[i + 1], y, o.y0, 0, color);
      y = o.y1;
    }
  }
}

function reveal(out, F, o, dl, dr, color = C.shade) {
  const { u0, u1, y0, y1 } = o;
  quad4(out, 'concrete', F.P(u0, y0, 0), F.P(u0, y0, -dl), F.P(u0, y1, -dl), F.P(u0, y1, 0), color);
  quad4(out, 'concrete', F.P(u1, y0, -dr), F.P(u1, y0, 0), F.P(u1, y1, 0), F.P(u1, y1, -dr), color);
  quad4(out, 'concrete', F.P(u0, y1, -dl), F.P(u1, y1, -dr), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
  quad4(out, 'concrete', F.P(u0, y0, 0), F.P(u1, y0, 0), F.P(u1, y0, -dr), F.P(u0, y0, -dl), C.panel);
}

/** Window wall of cols x rows panes between depths dl and dr behind the wall face. */
function glazing(out, L, F, o, dl, dr, cols, rows) {
  const { u0, u1, y0, y1 } = o;
  const d = (u) => -lerp(dl, dr, (u - u0) / (u1 - u0));
  const sheet = (slot, a, b, c, e, up, color) => quad4(out, slot, F.P(a, c, d(a) + up), F.P(b, c, d(b) + up), F.P(b, e, d(b) + up), F.P(a, e, d(a) + up), color);
  const nx = L.fine ? cols : L.relief ? Math.max(1, Math.round(cols / 3)) : 1;
  const ny = L.relief ? rows : Math.min(2, rows);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++)
      sheet('glass', lerp(u0, u1, i / nx), lerp(u0, u1, (i + 1) / nx), lerp(y0, y1, j / ny), lerp(y0, y1, (j + 1) / ny), 0, GLASS[(TONES[j % TONES.length] + ((i * 3 + j) % 7 === 0 ? 1 : 0)) % 4]);
  if (!L.relief) return;
  const w = L.fine ? 0.045 : 0.06;
  for (let i = 1; i < cols; i++) sheet('metal', lerp(u0, u1, i / cols) - w, lerp(u0, u1, i / cols) + w, y0, y1, 0.05, C.mullion);
  for (let j = 1; j < rows; j++) sheet('metal', u0, u1, lerp(y0, y1, j / rows) - w, lerp(y0, y1, j / rows) + w, 0.08, C.mullion);
}

/** Row of strip windows with their frames, flush in a concrete wall. */
function stripWindow(out, L, F, u0, u1, y0, y1, n) {
  flat(out, 'glass', F, u0, u1, y0, y1, 0.035, GLASS[2]);
  if (!L.fine) return;
  for (let i = 1; i < n; i++) flat(out, 'metal', F, lerp(u0, u1, i / n) - 0.05, lerp(u0, u1, i / n) + 0.05, y0, y1, 0.07, C.mullion);
  flat(out, 'concrete', F, u0 - 0.1, u1 + 0.1, y1, y1 + 0.14, 0.05, C.shade);
}

/** Horizontal construction joints on a stretch of plain concrete. */
function joints(out, L, F, u0, u1, ys, d = 0.03) {
  if (!L.relief) return;
  for (const y of ys) flat(out, 'concrete', F, u0, u1, y - 0.05, y + 0.05, d, C.joint);
}
const spaced = (y0, y1, gap) => {
  const n = Math.round((y1 - y0) / gap);
  return Array.from({ length: n - 1 }, (_, i) => lerp(y0, y1, (i + 1) / n));
};

const STRIPS = [18.45, 14.2, 10, 5.75]; // lower edges of the strip windows

/** Round southern wall: parapet, louvre band with piers, glass bays and concrete blocks. */
function drum(out, L) {
  const n = PIERS.length;
  const p = (k, r, y) => south(PIERS[k], k === 0 || k === n - 1 ? r - 0.6 : r, y);
  const F = (k, r) => {
    const a = p(k, r, 0);
    const b = p(k + 1, r, 0);
    return wallFace([a[0], a[2]], [b[0], b[2]]);
  };
  const isGlass = (k) => GROUPS.some(([a, b]) => k >= a && k < b);
  for (let k = 0; k + 1 < n; k++) {
    const G = F(k, RW);
    const w = G.length;
    // gutter ring behind the parapet, parapet head
    if (!L.bays) {
      quad4(out, 'plain', p(k, RW, HP), p(k + 1, RW, HP), p(k + 1, 99, HP - 0.6), p(k, 99, HP - 0.6), C.deck);
      flat(out, 'concrete', G, 0, w, LT, HP, 0, C.wall);
      flat(out, 'louvre', G, 0, w, LB, LT, 0, C.louvre);
      if (isGlass(k)) {
        flat(out, 'concrete', G, 0, w, GT, LB, 0, C.wall);
        flat(out, 'glass', G, 0, w, 5.4, GT, 0, GLASS[k % 4]);
        flat(out, 'plain', G, 0, w, FOOT, 5.4, 0, C.shade);
      } else flat(out, 'concrete', G, 0, w, FOOT, LB, 0, C.wall);
      continue;
    }
    quad4(out, 'roof', p(k, RW - 0.9, 31.7), p(k + 1, RW - 0.9, 31.7), p(k + 1, 99.6, 31.7), p(k, 99.6, 31.7), C.deck);
    quad4(out, 'concrete', p(k, RW, HP), p(k + 1, RW, HP), p(k + 1, RW - 0.9, HP), p(k, RW - 0.9, HP), C.panel);
    quad4(out, 'concrete', p(k + 1, RW - 0.9, 31.7), p(k, RW - 0.9, 31.7), p(k, RW - 0.9, HP), p(k + 1, RW - 0.9, HP), C.shade);
    const lo = 0.55;
    const louvre = { u0: lo, u1: w - lo, y0: LB, y1: LT };
    if (isGlass(k)) {
      const o = { u0: 0.6, u1: w - 0.6, y0: 5.2, y1: GT };
      openWall(out, G, 0, w, FOOT, HP, L.relief ? [louvre, o] : [o], C.wall);
      reveal(out, G, o, 1.6, 1.6);
      glazing(out, L, G, o, 1.6, 1.6, 8, 11);
    } else openWall(out, G, 0, w, FOOT, HP, L.relief ? [louvre] : [], C.wall);
    if (!L.relief) {
      flat(out, 'louvre', G, lo, w - lo, LB, LT, 0.12, C.louvre);
      continue;
    }
    reveal(out, G, louvre, 0.45, 0.45);
    flat(out, 'metal', G, lo, w - lo, 27.8, LT, -0.25, C.strip);
    flat(out, 'louvre', G, lo, w - lo, LB, 27.8, -0.45, C.louvre);
    quad4(out, 'metal', G.P(lo, 27.8, -0.45), G.P(w - lo, 27.8, -0.45), G.P(w - lo, 27.8, -0.25), G.P(lo, 27.8, -0.25), C.vent);
    if (L.relief) {
      const s = [0.24, 0.66, 0.52, 0.3, 0.7][k % 5];
      flat(out, 'louvre', G, s * w - 1.3 - (k % 3), s * w + 1.3, LB + 0.35, 27.4, -0.41, C.vent);
      if (L.fine) for (const y of spaced(LB, 27.8, 0.42)) flat(out, 'metal', G, lo, w - lo, y - 0.05, y + 0.05, -0.36, C.strip);
    }
    joints(out, L, G, 0, w, [30.7]);
  }
  // projecting concrete blocks, two bays each
  for (const [k, m] of [
    [4, 6],
    [9, 11],
  ]) {
    const [a, b, c] = [p(k, RB, 0), p(k + 1, RB, 0), p(m, RB, 0)];
    const [ia, ib, ic] = [p(k, RW, 0), p(k + 1, RW, 0), p(m, RW, 0)];
    const top = 21.5;
    const face = [
      [ia, a],
      [a, b],
      [b, c],
      [c, ic],
    ].map(([q, r]) => wallFace([q[0], q[2]], [r[0], r[2]]));
    for (const G of face) {
      flat(out, 'concrete', G, 0, G.length, FOOT, top, 0, C.panel);
      if (G.length > 5) joints(out, L, G, 0, G.length, spaced(5, top, 2.1).filter((y) => STRIPS.every((s) => y < s - 0.1 || y > s + 1.2)));
    }
    const y = (q) => [q[0], top, q[2]];
    quad4(out, 'plain', y(a), y(b), y(ib), y(ia), C.deck);
    quad4(out, 'plain', y(b), y(c), y(ic), y(ib), C.deck);
    if (!L.bays) continue;
    // strip windows on the side of the outer glass bays
    const G = k === 4 ? face[1] : face[2];
    for (const s of STRIPS) stripWindow(out, L, G, k === 4 ? 0.9 : G.length - 10.7, k === 4 ? 10.7 : G.length - 0.9, s, s + 1.1, 6);
  }
}

/** Entrance blocks at the south-east and south-west corners, the wing walls behind them. */
const CORNER = [
  [80.7, -78.3],
  [86.6, -83],
  [96, -70],
  [97.8, ZS],
];
function corners(out, L) {
  for (const s of [-1, 1]) {
    const side = (a, b) => (s > 0 ? wallFace([b[0], b[1]], [a[0], a[1]]) : wallFace([-a[0], a[1]], [-b[0], b[1]]));
    const top = 20.8;
    for (let i = 0; i < 3; i++) {
      const G = side(CORNER[i], CORNER[i + 1]);
      flat(out, 'concrete', G, 0, G.length, FOOT, top, 0, C.panel);
      joints(out, L, G, 0, G.length, spaced(5, top, 1.75).filter((y) => i > 1 || [19.2, 16, 12.7, 9.4, 6.1].every((q) => Math.abs(y - q) > 0.75)));
      if (!L.bays || i > 1) continue;
      for (const y of [18.7, 15.45, 12.15, 8.85, 5.55]) {
        const w = i ? 4.4 : 2.1;
        const near = (s > 0) === (i > 0); // the strips meet at the outer edge
        stripWindow(out, L, G, near ? G.length - w - 0.03 : 0.03, near ? G.length - 0.03 : w + 0.03, y, y + 1.05, i ? 3 : 2);
      }
    }
    const v = [...CORNER, [88.4, ZS]].map(([x, z]) => [s * x, top, z]);
    for (let i = 1; i + 1 < v.length; i++) tri(out, 'plain', ...(s > 0 ? [v[0], v[i + 1], v[i]] : [v[0], v[i], v[i + 1]]), C.deck);
    // wing wall: low beside the drum, sloping up to the long side wall
    const G = facade([0, ZS], [-1, 0]);
    const P = (x, y, d = 0) => G.P(-s * x, y, d);
    const quad = (slot, a, b, c, d, color) => quad4(out, slot, ...(s > 0 ? [b, a, d, c] : [a, b, c, d]), color);
    quad('concrete', P(88.4, FOOT), P(98.3, FOOT), P(98.3, HP), P(88.4, HP), C.wall);
    quad('concrete', P(98.3, FOOT), P(XW, FOOT), P(XW, HP), P(98.3, HP), C.wall);
    quad('concrete', P(98.3, HP), P(XW, HP), P(XW, YT), P(103.4, YT), C.wall);
    const t = -3; // thickness
    quad('concrete', P(88.4, HP), P(98.3, HP), P(98.3, HP, t), P(88.4, HP, t), C.panel);
    quad('concrete', P(98.3, HP), P(103.4, YT), P(103.4, YT, t), P(98.3, HP, t), C.panel);
    quad('concrete', P(103.4, YT), P(XW, YT), P(XW, YT, t), P(103.4, YT, t), C.panel);
    quad('concrete', P(XW, HP, t), P(98.3, HP, t), P(103.4, YT, t), P(XW, YT, t), C.shade);
    if (L.relief) {
      for (const y of [22.6, 24.4, 27, 29.1, 31.4]) quad('concrete', P(88.6, y - 0.05, 0.03), P(XW - 0.03, y - 0.05, 0.03), P(XW - 0.03, y + 0.05, 0.03), P(88.6, y + 0.05, 0.03), C.joint);
      for (const y of [3, 5, 7, 9, 11, 13, 15, 17, 19]) quad('concrete', P(98, y - 0.05, 0.03), P(XW - 0.03, y - 0.05, 0.03), P(XW - 0.03, y + 0.05, 0.03), P(98, y + 0.05, 0.03), C.joint);
      for (const y of [28.7, 34.6]) quad('louvre', P(105.1, y, 0.04), P(108.3, y, 0.04), P(108.3, y + 2.6, 0.04), P(105.1, y + 2.6, 0.04), C.vent);
    }
  }
}

// bays of the long side walls, as z limits; the glass behind follows a flat curve
const BAYS = [
  [-52.6, -41.4],
  [-40.2, -27.5],
  [-25.8, -13.4],
  [-12.2, 0.7],
  [1.7, 14.7],
  [15.9, 29.1],
];
const NORTH_BAYS = [
  [44.1, 55.9],
  [58, 70.3],
  [71.7, 82.7],
  [84.9, 95.6],
];
const behind = (z) => 0.4 + (z + 1) ** 2 / 300;

function sideWall(out, L, s) {
  const zn = s < 0 ? 98.2 : 94.5;
  const F = s < 0 ? facade([-XW, 0], [0, 1]) : facade([XW, 0], [0, -1]);
  const U = (z0, z1) => (s < 0 ? [z0, z1] : [-z1, -z0]);
  const [w0, w1] = U(ZS, zn);
  const holes = [];
  const add = (z0, z1, y0, y1, kind, extra) => {
    const [u0, u1] = U(z0, z1);
    const o = { u0, u1, y0, y1, kind, z0, z1, ...extra };
    holes.push(o);
    return o;
  };
  BAYS.forEach(([z0, z1], i) => {
    const boxed = i === 1 || i === 2;
    if (!boxed) add(z0, z1, 34.1, 36.9, 'open');
    add(z0, z1, 29.3, 32.5, 'louvre');
    add(z0, z1, 24.8, 28, 'louvre');
    add(z0, z1, i ? 4.4 : 5.4, 21.6, i ? 'glass' : 'strips');
  });
  const last = s < 0 ? 95.6 : 91.6;
  NORTH_BAYS.forEach(([z0, z], i) => {
    const z1 = i === 3 ? last : z;
    if (i < 3) add(z0, z1, 33, 36.9, 'open');
    add(z0, z1, 29, 32.5, i ? 'open' : 'louvre');
    add(z0, z1, 24.8, 28, 'window');
    add(z0, z1, 16.8, 21.7, 'window');
    add(z0, z1, 8.2, 14.4, 'open');
  });
  if (!L.bays) {
    flat(out, 'concrete', F, w0, w1, FOOT, YT, 0, C.wall);
    for (const [z0, z1, y0, y1, slot, color] of [
      [-40.2, 29.1, 4.4, 21.6, 'glass', GLASS[0]],
      [44.1, last, 16.8, 21.7, 'glass', GLASS[1]],
      [44.1, last, 24.8, 28, 'glass', GLASS[1]],
      [-52.6, 29.1, 29.3, 32.5, 'louvre', C.vent],
      [-52.6, 29.1, 24.8, 28, 'louvre', C.vent],
      [58, last, 29, 32.5, 'concrete', C.dark],
    ])
      flat(out, slot, F, ...U(z0, z1), y0, y1, 0.12, color);
  } else {
    const cut = (o) => L.relief || ['open', 'glass'].includes(o.kind);
    openWall(out, F, w0, w1, FOOT, YT, holes.filter(cut), C.wall);
    for (const o of holes) {
      if (!cut(o)) {
        if (o.kind !== 'strips') flat(out, o.kind === 'louvre' ? 'louvre' : 'glass', F, o.u0, o.u1, o.y0, o.y1, 0.12, o.kind === 'louvre' ? C.louvre : GLASS[1]);
        continue;
      }
      if (o.kind === 'open') {
        reveal(out, F, o, 3.2, 3.2, C.vent);
        flat(out, 'concrete', F, o.u0, o.u1, o.y0, o.y1, -3.2, C.dark);
        if (o.y0 < 10 && L.relief) flat(out, 'glass', F, o.u0 + 1, o.u1 - 1, o.y0, 11.4, -3.15, GLASS[2]);
      } else if (o.kind === 'louvre') {
        reveal(out, F, o, 0.5, 0.5);
        flat(out, 'louvre', F, o.u0, o.u1, o.y0, o.y1, -0.5, C.louvre);
        if (L.relief && o.y0 < 26) flat(out, 'louvre', F, lerp(o.u0, o.u1, 0.3), lerp(o.u0, o.u1, 0.52), o.y0, o.y1 - 0.5, -0.46, C.vent);
        if (L.fine) for (const y of spaced(o.y0, o.y1, 0.45)) flat(out, 'metal', F, o.u0, o.u1, y - 0.05, y + 0.05, -0.41, C.strip);
      } else if (o.kind === 'window') {
        reveal(out, F, o, 0.5, 0.5);
        glazing(out, L, F, o, 0.5, 0.5, 8, o.y1 - o.y0 > 4 ? 3 : 2);
      } else if (o.kind === 'strips') {
        reveal(out, F, o, 1.4, 1.4);
        flat(out, 'concrete', F, o.u0, o.u1, o.y0, o.y1, -1.4, C.panel);
        const G = s < 0 ? facade([-XW + 1.4, 0], [0, 1]) : facade([XW - 1.4, 0], [0, -1]);
        for (const y of [18.7, 15.45, 9.4, 6.4]) stripWindow(out, L, G, o.u0 + (s < 0 ? 3.6 : 0.2), o.u1 - (s < 0 ? 0.2 : 3.6), y, y + 1.05, 4);
      } else {
        const [dl, dr] = s < 0 ? [behind(o.z0), behind(o.z1)] : [behind(o.z1), behind(o.z0)];
        reveal(out, F, o, dl, dr);
        glazing(out, L, F, { ...o, y0: 14 }, dl, dr, 9, 4);
        glazing(out, L, F, { ...o, y1: 13 }, dl, dr, 9, 4);
        const q = (u, y, d) => F.P(u, y, d);
        const [fl, fr] = [-dl + 0.3, -dr + 0.3];
        quad4(out, 'concrete', q(o.u0, 13, fl), q(o.u1, 13, fr), q(o.u1, 14, fr), q(o.u0, 14, fl), C.panel);
        quad4(out, 'concrete', q(o.u0, 14, fl), q(o.u1, 14, fr), q(o.u1, 14, -dr), q(o.u0, 14, -dl), C.panel);
        quad4(out, 'concrete', q(o.u0, 13, -dl), q(o.u1, 13, -dr), q(o.u1, 13, fr), q(o.u0, 13, fl), C.shade);
      }
    }
    // construction joints on the plain stretches
    joints(out, L, F, ...U(ZS + 0.05, BAYS[0][0]), spaced(3, 40.5, 2.05));
    joints(out, L, F, ...U(29.1, 44.1), spaced(3, 40.5, 2.05));
    joints(out, L, F, ...U(BAYS[0][0], 29.1), [22.9, 38.6].slice(0, 1));
    joints(out, L, F, ...U(44.1, zn - 0.1), [15.4, 22.6, 24, 38.4]);
  }
  // grey ventilation boxes high on the wall
  for (const [z0, z1] of BAYS.slice(1, 3)) {
    const [u0, u1] = U(z0 + 0.7, z1 + 0.4);
    const p = (u, y, d) => F.P(u, y, d);
    flat(out, 'louvre', F, u0, u1, 36.6, 41.9, 2.4, C.box);
    quad4(out, 'louvre', p(u0, 33.6, 0.03), p(u1, 33.6, 0.03), p(u1, 36.6, 2.4), p(u0, 36.6, 2.4), C.vent);
    quad4(out, 'metal', p(u0, 41.9, 2.4), p(u1, 41.9, 2.4), p(u1, 41.9, -0.4), p(u0, 41.9, -0.4), C.strip);
    for (const [u, flip] of [
      [u0, false],
      [u1, true],
    ]) {
      const v = [p(u, 33.6, 0.03), p(u, 36.6, 2.4), p(u, 41.9, 2.4), p(u, 41.9, 0.03)];
      quad4(out, 'metal', ...(flip ? v.reverse() : v), C.box);
    }
    if (L.relief) flat(out, 'metal', F, u0, u1, 41, 41.9, 2.45, C.strip);
  }
  // wall head, ledge beside the second arch, slope down to the hotel ring
  const X = (x, y, z) => [s * x, y, z];
  const q4 = (slot, a, b, c, d, color) => quad4(out, slot, ...(s > 0 ? [a, b, c, d] : [d, c, b, a]), color);
  q4('concrete', X(105.6, YT, -9.6), X(105.6, YT, zn), X(XW, YT, zn), X(XW, YT, -9.6), C.panel);
  q4('concrete', X(105.6, 39.2, -9.6), X(105.6, 39.2, zn), X(105.6, YT, zn), X(105.6, YT, -9.6), C.shade);
  q4('concrete', X(108.9, YT, ZS + 3), X(108.9, YT, -9.6), X(XW, YT, -9.6), X(XW, YT, ZS + 3), C.panel);
  q4('roof', X(XW - 0.45, YT, -9.6), X(XW - 0.45, YT, -58.8), X(XW - 0.45, 43, -58.8), X(XW - 0.45, 43, -9.6), C.whiteShade);
  // small roof between the wing wall and the end of the higher arch
  q4('plain', X(101.9, 39.4, ZS + 3), X(101.9, 39.4, -58.8), X(108.9, 39.4, -58.8), X(108.9, 39.4, ZS + 3), C.deck);
  q4('concrete', X(108.9, 39.4, ZS + 3), X(108.9, 39.4, -58.8), X(108.9, YT, -58.8), X(108.9, YT, ZS + 3), C.shade);
  q4('plain', X(104.6, 39.3, 39.6), X(104.6, 39.3, 76), X(105.6, 39.3, 76), X(105.6, 39.3, 39.6), C.deck);
  q4('plain', X(99.5, 32, 39.6), X(99.5, 32, 76), X(104.6, 39.3, 76), X(104.6, 39.3, 39.6), C.deck);
  if (L.relief) {
    // guard rail along the higher arch
    const [r0, r1] = U(ZS + 0.4, 1);
    for (const y of [42.1, 42.7]) flat(out, 'metal', F, r0, r1, y - 0.05, y + 0.05, -0.12, C.steel);
    if (L.fine) for (let u = r0; u < r1; u += 4) fbox(out, 'metal', F, u, u + 0.09, YT, 42.75, -0.3, -0.2, C.steel);
  }
}

/** Northern end of a side wall: sloping concrete fin with the golden figures of "The Audience". */
function fin(out, L, s) {
  const zn = s < 0 ? 98.2 : 94.5;
  const zt = zn + 2.7;
  const xs = (y) => 103.6 - 0.77 * (YT - y);
  const X = (x, y, z) => [s * x, y, z];
  const q4 = (slot, a, b, c, d, color) => quad4(out, slot, ...(s > 0 ? [a, b, c, d] : [d, c, b, a]), color);
  const low = 13.4;
  const mid = 32.3;
  // sloping back, face toward the hotel ring, foot
  q4('concrete', X(xs(low), low, 76), X(xs(low), low, zn), X(xs(YT), YT, zn), X(xs(YT), YT, 76), C.panel);
  q4('concrete', X(xs(low), FOOT, 76), X(xs(low), FOOT, zn), X(xs(low), low, zn), X(xs(low), low, 76), C.wall);
  q4('concrete', X(105.4, 31, 76), X(xs(31), 31, 76), X(xs(YT), YT, 76), X(105.4, YT, 76), C.shade);
  q4('concrete', X(xs(31), FOOT, 76), X(xs(low), FOOT, 76), X(xs(low), low, 76), X(xs(31), 31, 76), C.shade);
  q4('concrete', X(xs(YT), YT, 76), X(xs(YT), YT, zn), X(105.6, YT, zn), X(105.6, YT, 76), C.panel);
  // north face: gate opening with the blue board, raked window, projecting head
  const z = zn;
  const head = 12;
  const gate = [xs(low) + 3.4, XW - 3.7];
  const f = (x0, x1, y0, y1, slot, color, dz = 0) => q4(slot, X(x0, y0, z + dz), X(x1, y0, z + dz), X(x1, y1, z + dz), X(x0, y1, z + dz), color);
  const rake = (x1, y0, y1, slot, color, dz = 0, in0 = 0, in1 = 0) =>
    q4(slot, X(xs(y0) + in0, y0, z + dz), X(x1, y0, z + dz), X(x1, y1, z + dz), X(xs(y1) + in1, y1, z + dz), color);
  const win = [15.7, 20.6];
  const wx = XW - 5;
  f(xs(low), gate[0], FOOT, head, 'concrete', C.wall);
  f(gate[1], XW, FOOT, head, 'concrete', C.wall);
  f(gate[0], gate[1], FOOT, 8, 'plain', C.deck);
  f(xs(low), XW, head, low, 'concrete', C.wall);
  rake(XW, low, win[0], 'concrete', C.wall);
  f(wx, XW, win[0], win[1], 'concrete', C.wall);
  q4('concrete', X(xs(win[0]), win[0], z), X(xs(win[0]) + 3.6, win[0], z), X(xs(win[1]) + 3.6, win[1], z), X(xs(win[1]), win[1], z), C.wall);
  rake(XW, win[1], mid, 'concrete', C.wall);
  rake(wx, win[0], win[1], 'glass', GLASS[1], -0.4, 3.6, 3.6);
  q4('concrete', X(xs(win[0]) + 3.6, win[0], z), X(wx, win[0], z), X(wx, win[0], z - 0.4), X(xs(win[0]) + 3.6, win[0], z - 0.4), C.panel);
  q4('concrete', X(xs(win[1]) + 3.6, win[1], z - 0.4), X(wx, win[1], z - 0.4), X(wx, win[1], z), X(xs(win[1]) + 3.6, win[1], z), C.shade);
  q4('concrete', X(wx, win[0], z - 0.4), X(wx, win[0], z), X(wx, win[1], z), X(wx, win[1], z - 0.4), C.shade);
  q4('concrete', X(xs(win[0]) + 3.6, win[0], z), X(xs(win[0]) + 3.6, win[0], z - 0.4), X(xs(win[1]) + 3.6, win[1], z - 0.4), X(xs(win[1]) + 3.6, win[1], z), C.shade);
  // gate passage
  const g = z - 9;
  q4('concrete', X(gate[0], 8, g), X(gate[1], 8, g), X(gate[1], head, g), X(gate[0], head, g), C.dark);
  q4('plain', X(gate[0], 8, z), X(gate[1], 8, z), X(gate[1], 8, g), X(gate[0], 8, g), C.deck);
  q4('concrete', X(gate[0], head, g), X(gate[1], head, g), X(gate[1], head, z), X(gate[0], head, z), C.shade);
  q4('concrete', X(gate[1], 8, g), X(gate[1], 8, z), X(gate[1], head, z), X(gate[1], head, g), C.shade);
  q4('concrete', X(gate[0], 8, z), X(gate[0], 8, g), X(gate[0], head, g), X(gate[0], head, z), C.shade);
  if (L.relief) {
    for (let i = 0; i < 6; i++) {
      const x = lerp(gate[0] + 1, gate[1] - 1, (i + 0.5) / 6);
      q4('glass', X(x - 1.1, 8, g + 0.04), X(x + 1.1, 8, g + 0.04), X(x + 1.1, 10.6, g + 0.04), X(x - 1.1, 10.6, g + 0.04), PANE[i % 4]);
    }
    for (let i = 1; i < 9; i++) {
      const x = lerp(xs(win[0]) + 3.6, wx, i / 9);
      const top = Math.min(win[1], YT - (103.6 + 3.6 - x) / 0.77);
      if (top - win[0] > 0.4) q4('metal', X(x - 0.06, win[0], z - 0.34), X(x + 0.06, win[0], z - 0.34), X(x + 0.06, top, z - 0.34), X(x - 0.06, top, z - 0.34), C.mullion);
    }
    const my = (win[0] + win[1]) / 2;
    q4('metal', X(xs(my) + 3.7, my - 0.06, z - 0.3), X(wx, my - 0.06, z - 0.3), X(wx, my + 0.06, z - 0.3), X(xs(my) + 3.7, my + 0.06, z - 0.3), C.mullion);
  }
  // blue boards of the ball club
  f(gate[0] - 1, gate[1], 11.7, 14, 'metal', C.blue, 0.12);
  f(XW - 3.6, XW, 8.1, 16.2, 'metal', C.blue, 0.15);
  if (L.bays) {
    f(gate[0] - 1, gate[1], 11.95, 12.15, 'metal', C.white, 0.17);
    f(XW - 3.6, XW, 9.6, 9.9, 'metal', C.white, 0.2);
  }
  // projecting head
  q4('concrete', X(xs(mid), mid, zt), X(XW, mid, zt), X(XW, YT, zt), X(xs(YT), YT, zt), C.wall);
  q4('concrete', X(xs(mid), mid, zn), X(XW, mid, zn), X(XW, mid, zt), X(xs(mid), mid, zt), C.shade);
  q4('concrete', X(XW, mid, zt), X(XW, mid, zn), X(XW, YT, zn), X(XW, YT, zt), C.wall);
  q4('concrete', X(xs(mid), mid, zn), X(xs(mid), mid, zt), X(xs(YT), YT, zt), X(xs(YT), YT, zn), C.panel);
  q4('concrete', X(xs(YT), YT, zn), X(xs(YT), YT, zt), X(XW, YT, zt), X(XW, YT, zn), C.panel);
  if (!L.bays) return;
  // two boxes with the spectators leaning out
  const tiers = [
    { x0: 97.6, x1: 106.6, y: 27.9, n: 3 },
    { x0: 95.2, x1: 106.6, y: 23.4, n: 4 },
  ];
  for (const t of tiers) {
    const [d0, d1] = [zn, zn + 2.3];
    q4('concrete', X(t.x0, t.y, d1), X(t.x1, t.y, d1), X(t.x1, t.y + 1.5, d1), X(t.x0, t.y + 1.5, d1), C.panel);
    q4('concrete', X(t.x0, t.y, d0), X(t.x1, t.y, d0), X(t.x1, t.y, d1), X(t.x0, t.y, d1), C.shade);
    q4('concrete', X(t.x0, t.y + 1.5, d1), X(t.x1, t.y + 1.5, d1), X(t.x1, t.y + 1.5, d0), X(t.x0, t.y + 1.5, d0), C.panel);
    q4('concrete', X(t.x1, t.y, d1), X(t.x1, t.y, d0), X(t.x1, t.y + 1.5, d0), X(t.x1, t.y + 1.5, d1), C.shade);
    q4('concrete', X(t.x0, t.y, d0), X(t.x0, t.y, d1), X(t.x0, t.y + 1.5, d1), X(t.x0, t.y + 1.5, d0), C.shade);
    q4('concrete', X(t.x0 + 0.3, t.y + 1.5, zn + 0.04), X(t.x1 - 0.3, t.y + 1.5, zn + 0.04), X(t.x1 - 0.3, t.y + 3.6, zn + 0.04), X(t.x0 + 0.3 + 0.9, t.y + 3.6, zn + 0.04), C.dark);
    for (let i = 0; i < t.n; i++) figure(out, L, s, lerp(t.x0 + 1.2, t.x1 - 1.2, i / (t.n - 1)), t.y + 1.5, zn + 1.7, i + t.n);
  }
}

/** One outsized gilded spectator, reduced to trunk, head and arms. */
function figure(out, L, s, x, y, z, seed) {
  const lean = 0.7 + (seed % 3) * 0.25;
  const sway = ((seed * 5) % 7) / 7 - 0.45;
  const ring = (cx, cy, cz, rx, rz, n) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return [s * cx + rx * Math.cos(a), cy, cz - rz * Math.sin(a)];
    });
  const n = L.fine ? 8 : L.relief ? 6 : 4;
  const skin = (rings, cap) => {
    for (let k = 0; k + 1 < rings.length; k++)
      for (let i = 0; i < n; i++) quad4(out, 'gold', rings[k][i], rings[k][(i + 1) % n], rings[k + 1][(i + 1) % n], rings[k + 1][i], C.gold);
    const top = rings[rings.length - 1];
    for (let i = 0; i < n; i++) tri(out, 'gold', top[i], top[(i + 1) % n], cap, C.gold);
  };
  const q = (t) => [x + sway * t, z + lean * t];
  const [x1, z1] = q(0.6);
  const [x2, z2] = q(1);
  if (!L.relief) {
    skin([ring(x, y, z, 1, 0.7, n), ring(x1, y + 0.9, z1, 1.05, 0.65, n)], [s * x2, y + 2.6, z2]);
    return;
  }
  skin([ring(x, y, z, 0.85, 0.6, n), ring(x1, y + 0.9, z1, 1.05, 0.65, n), ring(x2, y + 1.35, z2, 0.45, 0.4, n)], [s * x2, y + 1.45, z2]);
  skin([ring(x2, y + 1.35, z2 + 0.15, 0.3, 0.3, n), ring(x2, y + 1.75, z2 + 0.2, 0.55, 0.52, n), ring(x2, y + 2.15, z2 + 0.2, 0.42, 0.4, n)], [s * x2, y + 2.35, z2 + 0.2]);
  for (const side of [-1, 1]) {
    const a = [s * x1 + side * 0.75, y + 0.95, z1];
    const up = (seed + (side > 0 ? 1 : 0)) % 3 === 0;
    const b = up ? [a[0] + side * 0.5, y + 2.4, z1 + 0.6] : [a[0] + side * 0.35, y + 0.35, z1 + 1.1];
    const w = 0.27;
    const e = (p, i) => [p[0] + [w, 0, -w, 0][i], p[1], p[2] + [0, w, 0, -w][i]];
    for (let i = 0; i < 4; i++) {
      const v = [e(a, i), e(a, (i + 1) % 4), e(b, (i + 1) % 4), e(b, i)];
      quad4(out, 'gold', ...(up ? v.reverse() : v), C.gold);
    }
    const c = [b[0], b[1] + (up ? 0.25 : -0.25), b[2]];
    for (let i = 0; i < 4; i++) tri(out, 'gold', ...(up ? [e(b, (i + 1) % 4), e(b, i), c] : [e(b, i), e(b, (i + 1) % 4), c]), C.gold);
  }
}

// ---------------------------------------------------------------- canopy at the foot of the south wall

function canopy(out, L) {
  if (!L.bays) return;
  const n = PIERS.length;
  const pts = [];
  const push = (inner, outer) => pts.push([inner, outer]);
  push([XW, -15], [112.8, -15]);
  push([XW, ZS], [112.8, -68.4]);
  push([97.8, ZS], [100.6, -68.4]);
  push([96, -70], [99, -72]);
  push([86.6, -83], [88, -86.8]);
  const polar = (k, r) => {
    const p = south(PIERS[k], r, 0);
    return [p[0], p[2]];
  };
  const drumPts = [];
  for (let k = 1; k < n - 1; k++) {
    const block = [4, 5, 9, 10].includes(k) || k === 6 || k === 11;
    drumPts.push([polar(k, block ? RB : RW), polar(k, 112.6), polar(k, RB), k]);
  }
  const run = (list) => {
    for (let i = 0; i + 1 < list.length; i++) {
      const [a, A] = list[i];
      const [b, B] = list[i + 1];
      const t = 0.62;
      const m = (p, q) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
      const [am, bm] = [m(a, A), m(b, B)];
      const P = (p, y) => [p[0], y, p[1]];
      const Y = [5.7, 4.5, 3.1];
      quad4(out, 'louvre', P(am, Y[1]), P(bm, Y[1]), P(b, Y[0]), P(a, Y[0]), C.white);
      quad4(out, 'glass', P(A, Y[2]), P(B, Y[2]), P(bm, Y[1]), P(am, Y[1]), PANE[1]);
      if (!L.relief) continue;
      quad4(out, 'metal', P(B, 2.9), P(A, 2.9), P(a, 2.9), P(b, 2.9), C.steel);
      const G = wallFace(A, B);
      flat(out, 'metal', G, 0, G.length, 2.9, 3.12, 0.02, C.strip);
      const c = Math.max(1, Math.round(G.length / (L.fine ? 1.7 : 3.4)));
      for (let j = 1; j < c; j++) {
        const e = (p, q, y, d) => {
          const u = lerp(0, 1, j / c) + d / G.length;
          return [lerp(p[0], q[0], u), y + 0.05, lerp(p[1], q[1], u)];
        };
        quad4(out, 'metal', e(A, B, Y[2], -0.07), e(A, B, Y[2], 0.07), e(am, bm, Y[1], 0.07), e(am, bm, Y[1], -0.07), C.strip);
      }
    }
  };
  // closed ends beside the long walls
  for (const s of [-1, 1]) {
    const v = [[XW, 2.9], [112.8, 2.9], [112.8, 3.1], [XW + 0.62 * (112.8 - XW), 4.5], [XW, 5.7]].map(([x, y]) => [s * x, y, -15]);
    for (let i = 1; i < 4; i++) tri(out, 'metal', ...(s > 0 ? [v[0], v[i], v[i + 1]] : [v[0], v[i + 1], v[i]]), C.strip);
  }
  run(pts);
  const mirrored = pts.map(([a, b]) => [[-a[0], a[1]], [-b[0], b[1]]]).reverse();
  run(mirrored);
  // closed ends on both sides of the corner blocks
  const cap = ([a, A], start) => {
    const v = [[0, 2.9], [1, 2.9], [1, 3.1], [0.62, 4.5], [0, 5.7]].map(([t, y]) => [lerp(a[0], A[0], t), y, lerp(a[1], A[1], t)]);
    for (let i = 1; i < 4; i++) tri(out, 'metal', ...(start ? [v[0], v[i], v[i + 1]] : [v[0], v[i + 1], v[i]]), C.strip);
  };
  if (L.relief) {
    cap(pts[pts.length - 1], false);
    cap(mirrored[0], true);
    cap(drumPts[0], true);
    cap(drumPts[drumPts.length - 1], false);
  }
  // along the drum the canopy starts at the wall or at the blocks
  for (let i = 0; i + 1 < drumPts.length; i++) {
    const k = drumPts[i][3];
    const block = [4, 5, 9, 10].includes(k);
    const r = block ? RB : RW;
    run([
      [polar(k, r), polar(k, 112.6)],
      [polar(k + 1, r), polar(k + 1, 112.6)],
    ]);
    // entrance wall below: doors between concrete piers
    const G = wallFace(polar(k, RB), polar(k + 1, RB));
    if (!block) flat(out, 'plain', G, 0, G.length, FOOT, 2.9, 0, C.shade);
    if (L.relief && !block) {
      flat(out, 'glass', G, 1.6, G.length - 1.6, -0.75, 2.6, 0.04, GLASS[2]);
      if (L.fine) for (let j = 0; j <= 8; j++) flat(out, 'metal', G, 1.6 + ((G.length - 3.2) * j) / 8 - 0.05, 1.6 + ((G.length - 3.2) * j) / 8 + 0.05, -0.75, 2.6, 0.08, C.strip);
    }
  }
  // blue board over the south-east doors
  for (const s of [-1, 1]) {
    const F = s < 0 ? facade([-112.8, 0], [0, 1]) : facade([112.8, 0], [0, -1]);
    const [u0, u1] = s < 0 ? [-54, -28] : [28, 54];
    fbox(out, 'metal', F, u0, u1, 3, 5.2, 0, 0.3, C.blue, { bottom: true });
    if (L.relief) flat(out, 'metal', F, u0 + 0.4, u1 - 0.4, 3.35, 3.5, 0.34, C.white);
    const G = s < 0 ? facade([-XW, 0], [0, 1]) : facade([XW, 0], [0, -1]);
    if (L.relief) for (let i = 0; i < 5; i++) flat(out, 'glass', G, lerp(u0, u1, i / 5) + 0.5, lerp(u0, u1, (i + 1) / 5) - 0.5, -0.75, 2.6, 0.04, GLASS[2]);
  }
}

// ---------------------------------------------------------------- hotel ring in the north

function hotel(out, L) {
  // [from, to (degrees from north, + = west), inner radius, outer radius, height]
  const step = L.hotel > 1 ? 4.4 : L.hotel ? 6.4 : 13;
  const wing = (a, r) => Math.min(r, 91 / Math.abs(Math.sin((a * Math.PI) / 180)));
  const parts = [
    { a0: -25.6, a1: 28, r0: 97.5, r1: 111, h: 47.6, main: true },
    { a0: -32, a1: -17.2, r0: 111, r1: 118, h: 38, from: 111 },
    { a0: 19.2, a1: 34, r0: 111, r1: 118, h: 38 },
    { a0: -57.4, a1: -32, r0: 97.5, r1: 118, h: 35.3, clip: true },
    { a0: 34, a1: 57.4, r0: 97.5, r1: 118, h: 35.3, clip: true },
    { a0: -32, a1: -25.6, r0: 97.5, r1: 111, h: 38 },
    { a0: 28, a1: 34, r0: 97.5, r1: 111, h: 38 },
    { a0: -41.4, a1: -32, r0: 112, r1: 124, h: 22.6, solid: true },
    { a0: 34, a1: 43.4, r0: 112, r1: 124, h: 22.6, solid: true },
  ];
  for (const p of parts) {
    const n = Math.max(1, Math.round((p.a1 - p.a0) / step));
    const outer = (a) => (p.clip ? wing(a, p.r1) : p.r1);
    const low = p.r0 > 100 ? null : 31;
    for (let i = 0; i < n; i++) {
      const [a, b] = [lerp(p.a0, p.a1, i / n), lerp(p.a0, p.a1, (i + 1) / n)];
      quad4(out, 'plain', north(a, outer(a), p.h), north(b, outer(b), p.h), north(b, p.r0, p.h), north(a, p.r0, p.h), C.gravel);
      // toward the dome
      if (low !== null) quad4(out, 'plain', north(b, p.r0, low), north(a, p.r0, low), north(a, p.r0, p.h), north(b, p.r0, p.h), C.panel);
      const hidden = p.a0 === -32 && p.r1 === 111 ? true : p.a0 === 28;
      if (hidden) continue;
      const [A, B] = [north(a, outer(a), 0), north(b, outer(b), 0)];
      const G = wallFace([A[0], A[2]], [B[0], B[2]]);
      if (p.solid) {
        flat(out, 'concrete', G, 0, G.length, FOOT, p.h, 0, C.panel);
        if (L.relief) for (const y of [11.5, 15.1, 18.7]) flat(out, 'glass', G, 0.9, G.length - 0.9, y, y + 1.9, 0.04, GLASS[1]);
        continue;
      }
      if (p.clip && G.length < 0.2) continue;
      const facesSide = p.clip && Math.abs(Math.sin((((a + b) / 2) * Math.PI) / 180)) * p.r1 > 91;
      curtain(out, L, G, p.h, facesSide);
    }
    // ends that stand free
    const end = (a, r0, r1, y0, y1, flip) => {
      const v = [north(a, r0, y0), north(a, r1, y0), north(a, r1, y1), north(a, r0, y1)];
      quad4(out, p.solid ? 'concrete' : 'glass', ...(flip ? v : v.reverse()), p.solid ? C.panel : HOTEL[1]);
    };
    if (p.main) {
      end(p.a1, 97.5, 111, 31, p.h, false);
      end(p.a0, 97.5, 111, 31, p.h, true);
    } else if (p.solid) {
      end(p.a1, p.r0, p.r1, FOOT, p.h, false);
      end(p.a0, p.r0, p.r1, FOOT, p.h, true);
    } else if (p.r0 === 111) {
      if (p.a0 < 0) end(p.a1, p.r0, p.r1, FOOT, p.h, false);
      else end(p.a0, p.r0, p.r1, FOOT, p.h, true);
    } else if (p.clip) {
      if (p.a0 < 0) end(-32, 97.5, 118, p.h, 38, true);
      else end(34, 97.5, 118, p.h, 38, false);
      // beside the end of the second arch, above the low roof there
      if (p.a0 < 0) end(p.a0, 97.5, outer(p.a0), 31, p.h, true);
      else end(p.a1, 97.5, outer(p.a1), 31, p.h, false);
    }
  }
  // the low block runs on to the sloping fin, 23 m high in the open surface model
  if (L.relief) {
    const [y, x0, x1] = [22.55, -81.8, -88.9];
    const [a, b] = [north(-41.4, 112, y), north(-41.4, 123.5, y)];
    quad4(out, 'plain', [x1, y, a[2]], [x1, y, b[2]], [b[0], y, b[2]], a, C.gravel);
    tri(out, 'concrete', [x0, 13.4, b[2]], [x0, y, b[2]], [x1, y, b[2]], C.panel);
  }
  // gutter ring and the flat strip beside the side walls
  const m = L.hotel > 1 ? 24 : 12;
  for (let i = 0; i < m; i++) {
    const [a, b] = [lerp(-57.4, 57.4, i / m), lerp(-57.4, 57.4, (i + 1) / m)];
    quad4(out, 'plain', north(a, 97.6, 31.2), north(b, 97.6, 31.2), north(b, 93.4, 31.2), north(a, 93.4, 31.2), C.deck);
  }
  for (const s of [-1, 1]) {
    const v = [[91.05, 32, 76], [99.6, 32, 76], [99.6, 32, 41.5], [91.05, 32, 41.5]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'plain', ...(s > 0 ? v : v.reverse()), C.deck);
    const u = [[82, 31.95, 60], [91.05, 31.95, 60], [91.05, 31.95, 40.5], [82, 31.95, 40.5]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'plain', ...(s > 0 ? u : u.reverse()), C.deck);
    const w = [[80, 30.4, 76], [91.05, 30.4, 76], [91.05, 30.4, 58], [80, 30.4, 58]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'plain', ...(s > 0 ? w : w.reverse()), C.deck);
    const e = [[91.05, 30.4, 58], [91.05, 30.4, 76], [91.05, 32, 76], [91.05, 32, 58]].map(([x, y, z]) => [s * x, y, z]);
    quad4(out, 'plain', ...(s > 0 ? e : e.reverse()), C.deck);
    // wall above the sloping back of the fin
    const b = [[81.9, 13.4], [95, 30.4], [81.9, 30.4], [91.05, 30.4], [95, 30.4], [96.2, 32], [91.05, 32]].map(([x, y]) => [s * x, y, 76.02]);
    tri(out, 'plain', ...(s > 0 ? [b[0], b[1], b[2]] : [b[0], b[2], b[1]]), C.panel);
    quad4(out, 'plain', ...(s > 0 ? b.slice(3) : b.slice(3).reverse()), C.panel);
  }
  // canopy over the hotel drive
  for (let i = 0; i < 2; i++) {
    const [a, b] = [10 + i * 4.6, 14.6 + i * 4.6];
    const p = (q, r2, y) => north(q, r2, y);
    quad4(out, 'metal', p(a, 115.6, 16.2), p(b, 115.6, 16.2), p(b, 110.6, 16.2), p(a, 110.6, 16.2), C.white);
    quad4(out, 'metal', p(a, 110.6, 15), p(b, 110.6, 15), p(b, 115.6, 15), p(a, 115.6, 15), C.steel);
    quad4(out, 'metal', p(a, 115.6, 15), p(b, 115.6, 15), p(b, 115.6, 16.2), p(a, 115.6, 16.2), C.white);
    if (i) quad4(out, 'metal', p(b, 115.6, 15), p(b, 110.6, 15), p(b, 110.6, 16.2), p(b, 115.6, 16.2), C.strip);
    else quad4(out, 'metal', p(a, 110.6, 15), p(a, 115.6, 15), p(a, 115.6, 16.2), p(a, 110.6, 16.2), C.strip);
  }
  // plant rooms on the roof
  for (const [a0, a1] of [
    [-22.5, -13.5],
    [11, 26.5],
  ]) {
    const n = L.hotel ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [lerp(a0, a1, i / n), lerp(a0, a1, (i + 1) / n)];
      quad4(out, 'plain', north(a, 107.6, 52.2), north(b, 107.6, 52.2), north(b, 99.3, 52.2), north(a, 99.3, 52.2), C.gravel);
      quad4(out, 'metal', north(a, 107.6, 47.6), north(b, 107.6, 47.6), north(b, 107.6, 52.2), north(a, 107.6, 52.2), C.box);
      quad4(out, 'metal', north(b, 99.3, 47.6), north(a, 99.3, 47.6), north(a, 99.3, 52.2), north(b, 99.3, 52.2), C.box);
    }
    quad4(out, 'metal', north(a0, 99.3, 47.6), north(a0, 107.6, 47.6), north(a0, 107.6, 52.2), north(a0, 99.3, 52.2), C.box);
    quad4(out, 'metal', north(a1, 107.6, 47.6), north(a1, 99.3, 47.6), north(a1, 99.3, 52.2), north(a1, 107.6, 52.2), C.box);
  }
}

/** Curtain wall of the hotel: spandrels and windows in turn, storeys of 3.35 m above the deck. */
function curtain(out, L, G, top, plainSide) {
  const w = G.length;
  const base = 11.4;
  flat(out, 'plain', G, 0, w, FOOT, 8, 0, C.shade);
  flat(out, 'glass', G, 0, w, 8, base, 0, GLASS[2]);
  if (!L.hotel || plainSide) {
    flat(out, 'glass', G, 0, w, base, top, 0, HOTEL[0]);
    return;
  }
  const n = L.hotel > 1 ? Math.round((top - base) / 3.35) : 3;
  const h = (top - base) / n;
  const cols = L.hotel > 1 ? 4 : 1;
  for (let j = 0; j < n; j++) {
    const y = base + j * h;
    flat(out, 'glass', G, 0, w, y, y + h * 0.42, 0, HOTEL[j % 3]);
    for (let i = 0; i < cols; i++) flat(out, 'glass', G, (w * i) / cols, (w * (i + 1)) / cols, y + h * 0.42, y + h, 0, L.hotel > 1 ? PANE[(i * 3 + j * 5 + Math.round(Math.abs(G.origin[0]) * 7)) % 4] : PANE[1]);
    if (L.hotel < 2) continue;
    flat(out, 'metal', G, 0, w, y - 0.05, y + 0.05, 0.05, C.mullion);
    if (L.fine) flat(out, 'metal', G, 0, w, y + h * 0.42 - 0.04, y + h * 0.42 + 0.04, 0.05, C.mullion);
  }
  if (L.hotel > 1) {
    const c = L.fine ? 8 : 4;
    for (let i = 0; i < c; i++) flat(out, 'metal', G, (w * i) / c + 0.02, (w * i) / c + 0.11, base, top, 0.08, C.mullion);
    flat(out, 'metal', G, 0, w, top - 0.45, top, 0.11, C.strip);
  }
}

// ---------------------------------------------------------------- lettering

/** Strokes of the letters as polylines in a unit box; later strokes start at the edge of earlier ones. */
const o8 = [[0.5, 1], [0.12, 0.84], [0, 0.5], [0.12, 0.16], [0.5, 0], [0.88, 0.16], [1, 0.5], [0.88, 0.84]];
const GLYPH = {
  R: [[[0, 0], [0, 1], [0.7, 1], [0.95, 0.88], [0.95, 0.6], [0.7, 0.48], [0.12, 0.48]], [[0.5, 0.42], [0.98, 0]]],
  O: [[...o8, o8[0]]],
  G: [[[0.93, 0.82], [0.5, 1], [0.12, 0.84], [0, 0.5], [0.12, 0.16], [0.5, 0], [0.92, 0.12], [0.92, 0.46], [0.55, 0.46]]],
  E: [[[0.85, 1], [0, 1], [0, 0], [0.85, 0]], [[0.12, 0.5], [0.76, 0.5]]],
  S: [[[0.86, 0.86], [0.46, 1], [0.08, 0.86], [0.1, 0.62], [0.84, 0.4], [0.88, 0.15], [0.46, 0], [0.02, 0.14]]],
  C: [[[0.93, 0.84], [0.5, 1], [0.12, 0.84], [0, 0.5], [0.12, 0.16], [0.5, 0], [0.93, 0.16]]],
  N: [[[0, 0], [0, 1], [0.92, 0], [0.92, 1]]],
  T: [[[0, 1], [0.92, 1]], [[0.46, 0.88], [0.46, 0]]],
};

const FAR = {
  R: [[[0, 0], [0, 1], [0.95, 1], [0.95, 0.5], [0.12, 0.5]], [[0.6, 0.4], [0.98, 0]]],
  O: [[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]],
  G: [[[0.95, 1], [0, 1], [0, 0], [0.95, 0], [0.95, 0.5]]],
  S: [[[0.95, 1], [0, 1], [0, 0.52], [0.95, 0.48], [0.95, 0], [0, 0]]],
  C: [[[0.95, 1], [0, 1], [0, 0], [0.95, 0]]],
};

/** Red block letters; place(u) gives [frame, u in that frame] for a distance along the sign. */
function sign(out, L, text, length, height, y0, place) {
  if (!L.letters) return;
  const pitch = length / (text.length - 0.15);
  const width = pitch * 0.86;
  const t = height * 0.235; // stroke
  const depth = 0.35;
  [...text].forEach((c, i) => {
    if (c === ' ') return;
    const [F, u] = place(i * pitch + width / 2);
    for (const line of (L.letters < 2 && FAR[c]) || GLYPH[c]) {
      const q = line.map(([a, b]) => [u - width / 2 + t / 2 + a * (width - t), y0 + t / 2 + b * (height - t)]);
      const closed = q.length > 3 && line[0][0] === line[line.length - 1][0] && line[0][1] === line[line.length - 1][1];
      const edge = q.map((p, k) => {
        const a = q[k - 1] ?? (closed ? q[q.length - 2] : null);
        const b = q[k + 1] ?? (closed ? q[1] : null);
        const dir = (v, w) => {
          const l = Math.hypot(w[0] - v[0], w[1] - v[1]);
          return [(w[0] - v[0]) / l, (w[1] - v[1]) / l];
        };
        const d0 = a ? dir(a, p) : dir(p, b);
        const d1 = b ? dir(p, b) : dir(a, p);
        const m = [-(d0[1] + d1[1]), d0[0] + d1[0]];
        const l = Math.hypot(...m);
        const k2 = Math.min(1.6, 1 / Math.max(0.3, (m[0] * -d0[1] + m[1] * d0[0]) / l));
        return [(m[0] / l) * (t / 2) * k2, (m[1] / l) * (t / 2) * k2];
      });
      for (let k = 0; k + 1 < q.length; k++) {
        const P = (j, side, d) => F.P(q[j][0] + side * edge[j][0], q[j][1] + side * edge[j][1], d);
        const front = L.letters > 1 ? depth : 0.08;
        quad4(out, 'metal', P(k, -1, front), P(k + 1, -1, front), P(k + 1, 1, front), P(k, 1, front), C.red);
        if (L.letters < 3) continue;
        quad4(out, 'metal', P(k, -1, 0.02), P(k + 1, -1, 0.02), P(k + 1, -1, depth), P(k, -1, depth), C.red);
        quad4(out, 'metal', P(k, 1, depth), P(k + 1, 1, depth), P(k + 1, 1, 0.02), P(k, 1, 0.02), C.red);
      }
    }
  });
}

function signs(out, L) {
  const name = 'ROGERS CENTRE';
  // on the drum above the outer glass bays, centred over their middle bay
  for (const k of [2, 12]) {
    const c = (PIERS[k] + PIERS[k + 1]) / 2;
    const length = 35.5;
    sign(out, L, name, length, 2.95, 29.9, (d) => {
      const a = c - ((d - length / 2) / RW) * (180 / Math.PI);
      const p = south(a, RW * Math.cos((DA / 2 / 180) * Math.PI) + 0.42, 0);
      const t = (a * Math.PI) / 180;
      return [facade([p[0], p[2]], [-Math.cos(t), -Math.sin(t)]), 0];
    });
  }
  // east wall above the northern open bays, west wall at the northern end
  const E = facade([-XW, 0], [0, 1]);
  sign(out, L, name, 41, 3.3, 37.5, (d) => [E, -11.8 + d]);
  const W = facade([XW, 0], [0, -1]);
  sign(out, L, name, 22.5, 2.4, 37.8, (d) => [W, -92.6 + d]);
}

const build = (name) => (out) => {
  const L = levels[name];
  roof(out, L);
  drum(out, L);
  corners(out, L);
  for (const s of [-1, 1]) {
    sideWall(out, L, s);
    fin(out, L, s);
  }
  canopy(out, L);
  hotel(out, L);
  signs(out, L);
};
export const buildSkyline = build('skyline');
export const buildDistrict = build('district');
export const buildStreet = build('street');
export const buildCloseup = build('closeup');
