/**
 * Gran Teatro Nacional Miguel Angel Asturias (Sala Efrain Recinos), Guatemala City: an arched
 * white front with folded sun hoods, a fan roof that climbs to the hall, a low entrance canopy
 * and, toward the city, the sloping back wall of the stage house.
 * +Z faces the entrance plaza in the north, y 0 is the plaza. The plan is the mapped outline.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.8, metallic: 0 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.85, metallic: 0 },
  trim: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Painted mosaic',
    roughness: 0.7,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#fffffe',
    name: 'Dark glass',
    roughness: 0.3,
    metallic: 0,
  },
};
const LAYERS = ['base', 'wall', 'roof', 'glass', 'trim'];
const white = rgb('eceae3'),
  roofWhite = rgb('e2e1dc'),
  shade = rgb('c9c9c4'),
  soffit = rgb('a5a6a4'),
  paving = rgb('aca9a2'),
  concrete = rgb('b9b7b0'),
  blue = rgb('3445a0'),
  deep = rgb('2a3478'),
  teal = rgb('24635c'),
  turquoise = rgb('4fa7a6'),
  black = rgb('2f3136'),
  red = rgb('b5473f'),
  yellow = rgb('d9b04a'),
  wood = rgb('86684f'),
  steel = rgb('8f9396'),
  panes = ['3c464d', '45525a', '4f5c62'].map(rgb);

const FOOT = -12;
const DECK = 8.7;
/** Line of the arched front, fitted to the mapped wall. */
const front = (x) => 49.6 - 0.0044 * x * x;
/** Point on the front: x along, y up, d in front of the arched line. */
const P = (x, y, d = 0) => {
  const n = 0.0088 * x,
    l = Math.hypot(n, 1);
  return [x + (n / l) * d, y, front(x) + d / l];
};
const lerp = (a, b, t) => a + (b - a) * t;
const along = (table, x) => {
  let i = 0;
  while (i + 2 < table.length && x > table[i + 1][0]) i++;
  const [a, b] = [table[i], table[i + 1]];
  return lerp(a[1], b[1], Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))));
};
// Heights along the front, measured in three photographs from the plaza.
const LOW = [[-41.5, 1.9], [-34, 2.1], [-31, 2.8], [-28, 3.2], [-24, 3.1], [-20, 2.6], [20, 2.6], [25, 3], [28.5, 2.9], [32, 2.2], [41.5, 1.9]];
const SILL = [[-34.6, 6.8], [-32.4, 5.7], [-30.4, 5.4], [30.2, 5.4], [32.2, 5.8], [34.4, 6.6]];
const HEAD = [[-34.6, 6.8], [-31, 7.4], [-26, 7.8], [24, 7.8], [30, 7.2], [34.4, 6.6]];
const TOP = [[-41.5, 8.8], [-20, 8.9], [6, 8.9], [20, 8.6], [41.5, 8.8]];
const EYE = 34;
/** Mapped side walls behind the front corners, front to back. */
const EAST = [[-41.3, 41.9], [-38, 31.9], [-35.6, 31.6], [-32.8, 30.1], [-29.6, 26.2]];
const WEST = [[42.3, 41.8], [39.3, 30.9], [39, 21.2]];
/** Lower body: mapped outline without canopy, the front corners set back under the upper wall. */
const BODY_REAR = [
  [39, 21.2], [36.5, 18], [34, 2.5], [39.1, -49.3], [5.1, -49.3], [5, -51.8], [-3.7, -51.5], [-3.6, -49.7], [-38.6, -49.1], [-37.5, -31.4], [-35.9, -6.3], [-35.2, -1.6], [-35.9, -1.5], [-35.1, 4.8], [-32.5, 4.5], [-33.1, 22.6], [-32.2, 25.5], [-29.6, 26.2], [-32.2, 29.4],
];

