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
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  rubble: surface('wall', 'stone_limestone_weathered', 0.97),
  stone: surface('wall', 'stone_limestone_raw', 0.96),
  roof: surface('roof', 'concrete_plain', 0.98),
  timber: surface('door', 'wood_plain', 0.89),
  iron: surface('trim', 'metal_painted', 0.69, 0.24),
  gap: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'long-barrack-window-depth',
    roughness: 0.94,
  },
};
const {
  axis: [U, V],
  outline,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const ring = outline.map(([x, z]) => [x, z]);
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const mapped = (o) => ({
  addTriangle: (s, r, p, n, u, c) => o.addTriangle(s, r, p.map(world), world(n), u, c),
  addQuad: (s, r, p, n, u, c) => o.addQuad(s, r, p.map(world), world(n), u, c),
  addConvexPolygon: (s, r, p, n, u, c) => o.addConvexPolygon(s, r, p.map(world), world(n), u, c),
});
const color = palette({
  stone: 'c6bdac',
  weathered: 'b7aa97',
  mortar: 'c7bbaa',
  buff: 'c8b597',
  ochre: 'b0936e',
  limestone: 'd4c8b5',
  deep: '736858',
  roof: '948e80',
  cap: 'b5a995',
  block: 'a69881',
  wood: '5a4631',
  weatheredWood: '80634b',
  metal: '504e46',
  gap: '393630',
});
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const pairs = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const rect = (a, b, y, h) => [
  [a, y],
  [b, y],
  [b, h],
  [a, h],
];
const planRect = (x, z, a, b) => [
  [x, z],
  [x, b],
  [a, b],
  [a, z],
];
const min = -0.73,
  top = 4.1,
  roofY = 3.87;
const sign = areaSign(ring);

function noise(i, j, s) {
  let n = Math.imul(i + 13, 7727) ^ Math.imul(j + 157, 12421) ^ Math.imul(s + 393, 40927);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const plane = (o, s, w, a, b, lo, hi, d, c) =>
  face(o, s, [w.p(a, lo, d), w.p(b, lo, d), w.p(b, hi, d), w.p(a, hi, d)], w.normal, c);
function block(o, s, w, l, r, lo, hi, start, end, c) {
  const p = (u, d) => {
    const q = w.p(u, 0, d);
    return [q[0], q[2]];
  };
  extrude(
    withFootprintCaps(o),
    s,
    outwardRing([p(l, start), p(r, start), p(r, end), p(l, end)]),
    lo,
    hi,
    c,
    { bottom: true },
  );
}
function flat(o, s, w, poly, d, c, holes = []) {
  const x = [poly, ...holes].flat();
  let k = poly.length;
  const starts = holes.map((p) => {
    const v = k;
    k += p.length;
    return v;
  });
  const ids = earcut(x.flat(), starts);
  for (let i = 0; i < ids.length; i += 3)
    face(
      o,
      s,
      ids.slice(i, i + 3).map((m) => w.p(...x[m], d)),
      w.normal,
      c,
    );
}
function reveal(o, w, poly, start, end, c) {
  const center = poly.reduce(
    ([a, b], [x, y]) => [a + x / poly.length, b + y / poly.length],
    [0, 0],
  );
  const p = w.p(...center);
  for (const [a, b] of pairs(poly)) {
    const middle = w.p(mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5));
    face(
      o,
      'rubble',
      [w.p(...a, start), w.p(...b, start), w.p(...b, end), w.p(...a, end)],
      p.map((v, i) => v - middle[i]),
      c,
    );
  }
}
function arch(x, r, base, spring, rise, n) {
  return [
    [x - r, base],
    [x + r, base],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [x + r * Math.cos(a), spring + rise * Math.sin(a)];
    }),
  ];
}

function rubble(o, w, a, b, lo, hi, lod, seed, skip = () => false) {
  if (lod < 2) return;
  const spacing = lod === 3 ? 0.285 : 0.51;
  const columns = Math.ceil((b - a) / (spacing * 1.4)),
    rows = Math.ceil((hi - lo) / spacing);
  const row = (j) => (j === 0 || j === rows ? j : j + (noise(j, 6, seed) - 0.5) * 0.84);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      const col = (k) => (k === 0 || k === columns ? k : k + (noise(k, j, seed + 13) - 0.5) * 0.95);
      const start = mix(a, b, col(i) / columns),
        end = mix(a, b, col(i + 1) / columns);
      const lower = mix(lo, hi, row(j) / rows),
        upper = mix(lo, hi, row(j + 1) / rows);
      if (skip(start, end, lower, upper)) continue;
      const angle = noise(i, j, seed + 87),
        f = noise(i, j, seed);
      const corner = Math.min((end - start) * 0.19, (upper - lower) * 0.21);
      const margin = Math.min((end - start) * 0.12, (upper - lower) * 0.14, 0.013 + f * 0.013);
      const p = [
        [start + corner, lower + margin + corner * 0.35 * angle],
        [end - corner * 0.67, lower + margin],
        [end - margin, lower + corner * 1.1],
        [end - margin, upper - corner * 0.72],
        [end - corner, upper - margin],
        [start + corner * 0.63, upper - margin - corner * 0.24 * angle],
        [start + margin, upper - corner],
        [start + margin, lower + corner * 0.76],
      ];
      const c = tint(
        color.stone,
        f > 0.58 ? color.limestone : f > 0.24 ? color.buff : color.block,
        0.17 + 0.51 * noise(i, j, seed + 112),
      );
      face(
        o,
        'stone',
        p.map((q) => w.p(...q, 0.009 + 0.022 * angle)),
        w.normal,
        c,
      );
    }
}

