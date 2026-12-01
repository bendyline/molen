import { readFileSync } from 'node:fs';
import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  lime: surface('wall', 'plaster_lime', 0.96),
  stone: surface('wall', 'stone_limestone_weathered', 0.98),
  exposed: surface('wall', 'stone_limestone_raw', 0.96),
  trim: surface('trim', 'stone_sandstone', 0.95),
  wood: surface('door', 'wood_plain', 0.91),
  metal: surface('trim', 'metal_painted', 0.68, 0.28),
  dark: { slot: 'window', localRef: 'palette:#ffffff', name: 'concepcion-shadow', roughness: 0.92 },
};

const {
  axis: [U, V],
  outline,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const plan = outline.map(([x, z]) => [x, z]);
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapped = (out) => ({
  addConvexPolygon: (slot, ref, points, normal, uv, tone) =>
    out.addConvexPolygon(slot, ref, points.map(world), world(normal), uv, tone),
  addTriangle: (slot, ref, points, normal, uv, tone) =>
    out.addTriangle(slot, ref, points.map(world), world(normal), uv, tone),
  addQuad: (slot, ref, points, normal, uv, tone) =>
    out.addQuad(slot, ref, points.map(world), world(normal), uv, tone),
});
const c = palette({
  wall: 'b6aa92',
  limestone: '948671',
  darkRock: '666455',
  hip: '837764',
  buff: 'c2ae91',
  pale: 'd1c0a1',
  wash: 'd0c5aa',
  warm: 'ad9470',
  clear: 'f4edda',
  roof: 'c0b49a',
  wood: '584735',
  oak: '7b6449',
  iron: '55544b',
  recess: '353638',
  bell: '77654a',
});
const tint = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const rect = (x, a, u, b) => [
  [x, a],
  [x, b],
  [u, b],
  [u, a],
];
const xy = (a, b, lo, hi) => [
  [a, lo],
  [b, lo],
  [b, hi],
  [a, hi],
];
const pairs = (p) => p.map((point, i) => [point, p[(i + 1) % p.length]]);
const lay = (o, slot, r, base, top, col) =>
  extrude(withFootprintCaps(o), slot, outwardRing(r), base, top, col, { bottom: true });
const box = (o, slot, l, r, n, s, a, b, col) => lay(o, slot, rect(l, n, r, s), a, b, col);
function noise(a, b, s) {
  let n = Math.imul(a + 14, 7669) ^ Math.imul(b + 169, 12317) ^ Math.imul(s + 399, 40343);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

const segment = (o, slot, w, l, r, lo, hi, d, col) =>
  face(o, slot, [w.p(l, lo, d), w.p(r, lo, d), w.p(r, hi, d), w.p(l, hi, d)], w.normal, col);
function profile(o, slot, w, outer, depth, color, holes = []) {
  const all = [outer, ...holes].flat();
  let starts = outer.length;
  const offsets = holes.map((row) => {
    const start = starts;
    starts += row.length;
    return start;
  });
  const indices = earcut(all.flat(), offsets);
  for (let i = 0; i < indices.length; i += 3)
    face(
      o,
      slot,
      indices.slice(i, i + 3).map((k) => w.p(...all[k], depth)),
      w.normal,
      color,
    );
}
function surround(o, slot, w, outer, inner, depth, innerDepth, color) {
  for (const [i, [a, b]] of pairs(outer).entries()) {
    const p = inner[i];
    const q = inner[(i + 1) % inner.length];
    const target =
      depth === innerDepth
        ? w.normal
        : innerDepth >= 0
          ? w.normal
          : w.p(...p, 0).map((v, k) => v - w.p(...a, 0)[k]);
    face(
      o,
      slot,
      [w.p(...a, depth), w.p(...b, depth), w.p(...q, innerDepth), w.p(...p, innerDepth)],
      target,
      color,
    );
  }
}
function reveal(o, slot, w, opening, depth, col) {
  const center = opening.reduce(
    ([a, b], [x, y]) => [a + x / opening.length, b + y / opening.length],
    [0, 0],
  );
  for (const [a, b] of pairs(opening)) {
    const from = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    face(
      o,
      slot,
      [w.p(...a), w.p(...b), w.p(...b, -depth), w.p(...a, -depth)],
      w.p(...center).map((v, i) => v - from[i]),
      col,
    );
  }
}
function arch(x, half, y0, spring, rise, n) {
  return [
    [x - half, y0],
    [x + half, y0],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const p = (Math.PI * i) / n;
      return [x + half * Math.cos(p), spring + rise * Math.sin(p)];
    }),
  ];
}
const oval = (x, y, r, h, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [x + r * Math.cos(a), y + h * Math.sin(a)];
  });

