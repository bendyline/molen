/**
 * Ankara high-speed railway station as a photograph of 2017 shows it: a long hall under a vaulted grey
 * roof, a flaring glass wall behind white slanted bars at the north-west end, a white shell with arches
 * for the tracks below it, a terrace building along the boulevard and a sloping glass entrance.
 * +X runs along the tracks to the south-east, +Z points to the boulevard in the south-west. The roof edge
 * is the outline of OpenStreetMap way 1079040723. Y = 0 is the forecourt in front of the entrance.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.86, metallic: 0 },
  shell: { slot: 'wall', graph: 'stucco', roughness: 0.8, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.1 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'tinted glass',
    roughness: 0.3,
    metallic: 0.05,
  },
};
const roofing = rgb('b9bdc0'),
  fascia = rgb('9b9fa1'),
  soffit = rgb('8d9091'),
  beige = rgb('cbc4b4'),
  pale = rgb('d9d7ce'),
  white = rgb('e3e4e1'),
  bar = rgb('c2c7c9'),
  dark = rgb('28323a'),
  dim = rgb('323f47'),
  inner = rgb('1f272d'),
  blue = rgb('6d8ba6'),
  slate = rgb('4c5d6d'),
  teal = rgb('3f5a5e'),
  mint = rgb('9fb3ad'),
  floor = rgb('b8b3a6'),
  unit = rgb('b3b6b7'),
  poster = rgb('4c7089');

const BASE = -5;
const DECK = 11.8;
const RIM = 7.5;
const CREST = 43.2;
const EDGE = 3.1;
const FRONT = 35.5;
/** Sides of the glass entrance. */
const WEDGE = [-58, 45];
const BACK = -31.6;
/** Front edge of the mapped outline, from the north-west end to the south-east end. */
const OUTLINE = [
  [-172.6, 35], [-144.2, 47.9], [-101.1, 58.5], [-81, 61.5], [-59.8, 63.6], [-27.2, 65.1], [18.4, 64.3],
  [66.6, 62.2], [107.4, 56.5], [136.8, 50.9], [160.2, 43.3], [168, 34.8],
];
const WEST = [[-182.9, -4], [-182.8, 1.6], [-181.6, 13], [-178.2, 24.5], [-177, 27], [-172.6, 35]];
const WEST_BACK = [[-182.9, -4], [-182.1, -12.3], [-179.3, -21.5], [-175, -32.7]];
const EAST = [[168, 34.8], [173.5, 24.1], [178.1, 13.3], [179.8, -4]];
const EAST_BACK = [[173.2, -32.8], [177.5, -21.7], [179.4, -11.1], [179.8, -4]];
const at = (line, x) => {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, za] = line[i],
      [b, zb] = line[i + 1];
    if (x <= b) return za + ((zb - za) * Math.max(0, x - a)) / (b - a);
  }
  return line.at(-1)[1];
};
const zFront = (x) => (x < -172.6 ? at(WEST, x) : x > 168 ? at(EAST, x) : at(OUTLINE, x));
const zBack = (x) => (x < -175 ? at(WEST_BACK, x) : x > 173.2 ? at(EAST_BACK, x) : -32.75);
/** Height of the roof: a vault along X whose crest lies behind the middle of the hall. */
const roofY = (x, z) => {
  const edge = Math.max(40, x < -160 ? 40 : x > 150 ? at(OUTLINE, 150) : at(OUTLINE, x));
  if (z < -5) return CREST - 0.0022 * (z + 5) ** 2;
  return CREST - 6.9 * ((z + 5) / (edge + 5)) ** 3;
};
const under = (x, z) => roofY(x, z) - EDGE;
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function roof(out, detail) {
  const xs = [
    [-182.9, -178, -172.6, -101.1, 18.4, 107.4, 160.2, 173.2, 179.8],
    [-182.9, -181.6, -178.2, -172.6, -144.2, -101.1, -59.8, -27.2, 18.4, 66.6, 107.4, 136.8, 160.2, 173.2, 178.1, 179.8],
    [-182.9, -182.4, -181.2, -179.3, -177, -174.8, -172.6, -160, -144.2, -122, -101.1, -81, -59.8, -43, -27.2, -5, 18.4, 42, 66.6, 87, 107.4, 122, 136.8, 149, 160.2, 168, 171.5, 173.2, 175.5, 178.1, 179.3, 179.8],
  ][Math.min(detail, 2)];
  const rows = [[0, 0.4, 0.75, 1], [0, 0.25, 0.5, 0.75, 1], [0, 0.14, 0.28, 0.42, 0.56, 0.68, 0.79, 0.9, 1]][Math.min(detail, 2)];
  const P = xs.map((x) => rows.map((f) => {
    const a = zBack(x),
      b = zFront(x);
    const z = a + (b - a) * f;
    return [x, roofY(x, z), z];
  }));
  const low = (p) => [p[0], p[1] - EDGE, p[2]];
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let k = 0; k + 1 < rows.length; k++) {
      const q = [P[i][k], P[i][k + 1], P[i + 1][k + 1], P[i + 1][k]];
      const w = (a, b) => Math.abs(a[2] - b[2]) > 0.02;
      const put = (slot, r, color) => {
        if (w(r[0], r[1]) && w(r[2], r[3])) quad4(out, slot, ...r, color);
        else if (w(r[2], r[3])) tri(out, slot, r[0], r[2], r[3], color);
        else if (w(r[0], r[1])) tri(out, slot, r[0], r[1], r[2], color);
      };
      put('roof', q, roofing);
      if (detail || k >= rows.length - 2 || k === 0) put('trim', [q[3], q[2], q[1], q[0]].map(low), soffit);
    }
    const a = P[i].at(-1),
      b = P[i + 1].at(-1),
      c = P[i][0],
      d = P[i + 1][0];
    quad4(out, 'trim', low(a), low(b), b, a, fascia);
    quad4(out, 'trim', low(d), low(c), c, d, fascia);
  }
}

