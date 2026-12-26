/**
 * Tour de la Nation, Tunis (former party headquarters on Avenue Mohamed V): a triangular concrete
 * tower whose long side carries a gently bowed curtain wall of blue glass over a stone base with a
 * great arch; two plain rear walls with tall glass slots; beside it the low conference building
 * with two curved roofs, a crescent-shaped wing and an arched porch.
 *
 * The plan is written in metres east and south of POINT, as mapped, and turned into the model frame
 * by `at`. Heights come from two open photographs with the mapped site as the scale.
 * +Z looks from the glass front to the avenue; y = 0 is the forecourt.
 */
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fan,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'blue curtain wall and dark windows',
    roughness: 0.32,
    metallic: 0.05,
  },
};
const concrete = rgb('cbc2b2'),
  concreteShade = rgb('b9b0a1'),
  stone = rgb('bfb2a5'),
  white = rgb('e9e8e2'),
  shell = rgb('e3e6e6'),
  flat = rgb('b3ada2'),
  blue = [rgb('7097c4'), rgb('6990be'), rgb('789ecb')],
  frame = rgb('30455c'),
  dark = rgb('39434b'),
  slotGlass = rgb('4c5a5c'),
  sky = rgb('9db4c6');

const { abs, cos, hypot, min, max, PI, sin, sqrt } = Math;
const FOOT = -4;
const TOP = 80.4;
/** Direction of the mapped front line and the tower's place on it. */
const U = [0.8229, 0.5681];
const POINT = [-74.045, -29.043];
const at = ([e, s]) => [
  (e - POINT[0]) * U[0] + (s - POINT[1]) * U[1],
  -(e - POINT[0]) * U[1] + (s - POINT[1]) * U[0],
];
/** Plan of the tower in the model frame: front line at z = 8, right angle at the back. */
const HALF = 22.25,
  LINE = 8;
const FRONT_L = [-HALF, LINE],
  FRONT_R = [HALF, LINE],
  BACK = at([-64.5, -40.2]);
/** Bowed bay. */
const BAY = 15.8,
  ROOT = 16.36,
  CORNER = 11.1,
  BULGE = 1.05;
const BASE = 18.6,
  GLASS = 77.4;
const R = (BAY * BAY + BULGE * BULGE) / (2 * BULGE);
const bow = (x) => CORNER + BULGE - R + sqrt(R * R - x * x);

/** Pane widths across the bay (narrow at both corners) and pane heights from the top down. */
const COLS = (() => {
  const w = [0.5, 0.75, ...Array(24).fill(1.25), 0.75, 0.5];
  const f = (2 * BAY) / w.reduce((a, b) => a + b);
  let x = -BAY;
  return [x, ...w.map((v) => (x += v * f))];
})();
const ROWS = (() => {
  const h = [1.1, 1.4, 1.4, 1.4, 1.35, 0.85, 1.05, 1.05, 1.35];
  for (let i = 0; i < 14; i++) h.push(1.05, 1.05, 1.35);
  const f = (GLASS - BASE) / h.reduce((a, b) => a + b);
  let y = GLASS;
  return [y, ...h.map((v) => (y -= v * f))];
})();
const every = (list, n) => list.filter((_, i) => i % n === 0 || i === list.length - 1);

/** Vertical wall panel from a to b ([x, z]); outside is to the right of a → b seen from above. */
const panel = (out, key, a, b, y0, y1, col, ya = y0, yb = y0) =>
  quad4(out, key, [a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col);
const shift = (a, b, d) => {
  const l = hypot(b[0] - a[0], b[1] - a[1]);
  const n = [(-(b[1] - a[1]) / l) * d, ((b[0] - a[0]) / l) * d];
  return [
    [a[0] + n[0], a[1] + n[1]],
    [b[0] + n[0], b[1] + n[1]],
  ];
};

/** Glass panes with a dark frame showing between them. */
function curtain(out, points, rows, gap) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    panel(out, 'glass', a, b, rows.at(-1), rows[0], frame);
    if (!gap) continue;
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    const inset = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
    const [p, q] = shift(inset(gap / 2), inset(l - gap / 2), 0.05);
    for (let k = 0; k + 1 < rows.length; k++)
      panel(out, 'glass', p, q, rows[k + 1] + gap / 2, rows[k] - gap / 2, blue[(i * 7 + k * 5 + ((i * k) % 4)) % 3]);
  }
}

