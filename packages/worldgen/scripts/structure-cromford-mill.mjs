/** The surviving First Mill at Cromford: eleven bays of 1771 and four of the 1780s. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';

const p = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/gc/gcq/cromford_mill/plan-controls.json',
        import.meta.url,
      ),
    ),
  ),
  P = p.parameters,
  ref = 'palette:#ffffff',
  C = {
    old: rgb('b39f90'),
    later: rgb('ab9688'),
    ashlar: rgb('a8938b'),
    cut: rgb('b8a797'),
    brick: rgb('9c6553'),
    band: rgb('cbbfae'),
    frame: rgb('eeece4'),
    roof: rgb('a3a19d'),
    oldRoof: rgb('6d665f'),
    patch: rgb('b9b7b2'),
    glass: rgb('4b5557'),
    iron: rgb('3a3d3c'),
    boards: rgb('34383a'),
    gable: rgb('38332f'),
    door: rgb('3d4a57'),
  },
  surfaces = {
    stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.99, metallic: 0 },
    cut: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99, metallic: 0 },
    frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.89, metallic: 0 },
    roof: { slot: 'roof', graph: 'concrete_plain', roughness: 1, metallic: 0 },
    glass: { slot: 'window', localRef: 'palette:#fffffe', roughness: 0.4, metallic: 0.03 },
    iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.9, metallic: 0.12 },
  };
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t),
  vary = (c, t) => c.map((v) => Math.min(1, v * t)),
  rect = (x, y, w, h) => [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w / 2, y + h],
    [x - w / 2, y + h],
  ];
function T(o, s, q, n, col = C[s] ?? C.old) {
  q = q.map((v) => v.map(Math.fround));
  const cr = cross(
    q[1].map((v, k) => v - q[0][k]),
    q[2].map((v, k) => v - q[0][k]),
  );
  if (Math.hypot(...cr) < 1e-8) return;
  if (n && cr.reduce((a, v, k) => a + v * n[k], 0) < 0) [q[1], q[2]] = [q[2], q[1]];
  const N = normalFor(...q);
  o.addTriangle(
    s,
    ref,
    q,
    N,
    q.map((v) =>
      Math.abs(N[1]) > 0.65 ? [v[0], v[2]] : [Math.abs(N[0]) > 0.65 ? v[2] : v[0], v[1]],
    ),
    col,
  );
}
function Q(o, s, q, n, col = C[s] ?? C.old) {
  T(o, s, q.slice(0, 3), n, col);
  T(o, s, [q[0], q[2], q[3]], n, col);
}
function cap(o, s, r, y, up = true, col = C[s] ?? C.old) {
  const ix = earcut(r.flat());
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      s,
      ix.slice(i, i + 3).map((k) => [r[k][0], y, r[k][1]]),
      [0, up ? 1 : -1, 0],
      col,
    );
}
function B(o, s, x, y, z, w, h, l, col = C[s] ?? C.old) {
  const a = [
    [x - w / 2, z - l / 2],
    [x + w / 2, z - l / 2],
    [x + w / 2, z + l / 2],
    [x - w / 2, z + l / 2],
  ];
  cap(o, s, a, y, false, col);
  cap(o, s, a, y + h, true, col);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    Q(
      o,
      s,
      [
        [a[i][0], y, a[i][1]],
        [a[j][0], y, a[j][1]],
        [a[j][0], y + h, a[j][1]],
        [a[i][0], y + h, a[i][1]],
      ],
      [a[j][1] - a[i][1], 0, a[i][0] - a[j][0]],
      col,
    );
  }
}
function rod(o, s, a, b, w, col = C[s] ?? C.old) {
  const v = b.map((x, k) => x - a[k]),
    len = Math.hypot(...v);
  if (len < 1e-7) return;
  const axis = v.map((v) => v / len),
    u0 = cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]),
    u = u0.map((v) => v / Math.hypot(...u0)),
    v2 = cross(axis, u),
    ring = (c) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => c.map((v, k) => v + ((u[k] * i + v2[k] * j) * w) / 2)),
    A = ring(a),
    D = ring(b);
  Q(
    o,
    s,
    A,
    axis.map((v) => -v),
    col,
  );
  Q(o, s, D, axis, col);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    Q(o, s, [A[i], A[j], D[j], D[i]], null, col);
  }
}
const circle = (x, y, r, n) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((2 * Math.PI * i) / n),
    y + r * Math.sin((2 * Math.PI * i) / n),
  ]);
/** Upright opening with a flat arc on top. */
const arched = (cx, y0, spring, crown, half, n) => [
  [cx - half, y0],
  [cx + half, y0],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const t = 1 - (2 * i) / n;
    return [cx + half * t, spring + (crown - spring) * (1 - t * t)];
  }),
];
const extent = (r) => [
  Math.min(...r.map((v) => v[0])),
  Math.max(...r.map((v) => v[0])),
  Math.min(...r.map((v) => v[1])),
  Math.max(...r.map((v) => v[1])),
];
/** One straight wall. `at` maps (along, height, outward) to the model; openings are cut and get jambs. */
function frameOf(a, b, normal) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    at = (x, y, out = 0) => [
      a[0] + u[0] * x + normal[0] * out,
      y,
      a[1] + u[1] * x + normal[2] * out,
    ];
  return { len, u, at, N: normal };
}
const face = (o, w, s, x0, x1, y0, y1, out, col) =>
  Q(o, s, [w.at(x0, y0, out), w.at(x1, y0, out), w.at(x1, y1, out), w.at(x0, y1, out)], w.N, col);