/** Boxes of the air handling plant, read from the photograph: middle, size and height. */
const UNITS = [
  [-157, 0, 6, 5, 2.9], [-157, 19, 6.5, 4, 2.9], [-124, -8, 11, 4, 2.2], [-137, 21, 8.5, 4, 2.7], [-128, 23, 5.5, 4, 2.9],
  [-156, 33, 6.5, 5, 3], [-153.5, 39.5, 2, 2, 2.7], [-141, 38, 9, 3.4, 2.4], [-131, 39, 6, 4, 2.4], [-113, 26, 6, 5, 3],
  [-106, 27, 5.5, 5, 3], [-97, 30, 7, 5, 3], [-112, 44, 10, 5, 3.2], [-100, 50, 12, 4, 3], [-88, 52, 10, 3.5, 2.8],
  [-5, 37, 6, 5, 2.6], [7, 39, 13, 4, 3], [52, 41, 10, 4, 2.7], [35, 57, 13, 5, 2.8], [5, 57, 9, 4, 2.5],
];
function plant(out, detail) {
  for (const [x, z, w, d, h] of UNITS.slice(0, detail > 1 ? 99 : 15)) {
    const y = roofY(x, z);
    abox(out, 'trim', [x - w / 2, y - 1, z - d / 2], [x + w / 2, y + h - 0.25, z + d / 2], unit, { bottom: false });
    if (detail > 1)
      abox(out, 'trim', [x - w / 2 - 0.25, y + h - 0.25, z - d / 2 - 0.25], [x + w / 2 + 0.25, y + h, z + d / 2 + 0.25], roofing);
  }
  // Raised skylight with curved ribs over the entrance hall.
  const n = detail > 1 ? 5 : 2;
  const X = [-68, -24],
    Z = [20, 27, 34, 41, 48];
  const rise = [0, 0.9, 1.2, 0.9, 0];
  const p = (x, k, d = 0) => [x, roofY(x, Z[k]) + 0.12 + rise[k] + d, Z[k]];
  for (let k = 0; k < 4; k++) quad4(out, 'roof', p(X[0], k), p(X[0], k + 1), p(X[1], k + 1), p(X[1], k), rgb('a9afb3'));
  for (const x of X) {
    const ends = [p(x, 0), p(x, 1), p(x, 2), p(x, 3), p(x, 4)];
    fan(out, 'trim', x < -40 ? ends : ends.slice().reverse(), bar);
  }
  if (detail > 1)
    for (let i = 0; i <= n; i++) {
      const x = X[0] + ((X[1] - X[0]) * i) / n;
      for (let k = 0; k < 4; k++) beam(out, 'trim', p(x, k, 0.05), p(x, k + 1, 0.05), 0.35, 0.35, bar);
    }
}