function bay(out, lv) {
  const cols = lv === 3 ? COLS : lv === 2 ? every(COLS, 2) : lv === 1 ? every(COLS, 4) : [-BAY, -5, 5, BAY];
  const rows = lv === 3 ? ROWS : lv === 2 ? every(ROWS, 3) : lv === 1 ? every(ROWS, 6) : [GLASS, BASE];
  const front = cols.map((x) => [x, bow(x)]);
  const gap = [0, 0.3, 0.2, 0.13][lv];
  if (lv) curtain(out, front, rows, gap);
  else for (let i = 0; i < 3; i++) panel(out, 'glass', front[i], front[i + 1], BASE, GLASS, blue[i]);
  const side = (a, b) => {
    const n = lv === 3 ? 3 : 1;
    const pts = Array.from({ length: n + 1 }, (_, i) => [
      a[0] + ((b[0] - a[0]) * i) / n,
      a[1] + ((b[1] - a[1]) * i) / n,
    ]);
    if (lv > 1) curtain(out, pts, rows, gap);
    else panel(out, 'glass', a, b, BASE, GLASS, blue[1]);
    panel(out, 'wall', a, b, FOOT, BASE, stone);
  };
  side([-ROOT, LINE], front[0]);
  side(front.at(-1), [ROOT, LINE]);
  const lid = [[-ROOT, LINE], ...front, [ROOT, LINE]].map(([x, z]) => [x, GLASS, z]);
  fan(out, 'roof', lid, flat);
}