/** Block that stands out from a wall: front, top, bottom and both ends. */
function ledge(o, w, s, x0, x1, y0, y1, out, col) {
  const { N, u } = w,
    U = [u[0], 0, u[1]],
    side = (x, n) =>
      Q(o, s, [w.at(x, y0), w.at(x, y0, out), w.at(x, y1, out), w.at(x, y1)], n, col);
  face(o, w, s, x0, x1, y0, y1, out, col);
  for (const [y, up] of [
    [y0, -1],
    [y1, 1],
  ])
    Q(o, s, [w.at(x0, y), w.at(x1, y), w.at(x1, y, out), w.at(x0, y, out)], [0, up, 0], col);
  side(
    x0,
    U.map((v) => -v),
  );
  side(x1, U);
  return N;
}
/** Coloured stone courses. `patches` are areas of other stone: corner blocks and the ashlar. */
function courses(o, w, style, holes, patches) {
  const { course, block, stone, spread } = style,
    top = P.eave,
    rows = Math.ceil((top - P.foot) / course),
    zones = [...holes.map((r) => ({ r })), ...patches];
  for (let j = 0; j < rows; j++) {
    const y0 = P.foot + j * course,
      y1 = Math.min(top, y0 + course),
      ys = [
        ...new Set([
          y0,
          y1,
          ...zones.flatMap((z) => [z.r[2], z.r[3]]).filter((y) => y > y0 && y < y1),
        ]),
      ].sort((a, b) => a - b),
      shift = j % 2 ? block / 2 : 0;
    for (let k = 1; k < ys.length; k++) {
      const Y0 = ys[k - 1],
        Y1 = ys[k],
        mid = (Y0 + Y1) / 2,
        here = zones.filter((z) => mid > z.r[2] && mid < z.r[3]),
        xs = [
          ...new Set([
            0,
            w.len,
            ...Array.from({ length: Math.ceil(w.len / block) + 1 }, (_, i) => i * block + shift),
            ...here.flatMap((z) => [z.r[0], z.r[1]]),
          ]),
        ]
          .filter((x) => x >= 0 && x <= w.len)
          .sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i++) {
        const X0 = xs[i - 1],
          X1 = xs[i],
          m = (X0 + X1) / 2;
        if (X1 - X0 < 1e-4) continue;
        const zone = here.find((z) => m > z.r[0] && m < z.r[1]);
        if (zone && !zone.color) continue;
        const n = (j * 11 + Math.floor((m - shift) / block + 9) * 7) % 13;
        face(
          o,
          w,
          'stone',
          X0,
          X1,
          Y0,
          Y1,
          0,
          vary(zone?.color ?? stone, 1 + ((zone ? 0.35 : 1) * spread * (n - 6)) / 6),
        );
      }
    }
  }
}
function sash(o, w, d, h) {
  const { x, y, w: W, h: H, columns = 4, rows } = h,
    far = mix(C.glass, C.frame, 0.32),
    color = d > 1 ? vary(C.glass, 0.94 + ((Math.round(x) * 7) % 5) * 0.012) : far;
  if (!d) {
    face(o, w, 'frame', x - W / 2, x + W / 2, y, y + H, 0.05, C.frame);
    face(o, w, 'glass', x - W / 2 + 0.09, x + W / 2 - 0.09, y + 0.09, y + H - 0.09, 0.09, far);
    return;
  }
  const ix = earcut(h.shape.flat());
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      'glass',
      ix.slice(i, i + 3).map((k) => w.at(...h.shape[k], -0.2)),
      w.N,
      color,
    );
  const bar = (x0, x1, y0, y1, out, wide) => {
      if (d === 3) {
        const upright = x0 === x1;
        rod(
          o,
          'frame',
          w.at(x0, y0, out),
          w.at(x1, y1, out),
          wide,
          upright ? C.frame : vary(C.frame, 0.98),
        );
      } else
        face(
          o,
          w,
          'frame',
          x0 - (x0 === x1 ? wide / 2 : 0),
          x1 + (x0 === x1 ? wide / 2 : 0),
          y0 - (y0 === y1 ? wide / 2 : 0),
          y1 + (y0 === y1 ? wide / 2 : 0),
          out,
          C.frame,
        );
    },
    edge = 0.09;
  for (const e of [x - W / 2 + edge / 2, x + W / 2 - edge / 2]) bar(e, e, y, y + H, -0.08, edge);
  for (const e of [y + edge / 2, y + H - edge / 2]) bar(x - W / 2, x + W / 2, e, e, -0.08, edge);
  if (d < 2) return;
  for (let k = 1; k < columns; k++) {
    const e = x - W / 2 + (W * k) / columns;
    bar(e, e, y + 0.05, y + H - 0.05, -0.13, 0.034);
  }
  for (let k = 1; k < rows; k++) {
    const e = y + (H * k) / rows;
    bar(x - W / 2 + 0.05, x + W / 2 - 0.05, e, e, -0.13, k === 2 ? 0.055 : 0.034);
  }
}
/** Flat arch of wedge stones above an opening, wider at the top. */
function head(o, w, d, h) {
  const n = d === 3 ? 7 : 1,
    y = h.y + h.h,
    rise = 0.34,
    lo = h.w / 2 + 0.03,
    hi = h.w / 2 + 0.2;
  for (let i = 0; i < n; i++) {
    const s = -1 + (2 * i) / n,
      e = -1 + (2 * (i + 1)) / n;
    Q(
      o,
      'cut',
      [
        w.at(h.x + s * lo, y, 0.035),
        w.at(h.x + e * lo, y, 0.035),
        w.at(h.x + e * hi, y + rise, 0.035),
        w.at(h.x + s * hi, y + rise, 0.035),
      ],
      w.N,
      vary(C.cut, n > 1 ? 0.92 + ((i * 5) % 7) * 0.035 : 1.03),
    );
  }
}
/** A wall between two corners with its openings; far levels keep the plain surface. */
function wall(o, d, w, style, openings, patches = []) {
  const all = openings.map((h) => ({ ...h, shape: h.shape ?? rect(h.x, h.y, h.w, h.h) })),
    cut = all.filter((h) => d || h.kind !== 'sash'),
    outer = [
      [0, P.foot],
      [w.len, P.foot],
      [w.len, P.eave],
      [0, P.eave],
    ],
    skin = (ring, holes, out, color) => {
      const flat = [ring, ...holes].flat(),
        starts = [];
      let count = ring.length;
      for (const r of holes) {
        starts.push(count);
        count += r.length;
      }
      const ix = earcut(flat.flat(), starts);
      for (let i = 0; i < ix.length; i += 3)
        T(
          o,
          'stone',
          ix.slice(i, i + 3).map((k) => w.at(...flat[k], out)),
          w.N,
          color,
        );
    };
  if (d < 2) {
    skin(
      outer,
      cut.map((h) => h.shape),
      0,
      style.stone,
    );
    for (const p of patches) if (p.far) face(o, w, 'stone', ...p.r, 0.05, p.color);
  } else {
    skin(
      outer,
      cut.map((h) => h.shape),
      -0.045,
      vary(style.stone, 0.8),
    );
    const rects = cut.map((h) => {
      const e = extent(h.shape);
      if (h.shape.length === 4) return e;
      const r = [e[0] - 0.2, e[1] + 0.2, e[2] - 0.2, e[3] + 0.2];
      skin(
        [
          [r[0], r[2]],
          [r[1], r[2]],
          [r[1], r[3]],
          [r[0], r[3]],
        ],
        [h.shape],
        0,
        h.around ?? style.stone,
      );
      return r;
    });
    courses(o, w, d === 3 ? style : { ...style, course: 0.65, block: 1.5 }, rects, patches);
  }
  for (const h of all) {
    if (!d && h.kind === 'sash') {
      sash(o, w, d, h);
      continue;
    }
    const deep = h.deep ?? 0.2,
      jamb = h.kind === 'dark' ? vary(C.cut, 0.7) : C.cut;
    for (let k = 0; k < h.shape.length; k++) {
      const p = h.shape[k],
        q = h.shape[(k + 1) % h.shape.length],
        dx = q[0] - p[0],
        dy = q[1] - p[1];
      Q(
        o,
        'cut',
        [w.at(...p), w.at(...q), w.at(...q, -deep), w.at(...p, -deep)],
        [-dy * w.u[0], dx, -dy * w.u[1]],
        jamb,
      );
    }
    if (h.kind === 'sash') sash(o, w, d, h);
    else {
      const ix = earcut(h.shape.flat());
      for (let i = 0; i < ix.length; i += 3)
        T(
          o,
          h.fill === 'stone' ? 'stone' : 'iron',
          ix.slice(i, i + 3).map((k) => w.at(...h.shape[k], -deep)),
          w.N,
          h.color,
        );
      if (d > 1 && h.leaves)
        for (let k = 1; k < h.leaves; k++) {
          const x = h.x - h.w / 2 + (h.w * k) / h.leaves;
          face(o, w, 'iron', x - 0.02, x + 0.02, h.y, h.y + h.h, 0.035 - deep, vary(h.color, 0.6));
        }
    }
    if (d > 1 && h.head) head(o, w, d, h);
    if (d > 1 && h.sill)
      ledge(
        o,
        w,
        'cut',
        h.x - h.w / 2 - 0.08,
        h.x + h.w / 2 + 0.08,
        h.y - 0.13,
        h.y,
        0.09,
        vary(C.cut, 0.78),
      );
  }
}
const [NW, NE, SE, SW] = p.outline,
  JOINT = P.joint,
  laterBay = (j) => JOINT + P.laterBays.first + j * P.laterBays.pitch,
  oldBay = (i) => JOINT - P.oldBays.first - i * P.oldBays.pitch,
  F = P.floors,
  W = P.window;