function make(raw, detail) {
  const out = raw;
  const fine = detail === 2;
  const box = (slot, x0, y0, z0, x1, y1, z1, color, bottom = false) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-3;
  const face3 = (slot, a, b, c, color) => {
    if (!same(a, b) && !same(b, c) && !same(a, c)) tri(out, slot, a, b, c, color);
  };
  /** Quad with corners that need not lie in one plane. */
  const quad = (slot, a, b, c, d, color) => {
    face3(slot, a, b, c, color);
    face3(slot, a, c, d, color);
  };
  /** Folded piece on the front: corners [x, y, d] counterclockwise, side faces back to `back`. */
  const fold = (slot, pts, back, color, side = shade) => {
    const q = pts.map(([x, y, d]) => P(x, y, d));
    for (let i = 1; i + 1 < q.length; i++) tri(out, slot, q[0], q[i], q[i + 1], color);
    if (detail === 0 && back !== -1) return;
    pts.forEach(([x, y], i) => {
      const j = (i + 1) % pts.length;
      const [a, b] = [P(x, y, back), P(pts[j][0], pts[j][1], back)];
      quad(slot, a, b, q[j], q[i], pts[j][0] > x && Math.abs(pts[j][1] - y) < 1.4 ? soffit : side);
    });
    // The pieces that rise above the wall show their back over the roof.
    if (back !== -1) return;
    const r = pts.map(([x, y]) => P(x, y, back)).reverse();
    for (let i = 1; i + 1 < r.length; i++) tri(out, slot, r[0], r[i], r[i + 1], color);
  };
  const flatOn = (slot, x0, x1, y0, y1, d, color) =>
    quad4(out, slot, P(x0, y0, d), P(x1, y0, d), P(x1, y1, d), P(x0, y1, d), color);

  // ---------------------------------------------------------------- platform and lower body
  const n = detail === 0 ? 10 : fine ? 42 : 20;
  const xs = Array.from({ length: n + 1 }, (_, i) => -41.5 + (83 * i) / n);
  const arcAt = (d, x0, x1, m) =>
    Array.from({ length: m + 1 }, (_, i) => {
      const [x, , z] = P(lerp(x0, x1, i / m), 0, d);
      return [x, z];
    });
  const m = detail === 0 ? 4 : 12;
  // The plaza level runs under both ends of the front and forward to the foot of the steps.
  const plaza = [
    ...arcAt(-3, -36, 36, m),
    [42, 35.5],
    ...arcAt(5.5, 22.3, 41, m / 2).reverse(),
    [22.3, 65],
    [-22.3, 65],
    ...arcAt(5.5, -41, -22.3, m / 2).reverse(),
    [-40.5, 35.5],
  ];
  extrude(out, 'base', plaza, FOOT, 0, concrete, { topSlot: 'base', topColor: paving });
  const body = [...arcAt(-2, -36, 36, m), [35.5, 31.5], ...BODY_REAR, [-34.6, 32]];
  extrude(out, 'wall', body, FOOT, 4.4, white, { topSlot: 'roof', topColor: roofWhite });

  // Entrance floor with its steps.
  const floor = 0.9;
  if (detail === 0) box('base', -15, 0, 46, 15, floor, 59, paving);
  else {
    box('base', -15, 0, 46, 15, floor, 57.2, paving);
    for (let i = 1; i < 6; i++) box('base', -15, 0, 57.2 + (i - 1) * 1.15, 15, floor - i * 0.15, 57.2 + i * 1.15, paving);
    // White stone wedges beside the steps.
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-21.5, -15.4] : [15.4, 21.5];
      const lo = [[a, 63], [b, 63.6], [b, 56], [a, 55.6]];
      const hi = [[a + 0.8, 62.2], [b - 0.4, 62.8], [b - 0.4, 56.4], [a + 0.8, 56.4]];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        quad('base', [lo[i][0], 0, lo[i][1]], [lo[j][0], 0, lo[j][1]], [hi[j][0], 1.35, hi[j][1]], [hi[i][0], 1.35, hi[i][1]], white);
      }
      quad('base', ...hi.map(([x, z]) => [x, 1.35, z]), white);
    }
  }

  // Ground floor in the shadow of the upper wall: blue base, white window frames, wooden doors.
  if (detail === 0) for (const [a, b] of [[-36, -12], [12, 36]]) flatOn('trim', a, b, 0, 2.6, -1.9, deep);
  else {
    for (let i = 0; i < 18; i++) {
      const [a, b] = [lerp(-36, 36, i / 18), lerp(-36, 36, (i + 1) / 18)];
      flatOn('trim', a, b, 0, 3.4, -1.92, deep);
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const c = s * (14.2 + k * 3.3);
        fold('wall', [[c - 1.65, 0.45, -1.1], [c + 1.65, 0.45, -1.1], [c + 1.65, 3.5, -1.1], [c - 1.65, 3.5, -1.1]], -1.9, white);
        flatOn('glass', c - 1.3, c + 1.3, 0.95, 2.45, -1.06, panes[k % 3]);
        if (fine) for (const u of [-0.45, 0.45]) flatOn('trim', c + u - 0.04, c + u + 0.04, 0.95, 2.45, -1.03, black);
      }
      const e = s * 27.2;
      fold('wall', s < 0 ? [[e - 1.6, 0.45, -1.3], [e + 1.35, 0.45, -1.1], [e + 1.35, 3.5, -1.1]] : [[e - 1.35, 0.45, -1.1], [e + 1.6, 0.45, -1.3], [e - 1.35, 3.5, -1.1]], -1.9, white);
      flatOn('trim', s * 31 - 1.9, s * 31 + 1.9, 0, 2.7, -1.86, wood);
      if (fine) for (let k = -3; k <= 3; k++) flatOn('trim', s * 31 + k * 0.52 - 0.03, s * 31 + k * 0.52 + 0.03, 0, 2.7, -1.82, black);
    }
    // Free supports under the two ends.
    for (const [x, z] of [[-38.2, 40.4], [38.4, 40.4]]) box('wall', x - 0.8, 0, z - 0.8, x + 0.8, 2, z + 0.8, shade);
  }

  // ---------------------------------------------------------------- upper wall with its window band
  const RECESS = -1.6;
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const face = (slot, ta, tb, d, color) =>
      quad(slot, P(a, ta(a), d), P(b, ta(b), d), P(b, tb(b), d), P(a, tb(a), d), color);
    const low = (x) => along(LOW, x),
      sill = (x) => (Math.abs(x) >= EYE ? 6.7 : along(SILL, x)),
      head = (x) => (Math.abs(x) >= EYE ? 6.7 : along(HEAD, x)),
      top = (x) => along(TOP, x);
    face('wall', low, sill, 0, white);
    face('wall', head, top, 0, white);
    quad('wall', P(a, low(a), -2.6), P(b, low(b), -2.6), P(b, low(b), 0), P(a, low(a), 0), soffit);
    quad('roof', P(a, top(a), 0), P(b, top(b), 0), P(b, DECK, -2.2), P(a, DECK, -2.2), roofWhite);
    if (sill(a) >= head(a) && sill(b) >= head(b)) continue;
    if (detail === 0) {
      face('trim', sill, head, -0.1, deep);
      continue;
    }
    face('trim', sill, head, RECESS, i % 3 ? deep : teal);
    quad('wall', P(a, sill(a), 0), P(b, sill(b), 0), P(b, sill(b), RECESS), P(a, sill(a), RECESS), white);
    quad('wall', P(a, head(a), RECESS), P(b, head(b), RECESS), P(b, head(b), 0), P(a, head(a), 0), soffit);
  }
  // The wall turns back at both corners.
  const corner = (chain, s) => {
    const [x0, , z0] = P(s * 41.5, 0, 0);
    const line = [[x0, z0], ...chain.slice(1)];
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = s < 0 ? [line[i + 1], line[i]] : [line[i], line[i + 1]];
      const ya = 1.9,
        yb = 8.8;
      quad4(out, 'wall', [a[0], ya, a[1]], [b[0], ya, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], white);
    }
    // Soffit and top of the corner. The far edges follow the wall in front.
    const inner = [s * 33, 34];
    const level = (slot, up, points, color) => {
      const [a, b, c] = points;
      const turn = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      tri(out, slot, ...(turn * up > 0 ? points : points.reverse()), color);
    };
    const at = ([x, z], y) => [x, y, z];
    for (let i = 0; i + 1 < line.length; i++) {
      level('roof', 1, [inner, line[i], line[i + 1]].map((p) => at(p, 8.8)), roofWhite);
      level('wall', -1, [inner, line[i], line[i + 1]].map((p) => at(p, 1.9)), soffit);
    }
    const e = P(s * 34, 0, 0);
    const front = (table, y) => [at(inner, y), [e[0], along(table, s * 34), e[2]], at(line[0], y)];
    level('roof', 1, front(TOP, 8.8), roofWhite);
    level('wall', -1, front(LOW, 1.9), soffit);
  };
  corner(EAST, -1);
  corner(WEST, 1);
  // Three upright oval windows at each end.
  if (detail > 0)
    for (const c of [-39.8, -38.3, -36.8, 36.6, 38.1, 39.6]) {
      const y0 = c < 0 ? 4.6 : 4.3;
      const oval = (w, h, d) => {
        const k = fine ? 4 : 2;
        const r = [];
        for (let i = 0; i <= k; i++) r.push([c - w * Math.cos((i * Math.PI) / k), y0 + 0.6 - h - w * Math.sin((i * Math.PI) / k), d]);
        for (let i = 0; i <= k; i++) r.push([c + w * Math.cos((i * Math.PI) / k), y0 + 1.7 + h + w * Math.sin((i * Math.PI) / k), d]);
        return r;
      };
      fold('wall', oval(0.62, 0, 0.35), 0, white);
      const q = oval(0.36, 0, 0.4).map(([x, y, d]) => P(x, y, d));
      for (let i = 1; i + 1 < q.length; i++) tri(out, 'glass', q[0], q[i], q[i + 1], panes[0]);
    }

  // ---------------------------------------------------------------- windows, piers and folded hoods
  if (detail > 0) {
    const windows = [
      [-31.2, -27.6, 5.6, 7.1], [-25, -23.5, 5.4, 6.9], [-22.3, -19.9, 5.5, 7], [-18.5, -17.2, 5.7, 7.1], [-14.4, -12.9, 5.6, 7.2],
      [-7, -5.4, 5.6, 7.1], [-4.2, -2.7, 5.6, 7.1], [-0.9, 1.4, 5.6, 7.1], [3.6, 9.3, 5.5, 7.2], [13, 14.9, 5.5, 7.1], [17.6, 20.6, 5.5, 7], [23.6, 28.4, 5.6, 7],
    ];
    windows.forEach(([a, b, y0, y1], k) => {
      flatOn('glass', a, b, y0, y1, -1.55, panes[k % 3]);
      if (fine) {
        const bars = Math.max(1, Math.round((b - a) / 1.3));
        for (let i = 0; i <= bars; i++) flatOn('trim', lerp(a, b, i / bars) - 0.05, lerp(a, b, i / bars) + 0.05, y0, y1, -1.5, black);
        flatOn('trim', a, b, y0 - 0.08, y0 + 0.04, -1.5, black);
      }
    });
    // Piers that spread toward the wall below.
    for (const [c, foot, neck, lean] of [
      [-26.3, 1.3, 0.5, 0.3], [-23, 0.9, 0.45, 0.1], [-19, 1.3, 0.4, 0.5], [-15.7, 1.7, 0.5, 0.4], [-8, 1.3, 0.45, 0], [-1.8, 1.7, 0.75, 0], [2.6, 1, 0.45, 0], [11.2, 2.2, 0.9, -0.1], [16.2, 1.7, 0.6, -0.2], [21.9, 1.9, 0.5, -0.4],
    ]) {
      const [y0, y1] = [along(SILL, c) - 0.1, along(HEAD, c) + 0.05];
      const ym = y0 + 1.1;
      fold('wall', [[c - foot, y0, 0.05], [c + foot, y0, 0.05], [c + neck + lean, ym, 0.25], [c - neck + lean, ym, 0.25]], RECESS, white);
      fold('wall', [[c - neck + lean, ym, 0.25], [c + neck + lean, ym, 0.25], [c + neck + 0.25 + lean, y1, 0.5], [c - neck - 0.25 + lean, y1, 0.5]], RECESS, white);
    }
    // Sun hoods over the windows.
    const hood = (a, b, c, d, y0, y1, depth) => {
      fold('wall', [[a, y0, 0.3], [b, y1 - 0.25, depth], [b, y1, depth]], 0, white);
      fold('wall', [[b, y1 - 0.25, depth], [c, y1 - 0.25, depth], [c, y1, depth], [b, y1, depth]], 0, white);
      fold('wall', [[c, y1 - 0.25, depth], [d, y0, 0.3], [c, y1, depth]], 0, white);
      for (const [p, q, yp, yq, dp, dq] of [[a, b, y0, y1, 0.3, depth], [b, c, y1, y1, depth, depth], [c, d, y1, y0, depth, 0.3]])
        quad('wall', P(p, yp, dp), P(q, yq, dq), P(q, yq + 0.55, 0), P(p, yp + 0.55, 0), white);
    };
    hood(-26.9, -24.3, -20.6, -18.4, 6.95, 7.75, 1.4);
    hood(-4.8, -3.2, -0.4, 1.1, 6.95, 8.05, 1.5);
    hood(2.9, 7.4, 9.9, 11.8, 6.95, 8, 1.5);
    hood(12.1, 13.6, 16, 17.5, 6.95, 7.75, 1.4);
    hood(17.7, 19.4, 21.6, 23.1, 6.85, 7.55, 1.3);
    // Leaning slabs left of the entrance.
    fold('wall', [[-23.6, 4.6, 0.3], [-16.6, 4.7, 1.5], [-14.8, 7.7, 0.5], [-17.2, 7.1, 0.3]], 0, white);
    fold('wall', [[-17.6, 5, 1.2], [-12.3, 5, 1.3], [-14.2, 7.8, 0.4], [-15, 7.8, 0.4]], 0, white);
    // Window box and the raised pieces above the wall.
    fold('wall', [[-12.5, 5, 0.9], [-8.3, 5, 0.9], [-9, 7.4, 0.6], [-12, 7.4, 0.6]], RECESS, white);
    flatOn('glass', -11.7, -9.6, 5.7, 6.9, 0.98, panes[1]);
    if (fine) flatOn('trim', -10.7, -10.6, 5.7, 6.9, 1.02, black);
    fold('wall', [[-17, 7.9, 0.4], [-12.1, 7.9, 1], [-12.1, 9.9, 0.7], [-14.6, 9.9, 0.7]], -1, white);
    fold('wall', [[-12.2, 7.3, 0.9], [-7.7, 7.3, 0.9], [-7.7, 10, 0.7], [-10.7, 10, 0.7]], -1, white);
    fold('wall', [[-5.3, 7.9, 0.6], [0.8, 7.9, 0.6], [-2.2, 10, 0.5], [-4.1, 10.2, 0.5]], -1, white);
    fold('wall', [[2.5, 7.7, 1.7], [3, 7.7, 1.7], [3.3, 10.3, 1]], -1, white);
    fold('wall', [[3, 7.7, 1.7], [4.1, 8.8, 0.2], [4, 9.7, 0.2], [3.3, 10.3, 1]], -1, white);
    // Green mosaic between them.
    flatOn('trim', -7.6, -5, 7.95, 8.75, 0.05, teal);
    flatOn('trim', -18.7, -17.2, 8.1, 8.75, 0.05, teal);
    if (fine) flatOn('trim', -7.6, -5, 8.3, 8.4, 0.09, blue);
  } else {
    fold('wall', [[-17, 7.6, 0.6], [-7.7, 7.6, 0.9], [-7.7, 10, 0.7], [-14.6, 9.9, 0.7]], -1, white);
    fold('wall', [[-5.3, 7.6, 0.6], [0.8, 7.6, 0.6], [-2.2, 10, 0.5], [-4.1, 10.2, 0.5]], -1, white);
  }

  // ---------------------------------------------------------------- entrance canopy
  {
    const edge = (x) => 63.2 - 0.0058 * x * x;
    const under = [[-14.3, 3.1], [-12, 3.25], [-6, 3], [0, 3.5], [4, 3.4], [9, 3.2], [14.3, 3.1]];
    /** Point on the leaning fascia: x at the lower edge, v from the lower to the upper edge. */
    const C = (x, v, e = 0) => {
      const y0 = along(under, x);
      return [lerp(x, x * 0.87, v), lerp(y0, 4.5, v) + e * 0.6, edge(x) - 1.9 * v + e * 0.8];
    };
    const k = detail === 0 ? 4 : fine ? 14 : 8;
    const root = (x) => P(x * 0.86, 4.9, -0.2);
    const hung = (x) => P(x * 0.86, 3.5, -0.2);
    for (let i = 0; i < k; i++) {
      const [a, b] = [lerp(-14.3, 14.3, i / k), lerp(-14.3, 14.3, (i + 1) / k)];
      quad('wall', C(a, 0), C(b, 0), C(b, 1), C(a, 1), white);
      quad('roof', C(a, 1), C(b, 1), root(b), root(a), roofWhite);
      quad('wall', hung(a), hung(b), C(b, 0), C(a, 0), soffit);
    }
    quad('wall', hung(-14.3), C(-14.3, 0), C(-14.3, 1), root(-14.3), shade);
    quad('wall', C(14.3, 0), hung(14.3), root(14.3), C(14.3, 1), shade);
    const band = (slot, x0, x1, v0, v1, e, color, x2 = x1, x3 = x0) =>
      quad(slot, C(x0, v0, e), C(x1, v0, e), C(x2, v1, e), C(x3, v1, e), color);
    if (detail > 0) {
      // Blue bands and fields.
      for (const [a, b] of [[-13, -9.6], [-9.6, -6], [6.8, 10], [10, 13.4]]) band('trim', a, b, 0.24, 0.36, 0.06, blue);
      band('trim', -9.7, -9, 0.36, 0.95, 0.06, blue, -9.6, -10.3);
      band('trim', -9, -6.6, 0.42, 0.54, 0.06, blue);
      band('trim', -5, -4.1, 0.06, 0.96, 0.06, blue);
      band('trim', -2.4, 1.2, 0.12, 0.72, 0.06, blue, -0.6, -2.6);
      band('trim', 5.6, 9.4, 0.36, 0.75, 0.06, blue, 5.6, 4.6);
      band('trim', 10.4, 13.6, 0.1, 0.24, 0.06, blue);
      // Leaning stone slabs in front of the fascia.
      const slab = (a, b, c, d) => {
        const e = 0.55;
        const q = [C(a, 0.05, e), C(b, 0.05, e), C(c, 1.08, e * 0.6), C(d, 1.08, e * 0.6)];
        const r = [C(a, 0.05, 0), C(b, 0.05, 0), C(c, 1.02, 0), C(d, 1.02, 0)];
        quad('wall', ...q, white);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          quad('wall', r[i], r[j], q[j], q[i], i === 0 ? soffit : shade);
        }
      };
      slab(-9.5, -7.9, -6.8, -7.9);
      slab(-7.7, -6.3, -5.6, -6.5);
      slab(-6.1, -4.9, -4.9, -5.6);
      slab(-4.2, -2.3, -2.9, -4);
      slab(1, 2.65, 2.65, 1.6);
      slab(2.8, 3.8, 3.7, 2.85);
      slab(3.95, 6.6, 5, 3.95);
    }
    // Glass hall under the canopy, with a ticket box at each side.
    box('glass', -11, floor, 46, 11, 3.6, 52.5, panes[0]);
    if (detail > 0) {
      const F = wallFace([-11, 52.5], [11, 52.5]);
      for (let u = 0; u <= 22; u += fine ? 2.2 : 5.5) fbox(out, 'trim', F, u - 0.08, u + 0.08, floor, 3.4, 0, 0.12, black);
      for (const x of [-11, 6.5]) {
        box('trim', x, floor, 52.4, x + 4.5, floor + 0.55, 55, deep);
        box('trim', x, floor + 0.55, 52.4, x + 4.5, floor + 1.15, 55, wood);
        box('glass', x + 0.1, floor + 1.15, 52.4, x + 4.4, 3.45, 54.9, panes[2]);
      }
    }
  }

  // ---------------------------------------------------------------- deck, fan roof and hall
  const deck = [...arcAt(-1.7, -34, 34, m), [34, 33], [39, 21.2], [36.5, 18], [34, 2.5], [33.5, -12], [-33, -12], [-31, 4], [-31.6, 22.6], [-29.6, 26.2], [-32.8, 30.1]];
  extrude(out, 'wall', deck, 4.3, DECK, white, { topSlot: 'roof', topColor: roofWhite });
  const ridge = 17.5,
    RX = 28,
    RZ = 24.5;
  const f = detail === 0 ? 6 : 14;
  const foot = (t) => {
    const [x, , z] = P(39 * t, 0, -0.7);
    return [x, 8.7, z];
  };
  const crown = (t) => [RX * t, ridge, RZ];
  for (let i = 0; i < f; i++) {
    const [s, t] = [-1 + (2 * i) / f, -1 + (2 * (i + 1)) / f];
    quad('roof', foot(s), foot(t), crown(t), crown(s), roofWhite);
  }
  for (const s of [-1, 1]) {
    const heel = s < 0 ? [-38, 8.7, 32] : [39.2, 8.7, 31];
    const T = [s * RX, ridge, RZ],
      B = [s * RX, 8.6, RZ];
    if (s < 0) {
      tri(out, 'roof', heel, foot(-1), T, roofWhite);
      tri(out, 'wall', B, heel, T, white);
    } else {
      tri(out, 'roof', foot(1), heel, T, roofWhite);
      tri(out, 'wall', heel, B, T, white);
    }
    // Raised rim along the sloping edge.
    if (detail > 0) {
      const up = ([x, y, z], h) => [x, y + h, z];
      const [a, b] = s < 0 ? [heel, T] : [T, heel];
      const w = [0, 0, 0.5];
      const add = (p) => p.map((v, i) => v + w[i]);
      quad('wall', add(a), add(b), up(add(b), 0.45), up(add(a), 0.45), white);
      quad('wall', b, a, up(a, 0.45), up(b, 0.45), white);
      quad('wall', up(add(a), 0.45), up(add(b), 0.45), up(b, 0.45), up(a, 0.45), white);
    }
  }
  // Hall block with cut front corners.
  const HALL = [[-26, 21.8], [-23.6, 24.7], [23.6, 24.7], [26, 21.8], [18, -8], [-18, -8]];
  extrude(out, 'wall', HALL, 8.5, 20, white, { topSlot: 'roof', topColor: roofWhite });
  // Behind the roof edge the block closes the fan from the back.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [[-23.6, RZ], [-RX, RZ]] : [[RX, RZ], [23.6, RZ]];
    quad4(out, 'wall', [a[0], 8.6, a[1]], [b[0], 8.6, b[1]], [b[0], ridge, b[1]], [a[0], ridge, a[1]], white);
  }
  // Curved cap with a dark slot under its front edge.
  {
    const k = detail === 0 ? 4 : fine ? 14 : 8;
    const cap = (x) => 20.35 + 2.05 * Math.cos((x / 15.5) * (Math.PI / 2));
    const [z0, z1] = [-7.6, 19];
    for (let i = 0; i < k; i++) {
      const [a, b] = [lerp(-15.5, 15.5, i / k), lerp(-15.5, 15.5, (i + 1) / k)];
      const [ya, yb] = [cap(a), cap(b)];
      quad4(out, 'trim', [a, 19.9, z1 - 1], [b, 19.9, z1 - 1], [b, yb, z1 - 1], [a, ya, z1 - 1], black);
      quad4(out, 'roof', [a, ya, z1], [b, yb, z1], [b, yb, z0], [a, ya, z0], roofWhite);
      quad4(out, 'wall', [a, ya - 0.3, z1], [b, yb - 0.3, z1], [b, yb, z1], [a, ya, z1], white);
      quad4(out, 'wall', [a, ya - 0.3, z1 - 1], [b, yb - 0.3, z1 - 1], [b, yb - 0.3, z1], [a, ya - 0.3, z1], soffit);
      quad4(out, 'wall', [b, 19.9, z0], [a, 19.9, z0], [a, ya, z0], [b, yb, z0], white);
    }
    for (const s of [-1, 1]) {
      const x = s * 15.5;
      const [p, q] = s < 0 ? [z0, z1] : [z1, z0];
      quad4(out, 'wall', [x, 19.9, p], [x, 19.9, q], [x, 20.35, q], [x, 20.35, p], white);
    }
    if (detail > 0) {
      box('trim', -0.14, 22.2, 16.9, 0.14, 26.6, 17.2, steel);
      box('trim', -0.06, 26.6, 16.98, 0.06, 28.6, 17.1, steel);
    }
  }

  // ---------------------------------------------------------------- sloping back wall of the stage house
  {
    // A pyramid side: rise to run about 5 to 8, blue mosaic above and white below.
    const [zt, zb, yt, yb] = [-8, -33, 20, 4.4];
    const w = (t) => lerp(18, 21.5, t);
    const S = (x, t, h = 0) => [x * (w(t) / 18), lerp(yt, yb, t) + h * 0.85, lerp(zt, zb, t) - h * 0.53];
    quad('wall', S(18, 1), S(-18, 1), S(-18, 0), S(18, 0), white);
    tri(out, 'wall', S(-18, 1), [-18, yb, zt], S(-18, 0), white);
    tri(out, 'wall', [18, yb, zt], S(18, 1), S(18, 0), white);
    const bands = [
      [-17.2, -13.6, 0, 0.62, turquoise], [-13.6, -11.2, 0, 0.44, blue], [-10.6, -10, 0.02, 0.9, black], [-9.4, -5.2, 0, 0.7, turquoise], [-4.8, -4.2, 0.12, 0.82, yellow],
      [-3.8, -0.8, 0, 0.52, blue], [-0.8, 2.8, 0, 0.76, turquoise], [3.4, 4, 0.08, 0.7, red], [4.6, 7.6, 0, 0.58, blue], [7.6, 10.8, 0, 0.68, turquoise], [11.4, 12, 0.02, 0.88, black], [12.6, 14.4, 0, 0.48, blue], [14.4, 17.2, 0, 0.64, turquoise],
    ];
    for (const [a, b, t0, t1, color] of detail === 0 ? bands.filter(([a, b]) => b - a > 1) : bands) {
      // Pieces end in a slant, like the folded forms of the front.
      const cut = detail === 0 || b - a < 1 ? 0 : 0.07;
      quad('trim', S(b, t1, 0.08), S(a, t1 - cut, 0.08), S(a, t0, 0.08), S(b, t0, 0.08), color);
    }
    if (detail > 0)
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-18.4, -17.6] : [17.6, 18.4];
        const h = 0.7;
        quad('wall', S(b, 1, h), S(a, 1, h), S(a, 0, h), S(b, 0, h), white);
        quad('wall', S(a, 1, -0.6), S(a, 0, -0.6), S(a, 0, h), S(a, 1, h), white);
        quad('wall', S(b, 0, -0.6), S(b, 1, -0.6), S(b, 1, h), S(b, 0, h), white);
        quad('wall', S(b, 1, -0.6), S(a, 1, -0.6), S(a, 1, h), S(b, 1, h), white);
        quad('wall', S(a, 0, -0.6), S(b, 0, -0.6), S(b, 0, h), S(a, 0, h), white);
        // Outside stairs beside the stage house, from the rear terrace up to the deck.
        const steps = fine ? 12 : 6;
        const [x0, x1] = s < 0 ? [-24.6, -21.8] : [21.8, 24.6];
        for (let i = 0; i < steps; i++) {
          const z = lerp(-29, -12, i / steps);
          box('base', x0, 4.3, z, x1, lerp(4.4, DECK, (i + 1) / steps), -11.9, paving);
        }
        box('wall', s < 0 ? x0 - 0.3 : x1, 4.3, -20, s < 0 ? x0 : x1 + 0.3, 9.6, -12, white);
      }
  }

  // ---------------------------------------------------------------- wings, terraces and yard side
  extrude(out, 'wall', [[39, 21.2], [43.5, 18.3], [43.5, 5.1], [42.9, 3], [41.6, 1.7], [34, 2.5], [36, 18]], FOOT, 7.6, white, { topSlot: 'roof', topColor: roofWhite });
  extrude(out, 'wall', [[25.4, -20], [36, -20], [39, -48.9], [25.4, -48.9]], 4.3, 8.2, white, { topSlot: 'roof', topColor: roofWhite });
  extrude(out, 'wall', [[-25.4, -20], [-36.6, -20], [-37.9, -39], [-25.4, -39]], 4.3, 6.8, white, { topSlot: 'roof', topColor: roofWhite });
  extrude(out, 'base', [[-10.7, -51.3], [-11, -56.7], [-10.5, -60.8], [-9.1, -62.5], [-7.5, -62.9], [-5.3, -62.9], [-5.3, -59.5], [15.3, -58.7], [15.4, -51.9], [5, -51.8], [5, -49], [-3.7, -49], [-3.7, -51.5]], FOOT, -1.2, white, { topSlot: 'base', topColor: paving });
  if (detail > 0) {
    const ring = outwardRing(BODY_REAR);
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      if (F.length < 12 || F.normal[1] > 0.5) continue;
      // Rail of the lookout terraces and a blue base line.
      fbox(out, 'wall', F, 0, F.length, 4.35, 5.4, -0.35, 0, white);
      fbox(out, 'trim', F, 0, F.length, -1.2, -0.7, 0, 0.06, blue);
      const south = F.normal[1] < -0.5,
        west = F.normal[0] > 0.5;
      // Windows stand in groups: round ones in the south, small hooded ones in the west, wide ones in the east.
      const groups = south ? [3, 5, 4] : west ? [4, 3, 4] : [3, 3, 3];
      groups.forEach((count, g) => {
        for (let k = 0; k < count; k++) {
          const step = south ? 1.95 : 2.5;
          const u = ((g + 0.5) * F.length) / groups.length + (k - (count - 1) / 2) * step;
          if (u < 1.2 || u > F.length - 1.2) continue;
          const glass = panes[(k + g) % 3];
          if (south) {
            const m2 = fine ? 10 : 6;
            const disc = Array.from({ length: m2 }, (_, q) => F.P(u + 0.68 * Math.cos((q * 2 * Math.PI) / m2), 1.6 + 0.68 * Math.sin((q * 2 * Math.PI) / m2), 0.05));
            for (let q = 1; q + 1 < m2; q++) tri(out, 'glass', disc[0], disc[q], disc[q + 1], glass);
            continue;
          }
          const [half, lo, hi] = west ? [0.65, 1, 2.1] : [1, 0.6, 2.4];
          quad4(out, 'glass', F.P(u - half, lo, 0.05), F.P(u + half, lo, 0.05), F.P(u + half, hi, 0.05), F.P(u - half, hi, 0.05), glass);
          if (!fine) continue;
          // Peaked lintel.
          const [a, b, c] = [F.P(u - half - 0.3, hi, 0), F.P(u + half + 0.3, hi, 0), F.P(u, hi + 0.7, 0)];
          const [d, e, f2] = [F.P(u - half - 0.3, hi, 0.5), F.P(u + half + 0.3, hi, 0.5), F.P(u, hi + 0.7, 0.35)];
          tri(out, 'wall', d, e, f2, white);
          quad('wall', a, b, e, d, soffit);
          quad('wall', e, b, c, f2, white);
          quad('wall', a, d, f2, c, white);
        }
      });
    }
  }
}
export const buildMaster = layered((out) => make(out, 2), { over: LAYERS });
export const buildDistrict = layered((out) => make(out, 1), { over: LAYERS });
export const buildSkyline = layered((out) => make(out, 0), { over: LAYERS });