/** Stone base of the bay: eight square windows over a round arch with a white reveal. */
function base(out, lv) {
  const W = 10.75,
    SILL = 0.6,
    BACKSET = 9.4;
  const n = [4, 8, 14, 22][lv];
  const round = (x) => SILL + sqrt(max(0, W * W - x * x)) * 0.985;
  const arch = Array.from({ length: n + 1 }, (_, i) => -W * cos((PI * i) / n));
  const P = (x, y, d = 0) => [x, y, bow(x) + d];
  const wall = (x0, x1) => panel(out, 'wall', [x0, bow(x0)], [x1, bow(x1)], FOOT, BASE, stone);
  wall(-BAY, -W);
  wall(W, BAY);
  for (let i = 0; i < n; i++) {
    const [a, b] = [arch[i], arch[i + 1]];
    const [ya, yb] = [round(a), round(b)];
    panel(out, 'wall', [a, bow(a)], [b, bow(b)], 0, BASE, stone, ya, yb);
    quad4(out, 'trim', [a, ya, BACKSET], [b, yb, BACKSET], P(b, yb), P(a, ya), white);
    if (lv > 1) {
      const o = (x, y) => [(x * (W + 0.55)) / W, SILL + ((y - SILL) * (W + 0.55)) / W];
      const [c, d] = [o(a, ya), o(b, yb)];
      quad4(out, 'trim', P(a, ya, 0.06), P(b, yb, 0.06), P(d[0], d[1], 0.06), P(c[0], c[1], 0.06), white);
    }
    const bottom = [
      [a, SILL, BACKSET],
      [b, SILL, BACKSET],
    ];
    if (i === 0) tri(out, 'glass', ...bottom, [b, yb, BACKSET], sky);
    else if (i === n - 1) tri(out, 'glass', ...bottom, [a, ya, BACKSET], sky);
    else quad4(out, 'glass', ...bottom, [b, yb, BACKSET], [a, ya, BACKSET], sky);
  }
  // Below the sill the wall closes behind the steps.
  panel(out, 'wall', [-W, bow(W)], [W, bow(W)], FOOT, SILL, stone);
  if (lv) {
    abox(out, 'base', [-12, FOOT, BACKSET], [12, SILL, 15], stone, { bottom: false });
    abox(out, 'base', [-12.6, FOOT, 15], [12.6, 0.3, 15.7], stone, { bottom: false });
  }
  if (lv > 1) {
    const z = BACKSET + 0.05,
      bar = (x0, x1, y0, y1, col = frame, d = 0) =>
        quad4(out, 'glass', [x0, y0, z + d], [x1, y0, z + d], [x1, y1, z + d], [x0, y1, z + d], col);
    for (let y = SILL + 3.4; y < 10.6; y += 1.45) {
      const h = sqrt(max(0, W * W - ((y + 0.1 - SILL) / 0.985) ** 2)) - 0.1;
      bar(-h, h, y, y + 0.1);
    }
    for (let k = -4; k <= 4; k++) {
      const x = k * 2.1;
      bar(x - 0.05, x + 0.05, SILL, round(abs(x) + 0.05) - 0.05, frame, 0.04);
    }
    bar(-3.4, 3.4, SILL, SILL + 3.3, dark, 0.08);
  }
  if (lv) {
    for (let k = 0; k < 8; k++) {
      const x = (k - 3.5) * 3.55;
      const [a, b] = [x - 0.73, x + 0.73];
      quad4(out, 'glass', P(a, 14.6, 0.06), P(b, 14.6, 0.06), P(b, 16.05, 0.06), P(a, 16.05, 0.06), dark);
      if (lv === 3)
        quad4(out, 'trim', P(x - 0.05, 14.6, 0.1), P(x + 0.05, 14.6, 0.1), P(x + 0.05, 16.05, 0.1), P(x - 0.05, 16.05, 0.1), white);
    }
    const sill = every(COLS, lv === 3 ? 2 : 4);
    for (let i = 0; i + 1 < sill.length; i++) {
      const [a, b] = [sill[i], sill[i + 1]];
      quad4(out, 'trim', P(a, BASE - 0.15, 0.12), P(b, BASE - 0.15, 0.12), P(b, BASE + 0.15, 0.12), P(a, BASE + 0.15, 0.12), white);
      quad4(out, 'trim', P(a, BASE + 0.15, 0.12), P(b, BASE + 0.15, 0.12), P(b, BASE + 0.15, 0), P(a, BASE + 0.15, 0), white);
    }
  }
}

/** Rear wall with recessed openings { u0, u1, y0, y1 } in the wall's own frame. */
function pierced(out, a, b, openings, lv) {
  const F = wallFace(a, b);
  const q = (key, u0, u1, y0, y1, d, col) =>
    quad4(out, key, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), col);
  if (lv < 1) {
    q('wall', 0, F.length, FOOT, TOP, 0, concrete);
    for (const o of openings) q('glass', o.u0, o.u1, o.y0, o.y1, 0.25, slotGlass);
    return;
  }
  const cuts = [...new Set([0, F.length, ...openings.flatMap((o) => [o.u0, o.u1])])].sort((m, n) => m - n);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [u0, u1] = [cuts[i], cuts[i + 1]];
    const inside = openings.filter((o) => o.u0 <= u0 && o.u1 >= u1).sort((m, n) => m.y0 - n.y0);
    let y = FOOT;
    for (const o of inside) {
      if (o.y0 > y) q('wall', u0, u1, y, o.y0, 0, concrete);
      y = o.y1;
    }
    q('wall', u0, u1, y, TOP, 0, concrete);
  }
  for (const o of openings) {
    const d = o.depth ?? -1.4;
    const c = (u, y, e) => F.P(u, y, e);
    quad4(out, 'wall', c(o.u0, o.y0, 0), c(o.u0, o.y0, d), c(o.u0, o.y1, d), c(o.u0, o.y1, 0), concreteShade);
    quad4(out, 'wall', c(o.u1, o.y0, d), c(o.u1, o.y0, 0), c(o.u1, o.y1, 0), c(o.u1, o.y1, d), concreteShade);
    quad4(out, 'wall', c(o.u0, o.y1, 0), c(o.u0, o.y1, d), c(o.u1, o.y1, d), c(o.u1, o.y1, 0), concreteShade);
    quad4(out, 'wall', c(o.u0, o.y0, d), c(o.u0, o.y0, 0), c(o.u1, o.y0, 0), c(o.u1, o.y0, d), concreteShade);
    q('glass', o.u0, o.u1, o.y0, o.y1, d, slotGlass);
    if (lv < 2) continue;
    const storeys = Math.round((o.y1 - o.y0) / 3.45);
    for (let k = 1; k < storeys; k++) {
      const y = o.y0 + ((o.y1 - o.y0) * k) / storeys;
      q('glass', o.u0, o.u1, y - 0.1, y + 0.1, d + 0.05, frame);
    }
    if (lv === 3 && o.u1 - o.u0 > 3)
      for (let k = 1; k < 5; k++) {
        const u = o.u0 + ((o.u1 - o.u0) * k) / 5;
        q('glass', u - 0.05, u + 0.05, o.y0, o.y1, d + 0.09, frame);
      }
  }
}