const pane = (x, floor, extra = {}) => ({
  x,
  y: F[floor],
  w: W.width,
  h: floor ? W.height : W.groundHeight,
  rows: floor ? 4 : 5,
  kind: 'sash',
  head: true,
  ...extra,
});
/** Yard side, from the list entry's bay-by-bay text and the photographs. x runs along the mill. */
function yard(o, d) {
  const N = [0, 0, 1],
    later = frameOf([JOINT, NE[1]], NE, N),
    old = frameOf(SE, [JOINT, SE[1]], N),
    lx = (x) => x - JOINT,
    ox = (x) => x - SE[0];
  const sides = [],
    A = [];
  for (let j = 0; j < 4; j++)
    for (const f of [0, 1, 2]) A.push(pane(lx(laterBay(j)), f, { sill: f === 2 }));
  const K = P.culvert;
  A.push({
    x: lx(K.x),
    y: K.bottom,
    w: 2 * K.half,
    h: K.crown - K.bottom,
    kind: 'dark',
    color: vary(C.iron, 0.45),
    deep: 1.4,
    shape: arched(lx(K.x), K.bottom, K.spring, K.crown, K.half, [4, 6, 10, 16][d]),
  });
  for (let y = 0.1, k = 0; y < P.eave - 0.8; y += 0.46, k++)
    sides.push({ r: [later.len - (k % 2 ? 0.45 : 0.8), later.len, y, y + 0.46], color: C.cut });
  wall(o, d, later, STYLE.later, A, sides);
  const B = [];
  for (let i = 0; i < 11; i++)
    for (const f of [0, 1, 2]) if (f || i < 4) B.push(pane(ox(oldBay(i)), f));
  const S = P.shaft,
    M = P.wheelOpening;
  B.push({
    x: ox(S.x),
    y: S.y - S.radius,
    w: 2 * S.radius,
    h: 2 * S.radius,
    kind: 'dark',
    color: vary(C.iron, 0.5),
    deep: 0.5,
    around: C.ashlar,
    shape: circle(ox(S.x), S.y, S.radius, [8, 10, 16, 24][d]),
  });
  B.push({
    x: ox(M.x),
    y: M.y,
    w: M.width,
    h: M.height,
    kind: 'boards',
    color: C.boards,
    leaves: 4,
    deep: 0.25,
  });
  B.push({
    ...pane(ox(oldBay(8)), 0),
    kind: 'filled',
    fill: 'stone',
    color: C.brick,
    deep: 0.08,
  });
  B.push({ x: ox(P.door.x), y: 0.05, w: 1.1, h: 2.3, kind: 'door', color: C.door, leaves: 2 });
  const panel = P.ashlar;
  wall(o, d, old, STYLE.old, B, [
    { r: [ox(panel.x0), ox(panel.x1), panel.y0, panel.y1], color: C.ashlar },
  ]);
  if (d > 1) {
    // Wedge stones round the wheel shaft hole, the steel joist, the shelf below, the framed door.
    const n = d === 3 ? 16 : 8;
    for (let i = 0; i < n; i++) {
      const q = (r, k) => {
        const t = (2 * Math.PI * k) / n;
        return old.at(ox(S.x) + r * Math.cos(t), S.y + r * Math.sin(t), 0.035);
      };
      Q(
        o,
        'cut',
        [q(S.radius, i), q(S.radius, i + 1), q(S.ring, i + 1), q(S.ring, i)],
        N,
        vary(C.cut, 0.92 + ((i * 5) % 7) * 0.018),
      );
    }
    ledge(
      o,
      old,
      'iron',
      ox(M.x) - M.width / 2 - 0.3,
      ox(M.x) + M.width / 2 + 0.3,
      M.y + M.height,
      M.y + M.height + 0.2,
      0.06,
      C.iron,
    );
    ledge(
      o,
      old,
      'cut',
      ox(panel.x0),
      ox(panel.x1) + 1.5,
      panel.y0 - 0.12,
      panel.y0,
      0.14,
      vary(C.cut, 0.7),
    );
    const X = ox(P.door.x);
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++) {
        const wide = k % 2 ? 0.2 : 0.34,
          e = X + s * 0.55;
        ledge(
          o,
          old,
          'cut',
          s < 0 ? e - wide : e,
          s < 0 ? e : e + wide,
          0.05 + k * 0.46,
          0.51 + k * 0.46,
          0.07,
        );
      }
    ledge(o, old, 'cut', X - 0.9, X + 0.9, 2.35, 2.75, 0.1);
  }
  if (d) {
    ledge(o, later, 'cut', 0, later.len, F[1] - 0.2, F[1] - 0.06, 0.08, vary(C.cut, 0.86));
    ledge(o, later, 'cut', 0, later.len, F[0] - 0.2, F[0] - 0.06, 0.08, vary(C.cut, 0.94));
    for (const w of [later, old])
      ledge(o, w, 'cut', 0, w.len, P.eave - 0.42, P.eave - 0.12, 0.07, C.band);
  }
}
function upperYard(o, d) {
  const N = [0, 0, -1],
    later = frameOf([JOINT, NW[1]], NW, N),
    old = frameOf(SW, [JOINT, SW[1]], N),
    lx = (x) => x - JOINT,
    ox = (x) => x - SW[0],
    A = [],
    B = [];
  for (let j = 0; j < 4; j++) {
    A.push(pane(lx(laterBay(j)), 2));
    A.push(pane(lx(laterBay(j)), 1, j % 3 ? {} : { w: 0.58, columns: 2 }));
  }
  A.push(pane(lx(laterBay(2)), 0, { w: 1.35, h: 1.65, y: 1.6 }));
  const x = lx(laterBay(1)),
    big = pane(x, 0, { w: 1.35, h: 1.65, y: 1.6, head: false });
  big.shape = arched(x, big.y, big.y + big.h - 0.22, big.y + big.h, big.w / 2, [2, 4, 8, 12][d]);
  A.push(big);
  A.push({
    x: lx(laterBay(3)),
    y: 2.1,
    w: 0.5,
    h: 0.6,
    kind: 'filled',
    fill: 'stone',
    color: vary(C.old, 0.8),
    deep: 0.08,
  });
  wall(o, d, later, STYLE.later, A);
  for (let i = 0; i < 10; i++)
    for (const f of [0, 1, 2]) if (f || i) B.push(pane(ox(oldBay(i)), f));
  B.push({ x: ox(oldBay(0)), y: 0.75, w: 1.8, h: 2.1, kind: 'door', color: C.door, leaves: 2 });
  wall(o, d, old, STYLE.old, B);
  if (d > 1) ledge(o, old, 'cut', ox(oldBay(0)) - 1.15, ox(oldBay(0)) + 1.15, 2.85, 3.15, 0.05);
}
function ends(o, d) {
  const north = frameOf(NE, NW, [1, 0, 0]),
    openings = P.gableBays.flatMap((x) => [pane(x, 1, { w: 1 }), pane(x, 2, { w: 1 })]),
    quoins = [];
  openings.push({ x: 1.5, y: 0.35, w: 0.95, h: 2.05, kind: 'door', color: C.boards, leaves: 2 });
  for (let y = 0.1, k = 0; y < P.eave - 0.8; y += 0.46, k++)
    quoins.push({ r: [0, k % 2 ? 0.8 : 0.45, y, y + 0.46], color: C.cut });
  wall(o, d, north, STYLE.later, openings, quoins);
  const l = Math.hypot(SE[0] - SW[0], SE[1] - SW[1]),
    south = frameOf(SW, SE, [-(SE[1] - SW[1]) / l, 0, (SE[0] - SW[0]) / l]);
  wall(
    o,
    d,
    south,
    STYLE.old,
    [0.9, F[1] - 0.1].map((y) => ({
      x: l * 0.52,
      y,
      w: 1.3,
      h: 2.05,
      kind: 'filled',
      fill: 'stone',
      color: vary(C.old, 0.82),
      deep: 0.14,
      head: true,
    })),
  );
  for (const w of [north, south])
    T(o, 'iron', [w.at(0, P.eave), w.at(w.len, P.eave), w.at(w.len / 2, P.ridge)], w.N, C.gable);
}
/** Sheet roof with a real thickness, open eaves and dark gutters; the older half is darker. */
function roof(o, d) {
  const half = NE[1],
    slope = (P.ridge - P.eave) / half,
    out = P.overhang,
    thick = 0.14,
    south = (z) => SE[0] + ((SW[0] - SE[0]) * (half - z)) / (2 * half) - 0.15,
    north = NE[0] + out,
    under = (z) => P.eave + slope * (half - Math.abs(z)),
    parts = [
      [south, () => JOINT, C.oldRoof],
      [() => JOINT, () => north, C.roof],
    ];
  for (const s of [1, -1]) {
    const edge = s * (half + out);
    for (const [x0, x1, color] of parts) {
      const cols = d > 1 ? Math.round((x1(0) - x0(0)) / 1.2) : 1,
        rows = d > 1 ? 2 : 1;
      for (let i = 0; i < cols; i++)
        for (let k = 0; k < rows; k++) {
          const z0 = edge + ((0 - edge) * k) / rows,
            z1 = edge + ((0 - edge) * (k + 1)) / rows,
            X = (z, t) => x0(z) + ((x1(z) - x0(z)) * t) / cols,
            pale =
              color === C.oldRoof && s > 0 && [9, 10, 14].includes(i) && k === (i === 14 ? 1 : 0);
          Q(
            o,
            'roof',
            [
              [X(z0, i), under(z0) + thick, z0],
              [X(z0, i + 1), under(z0) + thick, z0],
              [X(z1, i + 1), under(z1) + thick, z1],
              [X(z1, i), under(z1) + thick, z1],
            ],
            [0, 1, 0],
            pale ? C.patch : vary(color, d > 1 ? 0.95 + ((i * 5 + k * 3) % 7) * 0.016 : 1),
          );
        }
      Q(
        o,
        'roof',
        [
          [x0(edge), under(edge), edge],
          [x1(edge), under(edge), edge],
          [x1(0), under(0), 0],
          [x0(0), under(0), 0],
        ],
        [0, -1, 0],
        vary(color, 0.7),
      );
      Q(
        o,
        'iron',
        [
          [x0(edge), under(edge), edge],
          [x1(edge), under(edge), edge],
          [x1(edge), under(edge) + thick, edge],
          [x0(edge), under(edge) + thick, edge],
        ],
        [0, 0, s],
        C.iron,
      );
    }
    for (const [x, n] of [
      [south, -1],
      [() => north, 1],
    ])
      Q(
        o,
        'frame',
        [
          [x(edge), under(edge), edge],
          [x(0), under(0), 0],
          [x(0), under(0) + thick, 0],
          [x(edge), under(edge) + thick, edge],
        ],
        [n, 0, 0],
        C.band,
      );
    if (d > 1) {
      const y = under(edge) - 0.02,
        z = edge + s * 0.06;
      rod(o, 'iron', [south(edge), y, z], [north, y, z], 0.12);
    }
  }
}
function pipes(o) {
  const z = NE[1] + 0.12,
    pipe = (...q) => rod(o, 'iron', ...q, 0.1),
    x = oldBay(6) - P.oldBays.pitch / 2;
  pipe([JOINT, 0.15, z], [JOINT, P.eave - 0.1, z]);
  pipe([x, F[1] - 0.6, z], [x, P.eave - 0.1, z]);
  pipe([x, F[1] - 0.6, z], [x - 0.9, F[1] - 1, z]);
  pipe([x - 0.9, 0.15, z], [x - 0.9, F[1] - 1, z]);
  pipe([NE[0] + 0.12, 0.15, NE[1] - 0.35], [NE[0] + 0.12, P.eave, NE[1] - 0.35]);
}
/** Short length of the cast-iron aqueduct on the brick wall beside Building 17. */
function aqueduct(o) {
  const q = P.aqueduct,
    z = NE[1],
    mid = (q.x0 + q.x1) / 2;
  B(o, 'stone', q.x1 - 0.2, P.foot, z + 0.28, 0.36, q.y - P.foot, 0.55, C.brick);
  B(o, 'iron', mid, q.y, z + 0.28, q.x1 - q.x0, 0.1, 0.5);
  for (const s of [-1, 1]) B(o, 'iron', mid, q.y + 0.1, z + 0.28 + s * 0.2, q.x1 - q.x0, 0.6, 0.1);
}
const STYLE = {
  old: { stone: C.old, course: 0.3, block: 0.85, spread: 0.11 },
  later: { stone: C.later, course: 0.24, block: 0.55, spread: 0.17 },
};
function build(o, _f, d = 3) {
  cap(o, 'stone', p.outline, P.foot, false, C.old);
  yard(o, d);
  upperYard(o, d);
  ends(o, d);
  roof(o, d);
  if (d) aqueduct(o);
  if (d > 1) pipes(o);
}
export const cromfordMillSkyline = (o, f) => build(o, f, 0),
  cromfordMillDistrict = (o, f) => build(o, f, 1),
  cromfordMillStreet = (o, f) => build(o, f, 2),
  cromfordMillCloseup = (o, f) => build(o, f, 3);