function rusticated(o, w, lo, hi, lod, seed, washed = false, spans = [[0, w.length]]) {
  const shade = washed ? c.wash : c.limestone;
  for (const [a, b] of spans) {
    segment(o, washed ? 'lime' : 'stone', w, a, b, lo, hi, 0, shade);
    if (lod < 2) continue;
    const step = lod === 3 ? 0.38 : 0.71;
    const rows = Math.ceil((hi - lo) / step),
      cols = Math.ceil((b - a) / (step * 1.35));
    for (let j = 0; j < rows; j++) {
      const rowA = mix(lo, hi, j / rows),
        rowB = mix(lo, hi, (j + 1) / rows);
      for (let i = 0; i < cols; i++) {
        const n = noise(i, j, seed);
        if (washed && n < 0.35) continue;
        const shiftEdge = (k) =>
          k === 0 || k === cols ? 0 : (noise(k, j, seed + 63) - 0.5) * 0.66;
        const left = mix(a, b, (i + shiftEdge(i)) / cols),
          right = mix(a, b, (i + 1 + shiftEdge(i + 1)) / cols);
        const gap = step * 0.039;
        const shift = (n - 0.5) * Math.min((right - left) * 0.18, 0.028);
        const shade = tint(washed ? c.wall : c.limestone, n > 0.5 ? c.pale : c.darkRock, n * 0.46);
        const y = rowA + gap,
          top = rowB - gap;
        if (right - left < 2 * gap || top - y < 0.006) continue;
        const m = Math.min((right - left) * 0.18, (top - y) * 0.22);
        const r = [
          [left + gap, y + m],
          [left + m, y + Math.abs(shift)],
          [right - gap, y],
          [right - gap, top - m],
          [right - m, top - Math.abs(shift)],
          [left + gap, top],
        ].map(([x, y]) => w.p(x, y, 0.009 + n * 0.018));
        face(o, 'exposed', r, w.normal, shade);
      }
    }
  }
}

function vault(o, [l, r, a, b], base, rise, lod, color) {
  const count = [5, 8, 13, 21][lod];
  for (let i = 0; i < count; i++) {
    const t = i / count,
      u = (i + 1) / count;
    const x = mix(l, r, t),
      q = mix(l, r, u);
    const y = base + rise * Math.sin(Math.PI * t),
      h = base + rise * Math.sin(Math.PI * u);
    face(
      o,
      'lime',
      [
        [x, y, a],
        [q, h, a],
        [q, h, b],
        [x, y, b],
      ],
      up,
      tint(color, c.roof, (i / count) * 0.11),
    );
    for (const [z, f] of [
      [a, -1],
      [b, 1],
    ]) {
      const panel = [
        [x, base, z],
        [q, base, z],
      ];
      if (h > base + 0.001) panel.push([q, h, z]);
      if (y > base + 0.001) panel.push([x, y, z]);
      face(o, 'stone', panel, [0, 0, f], c.wall);
    }
  }
}