function tower(out, lv) {
  // Front: concrete strips beside the bay and a band above it.
  panel(out, 'wall', FRONT_L, [-ROOT, LINE], FOOT, TOP, concrete);
  panel(out, 'wall', [ROOT, LINE], FRONT_R, FOOT, TOP, concrete);
  panel(out, 'wall', [-ROOT, LINE], [ROOT, LINE], GLASS, TOP, concrete);
  const east = hypot(FRONT_R[0] - BACK[0], FRONT_R[1] - BACK[1]);
  const north = hypot(FRONT_L[0] - BACK[0], FRONT_L[1] - BACK[1]);
  pierced(
    out,
    FRONT_R,
    BACK,
    [
      { u0: 0.335 * east, u1: 0.65 * east, y0: 14.5, y1: 59.8 },
      { u0: 0.335 * east, u1: 0.65 * east, y0: 62.4, y1: 73.4 },
      { u0: east - 2.6, u1: east - 1.3, y0: 24, y1: 70, depth: -0.8 },
    ],
    lv,
  );
  pierced(out, BACK, FRONT_L, [{ u0: 0.35 * north, u1: 0.665 * north, y0: 24, y1: 77 }], lv);
  const ring = [FRONT_L, FRONT_R, BACK];
  if (lv < 1) {
    fan(out, 'roof', ring.map(([x, z]) => [x, TOP, z]), flat);
  } else {
    // Parapet: the inner ring stands 0.5 m inside the walls.
    const lines = ring.map((p, i) => shift(p, ring[(i + 1) % 3], -0.5));
    const meet = ([a, b], [c, d]) => {
      const r = [b[0] - a[0], b[1] - a[1]],
        s = [d[0] - c[0], d[1] - c[1]];
      const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
      return [a[0] + r[0] * t, a[1] + r[1] * t];
    };
    const inner = lines.map((l, i) => meet(lines[(i + 2) % 3], l));
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      quad4(
        out,
        'wall',
        [ring[i][0], TOP, ring[i][1]],
        [ring[j][0], TOP, ring[j][1]],
        [inner[j][0], TOP, inner[j][1]],
        [inner[i][0], TOP, inner[i][1]],
        concrete,
      );
      panel(out, 'wall', inner[j], inner[i], TOP - 1, TOP, concreteShade);
    }
    fan(out, 'roof', inner.map(([x, z]) => [x, TOP - 1, z]), flat);
  }
  abox(out, 'wall', [-12.3, TOP - 1, 1.8], [12.3, 82.54, 6.8], concrete, { bottom: false });
}