export const cromfordMillModel = {
  id: 'cromford_mill',
  key: 'cromford_mill',
  cell: 'gc/gcq',
  recipe: 'structure-cromford-mill.mjs',
  title: 'Cromford First Mill',
  category: 'industrial',
  progressLedger: 'qualla-002.PROGRESS.md',
  build,
  surfaces,
  brief: p.authoringDirection,
  camera: [44, 20, 38],
  lookAt: [2, 4.2, 0],
  portableGroundY: -0.16,
  mediumFiContext: { scale: 1.8, groundY: -0.02 },
  qaCameras: [
    {
      name: 'whole-first-mill-1771-and-1785-extension',
      position: [42, 17, 38],
      lookAt: [2, 4.6, 0],
      reviewLod: 'skyline',
    },
    {
      name: 'yard-front-sash-windows-wheelopening-and-culvert',
      position: [4, 6, 34],
      lookAt: [2, 5, 0],
    },
    {
      name: 'north-end-and-physical-segmental-culvert-mouth',
      position: [33, 4, 21],
      lookAt: [16, 4.6, 2],
    },
    {
      name: 'western-upper-yard-facade-and-low-gray-gable-roof',
      position: [24, 15, -36],
      lookAt: [2, 5, 0],
    },
    {
      name: 'ashlar-shaft-hole-and-boarded-opening',
      position: [-1, 3, 17],
      lookAt: [-5, 3.4, 4],
    },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'proposal',
  groundContactBasis: p.geometryBasis,
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-cromford-mill.mjs',
    level: 'skyline',
    export: 'cromfordMillSkyline',
    errorMeters: 1.1,
    surfaces,
    authoredLevels: {
      district: { export: 'cromfordMillDistrict', errorMeters: 0.35, surfaces },
      street: { export: 'cromfordMillStreet', errorMeters: 0.12, surfaces },
      closeup: { export: 'cromfordMillCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    p.geometryBasis,
    'Building 17 and the other mill buildings, the remains of the second mill, the yard and the channel are not part of this model. The missing two upper storeys, burnt in 1929, and the water wheels are not rebuilt.',
    'Openings hidden behind Building 17, the brick wall and the western wing follow the text of the list entry; where it is silent, the bays continue evenly. Building 17 is mapped closer to this mill than the photographs show, so the brick wall and the end of the aqueduct stand about one bay further north than in reality.',
    'The culvert arch is drawn about 1.4 m higher than in the photograph, just above the yard as the viewer draws it, because the terrain does not hold the channel in front of it.',
    'Stone courses, corner stones, roof sheets and color variation are representative patterns, not a survey. The south end was not seen in an open photograph; its two blocked doors come from the text.',
  ],
};