/** Flat wall on a face up to the underside of the roof, with panes between light lines. */
function bay(out, F, u0, u1, y0, top, glazed, detail, steps = 1) {
  const cut = [];
  for (let k = 0; k <= steps; k++) cut.push(u0 + ((u1 - u0) * k) / steps);
  for (let k = 0; k < steps; k++) {
    const a = cut[k],
      b = cut[k + 1];
    if (!glazed) {
      quad4(out, 'panel', F.P(a, y0, 0.25), F.P(b, y0, 0.25), F.P(b, top(b), 0.25), F.P(a, top(a), 0.25), beige);
      continue;
    }
    const rows = detail > 1 ? 5 : detail ? 2 : 1;
    for (let r = 0; r < rows; r++) {
      const y = (u, t) => y0 + (top(u) - y0) * t;
      quad4(out, 'glass', F.P(a, y(a, r / rows), 0), F.P(b, y(b, r / rows), 0), F.P(b, y(b, (r + 1) / rows), 0), F.P(a, y(a, (r + 1) / rows), 0), r % 2 ? dim : dark);
    }
  }
  if (!glazed) {
    // Edges of the raised panel.
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const q = [F.P(u, y0, 0), F.P(u, y0, 0.25), F.P(u, top(u), 0.25), F.P(u, top(u), 0)];
      quad4(out, 'panel', ...(s > 0 ? q.reverse() : q), beige);
    }
    if (detail > 1) for (const y of [y0 + 6.5, y0 + 13]) fbox(out, 'trim', F, u0, u1, y - 0.06, y + 0.06, 0.25, 0.32, fascia);
    return;
  }
  if (detail < 2) return;
  const lines = detail > 2 ? 10 : 5;
  for (let r = 1; r < lines; r++) {
    // Both ends follow the roof, so the bars of neighboring facets meet at the corner.
    const p = (u, e, d) => F.P(u, y0 + ((top(u) - y0) * r) / lines + e, d);
    quad4(out, 'trim', p(u0, -0.07, 0.12), p(u1, -0.07, 0.12), p(u1, 0.07, 0.12), p(u0, 0.07, 0.12), bar);
    quad4(out, 'trim', p(u0, 0.07, 0.12), p(u1, 0.07, 0.12), p(u1, 0.07, 0), p(u0, 0.07, 0), bar);
    quad4(out, 'trim', p(u0, -0.07, 0), p(u1, -0.07, 0), p(u1, -0.07, 0.12), p(u0, -0.07, 0.12), bar);
  }
  if (detail > 2) {
    const n = Math.max(2, Math.round((u1 - u0) / 4.5));
    for (let k = 1; k < n; k++) {
      const u = u0 + ((u1 - u0) * k) / n;
      fbox(out, 'trim', F, u - 0.05, u + 0.05, y0, top(u) - 0.05, 0, 0.1, fascia);
    }
  }
}