/** The conference building, as mapped (metres east and south of the old survey point). */
const B = [-39.1, 4.8];
const COURT = [
  [-42.6, 20.5],
  [-39.9, 15.5],
  [-36.9, 11.5],
  [-33.7, 9],
  [-30.1, 7.5],
  [-25.2, 6.4],
  [-20.7, 6.2],
  [-17.3, 7.2],
  [-14, 8.6],
  [-10.6, 11.1],
  [-8, 13.7],
  [-6.4, 16.2],
  [-5.4, 19.3],
  [-4.5, 23.5],
  [-4.8, 28],
  [-5.4, 32.8],
  [-7.2, 37.5],
  [-9.8, 40.7],
  [-13, 44.9],
];
const COURT_BACK = [
  [-42.6, 20.5],
  [-42.4, 13],
  [-40.5, 8],
  [-37, 4],
  [-32.5, 1],
  [-27, -1.3],
  [-21, -2],
  [-15, -1.3],
  [-9.5, 0.6],
  [-4.6, 3.6],
  [-0.6, 7.6],
  [2.2, 12.2],
  [4, 17.4],
  [4.7, 23],
  [4.4, 28.4],
  [3.2, 33.6],
  [0.6, 38.6],
  [-5.4, 42.6],
  [-13, 44.9],
];
const NORTH_ARC = [
  [-0.1, -58.9],
  [-12.4, -59.7],
  [-21.7, -59.4],
  [-30, -58.5],
  [-40.9, -56.5],
  [-52.4, -53.6],
  [-59.5, -50],
];
const SOUTH_EAST = [20.5, 49.5],
  NORTH_EAST = [7.6, -47];
const LOW = 13.5;

function conference(out, lv) {
  const pick = (list) => (lv > 1 ? list : every(list, lv ? 2 : 6));
  const court = pick(COURT),
    back = pick(COURT_BACK),
    arc = pick(NORTH_ARC);
  const outline = [
    [-60.3, -9.8],
    B,
    [-41.1, 8.2],
    [-43, 16.9],
    ...court,
    [-5.4, 42.9],
    [2.1, 36.9],
    SOUTH_EAST,
    NORTH_EAST,
    [5.4, -51.2],
    [1.1, -50.8],
    ...arc,
    [-58.1, -41.1],
    [-64.5, -40.2],
  ].map(at);
  extrude(out, 'wall', outline, FOOT, LOW, concrete, { topSlot: 'roof', topColor: flat });
  const block = (ring, y1, y0 = LOW - 0.4) =>
    extrude(out, 'wall', ring.map(at), y0, y1, concrete, { topSlot: 'roof', topColor: flat });
  const HE = [11.45, -18];
  block([[-60.3, -9.8], B, [-28, 0.5], [-7.1, -6], [-8.7, -18.95], [-59, -11.8]], 17.6, LOW);
  block([HE, NORTH_EAST, [-12.4, -44.75], [-8.2, -15.2]], 17.4, LOW);
  halls(out, lv);
  crescent(out, court, back, lv);
  northWall(out, arc);
  porch(out, lv);
  if (lv) {
    extrude(
      out,
      'base',
      [
        [7.8, -47.2],
        [19.1, -48.6],
        [36.6, -65.2],
        [4.3, -59.5],
        [5.5, -51.4],
      ].map(at),
      FOOT,
      0.8,
      stone,
    );
    details(out, court, lv);
  }
}

/** Two halls side by side, each under a roof that climbs in a curve to the north. */
function halls(out, lv) {
  const n = [2, 4, 8, 12][lv];
  const p = (q, s) => at([0.99 * q + 0.1405 * s, -0.1405 * q + 0.99 * s]);
  for (const [q0, q1, rise] of [
    [-56.5, -31.5, 5.4],
    [-31.5, -6.2, 4.5],
  ]) {
    const s = (t) => -20 - 26 * t;
    const y = (t) => 17.3 + rise * sin((PI / 2) * t ** 0.8);
    for (let i = 0; i < n; i++) {
      const [t0, t1] = [i / n, (i + 1) / n];
      const [a, b, c, d] = [p(q0, s(t0)), p(q1, s(t0)), p(q1, s(t1)), p(q0, s(t1))];
      const [y0, y1] = [y(t0), y(t1)];
      quad4(out, 'roof', [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], shell);
      quad4(out, 'wall', [b[0], LOW, b[1]], [c[0], LOW, c[1]], [c[0], y1, c[1]], [b[0], y0, b[1]], concrete);
      quad4(out, 'wall', [d[0], LOW, d[1]], [a[0], LOW, a[1]], [a[0], y0, a[1]], [d[0], y1, d[1]], concrete);
    }
    panel(out, 'wall', p(q0, s(0)), p(q1, s(0)), LOW, y(0), concrete);
    panel(out, 'wall', p(q1, s(1)), p(q0, s(1)), LOW, y(1), concrete);
  }
}