function body(o, lod) {
  const heights = [
    11.4, 11.4, 11.45, 11.45, 9.65, 5.63, 5.63, 5.63, 8.95, 8.95, 8.95, 9.8, 9.8, 9.8, 9.8, 9.65,
    11.45, 11.45,
  ];
  const winding = areaSign(plan);
  for (const [i, [a, b]] of pairs(plan).entries()) {
    if (i === 0 || i === 1) continue;
    const w = edge(a, b, winding);
    const floor = Math.min(outline[i][2], outline[(i + 1) % plan.length][2]) - 0.22;
    if (i === 5 || i === 6 || i === 7) {
      rusticated(o, w, floor, heights[i], lod, 311 + i);
    } else {
      rusticated(o, w, floor, heights[i], lod, 311 + i, i === 2 || i === 17);
    }
  }
  cap(o, 'lime', rect(-14.99, 0.42, -2.72, 9.08), 5.63, c.roof);
  cap(o, 'lime', rect(-2.75, 9.31, 6.2, 13.92), 8.95, c.roof);
  // The crossing joins the narrower transept and attached low sacristy.
  box(o, 'stone', -4.0, 6.23, 0.43, 9.14, 5.61, 9.75, c.limestone);
  cap(o, 'lime', rect(-4.03, 0.49, 10.405, 9.29), 9.8, c.roof);
  vault(o, [-2.15, 6.205, -9.1, 0.48], 9.65, 0.73, lod, c.roof);
  box(o, 'stone', -2.16, 6.205, -14.78, -9.09, 9.61, 10.34, c.wall);
  box(o, 'stone', -6.131, -1.04, -14.81, -9.18, 10.1, 11.45, c.limestone);
  box(o, 'stone', 6.23, 11.34, -14.79, -9.145, 10.1, 11.45, c.limestone);
  if (lod < 1) return;
  for (const [x, z, sign, y] of [
    [6.207, -6.33, 1, 6.94],
    [6.207, -1.68, 1, 6.94],
    [-2.168, -5.85, -1, 7.13],
    [-15.0, 4.62, -1, 1.56],
  ]) {
    const w = edge([x, z - 0.42], [x, z + 0.42], sign);
    const half = 0.248;
    const a = arch(w.length / 2, half, y, y + 0.81, 0.29, 6);
    profile(
      o,
      'trim',
      w,
      arch(w.length / 2, half + 0.12, y - 0.09, y + 0.84, 0.35, 6),
      0.028,
      c.buff,
      [a],
    );
    profile(o, 'dark', w, a, 0.033, c.recess);
    if (lod >= 2) {
      segment(o, 'wood', w, w.length / 2 - 0.037, w.length / 2 + 0.037, y, y + 0.95, 0.047, c.oak);
      segment(o, 'wood', w, 0.19, 0.65, y + 0.49, y + 0.55, 0.048, c.oak);
    }
  }
}

function weatheredFront(o, w, port, setbacks, lod) {
  if (lod < 2) return;
  const bands = lod === 3 ? 26 : 14;
  const columns = lod === 3 ? 38 : 20;
  for (let j = 0; j < bands; j++)
    for (let i = 0; i < columns; i++) {
      const n = noise(i, j, 21);
      const streak = noise(Math.floor(i / 3), Math.floor(j / 9), 113);
      if (n < 0.34 && streak < 0.55) continue;
      const y = mix(0.25, 10.05, (j + 0.42) / bands);
      const x = mix(0.1, w.length - 0.1, (i + 0.52 + (noise(i, j, 74) - 0.5) * 0.54) / columns);
      const rx = Math.min(x, w.length - x, (w.length / columns) * (0.31 + 0.35 * noise(i, j, 81))),
        ry = (9.8 / bands) * (0.19 + 0.71 * streak);
      if (setbacks.some(([l, r, lo, hi]) => x + rx > l && x - rx < r && y + ry > lo && y - ry < hi))
        continue;
      if (
        Math.abs(x - port) < 2.36 &&
        y < 6.83 &&
        y < 4.61 + 2.32 * (1 - Math.abs(x - port) / 2.41)
      )
        continue;
      const f = (0.075 + 0.36 * (y / 10)) * (0.48 + streak * 0.56) * (n > 0.4 ? n * 0.81 : 0.64);
      const col = tint(c.wash, n > 0.54 ? c.limestone : c.warm, f);
      const chip = oval(x, y, rx, ry, 7).map(([p, q], k) => [
        mix(x, p, 0.64 + noise(i + k, j, 97) * 0.36),
        mix(y, q, 0.62 + noise(i, j + k, 78) * 0.38),
      ]);
      profile(o, 'lime', w, chip, 0.007 + n * 0.009, col);
    }
}

