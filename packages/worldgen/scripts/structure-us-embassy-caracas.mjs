/**
 * Caracas chancery: three mapped buildings on a hillside terrace. The main body is clad in pale red
 * stone panels, with bands of windows on the entrance side in the east and narrow windows elsewhere;
 * a two-stage brick penthouse stands on its roof.
 */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { cross, normalFor } from './authored-structure-mesh.mjs';
import { rgb } from './landmark-model-helpers.mjs';

const p = JSON.parse(
    fs.readFileSync(
      new URL(
        '../../../content/worldgen/source/places/d9/d9b/embassy_of_the_united_states_caracas/plan-controls.json',
        import.meta.url,
      ),
    ),
  ),
  A = p.parameters.architecturalSections,
  B = p.buildings.map((b) => ({ ...b, P: b.outline.slice(0, -1) })),
  ref = 'palette:#ffffff',
  C = {
    brick: rgb('cd7d66'),
    panel: rgb('d6b2a8'),
    concrete: rgb('c5c0ae'),
    roof: rgb('a9a99b'),
    glass: rgb('3b4246'),
    pane: rgb('838d96'),
    metal: rgb('b8bfb6'),
    cast: rgb('b3aca0'),
    soffit: rgb('8c7f76'),
  },
  surfaces = {
    brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97, metallic: 0 },
    panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.78, metallic: 0 },
    concrete: { slot: 'wall', graph: 'stucco', roughness: 0.96, metallic: 0 },
    roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96, metallic: 0 },
    glass: { slot: 'window', localRef: ref, roughness: 0.67, metallic: 0.03 },
    pane: { slot: 'window', localRef: ref, roughness: 0.55, metallic: 0.03 },
    metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.84, metallic: 0.16 },
    cast: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.97, metallic: 0 },
    soffit: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.9, metallic: 0.05 },
  },
  sub = (a, b) => a.map((v, i) => v - b[i]),
  dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  unit = (v) => v.map((q) => q / Math.hypot(...v));
