import {
  fan,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  pave: { slot: 'foundation', graph: 'stone_checker_fine', roughness: 0.97 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.97 },
};
const C = {
  red: rgb('ba9280'),
  middle: rgb('bd9584'),
  pale: rgb('c8a18a'),
  dark: rgb('73594d'),
  mortar: rgb('867164'),
  cream: rgb('dfd1b7'),
  chalk: rgb('e8dcc8'),
  foot: rgb('dad3c4'),
  footWet: rgb('bbb29f'),
  base: rgb('a79683'),
  pave: rgb('a18f7e'),
  edge: rgb('b5a99b'),
  black: rgb('43352e'),
};
const {
  design: { endpoints, deckProfile, edges, archSpans, piers, turretBays, waterY },
  axes: { u, v },
} = site;
const point = (x, y, z) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const blend = (a, b, t) => a + (b - a) * t;
const variation = (c, n, k = 0.11) =>
  c.map((v) => v * (1 + k * ((Math.imul(n + 31, 0x3b9aca07) >>> 16) / 32767 - 1)));
const interp = (arr, x, j) => {
  let i = 1;
  while (x > arr[i][0] && i + 1 < arr.length) i++;
  const a = arr[i - 1],
    b = arr[i];
  return blend(a[j], b[j], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))));
};
const deck = (x) => interp(deckProfile, x, 1);
const edge = (x, side) => interp(edges, x, side > 0 ? 2 : 1);
function put(out, slot, pts, shade) {
  quad4(out, slot, ...pts.map(([x, y, z]) => point(x, y, z)), shade);
}
function panel(out, slot, a, b, baseA, baseB, topA, topB, side, d, shade) {
  const m = edge(a, side) + d * side,
    n = edge(b, side) + d * side;
  const p = [
    [a, baseA, m],
    [b, baseB, n],
    [b, topB, n],
    [a, topA, m],
  ];
  put(out, slot, side < 0 ? p.reverse() : p, shade);
}
function ledge(out, a, b, da, db, ya, yb, ia, ib, slot, tint) {
  put(
    out,
    slot,
    [
      [a, ya, da],
      [a, ya, ia],
      [b, yb, ib],
      [b, yb, db],
    ],
    tint,
  );
}
function soffit(out, a, b, ya, yb, shade) {
  put(
    out,
    'stone',
    [
      [a, ya, edge(a, -1)],
      [b, yb, edge(b, -1)],
      [b, yb, edge(b, 1)],
      [a, ya, edge(a, 1)],
    ],
    shade,
  );
}
function arch(out, { a, b, rise, spring }, stage, index) {
  const r = (Math.pow((b - a) * 0.5, 2) + rise * rise) / (2 * rise),
    theta = Math.asin(((b - a) * 0.5) / r),
    cx = (a + b) * 0.5;
  const n = [8, 18, 30, 48][stage],
    w = [1.02, 0.88, 0.91, 1.04][index] ?? 1;
  const dy = spring - (r - rise);
  const arc = (i, offset = 0) => {
    const q = -theta + (2 * theta * i) / n;
    return [cx + (r + offset) * Math.sin(q), dy + (r + offset) * Math.cos(q)];
  };
  for (let i = 0; i < n; i++) {
    const [a, ya] = arc(i),
      [b, yb] = arc(i + 1),
      [c, yc] = arc(i, w),
      [d, yd] = arc(i + 1, w);
    soffit(out, a, b, ya, yb, variation(C.base, index * 413 + i * 67, 0.16));
    for (const side of [-1, 1]) {
      const A = edge(a, side),
        B = edge(b, side),
        CC = edge(c, side),
        D = edge(d, side);
      const band = [
        [a, ya, A + 0.044 * side],
        [b, yb, B + 0.044 * side],
        [d, yd, D + 0.06 * side],
        [c, yc, CC + 0.06 * side],
      ];
      put(
        out,
        'trim',
        side < 0 ? band.reverse() : band,
        variation(i % 7 === 2 ? C.chalk : C.cream, index * 318 + i * 97, 0.12),
      );
      const yaTop = deck(c) - 0.025,
        ybTop = deck(d) - 0.025;
      panel(
        out,
        'brick',
        c,
        d,
        yc - 0.022,
        yd - 0.022,
        yaTop,
        ybTop,
        side,
        0,
        variation(i % 8 < 2 ? C.middle : C.red, i * 313 + index * 73, 0.045),
      );
      if (stage >= 3 && i % 3 === 1 && Math.min(yaTop - yc, ybTop - yd) > 1.65) {
        const y0 = blend(yc, yaTop, 0.27);
        panel(
          out,
          'brick',
          blend(c, d, 0.09),
          blend(c, d, 0.91),
          y0,
          y0,
          y0 + 0.038,
          y0 + 0.039,
          side,
          0.026,
          variation(C.mortar, i * 611),
        );
      }
    }
  }
}
function wallsAtEnds(out) {
  const [a, b] = endpoints;
  for (const [l, r, h] of [
    [a, archSpans[0].a, waterY - 0.83],
    [archSpans[2].b, b, waterY - 0.83],
  ]) {
    for (const side of [-1, 1])
      panel(out, 'brick', l, r, h, h, deck(l) + 0.04, deck(r) + 0.04, side, 0, C.middle);
  }
}
function masonryBase(out, poly, start, stop, stage, index) {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length,
    cz = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const p = (i, y, scale) => [cx + (poly[i][0] - cx) * scale, y, cz + (poly[i][1] - cz) * scale];
  const sortedArea = poly.reduce(
    (s, [x, z], i) => s + x * poly[(i + 1) % poly.length][1] - z * poly[(i + 1) % poly.length][0],
    0,
  );
  const outward = sortedArea > 0;
  const baseTop = waterY + [4.55, 4.3][index];
  const between = stage > 1 ? 6 : 2;
  for (let side = 0; side < poly.length; side++) {
    const next = (side + 1) % poly.length;
    for (let j = 0; j < between; j++) {
      const a = blend(start, baseTop, j / between),
        b = blend(start, baseTop, (j + 1) / between);
      const low = blend(1.024, 0.996, j / between),
        high = blend(1.024, 0.996, (j + 1) / between);
      const f = [p(side, a, low), p(next, a, low), p(next, b, high), p(side, b, high)];
      put(
        out,
        'trim',
        outward ? f.reverse() : f,
        variation(j === 0 ? C.footWet : C.foot, j * 381 + side * 31 + index * 49, 0.065),
      );
    }
    const c = [
      p(side, baseTop, 0.997),
      p(next, baseTop, 0.997),
      p(next, stop, 0.995),
      p(side, stop, 0.995),
    ];
    put(out, 'brick', outward ? c.reverse() : c, variation(C.red, side * 341 + index * 217, 0.1));
  }
  const cap = poly.map((_, i) => point(...p(i, stop, 0.995)));
  fan(out, 'trim', outward ? cap.reverse() : cap, C.foot);
}
function lip(out, a, b, z, n, y, w, shade) {
  const [u, v] = [deck(a) + y, deck(b) + y];
  const fn = (x, t) => z(x) + n * t;
  panelAt(out, 'brick', a, b, z, u, v, u + w, v + w, n, shade);
  const inside = (x) => fn(x, -0.72);
  panelAt(out, 'brick', a, b, inside, u, v, u + w, v + w, -n, shade);
  let A = z(a),
    B = z(b),
    i = inside(a),
    j = inside(b);
  if (n < 0) [A, B, i, j] = [i, j, A, B];
  ledge(out, a, b, i, j, u + w, v + w, A, B, 'trim', C.edge);
}
function panelAt(out, slot, a, b, z, ya, yb, topA, topB, n, c) {
  const pts = [
    [a, ya, z(a)],
    [b, yb, z(b)],
    [b, topB, z(b)],
    [a, topA, z(a)],
  ];
  put(out, slot, n < 0 ? pts.reverse() : pts, c);
}
function merlon(out, a, b, z, side, height, stage, tint) {
  const base = (x) => deck(x) + height;
  const line =
    stage <= 1
      ? [
          [a, 0.64],
          [blend(a, b, 0.5), 0.26],
          [b, 0.64],
        ]
      : [
          [a, 0.72],
          [blend(a, b, 0.2), 0.65],
          [blend(a, b, 0.38), 0.43],
          [blend(a, b, 0.5), 0.3],
          [blend(a, b, 0.64), 0.47],
          [blend(a, b, 0.84), 0.67],
          [b, 0.72],
        ];
  const thickness = stage === 0 ? 0.5 : 0.58,
    inside = (x) => z(x) - side * thickness;
  for (let i = 1; i < line.length; i++) {
    const [x, y] = line[i - 1],
      [xx, yy] = line[i],
      u = base(x),
      v = base(xx);
    panelAt(out, 'brick', x, xx, z, u, v, u + y, v + yy, side, tint);
    panelAt(out, 'brick', x, xx, inside, u, v, u + y, v + yy, -side, variation(tint, i * 89, 0.07));
    const [P, Q, R, S] = [z(x), z(xx), inside(x), inside(xx)];
    if (stage === 0) continue;
    if (side > 0) ledge(out, x, xx, R, S, u + y, v + yy, P, Q, 'brick', tint);
    else ledge(out, x, xx, P, Q, u + y, v + yy, R, S, 'brick', tint);
  }
  if (stage > 0)
    for (const [x, h, n] of [
      [a, line[0][1], -1],
      [b, line.at(-1)[1], 1],
    ]) {
      const y = base(x),
        p = [
          [x, y, z(x)],
          [x, y, inside(x)],
          [x, y + h, inside(x)],
          [x, y + h, z(x)],
        ];
      put(out, 'brick', side === n ? p.reverse() : p, tint);
    }
}
function parapets(out, stage) {
  const [a, b] = endpoints;
  const pitch = stage === 0 ? 5.85 : stage === 1 ? 3.25 : 2.54;
  for (const side of [-1, 1]) {
    // Seat the parapet inside the outer masonry so its toe covers the deck joint.
    const z = (x) => edge(x, side) - 0.02 * side;
    const stations = [...new Set([...edges, ...deckProfile].map(([x]) => x))].sort((a, b) => a - b);
    for (let i = 1; i < stations.length; i++) {
      const x = stations[i - 1],
        xx = stations[i];
      lip(out, x, xx, z, side, -0.35, 1.48, C.red);
      if (stage >= 2) {
        panelAt(
          out,
          'trim',
          x,
          xx,
          (x) => z(x) + 0.065 * side,
          deck(x) + 0.13,
          deck(xx) + 0.13,
          deck(x) + 0.22,
          deck(xx) + 0.22,
          side,
          C.edge,
        );
      }
    }
    const count = Math.floor((b - a) / pitch),
      row = (b - a) / count;
    for (let i = 0; i < count; i++) {
      const x = a + i * row + 0.22,
        xx = x + row * 0.5;
      merlon(out, x, xx, z, side, 1.13, stage, variation(C.red, side * 431 + i * 31, 0.15));
    }
  }
}
function pavedDeck(out, stage) {
  const [a, b] = endpoints,
    n = [10, 20, 44, 63][stage];
  const cols = stage >= 2 ? [-1, -0.63, -0.34, 0.34, 0.63, 1] : [-1, 1];
  const z = (x, s) => (s < 0 ? (edge(x, -1) + 0.72) * -s : (edge(x, 1) - 0.72) * s);
  // Preserve authored grade breaks at every LOD; a uniform tessellation otherwise
  // bridges over a kink and opens a narrow gap beside the parapet.
  const stations = [
    ...new Set([
      ...Array.from({ length: n + 1 }, (_, i) => blend(a, b, i / n)),
      ...deckProfile.map(([x]) => x),
      ...edges.map(([x]) => x),
    ]),
  ].sort((a, b) => a - b);
  for (let j = 0; j + 1 < stations.length; j++) {
    const i = stations[j],
      k = stations[j + 1];
    for (let q = 0; q < cols.length - 1; q++) {
      const [l, r] = [cols[q], cols[q + 1]];
      ledge(
        out,
        i,
        k,
        z(i, l),
        z(k, l),
        deck(i),
        deck(k),
        z(i, r),
        z(k, r),
        'pave',
        q === 1 || q === 3 ? C.edge : variation(C.pave, j * 43 + q * 0.25, 0.045),
      );
    }
  }
}
function turret(out, [a, b, l, r], stage, index) {
  const side = l + r > 0 ? 1 : -1,
    outer = side > 0 ? r : l,
    inner = side > 0 ? l : r;
  const h = index >= 4 ? 1.81 : index < 2 ? 3.12 : 2.3;
  const aY = deck(a),
    bY = deck(b),
    z = () => outer;
  const [lo, hi] = [aY - 0.82, bY - 0.82];
  panelAt(out, 'brick', a, b, z, lo, hi, aY + h, bY + h, side, variation(C.red, index * 413, 0.13));
  const ninner = () => inner,
    y = deck((a + b) * 0.5);
  panelAt(out, 'brick', a, b, ninner, aY - 0.03, bY - 0.03, aY + h, bY + h, -side, C.middle);
  const [P, Q] = side > 0 ? [inner, outer] : [outer, inner];
  ledge(out, a, b, P, P, aY + h, bY + h, Q, Q, 'trim', C.edge);
  for (const [x, n] of [
    [a, -1],
    [b, 1],
  ]) {
    const y = deck(x),
      f = [
        [x, y - 0.72, l],
        [x, y - 0.72, r],
        [x, y + h, r],
        [x, y + h, l],
      ];
    put(out, 'brick', n > 0 ? f.reverse() : f, C.red);
  }
  const count = stage === 0 ? Math.ceil((b - a) / 5) : Math.ceil((b - a) / 2.45);
  for (let j = 0; j < count; j++) {
    const p = a + (j * (b - a)) / count + 0.08,
      q = p + (0.64 * (b - a)) / count;
    merlon(out, p, q, z, side, h, stage, variation(C.red, j * 77 + index * 241));
  }
  if (stage > 1) {
    const mid = (a + b) * 0.5,
      L = mid - 0.13,
      R = mid + 0.13;
    panelAt(
      out,
      'iron',
      L,
      R,
      () => outer + 0.027 * side,
      y + 0.51,
      y + 0.51,
      y + 1.23,
      y + 1.23,
      side,
      C.black,
    );
    panelAt(
      out,
      'trim',
      L - 0.115,
      R + 0.115,
      () => outer + 0.037 * side,
      y + 0.48,
      y + 0.48,
      y + 0.55,
      y + 0.55,
      side,
      C.cream,
    );
  }
}
function build(out, stage) {
  for (const [i, span] of archSpans.entries()) arch(out, span, stage, i);
  wallsAtEnds(out);
  for (const [i, p] of piers.entries())
    masonryBase(out, p, waterY - 1.4, Math.min(...p.map(([x]) => deck(x))) - 0.045, stage, i);
  pavedDeck(out, stage);
  parapets(out, stage);
  for (const [i, data] of turretBays.entries()) turret(out, data, stage, i);
}

export const buildSkyline = outwardFaces((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outwardFaces((out) => build(out, 1));
export const buildStreet = outwardFaces((out) => build(out, 2));
export const buildCloseup = outwardFaces((out) => build(out, 3));
export const buildMaster = buildCloseup;