/** Barrel roof over the wing that curves round the forecourt. */
function crescent(out, court, back, lv) {
  const cut = lv > 1 ? [0, 0.12, 0.3, 0.5, 0.75, 1] : lv ? [0, 0.3, 1] : [0, 0.35, 1];
  const crest = (t) => LOW + 2.4 * sin(PI * t ** 0.75);
  const p = (i, t) => {
    const [e, s] = [
      court[i][0] + (back[i][0] - court[i][0]) * t,
      court[i][1] + (back[i][1] - court[i][1]) * t,
    ];
    const [x, z] = at([e, s]);
    const edge = min(1, hypot(back[i][0] - court[i][0], back[i][1] - court[i][1]) / 6);
    return [x, LOW + (crest(t) - LOW) * edge + 0.05, z];
  };
  for (let i = 0; i + 1 < court.length; i++)
    for (let k = 0; k + 1 < cut.length; k++) {
      const [a, b, c, d] = [p(i, cut[k]), p(i + 1, cut[k]), p(i + 1, cut[k + 1]), p(i, cut[k + 1])];
      const same = (m, n) => hypot(m[0] - n[0], m[1] - n[1], m[2] - n[2]) < 1e-3;
      if (!same(a, b) && !same(b, c)) tri(out, 'roof', a, b, c, shell);
      if (!same(a, d) && !same(c, d)) tri(out, 'roof', a, c, d, shell);
    }
}

/** Tall curved wall north of the halls, falling from west to east. */
function northWall(out, arc) {
  const pts = [...arc, [-58.1, -41.1]];
  const y = (e) => 18 + (4.6 * (-e - 0.1)) / 59.4;
  const line = pts.map(at);
  const inner = line.map((p, i) => {
    const a = line[max(0, i - 1)],
      b = line[min(line.length - 1, i + 1)];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    const k = i === line.length - 2 ? 1.6 : 1;
    return [p[0] + ((b[1] - a[1]) / l) * k, p[1] - ((b[0] - a[0]) / l) * k];
  });
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], inner[i + 1], inner[i]];
    const [ya, yb] = [y(pts[i][0]), y(pts[i + 1][0])];
    quad4(out, 'wall', [a[0], LOW, a[1]], [b[0], LOW, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], concrete);
    quad4(out, 'wall', [c[0], LOW, c[1]], [d[0], LOW, d[1]], [d[0], ya, d[1]], [c[0], yb, c[1]], concreteShade);
    tri(out, 'wall', [a[0], ya, a[1]], [b[0], yb, b[1]], [c[0], yb, c[1]], concrete);
    tri(out, 'wall', [a[0], ya, a[1]], [c[0], yb, c[1]], [d[0], ya, d[1]], concrete);
  }
  for (const [i, s] of [
    [0, 1],
    [line.length - 1, -1],
  ]) {
    const [a, b] = s > 0 ? [inner[i], line[i]] : [line[i], inner[i]];
    panel(out, 'wall', a, b, LOW, y(pts[i][0]), concrete);
  }
}