function hall(out, detail) {
  // Boulevard side, read from the photograph; the bays beyond the entrance repeat the same rhythm.
  const F = wallFace([-159, FRONT], [166, FRONT]);
  const u = (x) => x + 159;
  const top = (v) => under(v - 159, FRONT) + 0.3;
  const bays = [
    [-159, -140, 1], [-140, -110.3, 0], [-110.3, -72, 1], [59, 87, 0], [87, 125, 1], [125, 155, 0], [155, 166, 1],
  ];
  for (const [a, b, g] of bays) bay(out, F, u(a), u(b), DECK - 0.3, top, g, detail, detail ? 2 : 1);
  // Oblique panels that lead to the glass entrance, with glass below the terrace level.
  for (const [a, b] of [[[-72, FRONT], [WEDGE[0], 45]], [[WEDGE[1], 45], [59, FRONT]]]) {
    const O = wallFace(a, b);
    const head = (v) => {
      const q = lerp(a, b, v / O.length);
      return under(q[0], q[1]) + 0.3;
    };
    bay(out, O, 0, O.length, DECK - 0.3, head, 0, detail);
    quad4(out, 'glass', O.P(0, BASE, 0), O.P(O.length, BASE, 0), O.P(O.length, DECK - 0.3, 0), O.P(0, DECK - 0.3, 0), teal);
  }
  // Short glass face between the boulevard side and the flaring wall.
  const C = wallFace([-163.8, 27.5], [-159, FRONT]);
  bay(out, C, 0, C.length, DECK - 0.3, (v) => under(-163.8 + (4.8 * v) / C.length, 27.5 + (8 * v) / C.length) + 0.3, 1, detail);
  if (detail) {
    // Large poster and the teal window in the panels.
    fbox(out, 'glass', F, u(-132.7), u(-116.2), 16.9, 27, 0.25, 0.42, poster);
    fbox(out, 'glass', F, u(131.4), u(147.2), 15, 26, 0.25, 0.42, teal);
  }
  // Wall below the terrace floor and the rail side, both also seen from the tracks.
  const S = wallFace([166, FRONT - 0.4], [-166, FRONT - 0.4]);
  quad4(out, 'panel', S.P(0, BASE, 0), S.P(S.length, BASE, 0), S.P(S.length, DECK, 0), S.P(0, DECK, 0), pale);
  const N = wallFace([171, BACK], [-168, BACK]);
  const ntop = (v) => under(171 - v, BACK) + 0.3;
  quad4(out, 'panel', N.P(0, BASE, 0), N.P(N.length, BASE, 0), N.P(N.length, 9, 0), N.P(0, 9, 0), pale);
  const cut = detail ? [0, 30, 68, 98, 136, 204, 242, 272, 309, N.length] : [0, 136, 204, N.length];
  for (let i = 0; i + 1 < cut.length; i++) bay(out, N, cut[i], cut[i + 1], 9, ntop, i % 2 === (detail ? 0 : 1) ? 1 : 0, detail);
  if (detail) {
    const B = wallFace([-168, BACK + 0.4], [171, BACK + 0.4]);
    quad4(out, 'panel', B.P(0, BASE, 0), B.P(B.length, BASE, 0), B.P(B.length, RIM, 0), B.P(0, RIM, 0), pale);
  }
}