function westFront(o, lod) {
  const w = edge(plan[2], plan[0], -areaSign(plan));
  const center = 8.28,
    n = [6, 10, 18, 26][lod],
    top = 11.4;
  const door = arch(center, 0.89, 0.11, 2.42, 0.54, n);
  const medallion = oval(center, 7.25, 0.54, 0.66, n + 2);
  const high = [center - 1.98, center + 1.98].map((x) => arch(x, 0.354, 5.04, 6.04, 0.36, n));
  const low = xy(center + 5.32, center + 5.89, 2.72, 3.84);
  const details = [door, ...high, medallion, low];
  const cowl = [
    [0, -0.49],
    [w.length, -0.49],
    [w.length, top],
    [13.04, top],
    [13.04, 10.93],
    [12.64, 10.93],
    [12.64, 10.45],
    [11.27, 10.45],
    [10.04, 10.16],
    [8.28, 10.39],
    [6.5, 10.16],
    [4.78, 10.43],
    [4.5, 10.94],
    [4.5, top],
    [0, top],
  ];
  profile(o, 'lime', w, cowl, 0, c.wash, details);
  weatheredFront(
    o,
    w,
    center,
    [
      [center - 2.42, center - 1.48, 4.88, 6.55],
      [center + 1.48, center + 2.42, 4.88, 6.55],
      [center - 0.71, center + 0.71, 6.4, 8.09],
      [center + 5.27, center + 5.94, 2.69, 3.89],
    ],
    lod,
  );
  const gable = [
    [center - 2.41, 4.43],
    [center + 2.41, 4.43],
    [center + 0.14, 6.83],
    [center - 0.14, 6.83],
  ];
  const inside = [
    [center - 1.98, 4.53],
    [center + 1.98, 4.53],
    [center + 0.09, 6.52],
    [center - 0.09, 6.52],
  ];
  profile(o, 'lime', w, xy(center - 2.12, center + 2.12, 0.04, 4.47), 0.168, c.clear, [door]);
  surround(o, 'trim', w, gable, inside, 0.235, 0.285, c.pale);
  profile(o, 'lime', w, inside, 0.287, c.pale);
  segment(o, 'trim', w, center - 2.26, center + 2.26, 4.39, 4.56, 0.291, c.pale);
  reveal(o, 'stone', w, door, 0.49, c.buff);
  profile(o, 'wood', w, door, -0.485, c.wood);
  if (lod >= 1) {
    for (const dx of [-2.0, -1.57, 1.57, 2.0]) {
      segment(o, 'trim', w, center + dx - 0.085, center + dx + 0.085, 0.27, 4.22, 0.209, c.pale);
      segment(o, 'trim', w, center + dx - 0.14, center + dx + 0.14, 4.12, 4.32, 0.241, c.buff);
    }
    segment(o, 'wood', w, center - 0.031, center + 0.031, 0.14, 2.67, -0.462, c.oak);
    for (const y of [0.43, 0.98, 1.59, 2.25])
      for (const sign of [-1, 1]) {
        segment(
          o,
          'wood',
          w,
          center + Math.min(sign * 0.77, sign * 0.07),
          center + Math.max(sign * 0.77, sign * 0.07),
          y,
          y + 0.055,
          -0.455,
          c.oak,
        );
      }
    profile(o, 'lime', w, oval(center, 5.29, 0.225, 0.37, n), 0.315, c.clear);
    profile(o, 'lime', w, oval(center, 5.7, 0.105, 0.125, n), 0.326, c.clear);
    segment(o, 'lime', w, center - 0.27, center + 0.27, 4.89, 5.05, 0.321, c.clear);
  }
  for (const [i, opening] of [...high, low].entries()) {
    reveal(o, 'stone', w, opening, 0.28, c.limestone);
    profile(o, 'dark', w, opening, -0.276, i === 2 ? c.limestone : c.recess);
    if (i < 2) {
      const x = center + (i === 0 ? -1.98 : 1.98);
      const rim = arch(x, 0.435, 4.93, 6.09, 0.43, n);
      surround(o, 'trim', w, rim, opening, 0.075, 0.04, c.buff);
      if (lod > 0) {
        segment(o, 'wood', w, x - 0.038, x + 0.035, 5.08, 6.23, -0.06, c.oak);
        for (const y of [5.37, 5.73, 6.07])
          segment(o, 'wood', w, x - 0.344, x + 0.344, y, y + 0.048, -0.059, c.oak);
      }
    }
  }
  reveal(o, 'trim', w, medallion, 0.12, c.buff);
  profile(o, 'trim', w, medallion, -0.118, c.warm);
  surround(o, 'trim', w, oval(center, 7.25, 0.665, 0.795, n + 2), medallion, 0.118, 0.08, c.pale);
  if (lod >= 2) {
    const count = 15;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count;
      const p = [center + 0.44 * Math.cos(a), 7.25 + 0.525 * Math.sin(a)];
      const u = [center + 0.28 * Math.cos(a + 0.21), 7.25 + 0.35 * Math.sin(a + 0.21)];
      const q = [center + 0.28 * Math.cos(a - 0.17), 7.25 + 0.35 * Math.sin(a - 0.17)];
      profile(o, 'trim', w, [p, u, q], -0.098, c.buff);
    }
    profile(o, 'trim', w, oval(center, 7.25, 0.25, 0.315, 14), -0.096, c.pale);
  }
}