function T(o, k, q, n, col = C[k], uv) {
  q = q.map((v) => v.map(Math.fround));
  const cr = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  if (Math.hypot(...cr) < 1e-8) return;
  if (n && dot(cr, n) < 0) {
    [q[1], q[2]] = [q[2], q[1]];
    if (uv) uv = [uv[0], uv[2], uv[1]];
  }
  const N = normalFor(...q);
  o.addTriangle(
    k,
    ref,
    q,
    N,
    uv ??
      q.map((v) =>
        Math.abs(N[1]) > 0.65 ? [v[0], v[2]] : [Math.abs(N[0]) > 0.65 ? v[2] : v[0], v[1]],
      ),
    col,
  );
}
function Q(o, k, q, n, col = C[k]) {
  T(o, k, q.slice(0, 3), n, col);
  T(o, k, [q[0], q[2], q[3]], n, col);
}
function flat(o, k, P, y, up = true, col = C[k]) {
  const ids = earcut(P.flat());
  for (let i = 0; i < ids.length; i += 3)
    T(
      o,
      k,
      ids.slice(i, i + 3).map((j) => [P[j][0], y, P[j][1]]),
      [0, up ? 1 : -1, 0],
      col,
    );
}
function faces(P) {
  if (
    P.reduce(
      (a, q, i) => a + q[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * q[1],
      0,
    ) < 0
  )
    P = P.toReversed();
  return P.map((a, i) => {
    const b = P[(i + 1) % P.length],
      len = Math.hypot(...sub(b, a)),
      u = [(b[0] - a[0]) / len, 0, (b[1] - a[1]) / len],
      n = [u[2], 0, -u[0]];
    return {
      len,
      u,
      n,
      point: (x, y, z = 0) => [a[0] + u[0] * x + n[0] * z, y, a[1] + u[2] * x + n[2] * z],
    };
  });
}
function prism(o, k, P, y0, y1, col = C[k]) {
  for (const f of faces(P))
    Q(o, k, [f.point(0, y0), f.point(f.len, y0), f.point(f.len, y1), f.point(0, y1)], f.n, col);
  flat(o, k, P, y0, false, col);
  flat(o, k, P, y1, true, col);
}
function box(o, k, x, y, z, w, h, l, col = C[k]) {
  prism(
    o,
    k,
    [
      [x - w / 2, z - l / 2],
      [x + w / 2, z - l / 2],
      [x + w / 2, z + l / 2],
      [x - w / 2, z + l / 2],
    ],
    y,
    y + h,
    col,
  );
}
function face(o, k, f, R, z = 0, holes = [], col = C[k]) {
  const all = [R, ...holes].flat(),
    starts = holes.map((_, i) => R.length + holes.slice(0, i).reduce((s, h) => s + h.length, 0)),
    ix = earcut(all.flat(), starts);
  for (let i = 0; i < ix.length; i += 3)
    T(
      o,
      k,
      ix.slice(i, i + 3).map((j) => f.point(...all[j], z)),
      f.n,
      col,
      // The shared panel is 3 m wide: twice the scale gives slabs of 1.5 m, three to a storey.
      k === 'panel'
        ? ix.slice(i, i + 3).map((j) => [all[j][0] * 2, (all[j][1] + 0.35) * 2])
        : undefined,
    );
}
const rect = (x0, x1, y0, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
function windows(o, k, f, y0, y1, rows, d, pitch = A.windowPitch) {
  const hs = [],
    N = d === 0 ? Math.floor(f.len / 8.0) : Math.floor(f.len / (d === 1 ? 8 : pitch)),
    w = A.windowWidth;
  for (const y of rows)
    if (y > y0 + 0.4 && y + A.windowHeight < y1 - 0.35)
      for (let i = 0; i < N; i++) {
        const x = (f.len * (i + 1)) / (N + 1);
        if (x - w / 2 > 0.5 && x + w / 2 < f.len - 0.5)
          hs.push(rect(x - w / 2, x + w / 2, y, y + A.windowHeight));
      }
  if (d === 0) {
    face(o, k, f, rect(0, f.len, y0, y1));
    for (const h of hs) face(o, 'glass', f, h, 0.015);
    return;
  }
  face(o, k, f, rect(0, f.len, y0, y1), 0, hs);
  for (const h of hs) {
    face(o, 'glass', f, h, -A.recessDepth);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        a = h[i],
        b = h[j],
        n = [f.u[0] * (b[1] - a[1]), a[0] - b[0], f.u[2] * (b[1] - a[1])].map((v) => -v);
      Q(
        o,
        k,
        [
          f.point(...a),
          f.point(...b),
          f.point(...b, -A.recessDepth),
          f.point(...a, -A.recessDepth),
        ],
        n,
      );
    }
    if (d > 1) {
      const x0 = h[0][0],
        x1 = h[1][0],
        y0 = h[0][1],
        y1 = h[2][1];
      for (const R of [
        rect(x0 - 0.075, x0, y0 - 0.065, y1 + 0.065),
        rect(x1, x1 + 0.075, y0 - 0.065, y1 + 0.065),
        rect(x0, x1, y0 - 0.065, y0),
        rect(x0, x1, y1, y1 + 0.065),
      ])
        face(o, 'concrete', f, R, 0.018);
      face(
        o,
        'metal',
        f,
        rect((x0 + x1) / 2 - 0.018, (x0 + x1) / 2 + 0.018, y0 + 0.02, y1 - 0.02),
        -0.18,
      );
      if (d === 3) {
        Q(
          o,
          'concrete',
          [
            f.point(x0 - 0.1, y0 - 0.09, -0.25),
            f.point(x1 + 0.1, y0 - 0.09, -0.25),
            f.point(x1 + 0.1, y0 - 0.09, 0.12),
            f.point(x0 - 0.1, y0 - 0.09, 0.12),
          ],
          [0, 1, 0],
        );
      }
    }
  }
}
function building(o, k, P, y0, y1, rows, d, pitch) {
  for (const f of faces(P)) windows(o, k, f, y0, y1, rows, d, pitch);
  flat(o, k, P, y0, false);
  flat(o, 'roof', P, y1);
  parapet(o, P, y1, d);
}
function parapet(o, P, y, d) {
  for (const f of faces(P)) {
    if (d === 0) {
      face(o, 'roof', f, rect(0, f.len, y - 0.1, y + 0.22), 0.012);
      continue;
    }
    const R = [
      f.point(0, y, -A.parapetWidth),
      f.point(f.len, y, -A.parapetWidth),
      f.point(f.len, y, 0),
      f.point(0, y, 0),
    ].map((q) => [q[0], q[2]]);
    prism(o, 'roof', R, y, y + A.parapetHeight);
  }
}
const plan = ({ x0, x1, z0, z1 }) => rect(x0, x1, z0, z1);
function inset(P, u, v, shiftU = 0, shiftV = 0) {
  const a = P[0],
    U = sub(P[1], a),
    V = sub(P[3], a),
    point = (x, z) => a.map((q, i) => q + U[i] * x + V[i] * z);
  return [
    [0.5 - u / 2 + shiftU, 0.5 - v / 2 + shiftV],
    [0.5 + u / 2 + shiftU, 0.5 - v / 2 + shiftV],
    [0.5 + u / 2 + shiftU, 0.5 + v / 2 + shiftV],
    [0.5 - u / 2 + shiftU, 0.5 + v / 2 + shiftV],
  ].map((q) => point(...q));
}
function dish(o, c, r, d) {
  const n = unit([0.72, 0.65, 0.12]),
    u = unit(cross(n, [0, 1, 0])),
    v = cross(n, u),
    N = [6, 8, 16, 24][d],
    rings = [1, 2, 3, 5][d],
    point = (rho, t, back) =>
      c.map(
        (q, i) =>
          q +
          u[i] * rho * Math.cos(t) +
          v[i] * rho * Math.sin(t) +
          n[i] * (rho * rho * 0.14 - (back ? 0.07 : 0)),
      );
  for (let j = 0; j < rings; j++)
    for (let i = 0; i < N; i++) {
      const r0 = (r * j) / rings,
        r1 = (r * (j + 1)) / rings,
        a = (i * 2 * Math.PI) / N,
        b = ((i + 1) * 2 * Math.PI) / N;
      for (const back of [false, true])
        Q(
          o,
          'metal',
          [point(r0, a, back), point(r1, a, back), point(r1, b, back), point(r0, b, back)],
          n.map((q) => q * (back ? -1 : 1)),
        );
    }
  if (d > 0)
    for (let i = 0; i < N; i++) {
      const a = (i * 2 * Math.PI) / N,
        b = ((i + 1) * 2 * Math.PI) / N;
      Q(
        o,
        'metal',
        [point(r, a, false), point(r, b, false), point(r, b, true), point(r, a, true)],
        sub(point(r, (a + b) / 2, false), c),
      );
    }
}
/** A recess behind the opening R: four sides, and a back wall of glass between dark strips. */
function recess(
  o,
  f,
  [x0, x1, y0, y1],
  depth,
  d,
  { pane = 1.15, slot = 0.28, sides = 'panel', lit = 1 } = {},
) {
  const side = (a, b, n) =>
    Q(o, sides, [f.point(...a), f.point(...b), f.point(...b, -depth), f.point(...a, -depth)], n);
  side([x0, y0], [x1, y0], [0, 1, 0]);
  side([x0, y1], [x1, y1], [0, -1, 0]);
  side([x0, y0], [x0, y1], f.u);
  side(
    [x1, y0],
    [x1, y1],
    f.u.map((q) => -q),
  );
  const N = Math.max(1, Math.round((x1 - x0 + slot) / (pane + slot))),
    w = (x1 - x0 + slot) / N - slot,
    share = (w * N) / (x1 - x0);
  if (d < 2) {
    face(o, 'pane', f, rect(x0, x1, y0, y1), -depth, [], mix(C.glass, C.pane, share * lit));
    return;
  }
  for (let i = 0; i < N; i++) {
    const a = x0 + i * (w + slot);
    face(o, 'pane', f, rect(a, a + w, y0, y1), -depth);
    if (i < N - 1) face(o, 'glass', f, rect(a + w, a + w + slot, y0, y1), -depth);
  }
}
const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
/** One wall of the entrance side: bands of windows between panels, open ground floor or a third band. */
function bandWall(o, f, y0, y1, ground, d) {
  const E = A.entranceSide,
    bands = E.bandSills.slice(0, ground === 'band' ? 3 : 2).map((y) => [y, y + E.bandHeight]);
  if (ground === 'open') bands.push([E.groundFloor, E.groundHead]);
  if (d === 0) {
    // Far away each storey is one strip of glass between two strips of panels.
    let top = y1;
    for (const [a, b] of bands) {
      face(o, 'panel', f, rect(0, f.len, b, top));
      face(
        o,
        'pane',
        f,
        rect(0, f.len, a, b),
        0,
        [],
        mix(C.glass, C.pane, a < E.bandSills[2] ? 0.3 : 0.7),
      );
      top = a;
    }
    face(o, 'panel', f, rect(0, f.len, y0, top));
    return;
  }
  const holes = bands.map(([a, b], i) => {
    const m = i === 2 && ground === 'open' ? E.groundMargin : E.bandMargin;
    return [m, f.len - m, a, b];
  });
  face(
    o,
    'panel',
    f,
    rect(0, f.len, y0, y1),
    0,
    holes.map((h) => rect(...h)),
  );
  holes.forEach((h, i) => {
    const open = i === 2 && ground === 'open';
    recess(o, f, h, open ? E.groundDepth : E.bandDepth, d, open ? { pane: 1.7, slot: 0.12 } : {});
    if (!open) return;
    const n = Math.round((h[1] - h[0]) / E.pierPitch);
    for (let j = 1; j < n; j++) {
      const x = h[0] + ((h[1] - h[0]) * j) / n,
        w = E.pierWidth / 2,
        at = (a, z) => {
          const q = f.point(a, 0, z);
          return [q[0], q[2]];
        };
      for (const s of faces([
        at(x - w, -E.pierWidth),
        at(x + w, -E.pierWidth),
        at(x + w, 0),
        at(x - w, 0),
      ]))
        face(o, 'panel', s, rect(0, s.len, h[2], h[3]));
    }
  });
}
/** Narrow windows at places read from the photograph, distances from the start of the wall. */
function slots(o, f, y0, y1, rows, d, from) {
  const w = A.windowWidth / 2,
    start = f.point(0, 0),
    back = Math.hypot(start[0] - from[0], start[2] - from[1]) > 0.1,
    hs = rows.flatMap((xs, i) =>
      xs.map((x) => {
        const c = back ? f.len - x : x;
        return [c - w, c + w, A.mainWindowRows[1 - i], A.mainWindowRows[1 - i] + A.windowHeight];
      }),
    );
  if (d === 0) {
    face(o, 'panel', f, rect(0, f.len, y0, y1));
    for (const xs of [hs.slice(0, rows[0].length), hs.slice(rows[0].length)]) {
      if (!xs.length) continue;
      // One strip for a row, as dark as its windows and the wall between them together.
      const a = Math.min(...xs.map((h) => h[0])),
        b = Math.max(...xs.map((h) => h[1]));
      face(
        o,
        'glass',
        f,
        rect(a, b, xs[0][2], xs[0][3]),
        0.04,
        [],
        mix(
          C.panel.map((q) => q * 0.67),
          C.glass,
          (2 * w * xs.length) / (b - a),
        ),
      );
    }
    return;
  }
  face(
    o,
    'panel',
    f,
    rect(0, f.len, y0, y1),
    0,
    hs.map((h) => rect(...h)),
  );
  for (const h of hs) recess(o, f, h, A.recessDepth, 1, { lit: 0 });
}
function mainBody(o, P, y0, y1, d) {
  const E = A.entranceSide,
    top = y1 + A.parapetHeight;
  for (const f of faces(P)) {
    const [mx, , mz] = f.point(f.len / 2, 0),
      wall = E.walls.find((w) => Math.hypot(w.middle[0] - mx, w.middle[1] - mz) < 0.5);
    if (wall?.rows) slots(o, f, y0, top, wall.rows, d, wall.from);
    else if (wall) bandWall(o, f, y0, top, wall.ground, d);
    else {
      const n = Math.floor(f.len / A.windowPitch),
        xs = Array.from({ length: n }, (_, i) => (f.len * (i + 1)) / (n + 1)).filter(
          (x) => x > 1 && x < f.len - 1,
        );
      if (xs.length && f.len > 6) {
        const s = f.point(0, 0);
        // The lower storey lies behind the terrace here.
        slots(o, f, y0, top, [xs, []], d, [s[0], s[2]]);
      } else face(o, 'panel', f, rect(0, f.len, y0, top));
    }
    // Back and coping of the parapet.
    face(o, 'panel', { ...f, n: f.n.map((q) => -q) }, rect(0, f.len, y1, top), -A.parapetWidth);
    Q(
      o,
      'roof',
      [
        f.point(0, top),
        f.point(f.len, top),
        f.point(f.len, top, -A.parapetWidth),
        f.point(0, top, -A.parapetWidth),
      ],
      [0, 1, 0],
    );
  }
  flat(o, 'panel', P, y0, false);
  flat(o, 'roof', P, y1);
}
/** An upright slab of the outline (x, y) between two values of z. */
function upright(o, k, R, z0, z1) {
  const ids = earcut(R.flat());
  for (const [z, n] of [
    [z0, -1],
    [z1, 1],
  ])
    for (let i = 0; i < ids.length; i += 3)
      T(
        o,
        k,
        ids.slice(i, i + 3).map((j) => [...R[j], z]),
        [0, 0, n],
      );
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length];
    Q(
      o,
      k,
      [
        [...a, z0],
        [...b, z0],
        [...b, z1],
        [...a, z1],
      ],
      [b[1] - a[1], a[0] - b[0], 0],
    );
  });
}
/** Canopy on two concrete columns, landing and stair with side walls in the fold of the entrance side. */
function entrance(o, d) {
  const E = A.entranceSide.entrance,
    [z0, z1] = E.stairZ,
    foot = E.footY;
  prism(o, d ? 'soffit' : 'roof', E.canopy, E.canopySoffit, E.canopyTop, d ? C.soffit : undefined);
  flat(o, 'roof', E.canopy, E.canopyTop + 0.03);
  for (const [x, z] of E.columns) {
    const N = d < 2 ? 4 : 8,
      ring = (r) =>
        Array.from({ length: N }, (_, i) => {
          const a = ((i + 0.5) * 2 * Math.PI) / N;
          return [x + Math.cos(a) * r, z + Math.sin(a) * r];
        }),
      a = ring(E.columnRadius),
      lo = ring(E.columnRadius * 0.8),
      hi = ring(E.columnRadius * 1.6),
      y = E.canopySoffit - E.capitalHeight;
    prism(o, 'cast', a, foot, y);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      Q(
        o,
        'cast',
        [
          [lo[i][0], y, lo[i][1]],
          [lo[j][0], y, lo[j][1]],
          [hi[j][0], E.canopySoffit, hi[j][1]],
          [hi[i][0], E.canopySoffit, hi[i][1]],
        ],
        [(lo[i][0] + lo[j][0]) / 2 - x, -0.3, (lo[i][1] + lo[j][1]) / 2 - z],
      );
    }
  }
  if (d === 0) return;
  const top = A.entranceSide.groundFloor,
    n = d === 1 ? 2 : E.steps,
    dx = (E.stairX[1] - E.stairX[0]) / n,
    dy = (top - E.stairFoot) / n;
  prism(o, 'cast', E.landing, foot, top - 0.01);
  for (let i = 0; i < n; i++) {
    const x = E.stairX[0] + i * dx,
      y = top - 0.01 - (i + 1) * dy;
    Q(
      o,
      'cast',
      [
        [x, y + dy, z0],
        [x, y + dy, z1],
        [x, y, z1],
        [x, y, z0],
      ],
      [1, 0, 0],
    );
    Q(
      o,
      'cast',
      [
        [x, y, z0],
        [x + dx, y, z0],
        [x + dx, y, z1],
        [x, y, z1],
      ],
      [0, 1, 0],
    );
  }
  for (const [a, b] of [
    [z0 - E.wall, z0],
    [z1, z1 + E.wall],
  ])
    upright(
      o,
      'cast',
      [
        [E.stairX[0] - 0.9, foot],
        [E.stairX[1] + 0.15, foot],
        [E.stairX[1] + 0.15, E.stairFoot + 0.9],
        [E.stairX[0], top + 0.95],
        [E.stairX[0] - 0.9, top + 0.95],
      ],
      a,
      b,
    );
}
/** Low brick volume in front of the south-west wall, between the terrace and the slope. */
function stairWing(o, d) {
  const W = A.brickWing;
  prism(o, 'brick', W.outline, main0.parameters.footY, W.top);
  if (d)
    for (const f of faces(W.outline)) face(o, 'roof', f, rect(0, f.len, W.top - 0.18, W.top), 0.04);
}
const main0 = B[0];
function roofPlant(o, d) {
  for (const [x, z, w, l, h] of [
    [34, -7, 5, 4, 2.1],
    [40, 6, 4.2, 3.5, 1.5],
  ]) {
    box(o, 'roof', x, A.mainTop + 0.1, z, w + 0.4, 0.28, l + 0.4);
    box(o, 'metal', x, A.mainTop + 0.38, z, w, h, l);
    if (d > 1)
      for (let i = 0; i < 5; i++)
        box(o, 'glass', x, A.mainTop + 0.65 + i * 0.23, z + l / 2 + 0.01, w - 0.35, 0.055, 0.02);
  }
  box(o, 'metal', 31, A.mainTop, 46, 0.25, 1.9, 0.25);
  dish(o, [31, A.mainTop + 2.0, 46], A.dishRadius, d);
  if (d > 0) {
    box(o, 'metal', 38, A.mainTop, 16, 0.18, 2.2, 0.18);
    dish(o, [38, A.mainTop + 2.3, 16], 1.2, d);
  }
  if (d > 1) {
    for (const [x, z] of [
      [42, -16],
      [42, 24],
      [32, 28],
    ]) {
      box(o, 'roof', x, A.mainTop, z, 1.3, 0.3, 1.3);
      box(o, 'metal', x, A.mainTop + 0.3, z, 0.65, 0.8, 0.65);
    }
  }
}
function build(o, _f, d = 3) {
  const main = B[0],
    north = B[1],
    west = B[2];
  mainBody(o, main.P, main.parameters.footY, A.mainTop, d);
  entrance(o, d);
  stairWing(o, d);
  building(o, 'brick', plan(A.penthouse), A.mainTop, A.penthouse.top, [], d);
  building(o, 'brick', plan(A.penthouseUpper), A.penthouse.top, A.penthouseUpper.top, [], d);
  if (d > 0) {
    // One louvred plant opening on each long side of the upper stage.
    const y = A.penthouse.top;
    for (const f of faces(plan(A.penthouseUpper)))
      if (f.len > 16) {
        const x = f.len / 2;
        face(o, 'metal', f, rect(x - 1.4, x + 1.4, y + 0.7, y + 2.5), 0.02);
        if (d > 1)
          for (let i = 0; i < 6; i++)
            face(
              o,
              'glass',
              f,
              rect(x - 1.25, x + 1.25, y + 0.9 + i * 0.23, y + 0.97 + i * 0.23),
              0.03,
            );
      }
  }
  const N = north.parameters.architecturalSections;
  building(o, 'concrete', north.P, north.parameters.footY, N.bodyTop, [1.0], d, 4.8);
  if (d > 0) prism(o, 'metal', inset(north.P, 0.5, 0.3), N.bodyTop + 0.02, N.roofPlantTop);
  const westTop = west.parameters.architecturalSections.bodyTop;
  building(o, 'concrete', west.P, west.parameters.footY, westTop, [2.0], d, 4.8);
  if (d > 0) prism(o, 'metal', inset(west.P, 0.38, 0.42, 0.04, 0), westTop + 0.2, westTop + 1.65);
  roofPlant(o, d);
}
export const caracasEmbassySkyline = (o, f) => build(o, f, 0);
export const caracasEmbassyDistrict = (o, f) => build(o, f, 1);
export const caracasEmbassyStreet = (o, f) => build(o, f, 2);
export const caracasEmbassyCloseup = (o, f) => build(o, f, 3);
export const usEmbassyCaracasModel = {
  id: 'embassy_of_the_united_states_caracas',
  key: 'embassy_of_the_united_states_caracas',
  cell: 'd9/d9b',
  recipe: 'structure-us-embassy-caracas.mjs',
  title: 'Embassy of the United States, Caracas',
  category: 'civic-institutional',
  progressLedger: 'qualla-002.PROGRESS.md',
  build,
  surfaces,
  brief: p.authoringDirection,
  camera: [172, 85, 178],
  lookAt: [0, 5, 0],
  portableGroundY: -10.15,
  mediumFiContext: { scale: 2.9, groundY: -10.15 },
  qaCameras: [
    {
      name: 'whole-three-building-chancery-stepped-roof-and-native-plan',
      position: [160, 72, 170],
      lookAt: [0, 5, 0],
      reviewLod: 'skyline',
    },
    {
      name: 'main-brick-chancery-south-end-and-narrow-window-recesses',
      position: [101, 23, 93],
      lookAt: [31, -2, 37],
    },
    {
      name: 'entrance-side-window-bands-canopy-and-stair',
      position: [92, 3, 40],
      lookAt: [44, -5, 8],
    },
    {
      name: 'northern-block-and-two-stage-roof-penthouse',
      position: [-65, 33, -101],
      lookAt: [8, 2, -30],
    },
    {
      name: 'bounded-roof-mechanical-volumes-and-dishes',
      position: [84, 27, 62],
      lookAt: [27, 6, 10],
    },
    {
      name: 'western-service-block-on-the-terrace',
      position: [-80, 22, -3],
      lookAt: [-33, 3, -28],
    },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis: `${p.geometryBasis} ${p.sectionBasis}`,
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-us-embassy-caracas.mjs',
    level: 'skyline',
    export: 'caracasEmbassySkyline',
    errorMeters: 1.8,
    surfaces,
    authoredLevels: {
      district: { export: 'caracasEmbassyDistrict', errorMeters: 0.65, surfaces },
      street: { export: 'caracasEmbassyStreet', errorMeters: 0.18, surfaces },
      closeup: { export: 'caracasEmbassyCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    p.geometryBasis,
    p.sectionBasis,
    'The three buildings stand on their mapped outlines (18, 4 and 4 corners). The fence, guard houses, park, roads, plants, flag, lettering, the flat canopy over the terrace between the two larger buildings (roof 995.4 m in the laser pass), the interiors and the embassy building of 1958 are not part of the model.',
    'The south and west sides follow one photograph of 2015 (CC0) from the south-southwest. The entrance side in the east follows photographs of official visits in 2026 (United States Government, public domain): bands of gray glass with dark strips between polished pale red panels, an open ground floor behind square piers, a canopy on concrete columns and a wide concrete stair.',
    'No photograph shows the whole entrance side. Which wall has two bands over an open ground floor and which has three bands, the place of the entrance in the fold of the outline, and the size of the canopy, columns and stair are estimates. The north end has no photograph.',
    'Plant, dishes, louvres and the windows of the west side are estimates. The model shows the buildings and says nothing about the diplomatic mission.',
    'The buildings stand on a slope that falls about 10 m from the terrace to the south end. On the flat ground of the review pictures the northern and the western block therefore hang in the air; in the viewer the site grade "Embassy of the United States, Caracas, terrace and slope round the three buildings" gives the ground its form.',
  ],
};