// Lower rim and upper line of the flaring glass wall at the north-west end, from the front to the back.
const LOWER = [[-172.3, 28.8], [-179.1, 21.7], [-184.9, 13.4], [-188.3, 3.2], [-189.2, -6], [-188.4, -16.7], [-184.5, -29.5]];
const UPPER = [[-163.8, 27.5], [-167.4, 19], [-169.6, 10], [-170.5, 0.5], [-170.4, -9], [-169.4, -19], [-167.4, BACK]];
const GROUND = [[-172.6, 30], [-181.5, 24.6], [-189.5, 16.5], [-198, 7], [-201.5, -3], [-200.5, -15.5], [-194.5, -26]];
/** Smooth curve through the points of a list; t runs from 0 to 1. */
function curve(list, t) {
  const n = list.length - 1,
    f = Math.min(t * n, n - 1e-9),
    i = Math.floor(f),
    s = f - i;
  const p = (k) => list[Math.max(0, Math.min(n, k))];
  return [0, 1].map((a) => {
    const [p0, p1, p2, p3] = [p(i - 1)[a], p(i)[a], p(i + 1)[a], p(i + 2)[a]];
    return p1 + 0.5 * s * (p2 - p0 + s * (2 * p0 - 5 * p1 + 4 * p2 - p3 + s * (3 * (p1 - p2) + p3 - p0)));
  });
}
/** Point of the glass wall: h = 0 under the roof, h = 1 on the white rim. */
function flare(t, h, d = 0) {
  const a = curve(UPPER, t),
    b = curve(LOWER, t);
  const k = h ** 1.55;
  const x = a[0] + (b[0] - a[0]) * k,
    z = a[1] + (b[1] - a[1]) * k;
  const top = under(a[0], a[1]) + 0.3;
  const r = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [x + ((b[0] - a[0]) / r) * d, top + (RIM - top) * h, z + ((b[1] - a[1]) / r) * d];
}
function northWest(out, detail) {
  const n = [6, 13, 26, 26][detail],
    m = [2, 5, 7, 14][detail];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < m; k++) {
      const p = (a, b) => flare(a / n, b / m);
      const lowest = k >= m * 0.8;
      quad4(out, 'glass', p(i, k + 1), p(i, k), p(i + 1, k), p(i + 1, k + 1), lowest ? rgb('5d6260') : Math.floor((k * 7) / m) % 2 ? dim : inner);
    }
  // Glass between the first bar and the terrace.
  const k0 = [2, 4, 7, 10][detail];
  const side = [...Array(k0 + 1)].map((_, k) => flare(0, 1 - k / k0));
  fan(out, 'glass', [[-163.8, RIM, 27.5], ...side.reverse()].reverse(), dim);
  // Beige pier that closes the glass wall on the rail side.
  const e = flare(1, 0),
    q = flare(1, 1);
  const cap = [...Array(5)].map((_, k) => flare(1, 1 - k / 4));
  fan(out, 'panel', [[e[0], q[1], e[2]], ...cap].reverse(), beige);
  abox(out, 'panel', [-172.6, RIM, BACK - 0.7], [-167, under(-170, BACK) + 0.2, BACK + 0.9], beige);
  if (!detail) return;
  // The bars lean toward the boulevard, more so on the rail side, where some end at the pier.
  const bars = 15;
  const steps = [0, 4, 6, 10][detail];
  if (detail > 1)
    for (let i = 0; i <= bars; i++) {
      const foot = i / 13;
      const lean = 0.2 * (1 - Math.exp(-2.4 * foot));
      const end = foot > 1 ? (1 - foot + lean) / lean : 1;
      if (end < 0.1) continue;
      const line = [...Array(steps + 1)].map((_, k) => {
        const h = (end * k) / steps;
        return flare(Math.min(1, foot - lean * (1 - h)), h, 0.22);
      });
      for (let k = 0; k < steps; k++) beam(out, 'trim', line[k], line[k + 1], 0.42, 0.34, bar);
    }
  const lines = [0, 4, 7, 14][detail];
  for (let k = 1; k < lines; k++)
    for (let i = 0; i < n; i++)
      beam(out, 'trim', flare(i / n, k / lines, 0.12), flare((i + 1) / n, k / lines, 0.12), 0.16, 0.16, bar);
}