function pinnacle(o, x, z, y, wide, height, color) {
  lathe(
    o,
    'trim',
    [x, z],
    [
      [y, wide, wide],
      [y + height * 0.31, wide, wide],
      [y + height * 0.88, wide * 0.46, wide * 0.46],
      [y + height, wide * 0.13, wide * 0.13],
    ],
    8,
    color,
    { bottom: false, top: true },
  );
}

function cross(o, x, y, z, h) {
  box(o, 'metal', x - 0.035, x + 0.035, z - 0.035, z + 0.035, y, y + h, c.iron);
  box(
    o,
    'metal',
    x - 0.29 * h,
    x + 0.29 * h,
    z - 0.034,
    z + 0.034,
    y + h * 0.6,
    y + h * 0.7,
    c.iron,
  );
}

function belfry(o, x, z, span, base, lod) {
  const strips = [4, 9, 14, 22][lod],
    half = span / 2;
  const shape = rect(x - half, z - half, x + half, z + half);
  const wallTop = base + 5.34,
    foot = base + 1.04;
  const expanded = (v) => rect(x - half - v, z - half - v, x + half + v, z + half + v);
  box(
    o,
    'stone',
    x - half - 0.23,
    x + half + 0.23,
    z - half - 0.23,
    z + half + 0.23,
    base - 0.16,
    foot,
    c.limestone,
  );
  for (const y of [base + 0.21, foot - 0.05, wallTop - 0.05])
    lay(o, 'trim', expanded(0.12), y, y + 0.19, c.limestone);
  for (const [i, [a, b]] of pairs(shape).entries()) {
    const w = edge(a, b, areaSign(shape));
    const center = w.length / 2;
    const hole = arch(center, 0.8, foot + 0.46, wallTop - 1.38, 0.68, strips);
    profile(
      o,
      i === 0 ? 'lime' : 'stone',
      w,
      xy(0, w.length, foot, wallTop),
      0,
      i === 0 ? c.wall : c.limestone,
      [hole],
    );
    reveal(o, 'stone', w, hole, 0.46, c.darkRock);
    if (lod >= 1) {
      const inward = { ...w, normal: w.normal.map((v) => -v) };
      profile(o, 'stone', inward, xy(0, w.length, foot, wallTop), -0.46, c.darkRock, [hole]);
      surround(
        o,
        'trim',
        w,
        arch(center, 1.04, foot + 0.28, wallTop - 1.37, 0.79, strips),
        hole,
        0.04,
        0.02,
        c.buff,
      );
    }
  }
  const roofBase = wallTop + 0.12,
    peak = roofBase + 1.83;
  const eave = expanded(0.13),
    top = rect(x - 0.52, z - 0.52, x + 0.52, z + 0.52);
  for (const [i, [a, b]] of pairs(eave).entries()) {
    const p = top[i],
      q = top[(i + 1) % top.length];
    face(
      o,
      'stone',
      [
        [a[0], roofBase, a[1]],
        [b[0], roofBase, b[1]],
        [q[0], peak, q[1]],
        [p[0], peak, p[1]],
      ],
      up,
      c.hip,
    );
  }
  box(o, 'stone', x - 0.45, x + 0.45, z - 0.44, z + 0.44, peak - 0.03, peak + 0.46, c.limestone);
  lay(o, 'trim', rect(x - 0.54, z - 0.54, x + 0.54, z + 0.54), peak + 0.43, peak + 0.63, c.pale);
  cross(o, x, peak + 0.63, z, 0.66);
  if (lod >= 1)
    for (const [a, b] of eave)
      pinnacle(o, mix(x, a, 0.82), mix(z, b, 0.82), roofBase + 0.22, 0.17, 0.58, c.limestone);
  if (lod >= 1) {
    const y = foot + 1.68;
    lathe(
      o,
      'metal',
      [x, z],
      [
        [y, 0.67, 0.67],
        [y + 0.09, 0.71, 0.71],
        [y + 0.29, 0.52, 0.52],
        [y + 0.79, 0.38, 0.38],
        [y + 0.94, 0.33, 0.33],
      ],
      lod === 3 ? 18 : 10,
      c.bell,
      { bottom: true, top: true },
    );
    box(
      o,
      'wood',
      x - half + 0.24,
      x + half - 0.25,
      z - 0.09,
      z + 0.09,
      y + 0.96,
      y + 1.12,
      c.wood,
    );
  }
}