function envelope(o, w, open, lod, seed, depth = 0) {
  const border = rect(0, w.length, min, top);
  flat(o, lod >= 2 ? 'stone' : 'rubble', w, border, depth, color.mortar, open);
  if (depth !== 0) return;
  const limits = open.map((p) => [
    Math.min(...p.map((q) => q[0])) - 0.09,
    Math.max(...p.map((q) => q[0])) + 0.09,
    Math.min(...p.map((q) => q[1])) - 0.06,
    Math.max(...p.map((q) => q[1])) + 0.07,
  ]);
  rubble(o, w, 0, w.length, min, top - 0.045, lod, seed, (a, b, lo, hi) =>
    limits.some(([l, r, y, h]) => a < r && b > l && hi > y && lo < h),
  );
}

function openingFrame(o, w, opening, x, y, bars, lod) {
  reveal(o, w, opening, 0, -0.55, color.deep);
  flat(o, 'gap', w, opening, -0.54, color.gap);
  if (lod < 1) return;
  const half = bars === 'wood' ? 0.58 : 0.381;
  const count = bars === 'wood' ? 4 : 3;
  const d = bars === 'wood' ? -0.25 : -0.31;
  for (let i = 0; i < count; i++) {
    const u = mix(x - half * 0.79, x + half * 0.79, (i + 0.5) / count);
    const width = bars === 'wood' ? 0.055 : 0.019;
    plane(
      o,
      bars === 'wood' ? 'timber' : 'iron',
      w,
      u - width,
      u + width,
      y,
      y + (bars === 'wood' ? 1.02 : 0.62),
      d,
      bars === 'wood' ? color.weatheredWood : color.metal,
    );
  }
  if (bars === 'iron')
    plane(o, 'iron', w, x - 0.328, x + 0.328, y + 0.34, y + 0.376, d + 0.006, color.metal);
  if (bars === 'wood') {
    block(
      o,
      'timber',
      w,
      x - half - 0.095,
      x + half + 0.095,
      y + 1.03,
      y + 1.17,
      -0.037,
      0.069,
      color.wood,
    );
    plane(o, 'timber', w, x - half, x + half, y - 0.046, y + 0.042, -0.205, color.wood);
  }
}

function west(o, w, lod) {
  const count = [5, 9, 15, 22][lod];
  const data = [
    [9.28, 1.22, 'iron'],
    [15.7, 1.16, 'iron'],
    [21.28, 1.18, 'iron'],
    [27.95, 1.16, 'iron'],
    [36.5, 1.45, 'wood'],
    [49.45, 1.33, 'wood'],
  ];
  const openings = data.map(([u, y, kind]) =>
    kind === 'wood'
      ? rect(u - 0.58, u + 0.58, y, y + 1.03)
      : arch(u, 0.396, y, y + 0.59, 0.385, count),
  );
  envelope(o, w, openings, lod, 701);
  for (const [i, [u, y, kind]] of data.entries()) openingFrame(o, w, openings[i], u, y, kind, lod);
  if (lod >= 1)
    for (const u of [11.92, 25.3, 42.14]) {
      block(
        o,
        'rubble',
        w,
        u - 0.118,
        u + 0.12,
        min,
        top - 0.061,
        -0.026,
        0.112,
        tint(color.weathered, color.stone, 0.45),
      );
    }
  if (lod >= 2)
    for (const u of [36.5, 49.45]) {
      for (const sign of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const x = u + sign * 0.755,
            y = 1.28 + j * 0.325;
          plane(
            o,
            'stone',
            w,
            x - 0.108,
            x + 0.108,
            y,
            y + 0.301,
            0.047,
            tint(color.buff, color.weathered, noise(j, 2, 15) * 0.385),
          );
        }
    }
}