/** Four corners that need not lie in one plane, as two faces. */
function bent(out, slot, a, b, c, d, color) {
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-3;
  if (!same(a, b) && !same(b, c)) tri(out, slot, a, b, c, color);
  if (!same(c, d) && !same(d, a)) tri(out, slot, a, c, d, color);
}
/** White shell from the rim down to the ground. It opens in arches over the tracks. */
function shell(out, detail) {
  const n = [18, 32, 96, 96][detail];
  // Height of the lower edge along the curve: legs reach the ground, arches rise between them.
  const [a0, a1, b0, b1, c0, c1, leg] = [27.6, 22.6, 14, 3, -1.6, -17.4, -22].map((z) => {
    let lo = 0,
      hi = 1;
    for (let k = 0; k < 30; k++) {
      const t = (lo + hi) / 2;
      if (curve(GROUND, t)[1] > z) lo = t;
      else hi = t;
    }
    return +lo.toFixed(4);
  });
  const arches = [
    [a0, a1, 2.6],
    [b0, b1, 4.8],
    [c0, c1, 5.3],
  ];
  const lower = (t) => {
    for (const [a, b, h] of arches)
      if (t > a && t < b) {
        const s = (2 * (t - a)) / (b - a) - 1;
        return BASE + (h - BASE) * Math.sqrt(Math.max(0, 1 - Math.abs(s) ** 2.2));
      }
    // Behind the last leg the edge rises to the rim, so that the first track passes.
    if (t > leg) return BASE + (6.4 - BASE) * Math.min(1, ((t - leg) / 0.075) ** 0.7);
    return BASE;
  };
  const point = (t, y, d) => {
    const a = curve(LOWER, t),
      b = curve(GROUND, t);
    const s = Math.max(0, (RIM + 0.5 - y) / (RIM + 2)),
      k = s ** 1.35;
    const c = [a[0] + 14, a[1] * 0.4];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * k + ((c[0] - a[0]) / l) * d, y, a[1] + (b[1] - a[1]) * k + ((c[1] - a[1]) / l) * d];
  };
  const ts = new Set([...Array(n + 1)].map((_, i) => i / n));
  for (const [a, b] of arches) for (const e of [a, b]) ts.add(e), ts.add(e + (e === a ? 0.004 : -0.004));
  ts.add(leg);
  const T = [...ts].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 0.003);
  const m = [1, 2, 5, 5][detail];
  const row = (t, d) => [...Array(m + 1)].map((_, k) => {
    const low = lower(t);
    return point(t, low + ((RIM + 0.5 - low) * k) / m, d);
  });
  for (let i = 0; i + 1 < T.length; i++) {
    const a = row(T[i], 0),
      b = row(T[i + 1], 0),
      c = row(T[i], 1.3),
      d = row(T[i + 1], 1.3);
    for (let k = 0; k < m; k++) {
      bent(out, 'shell', b[k], a[k], a[k + 1], b[k + 1], white);
      if (detail) bent(out, 'shell', c[k], d[k], d[k + 1], c[k + 1], pale);
    }
    bent(out, 'shell', a[0], b[0], d[0], c[0], pale);
    bent(out, 'shell', b[m], a[m], c[m], d[m], white);
  }
  for (const t of [0, 1]) {
    const a = row(t, 0),
      c = row(t, 1.3);
    for (let k = 0; k < m; k++) {
      const q = [a[k], c[k], c[k + 1], a[k + 1]];
      bent(out, 'shell', ...(t ? q.reverse() : q), white);
    }
  }
}

/** Ceiling over the tracks, columns between them and the south-east end. */
const END = [[166, FRONT], [170, 29], [174.6, 14], [176.2, -5], [174.3, -20], [171, BACK]];
function tracks(out, detail) {
  const west = [...Array(9)].map((_, i) => curve(LOWER, i / 8)).map(([x, z]) => [x + 1.2, z * 0.97]);
  const plan = [...west, [-166, BACK + 0.4], [171, BACK + 0.4], ...END.slice(1, 5).reverse(), [166, FRONT - 0.4], [-166, FRONT - 0.4]];
  extrude(out, 'panel', plan, RIM - 0.1, RIM + 0.9, floor, { bottom: true });
  const ends = detail ? 2 : 1;
  for (let i = 0; i + 1 < END.length; i++) {
    const F = wallFace(END[i], END[i + 1]);
    const top = (v) => {
      const p = lerp(END[i], END[i + 1], v / F.length);
      return under(p[0], p[1]) + 0.3;
    };
    bay(out, F, 0, F.length, RIM + 0.5, top, 1, detail, ends);
    fbox(out, 'panel', F, 0, F.length, RIM - 0.9, RIM + 0.9, -0.6, 0.35, pale, { bottom: true });
  }
  if (!detail) return;
  const X = detail > 1 ? 18 : 60;
  for (const z of [-19.6, 0.7, 20.3])
    for (let x = -176; x <= 172; x += X) {
      if (x > -160 && x < 150 && detail < 2) continue;
      abox(out, 'panel', [x - 0.6, BASE, z - 0.6], [x + 0.6, RIM, z + 0.6], rgb('a9aaa6'), { bottom: false });
    }
  for (const z of [-30.6, 33.6]) abox(out, 'panel', [168.6, BASE, z - 0.7], [170.6, RIM, z + 0.7], pale, { bottom: false });
}