function cupola(o, lod) {
  const x = 2.36,
    z = 5.08,
    r = 4.13,
    base = 10.43,
    peak = 14.3,
    parts = [3, 7, 10, 15][lod],
    sides = [10, 18, 30, 42][lod];
  lathe(
    o,
    'lime',
    [x, z],
    [
      [9.77, r + 0.13, r + 0.13],
      [base - 0.19, r + 0.13, r + 0.13],
      [base, r, r],
    ],
    sides,
    c.clear,
    { bottom: false, top: false },
  );
  const profile = Array.from({ length: parts + 1 }, (_, i) => {
    const a = (i * Math.acos(0.175)) / parts;
    return [mix(base, peak, Math.sin(a)), r * Math.cos(a), r * Math.cos(a)];
  });
  lathe(o, 'lime', [x, z], profile, sides, c.clear, { bottom: false, top: false });
  if (lod >= 1)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rib = (p, s) => [
        x + (p[1] + 0.049) * Math.cos(a + s),
        p[0] + 0.046,
        z + (p[1] + 0.049) * Math.sin(a + s),
      ];
      for (let k = 0; k < parts; k++)
        face(
          o,
          'lime',
          [
            rib(profile[k], -0.024),
            rib(profile[k], 0.024),
            rib(profile[k + 1], 0.024),
            rib(profile[k + 1], -0.024),
          ],
          up,
          c.wash,
        );
    }
  const y = profile.at(-1)[0];
  lathe(
    o,
    'lime',
    [x, z],
    [
      [y, 0.75, 0.75],
      [y + 0.24, 0.71, 0.71],
      [y + 1.33, 0.51, 0.51],
      [y + 1.39, 0.63, 0.63],
      [y + 1.56, 0.43, 0.43],
    ],
    sides,
    c.clear,
    { bottom: false, top: true },
  );
  if (lod >= 1)
    for (const s of [-1, 1]) {
      const n = [0, 0, s];
      face(
        o,
        'dark',
        [
          [x - 0.1, y + 0.28, z + s * 0.69],
          [x + 0.1, y + 0.28, z + s * 0.69],
          [x + 0.1, y + 1.08, z + s * 0.578],
          [x - 0.1, y + 1.08, z + s * 0.578],
        ],
        n,
        c.recess,
      );
    }
  cross(o, x, y + 1.54, z, 0.54);
}

function make(out, lod) {
  const o = mapped(out);
  body(o, lod);
  westFront(o, lod);
  belfry(o, 8.88, -12.05, 4.51, 11.45, lod);
  belfry(o, -3.52, -12.05, 4.51, 11.45, lod);
  cupola(o, lod);
}

export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