/** Drive-through porch against the north wall of the tower: a falling roof over a round tunnel. */
function porch(out, lv) {
  const [a, b, c, d] = [
    [-68.2, -39.8],
    [-71.8, -63.8],
    [-91.9, -60.5],
    [-87.8, -36.9],
  ].map(at);
  const n = [4, 6, 10, 16][lv];
  const mid = 0.72,
    half = 0.25;
  const cuts = [0, ...Array.from({ length: n + 1 }, (_, i) => mid - half * cos((PI * i) / n)), 1];
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const roofAt = (t) => 9.5 + 7.5 * cos((PI / 2) * t);
  const vault = (t) => 6.4 * sqrt(max(0, 1 - ((t - mid) / half) ** 2));
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [t0, t1] = [cuts[i], cuts[i + 1]];
    const open = i > 0 && i < cuts.length - 2;
    const [v0, v1] = open ? [vault(t0), vault(t1)] : [FOOT, FOOT];
    const [e0, e1, w0, w1] = [lerp(a, b, t0), lerp(a, b, t1), lerp(d, c, t0), lerp(d, c, t1)];
    const [r0, r1] = [roofAt(t0), roofAt(t1)];
    quad4(out, 'wall', [e0[0], v0, e0[1]], [e1[0], v1, e1[1]], [e1[0], r1, e1[1]], [e0[0], r0, e0[1]], concrete);
    quad4(out, 'wall', [w1[0], v1, w1[1]], [w0[0], v0, w0[1]], [w0[0], r0, w0[1]], [w1[0], r1, w1[1]], concrete);
    quad4(out, 'roof', [e0[0], r0, e0[1]], [e1[0], r1, e1[1]], [w1[0], r1, w1[1]], [w0[0], r0, w0[1]], flat);
    if (open)
      quad4(out, 'wall', [e0[0], v0, e0[1]], [w0[0], v0, w0[1]], [w1[0], v1, w1[1]], [e1[0], v1, e1[1]], concreteShade);
  }
  panel(out, 'wall', b, c, FOOT, roofAt(1), concrete);
  // Feet of the tunnel reach into the ground on both sides of the drive.
  for (const [t, s] of [
    [mid - half, 1],
    [mid + half, -1],
  ]) {
    const [e, w] = [lerp(a, b, t), lerp(d, c, t)];
    panel(out, 'wall', s > 0 ? w : e, s > 0 ? e : w, FOOT, 0, concreteShade);
  }
}

/** Arched windows round the court and the small windows of the east wall. */
function details(out, court, lv) {
  const line = court.map(at);
  const step = lv > 1 ? 4.2 : 8.4;
  let next = 5;
  let run = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]);
    for (; next < run + F.length; next += step) {
      const u = next - run,
        w = min(1.25, u - 0.1, F.length - u - 0.1);
      if (w < 0.6 || next > 78) continue;
      const pts = [
        [-w, 1],
        [w, 1],
        [w, 7.6],
      ];
      const k = lv === 3 ? 6 : 2;
      for (let j = 1; j < k; j++) pts.push([w * cos((PI * j) / k), 7.6 + 1.4 * sin((PI * j) / k)]);
      pts.push([-w, 7.6]);
      fan(out, 'glass', pts.map(([x, y]) => F.P(u + x, y, 0.06)), dark);
      if (lv === 3)
        quad4(out, 'trim', F.P(u - w, 5.2, 0.1), F.P(u + w, 5.2, 0.1), F.P(u + w, 5.6, 0.1), F.P(u - w, 5.6, 0.1), concrete);
    }
    run += F.length;
  }
  const E = wallFace(at(SOUTH_EAST), at(NORTH_EAST));
  const pane = (u, w, y0, y1) =>
    quad4(out, 'glass', E.P(u - w, y0, 0.06), E.P(u + w, y0, 0.06), E.P(u + w, y1, 0.06), E.P(u - w, y1, 0.06), dark);
  if (lv > 1) for (let i = 0; i < 17; i++) for (const y of [2, 7.6]) pane(5 + i * 3.6, 0.6, y, y + 1.4);
  for (const u of [70, 93]) for (const y of [1.4, 7.4]) pane(u, 1.1, y, y + 2.4);
  if (lv > 1) for (let i = 0; i < 7; i++) pane(75 + i * 2.2, 0.6, 7.8, 9.8);
}

function build(sink, lv) {
  const out = withFootprintCaps(sink);
  tower(out, lv);
  bay(out, lv);
  base(out, lv);
  conference(out, lv);
}
export const buildCloseup = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