/** Two-storey building along the boulevard with roof terrace, glass canopy and slanted struts. */
function terrace(out, detail) {
  const inset = 2.1;
  const line = (x0, x1, dx) => {
    const xs = [x0];
    for (const [x] of OUTLINE) if (x > x0 + 3 && x < x1 - 3) xs.push(x);
    xs.push(x1);
    const p = [];
    for (let i = 0; i + 1 < xs.length; i++) {
      const n = dx ? Math.max(1, Math.round((xs[i + 1] - xs[i]) / dx)) : 1;
      for (let k = 0; k < n; k++) p.push(xs[i] + ((xs[i + 1] - xs[i]) * k) / n);
    }
    p.push(x1);
    return p;
  };
  for (const [x0, x1] of [[-168.6, -76], [63, 164]]) {
    const xs = line(x0, x1, detail ? 0 : 0).filter((x, i, all) => detail || i % 2 === 0 || i === all.length - 1);
    const front = xs.map((x) => [x, zFront(Math.max(-172.6, x)) - inset]);
    const ring = [...front];
    if (x0 < -100) ring.unshift([-170.4, 34.6], [-170.4, 28.6]);
    else ring.unshift([x0, FRONT - 0.2]);
    ring.push([x1, FRONT - 0.2]);
    if (x0 < -100) ring.push([-159, FRONT - 0.2], [-164.5, 27.6]);
    extrude(out, 'panel', ring, BASE, DECK, pale, { topSlot: 'panel', topColor: floor });
    const edge = x0 < -100 ? [[-170.4, 28.6], [-170.4, 34.6], ...front] : front;
    for (let i = 0; i + 1 < edge.length; i++) {
      const F = wallFace(edge[i], edge[i + 1]),
        L = F.length;
      // Parapet.
      quad4(out, 'panel', F.P(0, DECK - 0.1, 0), F.P(L, DECK - 0.1, 0), F.P(L, DECK + 1, 0), F.P(0, DECK + 1, 0), pale);
      quad4(out, 'panel', F.P(L, DECK - 0.1, -0.4), F.P(0, DECK - 0.1, -0.4), F.P(0, DECK + 1, -0.4), F.P(L, DECK + 1, -0.4), pale);
      quad4(out, 'panel', F.P(0, DECK + 1, 0), F.P(L, DECK + 1, 0), F.P(L, DECK + 1, -0.4), F.P(0, DECK + 1, -0.4), white);
      if (detail > 1) fbox(out, 'glass', F, 0, L, DECK + 1, DECK + 1.9, -0.3, -0.18, mint);
      if (x0 < -100 && i < 2) continue;
      const bays = Math.max(1, Math.round(L / 8.2)),
        w = L / bays;
      const canopy = F.P(0, 0, inset + 0.2) && 1;
      if (canopy) {
        const c0 = i ? 0 : 0.4;
        fbox(out, 'glass', F, c0, L, 6.2, 6.45, 0, inset + 0.2, mint, { bottom: true });
      }
      for (let k = 0; k < bays; k++) {
        const u = k * w;
        if (!detail) continue;
        const put = (a, b, y0, y1, color) => quad4(out, 'glass', F.P(a, y0, 0.05), F.P(b, y0, 0.05), F.P(b, y1, 0.05), F.P(a, y1, 0.05), color);
        put(u + 0.7, u + w - 0.5, 7.1, 10.1, dim);
        put(u + 0.7, u + w - 0.5, BASE + 1, 5.4, k % 3 ? dark : teal);
        if (detail < 2) continue;
        beam(out, 'trim', F.P(u + 0.1, 10.6, 0.05), F.P(u + 0.1, 6.5, inset), 0.2, 0.2, white);
        if (detail > 2) {
          for (const f of [1 / 3, 2 / 3]) {
            const v = u + 0.7 + (w - 1.2) * f;
            fbox(out, 'trim', F, v - 0.05, v + 0.05, 7.1, 10.1, 0.05, 0.12, bar);
            fbox(out, 'trim', F, v - 0.05, v + 0.05, 0, 5.4, 0.05, 0.12, bar);
          }
          fbox(out, 'panel', F, u - 0.35, u + 0.45, BASE, 6.2, 0, 0.35, white);
        }
      }
    }
  }
}