function courtyard(o, w, lod) {
  const n = [5, 9, 16, 24][lod];
  const positions = [3.3, 8.4, 13.75, 19.8, 25.1, 31.22];
  const widths = [1.02, 0.79, 0.96, 1.05, 0.83, 0.96];
  const arcs = positions.map((u, i) => arch(u, widths[i], 0.12, 1.95, 0.74 + 0.03 * (i % 3), n));
  envelope(o, w, arcs, lod, 798);
  const inside = { ...w, normal: w.normal.map((v) => -v) };
  flat(o, 'rubble', inside, rect(0, w.length, min, roofY), -0.58, color.weathered, arcs);
  for (const [i, p] of arcs.entries()) {
    reveal(o, w, p, 0, -0.58, color.buff);
    const u = positions[i],
      width = widths[i];
    if (lod >= 1) {
      const rise = 0.74 + 0.03 * (i % 3),
        pieces = lod === 3 ? 16 : 8;
      for (let j = 0; j < pieces; j++) {
        const a = (Math.PI * (j + 0.026)) / pieces,
          b = (Math.PI * (j + 0.975)) / pieces;
        const q = (a, r, h) => w.p(u + r * Math.cos(a), 1.95 + h * Math.sin(a), 0.031);
        face(
          o,
          'stone',
          [
            q(a, width, rise),
            q(b, width, rise),
            q(b, width + 0.132, rise + 0.14),
            q(a, width + 0.132, rise + 0.14),
          ],
          w.normal,
          tint(color.weathered, color.limestone, 0.22 + 0.45 * noise(i, j, 711)),
        );
      }
    }
    if (lod >= 2) {
      block(o, 'timber', w, u - 0.12, u + 0.12, 3.46, 3.65, -0.1, 0.405, color.weatheredWood);
    }
  }
  const roomWall = rect(0, w.length, min, roofY - 0.08);
  const backDoors = positions.map((u, i) =>
    rect(u - (i % 2 === 0 ? 0.63 : 0.54), u + (i % 2 === 0 ? 0.63 : 0.54), 0.12, 2.27),
  );
  flat(o, 'rubble', w, roomWall, -2.14, color.weathered, backDoors);
  for (const [i, p] of backDoors.entries()) {
    const [[l, y], [r]] = p;
    block(o, 'timber', w, l - 0.19, r + 0.19, 2.23, 2.39, -2.16, -2.09, color.weatheredWood);
    reveal(o, w, p, -2.143, -2.44, color.deep);
    flat(o, i % 2 === 0 ? 'timber' : 'gap', w, p, -2.436, i % 2 === 0 ? color.wood : color.gap);
    if (lod >= 2 && i % 2 === 0)
      for (let j = 0; j < 7; j++) {
        const a = mix(l, r, j / 7),
          b = mix(l, r, (j + 0.95) / 7);
        plane(
          o,
          'timber',
          w,
          a,
          b,
          y,
          2.24,
          -2.421,
          tint(color.wood, color.weatheredWood, noise(j, i, 200) * 0.48),
        );
      }
  }
  const x0 = w.p(0, 0, 0),
    x1 = w.p(w.length, 0, 0),
    y0 = w.p(0, 0, -2.47),
    y1 = w.p(w.length, 0, -2.47);
  const landed = (p) => [p[0], 0.083, p[2]];
  face(o, 'roof', [x0, x1, y1, y0].map(landed), up, color.cap);
}

function northEast(o, w, lod) {
  const columns = [2.83, 20.36];
  const holes = columns.map((u) => rect(u - 0.54, u + 0.54, 0.07, 2.23));
  envelope(o, w, holes, lod, 790);
  for (const [i, p] of holes.entries()) {
    const u = columns[i];
    reveal(o, w, p, 0, -0.47, color.deep);
    flat(o, 'timber', w, p, -0.465, color.wood);
    if (lod >= 1)
      block(o, 'timber', w, u - 0.62, u + 0.62, 2.22, 2.35, -0.074, 0.063, color.weatheredWood);
  }
}

function make(out, lod) {
  const o = mapped(out);
  for (const [i, [a, b]] of pairs(ring).entries()) {
    if (i === 2 || i === 3 || i === 9 || i === 10 || i === 11) continue;
    const w = edge(a, i === 1 ? ring[4] : i === 8 ? ring[0] : b, sign);
    if (i === 5) west(o, w, lod);
    else if (i === 1) courtyard(o, w, lod);
    else if (i === 8) northEast(o, w, lod);
    else envelope(o, w, [], lod, 603 + i);
    const trim = 0.18;
    if (lod >= 1) {
      face(
        o,
        'rubble',
        [w.p(0, top), w.p(w.length, top), w.p(w.length, top, -trim), w.p(0, top, -trim)],
        up,
        color.cap,
      );
      const inner = { ...w, normal: w.normal.map((v) => -v) };
      plane(o, 'rubble', inner, 0, w.length, roofY, top, -trim, color.cap);
    }
  }
  cap(o, 'roof', ring, roofY, color.roof);
  if (lod >= 2) {
    for (const [x, z, a, b] of [
      [-4.49, -32.49, 1.12, -11.42],
      [-4.48, -11.07, 5.65, 25.46],
    ]) {
      const mid = (x + a) / 2;
      const line = planRect(mid - 0.014, z, mid + 0.014, b);
      cap(o, 'roof', line, roofY + 0.007, color.cap);
    }
  }
}
export const buildSkyline = (o) => make(o, 0);
export const buildDistrict = (o) => make(o, 1);
export const buildStreet = (o) => make(o, 2);
export const buildCloseup = (o) => make(o, 3);
export const buildMaster = buildCloseup;