/** Sloping glass front of the entrance hall between two white frames, with a canopy on tension rods. */
const slope = (y) => 49 + (31 - y) * 0.43;
function entrance(out, detail) {
  const [x0, x1] = WEDGE;
  const topY = 37.2;
  const p = (x, y, d = 0) => [x, y + d * 0.39, slope(y) + d * 0.92];
  const rows = detail > 1 ? 9 : detail ? 3 : 2,
    cols = detail > 1 ? 4 : 1;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const y = (k) => 7 + ((topY - 7) * k) / rows;
      const x = (k) => x0 + ((x1 - x0) * k) / cols;
      const t = (r + 0.5) / rows;
      quad4(out, 'glass', p(x(c), y(r)), p(x(c + 1), y(r)), p(x(c + 1), y(r + 1)), p(x(c), y(r + 1)), t > 0.72 ? slate : (r + c) % 3 === 1 && detail > 1 ? rgb('7793ab') : blue);
    }
  // Side walls of the wedge.
  for (const x of [x0, x1]) {
    const q = [[x, BASE, 44.8], [x, BASE, slope(7) - 0.05], [x, 7, slope(7)], [x, topY, slope(topY)], [x, topY, 44.8]];
    fan(out, 'glass', x === x0 ? q : q.reverse(), teal);
  }
  // Frames that run from the roof down to the ground.
  if (detail)
    for (const x of [x0, x1]) beam(out, 'trim', p(x, 36.6, 0.1), p(x, BASE, 0.1), 1.1, 1, white);
  // Entrance wall under the canopy with two portals.
  const E = wallFace([x0, slope(7) - 0.05], [x1, slope(7) - 0.05]);
  quad4(out, 'glass', E.P(0, BASE, 0), E.P(E.length, BASE, 0), E.P(E.length, 7, 0), E.P(0, 7, 0), dim);
  if (detail)
    for (const u of [22, 66]) {
      fbox(out, 'panel', E, u, u + 13, BASE, 5.6, 0, 3.4, pale);
      quad4(out, 'glass', E.P(u + 1.2, -1, 3.45), E.P(u + 11.8, -1, 3.45), E.P(u + 11.8, 4.2, 3.45), E.P(u + 1.2, 4.2, 3.45), inner);
    }
  const out1 = [[x0 - 1.6, slope(7) - 1], [x0 - 1.6, 63.6], [x0 + 2.4, 66.6], [x1 - 2.4, 66.6], [x1 + 1.6, 63.6], [x1 + 1.6, slope(7) - 1]];
  extrude(out, 'glass', out1, 6.75, 7.15, mint, { bottom: true });
  if (detail < 2) return;
  for (let k = 1; k < 9; k++) {
    const y = 7 + ((topY - 7) * k) / 9;
    beam(out, 'trim', p(x0 + 0.5, y, 0.05), p(x1 - 0.5, y, 0.05), 0.1, 0.12, rgb('8fa5b8'));
  }
  if (detail > 2)
    for (let k = 1; k < 24; k++) {
      const x = x0 + ((x1 - x0) * k) / 24;
      beam(out, 'trim', p(x, 7.2, 0.05), p(x, 36.4, 0.05), 0.08, 0.1, rgb('8fa5b8'));
    }
  for (let k = 0; k <= 14; k++) {
    const x = x0 + 1 + ((x1 - x0 - 2) * k) / 14;
    beam(out, 'trim', p(x, 14.6, 0.05), [x + (k ? (k === 14 ? -1.8 : 0) : 1.8), 7.2, 66], 0.24, 0.24, white);
  }
}

function station(out, detail) {
  roof(out, detail);
  if (detail) plant(out, detail);
  hall(out, detail);
  northWest(out, detail);
  shell(out, detail);
  tracks(out, detail);
  terrace(out, detail);
  entrance(out, detail);
}
const OVER = ['panel', 'glass', 'shell', 'roof', 'trim'];
const level = (detail, maxTriangles) =>
  layered(outward((out) => station(out, detail), { grade: -1, maxTriangles }), { over: OVER, grade: -1 });
export const buildCloseup = level(3, 64000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
