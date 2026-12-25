/** Whole native Columbia church compound; original Gothic exterior and bounded modern wing. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import {
  beam,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const p = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url))),
  frame = JSON.parse(fs.readFileSync(new URL('../map-frame.json', import.meta.url))),
  { floorY: F, axisU: U, axisV: V, architecturalSections: A } = p.parameters,
  TAU = Math.PI * 2;
const C = {
  brick: rgb('915e4d'),
  wing: rgb('9c6f5d'),
  stone: rgb('ddd8c7'),
  roof: rgb('71807b'),
  glass: rgb('657e79'),
  door: rgb('756244'),
  metal: rgb('738471'),
  dark: rgb('48534e'),
  eave: rgb('3b3a38'),
  gold: rgb('b8974f'),
};
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94, metallic: 0 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.3,
    metallic: 0.07,
    alphaMode: 'OPAQUE',
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.12 },
};
export const nativeEvidence = [],
  recessEvidence = [],
  roofEvidence = [],
  partEvidence = [],
  spireEvidence = [];
const sub = (a, b) => a.map((v, i) => v - b[i]),
  dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  mean = (q) => q[0].map((_, i) => q.reduce((s, v) => s + v[i], 0) / q.length),
  clamp = (x) => Math.max(0, Math.min(1, x));
export const toWorld = (q) => [U[0] * q[0] + V[0] * q[2], q[1] + F, U[1] * q[0] + V[1] * q[2]],
  direction = (q) => [U[0] * q[0] + V[0] * q[2], q[1], U[1] * q[0] + V[1] * q[2]];
const R = frame.geometry.outline
  .slice(0, -1)
  .map(([x, z]) => [x * U[0] + z * U[1], x * V[0] + z * V[1]]);
function T(o, k, q, n, col = C[k] ?? C.stone) {
  q = q.map((v) => toWorld(v).map(Math.fround));
  const cr = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  if (Math.hypot(...cr) < 1e-9) return;
  if (n && dot(cr, direction(n)) < 0) [q[1], q[2]] = [q[2], q[1]];
  o.addTriangle(
    k,
    'palette:#ffffff',
    q,
    normalFor(...q),
    q.map((v) => [v[0] + v[2], v[1]]),
    col,
  );
}
function Q(o, k, q, n, col) {
  T(o, k, q.slice(0, 3), n, col);
  T(o, k, [q[0], q[2], q[3]], n, col);
}
function B(o, k, a, b, w, d, col = C[k]) {
  beam(o, k, toWorld(a), toWorld(b), w, d, col);
}
const area = (r) =>
  r.reduce((s, a, i) => {
    const b = r[(i + 1) % r.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);
function triangles(r) {
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
    ids = r.map((_, i) => i),
    out = [];
  if (area(r) < 0) ids.reverse();
  while (ids.length > 3) {
    let found = false;
    for (let j = 0; j < ids.length; j++) {
      const a = ids[(j + ids.length - 1) % ids.length],
        b = ids[j],
        c = ids[(j + 1) % ids.length];
      if (cr(r[a], r[b], r[c]) < 1e-8) continue;
      if (
        ids.some(
          (k) =>
            k !== a &&
            k !== b &&
            k !== c &&
            cr(r[a], r[b], r[k]) >= -1e-8 &&
            cr(r[b], r[c], r[k]) >= -1e-8 &&
            cr(r[c], r[a], r[k]) >= -1e-8,
        )
      )
        continue;
      out.push([a, b, c]);
      ids.splice(j, 1);
      found = true;
      break;
    }
    if (!found) throw Error('Invalid compound polygon');
  }
  if (Math.abs(cr(...ids.map((i) => r[i]))) > 1e-8) out.push(ids);
  return out;
}
function cap(o, k, r, y, up, col) {
  for (const ids of triangles(r))
    T(
      o,
      k,
      ids.map((i) => [r[i][0], typeof y === 'function' ? y(r[i]) : y, r[i][1]]),
      [0, up ? 1 : -1, 0],
      col,
    );
}
function solid(o, k, r, y0, y1, col, edgeColor) {
  const rr = area(r) > 0 ? r : r.slice().reverse();
  for (let i = 0; i < rr.length; i++) {
    const a = rr[i],
      b = rr[(i + 1) % rr.length];
    Q(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [b[1] - a[1], 0, a[0] - b[0]],
      edgeColor?.(a, b) ?? col,
    );
  }
  cap(o, k, r, y0, false, col);
  cap(o, k, r, y1, true, col);
}
const rect = (x, X, z, Z) => [
  [x, z],
  [X, z],
  [X, Z],
  [x, Z],
];
function box(o, k, x, X, y, Y, z, Z, col) {
  solid(o, k, rect(x, X, z, Z), y, Y, col);
}
function external(a, b) {
  return R.some((q, i) => {
    const r = R[(i + 1) % R.length],
      v = sub(r, q),
      L = Math.hypot(...v),
      test = (s) =>
        Math.abs(v[0] * (s[1] - q[1]) - v[1] * (s[0] - q[0])) / L < 1e-5 &&
        dot(sub(s, q), v) > -1e-5 &&
        dot(sub(s, r), v) < 1e-5;
    return test(a) && test(b);
  });
}
const fill = (h) => h.fill ?? (h.door ? C.door : h.louver ? C.dark : C.glass);
function curve(t) {
  return (
    Math.sqrt(Math.max(0, 1 - (1 - Math.min(t, 1 - t)) * (1 - Math.min(t, 1 - t)))) /
    Math.sqrt(0.75)
  );
}
/** A wall whose actual openings have closed recessed backs, returns and original simple tracery. */
function wall(o, a, b, y0, y1, holes, lod, k = 'brick', col = C[k]) {
  // Separate stacked opening rows before cutting horizontal spans, so upper masonry cannot
  // cover a lower doorway or window. Repeated windows within one row share the same band.
  const rows = [];
  for (const h of holes.slice().sort((a, b) => a.bottom - b.bottom)) {
    const top = h.bottom + h.height;
    if (h.bottom <= y0 || top >= y1) continue;
    if (rows.length && h.bottom <= rows.at(-1)[1]) rows.at(-1)[1] = Math.max(top, rows.at(-1)[1]);
    else rows.push([h.bottom, top]);
  }
  if (rows.length > 1) {
    const cuts = [y0, ...rows.slice(0, -1).map((r, i) => (r[1] + rows[i + 1][0]) / 2), y1];
    for (let i = 0; i < cuts.length - 1; i++)
      wall(
        o,
        a,
        b,
        cuts[i],
        cuts[i + 1],
        holes.filter((h) => h.bottom > cuts[i] && h.bottom + h.height < cuts[i + 1]),
        lod,
        k,
        col,
      );
    return;
  }
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz),
    u = [dx / L, 0, dz / L],
    n = [dz / L, 0, -dx / L],
    P = (t, y, d = 0) => [a[0] + u[0] * t + n[0] * d, y, a[1] + u[2] * t + n[2] * d];
  const list = holes
      .filter(
        (h) =>
          h.center - h.width / 2 > 0.02 &&
          h.center + h.width / 2 < L - 0.02 &&
          h.bottom > y0 + 0.02 &&
          h.bottom + h.height < y1 - 0.02,
      )
      .sort((a, b) => a.center - b.center),
    patch = (l, r, lo, hi) => {
      if (r - l > 0.00001 && hi - lo > 0.00001)
        Q(o, k, [P(l, lo), P(r, lo), P(r, hi), P(l, hi)], n, col);
    };
  if (lod < 2) {
    patch(0, L, y0, y1);
    for (const h of list)
      for (const [grow, out, k2, c] of lod === 0
        ? [[0.05, 0.03, 'glass', fill(h)]]
        : [
            [0.115, 0.03, 'stone', C.stone],
            [0, 0.05, 'glass', fill(h)],
          ]) {
        const w = h.width / 2 + grow,
          y = h.bottom - grow,
          Y = h.bottom + h.height + grow,
          m = (y + Y) / 2,
          c0 = h.center,
          ring =
            h.shape === 'rect'
              ? [[-w, y], [w, y], [w, Y], [-w, Y]]
              : h.shape === 'circle'
                ? Array.from({ length: lod === 0 ? 6 : 8 }, (_, i, n = lod === 0 ? 6 : 8) => [
                    w * Math.sin((i * TAU) / n),
                    m + w * Math.cos((i * TAU) / n),
                  ])
                : lod === 0
                  ? [[-w, y], [w, y], [w, Y - w], [0, Y], [-w, Y - w]]
                  : [[-w, y], [w, y], [w, Y - w * 1.36], [w * 0.62, Y - w * 0.42], [0, Y], [-w * 0.62, Y - w * 0.42], [-w, Y - w * 1.36]];
        for (let i = 1; i < ring.length - 1; i++)
          T(
            o,
            k2,
            [ring[0], ring[i], ring[i + 1]].map(([t, v]) => P(c0 + t, v, out)),
            n,
            c,
          );
      }
    return;
  }
  let left = 0;
  for (const h of list) {
    const l = h.center - h.width / 2,
      r = h.center + h.width / 2,
      N = h.shape === 'rect' ? 1 : lod === 3 ? 14 : h.width > 1.5 ? 6 : 4,
      rise = h.width * 0.68,
      shoulder = h.bottom + h.height - rise,
      ys = (t) =>
        h.shape === 'circle'
          ? [
              h.bottom +
                h.height / 2 -
                Math.sqrt(
                  Math.max(
                    0,
                    (h.width / 2) * (h.width / 2) - (t - 0.5) * h.width * ((t - 0.5) * h.width),
                  ),
                ),
              h.bottom +
                h.height / 2 +
                Math.sqrt(
                  Math.max(
                    0,
                    (h.width / 2) * (h.width / 2) - (t - 0.5) * h.width * ((t - 0.5) * h.width),
                  ),
                ),
            ]
          : [h.bottom, h.shape === 'rect' ? h.bottom + h.height : shoulder + rise * curve(t)];
    patch(left, l, y0, y1);
    left = r;
    const top = [],
      bottom = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        x = l + h.width * t,
        [lo, hi] = ys(t);
      top.push([x, hi]);
      bottom.push([x, lo]);
    }
    for (let i = 0; i < N; i++) {
      const a = top[i],
        b = top[i + 1],
        c = bottom[i],
        d = bottom[i + 1];
      Q(o, k, [P(c[0], y0), P(d[0], y0), P(d[0], d[1]), P(c[0], c[1])], n, col);
      Q(o, k, [P(a[0], a[1]), P(b[0], b[1]), P(b[0], y1), P(a[0], y1)], n, col);
    }
    const polygon = [...bottom, ...top.slice().reverse()].filter(
      (q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 1e-7,
    );
    if (Math.hypot(...sub(polygon[0], polygon.at(-1))) < 1e-7) polygon.pop();
    const centre = mean(polygon),
      depth = h.depth ?? A.windowDepth;
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i],
        b = polygon[(i + 1) % polygon.length],
        v = [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], -depth), P(a[0], a[1], -depth)];
      Q(o, 'stone', v, sub(P(centre[0], centre[1]), mean([v[0], v[1]])), C.stone);
      T(
        o,
        'glass',
        [P(centre[0], centre[1], -depth), P(a[0], a[1], -depth), P(b[0], b[1], -depth)],
        n,
        fill(h),
      );
      const radial = (q) => [
          q[0] + Math.sign(q[0] - centre[0]) * 0.115,
          q[1] + Math.sign(q[1] - centre[1]) * 0.115,
        ],
        aa = radial(a),
        bb = radial(b);
      Q(
        o,
        'stone',
        [
          P(a[0], a[1], 0.035),
          P(b[0], b[1], 0.035),
          P(bb[0], bb[1], 0.035),
          P(aa[0], aa[1], 0.035),
        ],
        n,
        C.stone,
      );
    }
    if (lod > 1 && !h.louver && !h.fill) {
      if (h.shape === 'circle') {
        const count = lod === 2 ? 8 : 12;
        for (let i = 0; i < count; i++) {
          const a = (i * TAU) / count;
          B(
            o,
            'stone',
            P(centre[0] + 0.22 * Math.cos(a), centre[1] + 0.22 * Math.sin(a), -0.17),
            P(
              centre[0] + h.width * 0.47 * Math.cos(a),
              centre[1] + h.width * 0.47 * Math.sin(a),
              -0.17,
            ),
            0.055,
            0.07,
            C.stone,
          );
        }
      } else {
        const count = h.width > 2.2 ? 2 : h.width > 0.8 ? 1 : 0;
        for (let i = 1; i <= count; i++) {
          const t = l + (h.width * i) / (count + 1),
            top = h.shape === 'rect' ? h.bottom + h.height - 0.06 : shoulder + 0.08;
          B(
            o,
            h.door ? 'metal' : 'stone',
            P(t, h.bottom + 0.03, -0.17),
            P(t, top, -0.17),
            h.door ? 0.045 : 0.07,
            0.07,
            h.door ? C.door : C.stone,
          );
        }
        // Each light ends in a small pointed head.
        if (!h.door && h.shape !== 'rect' && count > 0) {
          const half = h.width / (2 * (count + 1));
          for (let i = 0; i <= count; i++)
            for (const s of [-1, 1])
              B(
                o,
                'stone',
                P(l + half * (2 * i + 1 + s * 0.94), shoulder - half * 0.2, -0.17),
                P(l + half * (2 * i + 1), shoulder + half * 0.85, -0.17),
                0.06,
                0.07,
                C.stone,
              );
        }
        if (lod === 3)
          for (let j = 1; j <= 2; j++)
            B(
              o,
              'metal',
              P(l + 0.07, h.bottom + (h.height * j) / 3, -0.18),
              P(r - 0.07, h.bottom + (h.height * j) / 3, -0.18),
              0.027,
              0.035,
              h.door ? C.door : C.dark,
            );
      }
    }
    if (h.louver) {
      const count = [0, 4, 10, 18][lod];
      for (let i = 0; i < count; i++) {
        const y = h.bottom + 0.16 + ((h.height - 0.35) * i) / count,
          t = clamp((y + 0.12 - shoulder) / rise);
        let a = 0,
          b = 0.5;
        for (let j = 0; j < 12; j++) {
          const m = (a + b) / 2;
          if (curve(m) < t) a = m;
          else b = m;
        }
        const hw = h.width * (0.5 - (a + b) / 2) - 0.08;
        if (hw > 0.05) {
          const width = 0.15;
          Q(
            o,
            'metal',
            [
              P(h.center - hw, y, -0.13),
              P(h.center + hw, y, -0.13),
              P(h.center + hw, y + width, -0.25),
              P(h.center - hw, y + width, -0.25),
            ],
            [n[0] * 0.5, 0.6, n[2] * 0.5],
            C.dark,
          );
          if (lod > 1)
            Q(
              o,
              'metal',
              [
                P(h.center - hw, y, -0.13),
                P(h.center + hw, y, -0.13),
                P(h.center + hw, y - 0.035, -0.13),
                P(h.center - hw, y - 0.035, -0.13),
              ],
              n,
              C.dark,
            );
        }
      }
    }
    recessEvidence.push({
      label: h.label ?? 'original-estimated-window',
      normal: n,
      front: P(centre[0], centre[1]),
      probe: P(
        h.center + h.width * 0.19,
        h.shape === 'circle' ? centre[1] + h.height * 0.13 : h.bottom + h.height * 0.29,
      ),
      depth,
      door: !!h.door,
      louver: !!h.louver,
      shape: h.shape ?? 'pointed',
    });
  }
  patch(left, L, y0, y1);
}
/** Walls around a plan; `holesFor` names the openings of an outer edge, `skip` the edges drawn elsewhere. */
function polyWalls(o, r, y0, y1, lod, { holesFor, skip, col = C.brick } = {}) {
  const rr = area(r) > 0 ? r : r.slice().reverse();
  for (let i = 0; i < rr.length; i++) {
    const a = rr[i],
      b = rr[(i + 1) % rr.length];
    if (skip?.(a, b)) continue;
    wall(o, a, b, y0, y1, holesFor?.(a, b, Math.hypot(...sub(b, a))) ?? [], lod, 'brick', col);
  }
}
/** A plate drawn in (t, y) on a wall, pushed out along the normal of the wall from d0 to d1. */
function prism(o, k, r, place, d0, d1, col, { back = true } = {}) {
  const rr = area(r) > 0 ? r : r.slice().reverse(),
    o0 = place(0, 0, 0),
    T3 = sub(place(1, 0, 0), o0),
    N3 = sub(place(0, 0, 1), o0);
  for (const ids of triangles(rr)) {
    T(
      o,
      k,
      ids.map((i) => place(rr[i][0], rr[i][1], d1)),
      N3,
      col,
    );
    if (back)
      T(
        o,
        k,
        ids.map((i) => place(rr[i][0], rr[i][1], d0)),
        N3.map((v) => -v),
        col,
      );
  }
  for (let i = 0; i < rr.length; i++) {
    const a = rr[i],
      b = rr[(i + 1) % rr.length],
      dt = b[0] - a[0],
      dy = b[1] - a[1];
    Q(
      o,
      k,
      [place(a[0], a[1], d0), place(b[0], b[1], d0), place(b[0], b[1], d1), place(a[0], a[1], d1)],
      [T3[0] * dy, -dt, T3[2] * dy],
      col,
    );
  }
}
function clip(r, axis, value, less) {
  const out = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      inside = (q) => (less ? q[axis] <= value + 1e-9 : q[axis] >= value - 1e-9),
      A = inside(a),
      B = inside(b);
    if (A) out.push(a);
    if (A !== B) {
      const t = (value - a[axis]) / (b[axis] - a[axis]);
      out.push(a.map((v, j) => v + (b[j] - v) * t));
    }
  }
  return out;
}
function gable(o, x, X, z, Z, eave, ridge, axis = 'x', col = C.brick) {
  const P = axis === 'x' ? (q) => q : (q) => [q[2], q[1], q[0]],
    a = axis === 'x' ? x : z,
    b = axis === 'x' ? X : Z,
    c = axis === 'x' ? z : x,
    d = axis === 'x' ? Z : X,
    m = (c + d) / 2;
  for (const sign of [-1, 1]) {
    const side = sign < 0 ? c : d;
    Q(
      o,
      'roof',
      [
        [a, eave, side],
        [b, eave, side],
        [b, ridge, m],
        [a, ridge, m],
      ].map(P),
      axis === 'x' ? [0, 0.5, sign] : [sign, 0.5, 0],
    );
  }
  for (const [u, sign] of [
    [a, -1],
    [b, 1],
  ])
    T(
      o,
      'brick',
      [
        [u, eave, c],
        [u, eave, d],
        [u, ridge, m],
      ].map(P),
      axis === 'x' ? [sign, 0, 0] : [0, 0, sign],
      col,
    );
  Q(
    o,
    'roof',
    [
      [a, eave, c],
      [b, eave, c],
      [b, eave, d],
      [a, eave, d],
    ].map(P),
    [0, -1, 0],
  );
  roofEvidence.push({ type: 'gable', axis, x0: x, x1: X, z0: z, z1: Z, eave, ridge });
}
function loft(o, k, c, profile, N, col) {
  for (let j = 0; j < profile.length - 1; j++)
    for (let i = 0; i < N; i++) {
      const [y, r] = profile[j],
        [Y, R] = profile[j + 1],
        a = (i * TAU) / N + Math.PI / 8,
        b = ((i + 1) * TAU) / N + Math.PI / 8,
        P = (a, y, r) => [c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)];
      Q(
        o,
        k,
        [P(a, y, r), P(b, y, r), P(b, Y, R), P(a, Y, R)],
        [Math.cos((a + b) / 2), (r - R) / (Y - y || 1), Math.sin((a + b) / 2)],
        col,
      );
    }
  for (const [j, up] of [
    [0, -1],
    [profile.length - 1, 1],
  ]) {
    const [y, r] = profile[j];
    for (let i = 0; i < N; i++)
      T(
        o,
        k,
        [
          [c[0], y, c[1]],
          [
            c[0] + r * Math.cos((i * TAU) / N + Math.PI / 8),
            y,
            c[1] + r * Math.sin((i * TAU) / N + Math.PI / 8),
          ],
          [
            c[0] + r * Math.cos(((i + 1) * TAU) / N + Math.PI / 8),
            y,
            c[1] + r * Math.sin(((i + 1) * TAU) / N + Math.PI / 8),
          ],
        ],
        [0, up, 0],
        col,
      );
  }
}
function pinnacle(o, c, y, h, lod) {
  loft(
    o,
    'stone',
    c,
    [
      [y, 0.28],
      [y + 0.35, 0.28],
      [y + h - 0.3, 0.07],
      [y + h, 0.015],
    ],
    lod === 0 ? 4 : 8,
    C.stone,
  );
  if (lod > 1)
    for (let j = 0; j < (lod === 2 ? 2 : 4); j++)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2,
          r = 0.22 * (1 - j / 5),
          cy = y + 0.8 + (j * (h - 1.2)) / (lod === 2 ? 2 : 4);
        loft(
          o,
          'stone',
          [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)],
          [
            [cy, 0.085],
            [cy + 0.18, 0.015],
          ],
          4,
          C.stone,
        );
      }
}
function body(o, lod) {
  // The ground falls about two meters to the northwest wing, so the walls go down that far, each in
  // the brick of the wall above it: corners 18 to 36 belong to the wing and its connector.
  solid(o, 'brick', R, A.foundationBottom, 0, C.brick, (a, b) => {
    const i = Math.min(R.indexOf(a), R.indexOf(b)),
      j = Math.max(R.indexOf(a), R.indexOf(b));
    return i >= 18 && j <= 36 ? C.wing : C.brick;
  });
  nativeEvidence.push(...R.map((q) => [q[0], A.foundationBottom, q[1]]));
  const z = A.naveCenterZ,
    h = A.naveHalfWidth,
    W = R[6][0],
    TX = A.transeptEastX,
    tz = R[38][1],
    TZ = R[8][1],
    tc = (W + TX) / 2,
    bays = [10.43, 13.98, 17.53, 21.08, 24.62],
    corner = [R[18][0], R[36][1]],
    same = (a, b, c, d) =>
      [
        [a, b],
        [b, a],
      ].some(([p, q]) => Math.hypot(...sub(p, c)) < 1e-6 && Math.hypot(...sub(q, d)) < 1e-6),
    northEnd = [
      [W, tz],
      [TX, tz],
    ],
    southEnd = [
      [W, TZ],
      [TX, TZ],
    ],
    main = [
      northEnd[0],
      northEnd[1],
      R[37],
      corner,
      R[18],
      R[17],
      R[16],
      R[15],
      R[14],
      R[13],
      [TX, R[13][1]],
      southEnd[1],
      southEnd[0],
    ],
    ambulatory = [...R.slice(0, 6), [W, R[5][1]], [W, tz]],
    porch = [southEnd[1], [TX, R[13][1]], R[13], R[12], R[11], R[10], R[9], R[8]];

  // Aisles. The two gable ends of the transept and the front stand higher and are drawn below.
  polyWalls(o, main, 0, A.aisleEave, lod, {
    skip: (a, b) =>
      same(a, b, ...northEnd) ||
      same(a, b, ...southEnd) ||
      same(a, b, R[14], R[15]) ||
      same(a, b, R[18], corner) ||
      [15, 16, 17].some((j) => same(a, b, R[j], R[j + 1])),
    holesFor: (a, b, L) => {
      const south = same(a, b, R[13], R[14]);
      if (!south && !same(a, b, R[37], corner)) return [];
      return bays
        .filter((x) => x > (south ? R[13][0] + 1.5 : 0) && (south || x < R[36][0] - 1.5))
        .filter((_, i) => lod > 0 || i % 2 === 1)
        .map((x) => ({
          center: ((x - a[0]) / (b[0] - a[0])) * L,
          width: 1.75,
          bottom: 2.2,
          height: 5.1,
          label: 'aisle-window',
        }));
    },
  });
  partEvidence.push({ name: 'aisles', outline: main, top: A.aisleEave });
  const cuts = [-100, z - 10.6, z - h, z + h, z + 10.6, 100],
    height = (q) =>
      A.aisleEave +
      (A.aisleHigh - A.aisleEave) * clamp((10.6 - Math.abs(q[1] - z)) / (10.6 - h)),
    onMain = (a, b) =>
      main.some((q, i) => {
        const v = sub(main[(i + 1) % main.length], q),
          L = Math.hypot(...v);
        return [a, b].every(
          (s) => Math.abs(v[0] * (s[1] - q[1]) - v[1] * (s[0] - q[0])) / L < 1e-5,
        );
      });
  for (let i = 0; i < cuts.length - 1; i++) {
    const r = clip(clip(main, 1, cuts[i], false), 1, cuts[i + 1], true);
    if (r.length < 3) continue;
    cap(o, 'roof', r, (q) => height(q) + 0.045, true, C.roof);
    // The wall closes the end of the sloping aisle roof; the tower has its own faces.
    const edges = area(r) > 0 ? r : r.slice().reverse();
    for (let j = 0; j < edges.length; j++) {
      const a = edges[j],
        b = edges[(j + 1) % edges.length];
      if (
        !onMain(a, b) ||
        // The front screens close these two ends.
        (Math.abs(a[0] - b[0]) < 0.05 && a[0] > corner[0] - 0.05) ||
        [a, b].every((q) => Math.abs(q[1] - A.towerCenterZ) < A.towerHalfWidth + 0.05)
      )
        continue;
      Q(
        o,
        'brick',
        [
          [a[0], A.aisleEave, a[1]],
          [b[0], A.aisleEave, b[1]],
          [b[0], height(b) + 0.045, b[1]],
          [a[0], height(a) + 0.045, a[1]],
        ],
        [b[1] - a[1], 0, a[0] - b[0]],
        C.brick,
      );
    }
  }

  // Low rooms around the apse, the blocks between them and the transept, the porch and the flue.
  polyWalls(o, ambulatory, 0, A.ambulatoryEave, lod, {
    skip: (a, b) => same(a, b, ambulatory[6], ambulatory[7]),
    holesFor: (_a, _b, L) =>
      lod === 0 || L < 2.4
        ? []
        : (L > 4 ? [0.3, 0.7] : [0.5]).map((t) => ({
            center: L * t,
            width: 0.8,
            bottom: 1.35,
            height: 2.1,
            label: 'ambulatory-lancet',
          })),
  });
  cap(o, 'roof', ambulatory, A.ambulatoryEave, true, C.roof);
  polyWalls(o, porch, 0, A.porchEave, lod, {
    skip: (a, b) => same(a, b, porch[7], porch[0]) || same(a, b, porch[0], porch[1]),
    // Openings of the covered way that starts here.
    holesFor: (_a, _b, L) =>
      lod > 0 && L > 3
        ? [{ center: L / 2, width: 1.9, bottom: 0.03, height: 3, depth: 0.45, fill: C.eave, label: 'covered-way' }]
        : [],
  });
  cap(o, 'roof', porch, A.porchEave, true, C.roof);
  partEvidence.push(
    { name: 'ambulatory', outline: ambulatory, top: A.ambulatoryEave },
    { name: 'porch', outline: porch, top: A.porchEave },
  );
  for (const [a, b] of [
    [10.9, z - h],
    [z + h, 30.2],
  ]) {
    if (lod === 0) continue;
    box(o, 'brick', W - 0.9, W + 0.05, A.ambulatoryEave - 0.1, A.sideBlockTop, a, b, C.brick);
    box(o, 'metal', W - 1, W, A.sideBlockTop, A.sideBlockTop + 0.18, a - 0.1, b + 0.1, C.eave);
  }
  box(o, 'brick', -4.1, -3.1, A.sideBlockTop - 0.1, A.chimneyTop - 0.5, 25.75, 26.7, C.brick);
  if (lod > 0) box(o, 'brick', -4.2, -3, A.chimneyTop - 0.7, A.chimneyTop, 25.65, 26.8, C.brick);

  // Nave with its clerestory.
  const upper = rect(A.naveStartX, A.naveEndX, z - h, z + h);
  for (let i = 0; i < 4; i++) {
    const a = upper[i],
      b = upper[(i + 1) % 4];
    wall(
      o,
      a,
      b,
      A.ambulatoryEave - 0.2,
      A.naveEave,
      i === 0 || i === 2
        ? bays
            .filter((_, j) => lod > 0 || j % 2 === 1)
            .map((x) => ({
              center: Math.abs(x - a[0]),
              width: 1.15,
              bottom: 10.75,
              height: 2.35,
              label: 'five-bay-clerestory',
            }))
        : [],
      lod,
    );
  }
  gable(o, A.naveStartX, A.naveEndX, z - h, z + h, A.naveEave, A.naveRidge);

  // Transept: gabled ends with a rose over three lancets, and a raised parapet.
  for (const [a, b, sign] of [
    [southEnd[1], southEnd[0], 1],
    [northEnd[0], northEnd[1], -1],
  ]) {
    const L = Math.hypot(...sub(b, a)),
      place = (t, y, d) => [tc - sign * t, y, a[1] + sign * d],
      holes = [
        {
          center: L / 2,
          width: A.roseRadius * 2,
          bottom: 12 - A.roseRadius,
          height: A.roseRadius * 2,
          shape: 'circle',
          label: 'transept-rose',
        },
        ...(lod === 0 ? [0] : [-2.1, 0, 2.1]).map((t) => ({
          center: L / 2 + t,
          width: 1.15,
          bottom: 2.1,
          height: 6.3,
          label: 'transept-lancet',
        })),
      ];
    wall(o, a, b, 0, A.transeptEave, holes, lod);
    const half = (TX - W) / 2,
      rake = [
        [-half, A.transeptEave - 0.02],
        [half, A.transeptEave - 0.02],
        [half, A.transeptEave + 0.65],
        [0, A.transeptRidge + 0.75],
        [-half, A.transeptEave + 0.65],
      ];
    // Under the eaves the parapet stands behind the wall, so that the rose keeps its depth.
    if (lod > 0) prism(o, 'brick', rake, place, -0.4, 0.04, C.brick);
    for (const s of lod > 0 ? [-1, 1] : [])
      B(
        o,
        'stone',
        place(s * (half + 0.05), rake[2][1], -0.18),
        place(0, rake[3][1], -0.18),
        0.62,
        0.16,
        C.stone,
      );
    if (lod > 1) {
      for (const s of [-1, 1])
        B(o, 'stone', place(s * half, A.transeptEave - 0.35, 0.06), place(0, A.transeptRidge - 0.3, 0.06), 0.14, 0.12, C.stone);
      prism(
        o,
        'glass',
        [
          [-0.28, 14.75],
          [0.28, 14.75],
          [0.28, 15.7],
          [0, 16],
          [-0.28, 15.7],
        ],
        place,
        0,
        0.07,
        C.stone,
      );
    }
    if (lod > 0)
      for (const s of [-1, 1]) {
        if (lod > 1) buttress(o, place, s * (half - 0.45), 0.42, 0.62, 5.4, A.foundationBottom, 0.7);
        buttress(o, place, s * (half - 0.45), 0.4, 0.34, 11.2, lod > 1 ? 5 : A.foundationBottom, 0.5);
      }
  }
  for (const [a, b] of [
    [
      [TX, tz],
      [TX, TZ],
    ],
    [
      [W, TZ],
      [W, tz],
    ],
  ])
    wall(o, a, b, A.ambulatoryEave - 0.2, A.transeptEave, [], lod);
  gable(o, W, TX, tz, TZ, A.transeptEave, A.transeptRidge, 'z');

  // Apse: half an octagon and more, with tall lancets over the low rooms.
  const N = [4, 5, 7, 7][lod],
    arc = Array.from({ length: N + 1 }, (_, i) => [
      A.apseCenterX - A.apseDepth * Math.sin((i * Math.PI) / N),
      z + h * Math.cos((i * Math.PI) / N),
    ]);
  for (let i = 0; i < N; i++) {
    const a = arc[i],
      b = arc[i + 1],
      L = Math.hypot(...sub(b, a));
    wall(
      o,
      a,
      b,
      A.ambulatoryEave - 0.2,
      A.naveEave,
      lod > 0 && i > 0 && i < N - 1
        ? [{ center: L / 2, width: 1.25, bottom: 5.9, height: 5.4, label: 'apse-lancet' }]
        : [],
      lod,
    );
    const out = [(a[0] + b[0]) / 2 - A.apseCenterX, 0.6, (a[1] + b[1]) / 2 - z];
    T(
      o,
      'roof',
      [
        [a[0], A.naveEave, a[1]],
        [b[0], A.naveEave, b[1]],
        [A.apseCenterX, A.apseCrown, z],
      ],
      out,
      C.roof,
    );
    if (lod > 0)
      B(
        o,
        'metal',
        [a[0], A.naveEave, a[1]],
        [b[0], A.naveEave, b[1]],
        0.3,
        0.2,
        C.eave,
      );
  }
  cap(o, 'brick', arc, A.naveEave - 0.03, true, C.brick);

  facade(o, lod, corner);
  wing(o, lod, corner);
  if (lod === 0) return;

  // Dark eaves of nave and aisles.
  for (const s of [-1, 1])
    B(
      o,
      'metal',
      [A.naveStartX, A.naveEave, z + s * (h + 0.1)],
      [A.naveEndX, A.naveEave, z + s * (h + 0.1)],
      0.32,
      0.2,
      C.eave,
    );
  for (const [x0, x1, v, s] of [
    [R[13][0], R[14][0] - 0.95, R[14][1], 1],
    [TX, corner[0] - 0.95, R[37][1], -1],
  ]) {
    const y = height([0, v]);
    B(o, 'metal', [x0, y, v + s * 0.1], [x1, y, v + s * 0.1], 0.34, 0.22, C.eave);
    B(o, 'stone', [x0, A.plinthTop, v + s * 0.03], [x1, A.plinthTop, v + s * 0.03], 0.14, 0.12, C.stone);
    if (lod < 2) continue;
    const place = (t, yy, d) => [t, yy, v + s * d];
    for (const x of [12.2, 15.75, 19.3, 22.85]) {
      if (s < 0 && x > R[36][0] - 0.6) continue;
      buttress(o, place, x, 0.42, 0.85, 4.9, A.foundationBottom, 0.75);
      buttress(o, place, x, 0.36, 0.42, 6.9, 4.8, 0.5);
    }
  }
  if (lod < 3) return;
  // Corbel tables: small round arches under the eaves.
  const table = (x0, x1, y, v, s) => {
    const n = Math.round((x1 - x0) / 0.62),
      w = (x1 - x0) / n,
      r = w / 2 - 0.05;
    for (let i = 0; i < n; i++) {
      const cx = x0 + (i + 0.5) * w;
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 4,
          b = ((j + 1) * Math.PI) / 4;
        B(
          o,
          'brick',
          [cx + r * Math.cos(a), y + r * Math.sin(a), v + s * 0.05],
          [cx + r * Math.cos(b), y + r * Math.sin(b), v + s * 0.05],
          0.09,
          0.12,
          C.brick,
        );
      }
    }
  };
  for (const s of [-1, 1]) table(TX + 0.1, 22.6, A.naveEave - 0.62, z + s * h, s);
  table(R[13][0] + 0.1, R[14][0] - 1.1, 7.55, R[14][1], 1);
  table(TX + 0.1, R[36][0] - 0.1, 7.55, R[37][1], -1);
}
/** A buttress on a wall: brick up to `top`, closed by a sloping stone cap. `t` is its middle. */
function buttress(o, place, t, half, depth, top, foot, rise) {
  prism(
    o,
    'brick',
    [
      [t - half, foot],
      [t + half, foot],
      [t + half, top],
      [t - half, top],
    ],
    place,
    -0.05,
    depth,
    C.brick,
    { back: false },
  );
  const e = 0.05,
    P = (s, y, d) => place(t + s * (half + e), y, d),
    n = sub(place(0, 0, 1), place(0, 0, 0)),
    u = sub(place(1, 0, 0), place(0, 0, 0));
  Q(o, 'stone', [P(-1, top - 0.12, depth + e), P(1, top - 0.12, depth + e), P(1, top + 0.08, depth + e), P(-1, top + 0.08, depth + e)], n, C.stone);
  Q(o, 'stone', [P(-1, top + 0.08, depth + e), P(1, top + 0.08, depth + e), P(1, top + rise, 0), P(-1, top + rise, 0)], [n[0], 0.8, n[2]], C.stone);
  Q(o, 'stone', [P(-1, top - 0.12, 0), P(1, top - 0.12, 0), P(1, top - 0.12, depth + e), P(-1, top - 0.12, depth + e)], [0, -1, 0], C.stone);
  for (const s of [-1, 1])
    Q(
      o,
      'stone',
      [P(s, top - 0.12, 0), P(s, top - 0.12, depth + e), P(s, top + 0.08, depth + e), P(s, top + rise, 0)],
      u.map((v) => v * s),
      C.stone,
    );
}
/** Small stone gable that closes the front of a pier. */
function gablet(o, place, t, half, depth, y, rise) {
  prism(
    o,
    'stone',
    [
      [t - half - 0.06, y - 0.12],
      [t + half + 0.06, y - 0.12],
      [t + half + 0.06, y + 0.06],
      [t, y + rise],
      [t - half - 0.06, y + 0.06],
    ],
    place,
    -0.05,
    depth + 0.06,
    C.stone,
    { back: false },
  );
}
/** The two ends of the aisles beside the tower: raking screen walls between tower and corner turrets. */
function facade(o, lod, corner) {
  const z = A.naveCenterZ,
    h = A.towerHalfWidth,
    rake = (t) => A.facadeRakeInner - A.facadeRakeSlope * (t - 3.5);
  for (const [s, x, end] of [
    [1, R[14][0], R[14][1] - z],
    [-1, corner[0], z - corner[1]],
  ]) {
    const place = (t, y, d) => [x + d, y, z + s * t],
      a = [x, z + s * end],
      b = [x, z + s * h],
      tm = 6.2,
      holes = [
        { t: tm, width: 1.65, bottom: 6.05, height: 3.05, label: 'front-aisle-window' },
        ...(lod > 0 ? (s > 0 ? [4.55, 6.3, 8.3] : [4.55, 6.3]) : []).map((t) => ({
          t,
          width: 0.62,
          bottom: 1.6,
          height: 2.3,
          label: 'front-low-lancet',
        })),
      ].map((q) => ({ ...q, center: s > 0 ? q.t - h : end - q.t }));
    if (s > 0) wall(o, b, a, 0, A.facadeString, holes, lod);
    else wall(o, a, b, 0, A.facadeString, holes, lod);
    // Over the aisle roof the screen has a back; behind the window it stays clear of the glass.
    if (lod > 0) prism(
      o,
      'brick',
      [
        [h - 0.05, 7.4],
        [end, 7.4],
        [end, A.facadeString],
        [h - 0.05, A.facadeString],
      ],
      place,
      -0.55,
      -0.36,
      C.brick,
      { back: true },
    );
    prism(
      o,
      'brick',
      [
        [h - 0.05, A.facadeString - 0.02],
        [end, A.facadeString - 0.02],
        [end, rake(end)],
        [h - 0.05, rake(h - 0.05)],
      ],
      place,
      -0.55,
      0,
      C.brick,
    );
    B(o, 'stone', place(h, rake(h) + 0.06, -0.26), place(end - 0.6, rake(end - 0.6) + 0.06, -0.26), 0.72, 0.18, C.stone);
    if (lod > 0) B(o, 'stone', place(h, A.facadeString, 0.05), place(end - 1, A.facadeString, 0.05), 0.2, 0.18, C.stone);
    if (lod > 0)
      B(o, 'stone', place(h, A.plinthTop, 0.03), place(end, A.plinthTop, 0.03), 0.14, 0.12, C.stone);
    if (lod > 1) {
      B(o, 'stone', place(h, rake(h) - 0.95, 0.03), place(end - 0.9, rake(end - 0.9) - 0.95, 0.03), 0.12, 0.12, C.stone);
      for (let i = 0; i < 3; i++) {
        const c = 4.95 + i * 1.12,
          M = lod === 2 ? 4 : 8,
          at = (k) => {
            const q = (k * Math.PI) / M;
            return place(c - 0.42 * Math.cos(q), 11.45 + 0.75 * Math.sin(q), 0.05);
          };
        for (let k = 0; k < M; k++) B(o, 'stone', at(k), at(k + 1), 0.12, 0.13, C.stone);
      }
    }
    // Corner turret: stepped pier, eight-sided shaft and stone spirelet.
    const c = [x - 0.5, z + s * (end - 0.5)];
    box(o, 'brick', c[0] - 0.56, c[0] + 0.56, 0, 10.7, c[1] - 0.56, c[1] + 0.56, C.brick);
    if (lod > 0) {
      const front = (t, y, d) => [x + 0.06 + d, y, c[1] + t],
        side = (t, y, d) => [c[0] + t, y, z + s * (end + 0.06 + d)];
      for (const p of [front, side]) {
        buttress(o, p, 0, 0.5, 0.55, 5.6, A.foundationBottom, 0.6);
        if (lod < 2) continue;
        buttress(o, p, 0, 0.46, 0.2, 10.1, 5.4, 0.35);
        gablet(o, p, 0, 0.46, 0.1, 10.7, 0.62);
      }
    }
    const n = lod === 0 ? 4 : 8;
    loft(o, 'brick', c, [[10.6, 0.6], [13.15, 0.6]], n, C.brick);
    if (lod < 2) loft(o, 'stone', c, [[13.15, 0.66], [13.55, 0.62], [A.turretTop, 0.03]].slice(lod === 0 ? 1 : 0), n, C.stone);
    else {
      loft(o, 'stone', c, [[13.15, 0.7], [13.45, 0.7], [13.55, 0.56], [13.95, 0.52], [15.35, 0.12]], n, C.stone);
      loft(o, 'stone', c, [[15.35, 0.2], [15.55, 0.2], [A.turretTop, 0.03]], 4, C.stone);
    }
    if (lod > 1) loft(o, 'stone', c, [[12.2, 0.66], [12.35, 0.66]], n, C.stone);
  }
}
/** The brick wing of 1967: gabled roofs over one storey, as the laser survey shows them. */
function wing(o, lod, corner) {
  const xe = R[25][0],
    north = R[25][1],
    outline = [
      R[25],
      R[24],
      R[23],
      R[22],
      [xe, R[22][1]],
      [xe, 7.5],
      [R[18][0], 7.5],
      corner,
      R[36],
      R[35],
      R[34],
      R[33],
      R[32],
      R[31],
      R[30],
      R[29],
      R[28],
      R[27],
      R[26],
    ],
    E = A.northWingEave;
  polyWalls(o, outline, 0, E, lod, {
    col: C.wing,
    skip: (a, b) => [a, b].every((q) => Math.abs(q[1] - corner[1]) < 0.05),
    holesFor: (_a, _b, L) => {
      if (L < 3.2 || lod === 0) return [];
      const count = Math.max(1, Math.floor(L / 4));
      return Array.from({ length: count }, (_, j) => ({
        center: (L * (j + 0.5)) / count,
        width: 1.3,
        bottom: 1.2,
        height: 1.9,
        shape: 'rect',
        label: 'wing-window',
      }));
    },
  });
  cap(o, 'roof', outline, E, true, C.roof);
  // A strip of the wing stands half a meter outside the mapped corner; it needs its own foot.
  box(o, 'brick', R[19][0], xe - 0.004, A.foundationBottom, 0, R[19][1] - 0.1, 7.496, C.wing);
  partEvidence.push({ name: 'north-wing', outline, top: E });
  for (const [x, X, v, V, ridge, axis] of [
    [R[26][0], -21.4, north, R[27][1], A.northWingRidge, 'z'],
    [-25.4, -6.4, north, R[27][1], A.northWingCrossRidge, 'x'],
    [-9.8, R[28][0], north, R[28][1], A.northWingRidge, 'z'],
    [-5.9, 22.5, north, R[29][1], A.northWingEastCrossRidge, 'x'],
    [R[36][0], xe, north, 7.5, A.northWingRidge + 0.05, 'z'],
    [22.9, R[23][0], R[23][1], R[22][1], A.northWingRidge - 0.05, 'x'],
  ]) {
    gable(o, x, X, v, V, E, ridge, axis, C.wing);
    if (lod < 2) continue;
    // Stone coping on the gables that face out.
    const m = axis === 'z' ? (x + X) / 2 : (v + V) / 2;
    if (axis === 'z')
      for (const [w, s] of [
        [v, -1],
        [V, 1],
      ])
        for (const [p, q] of [
          [x, m],
          [m, X],
        ])
          B(o, 'stone', [p, p === m ? ridge : E, w + s * 0.05], [q, q === m ? ridge : E, w + s * 0.05], 0.16, 0.14, C.stone);
    else if (X > xe)
      for (const [p, q] of [
        [v, m],
        [m, V],
      ])
        B(o, 'stone', [X + 0.05, p === m ? ridge : E, p], [X + 0.05, q === m ? ridge : E, q], 0.16, 0.14, C.stone);
  }
}
export function towerFace(face, t, y, d = 0, half = A.towerHalfWidth) {
  const x = A.towerCenterX,
    z = A.towerCenterZ,
    h = half;
  return [
    [x + h + d, y, z + t],
    [x - t, y, z + h + d],
    [x - h - d, y, z - t],
    [x + t, y, z - h - d],
  ][face];
}
/** Outline of a pointed arch from the left foot over the apex to the right foot. */
function pointedArch(w, foot, spring, apex, n) {
  const rise = apex - spring,
    c = (rise * rise - w * w) / (2 * w),
    r = w + c,
    end = Math.atan2(rise, c),
    left = [[-w, foot]];
  for (let i = 0; i <= n; i++) {
    const a = (end * i) / n;
    left.push([c - r * Math.cos(a), spring + r * Math.sin(a)]);
  }
  left[left.length - 1] = [0, apex];
  return [...left, ...left.slice(0, -1).reverse().map(([t, y]) => [-t, y])];
}
/** The deep pointed portal under its brick gable with Saint Peter in the niche. */
function portal(o, lod) {
  const place = (t, y, d) => towerFace(0, t, y, d),
    D = A.portalDepth,
    G = A.portalGableTop,
    side = 2.45,
    shoulder = 4.7,
    floor = 0.55,
    n = [2, 4, 8, 14][lod],
    rings = [1, 3, 5, 6][lod],
    curve = (k) => {
      const q = k / rings;
      return pointedArch(2.3 - 1.09 * q, floor, 2.95, 6.1 - 1.05 * q, n);
    },
    depth = (k) => D - (D - 0.08) * (k / rings);
  // Brick gable around the arch, one half at a time.
  const outer = curve(0),
    half = outer.slice(0, n + 2);
  half[half.length - 1] = [0, 6.1];
  for (const s of [-1, 1]) {
    const r = [...half.map(([t, y]) => [s * -t, y]), [0, G], [s * side, shoulder], [s * side, floor]];
    for (const ids of triangles(r))
      T(
        o,
        'brick',
        ids.map((i) => place(r[i][0], r[i][1], D)),
        [1, 0, 0],
        C.brick,
      );
    Q(o, 'brick', [place(s * side, A.foundationBottom, 0), place(s * side, A.foundationBottom, D), place(s * side, shoulder, D), place(s * side, shoulder, 0)], [0, 0, s], C.brick);
    Q(o, 'stone', [place(s * side, shoulder, 0), place(s * side, shoulder, D), place(0, G, D), place(0, G, 0)], [0, 0.6, s], C.stone);
    B(o, 'stone', place(s * (side + 0.02), shoulder, D + 0.02), place(0, G + 0.05, D + 0.02), 0.34, 0.2, C.stone);
    if (lod > 1)
      for (let i = 0; i < 7; i++) {
        const q = (i + 0.35) / 7,
          c = place(s * (side * (1 - q) + 0.12), shoulder + (G - shoulder) * q + 0.12, D + 0.02);
        loft(o, 'stone', [c[0], c[2]], lod === 2 ? [[c[1] - 0.12, 0.17], [c[1] + 0.13, 0.05]] : [[c[1] - 0.16, 0.05], [c[1], 0.17], [c[1] + 0.13, 0.05]], lod === 2 ? 4 : 6, C.stone);
      }
  }
  // Stepped stone mouldings back to the door.
  for (let k = 0; k < rings; k++) {
    const a = curve(k),
      b = curve(k + 1),
      d = depth(k),
      e = depth(k + 1);
    for (let i = 0; i < a.length - 1; i++) {
      Q(o, 'stone', [place(...a[i], d), place(...a[i + 1], d), place(...b[i + 1], d), place(...b[i], d)], [1, 0, 0], C.stone);
      const m = [(b[i][0] + b[i + 1][0]) / 2, (b[i][1] + b[i + 1][1]) / 2],
        inward = sub(place(0, 2.95, 0), place(m[0], m[1], 0));
      Q(o, 'stone', [place(...b[i], d), place(...b[i + 1], d), place(...b[i + 1], e), place(...b[i], e)], inward, C.stone);
    }
  }
  if (lod > 1) {
    const a = pointedArch(2.36, 2.95, 2.95, 6.17, n);
    for (let i = 1; i < a.length - 2; i++)
      B(o, 'stone', place(...a[i], D + 0.03), place(...a[i + 1], D + 0.03), 0.14, 0.12, C.stone);
    for (const s of [-1, 1])
      for (let k = 0; k < rings; k++) {
        const w = 2.3 - (1.09 * (k + 0.5)) / rings,
          c = place(s * w, 0, depth(k) + 0.02);
        box(o, 'stone', c[0] - 0.1, c[0] + 0.1, 2.72, 2.98, c[2] - 0.12, c[2] + 0.12, C.stone);
      }
  }
  // Oak leaves, transom and glazed arch.
  const door = curve(rings),
    d = 0.04;
  Q(o, 'glass', [place(-1.21, floor, d), place(1.21, floor, d), place(1.21, 2.75, d), place(-1.21, 2.75, d)], [1, 0, 0], C.door);
  Q(o, 'glass', [place(-1.21, 2.75, d), place(1.21, 2.75, d), place(1.21, 2.95, d), place(-1.21, 2.95, d)], [1, 0, 0], C.eave);
  for (let i = 1; i < door.length - 2; i++)
    T(o, 'glass', [place(0, 2.95, d), place(...door[i], d), place(...door[i + 1], d)], [1, 0, 0], C.glass);
  if (lod > 1) {
    B(o, 'metal', place(0, floor, d + 0.02), place(0, 2.75, d + 0.02), 0.05, 0.05, C.eave);
    for (const t of [-0.42, 0.42]) B(o, 'metal', place(t, 2.95, d + 0.02), place(t, 4.6, d + 0.02), 0.06, 0.06, C.eave);
    if (lod === 3)
      for (const t of [-0.95, -0.6, -0.27, 0.27, 0.6, 0.95]) {
        B(o, 'metal', place(t, 0.75, d + 0.015), place(t, 1.3, d + 0.015), 0.2, 0.04, C.door);
        B(o, 'metal', place(t, 1.45, d + 0.015), place(t, 2.55, d + 0.015), 0.2, 0.04, C.door);
      }
  }
  recessEvidence.push({ label: 'deep-pointed-main-oak-entrance', normal: [1, 0, 0], front: place(0, 2.95, D), depth: D, door: true, shape: 'pointed' });
  // Floor of the porch and the steps down to the street.
  prism(o, 'stone', [[-side + 0.01, -1.8], [side - 0.01, -1.8], [side - 0.01, floor], [-side + 0.01, floor]], place, 0, D - 0.02, C.stone, { back: false });
  if (lod > 0)
    for (let i = 0; i < 4; i++) {
      const w = 1.9 + i * 0.22,
        y = floor - 0.02 - i * 0.16,
        a = place(-w, 0, D - 0.05 + i * 0.34),
        b = place(w, 0, D + 0.31 + i * 0.34);
      box(o, 'stone', a[0], b[0], -1.8, y, a[2], b[2], C.stone);
    }
  if (lod === 0) return;
  // Niche with the statue, and the cross on the gable.
  prism(o, 'stone', pointedArch(0.44, 6.75, 7.9, 8.5, lod === 1 ? 2 : 5), place, D - 0.05, D + 0.03, C.stone.map((v) => v * 0.62), { back: false });
  const c = place(0, 0, D + 0.12),
    m = lod === 1 ? 4 : 8;
  loft(o, 'stone', [c[0], c[2]], [[6.25, 0.08], [6.45, 0.22], [6.62, 0.46], [6.78, 0.48]], m, C.stone);
  loft(o, 'stone', [c[0], c[2]], [[6.78, 0.25], [7.3, 0.2], [7.72, 0.25], [7.86, 0.09], [7.92, 0.12], [8.08, 0.12], [8.16, 0.03]], m, C.stone);
  const top = place(0, 0, D - 0.1);
  box(o, 'stone', top[0] - 0.2, top[0] + 0.2, G - 0.1, G + 0.35, top[2] - 0.22, top[2] + 0.22, C.stone);
  box(o, 'stone', top[0] - 0.09, top[0] + 0.09, G + 0.3, G + 1.8, top[2] - 0.11, top[2] + 0.11, C.stone);
  box(o, 'stone', top[0] - 0.08, top[0] + 0.08, G + 1.1, G + 1.32, top[2] - 0.55, top[2] + 0.55, C.stone);
}
function tower(o, lod) {
  const x = A.towerCenterX,
    z = A.towerCenterZ,
    h = A.towerHalfWidth,
    H = A.towerUpperHalfWidth,
    L1 = A.towerSecondBase,
    L2 = A.towerThirdBase,
    L3 = A.towerBelfryBase,
    flat = (q) => [q[0], q[2]];
  for (let face = 0; face < 4; face++) {
    const at = (half) => (t, y, d) => towerFace(face, t, y, d, half),
      low = at(h),
      a = flat(low(-h, 0, 0)),
      b = flat(low(h, 0, 0)),
      // Two slits light the stair on the flanks, just in front of the aisles.
      slit = face === 1 ? h - 1.95 : face === 3 ? h + 1.95 : null;
    wall(
      o,
      a,
      b,
      0,
      L1,
      lod > 1 && slit !== null
        ? [1.8, 6.1].map((bottom) => ({ center: slit, width: 0.55, bottom, height: 2.2, label: 'stair-slit' }))
        : [],
      lod,
    );
    wall(
      o,
      a,
      b,
      L1,
      L2,
      face === 0 ? [{ center: h, width: 2.9, bottom: 10.36, height: 4.98, label: 'front-tripartite-gothic-window' }] : [],
      lod,
    );
    const high = at(H);
    wall(
      o,
      flat(high(-H, 0, 0)),
      flat(high(H, 0, 0)),
      L2,
      L3,
      [
        [-1.93, 0.6, 3.35],
        [0, 1.05, 3.55],
        [1.93, 0.6, 3.35],
      ]
        .filter(([t]) => lod > 0 || t === 0)
        .map(([t, width, height]) => ({ center: H + t, width, bottom: 17.95, height, label: 'three-upper-tower-lancets-per-face' })),
      lod,
    );
    // Corner buttresses: they step back at every string. The lower steps stand free only in front.
    for (const s of [-1, 1]) {
      const t = s * 2.9,
        street = face === 0 || (face === 1 && s < 0) || (face === 3 && s > 0),
        foot = street ? 9.7 : 12.5;
      if (lod === 0) continue;
      prism(o, 'brick', [[t - 0.44, foot], [t + 0.44, foot], [t + 0.44, L2 - 0.2], [t - 0.44, L2 - 0.2]], low, -0.05, 0.25, C.brick, { back: false });
      if (lod > 1) gablet(o, low, t, 0.44, 0.25, L2 - 0.2, 0.85);
      if (street) {
        prism(o, 'brick', [[t - 0.44, 4.5], [t + 0.44, 4.5], [t + 0.44, L1 - 0.1], [t - 0.44, L1 - 0.1]], low, -0.05, 0.58, C.brick, { back: false });
        if (lod > 1) gablet(o, low, t, 0.44, 0.58, L1 - 0.1, 0.6);
        buttress(o, low, t, 0.45, face === 0 ? 1.1 : 0.9, 4.65, A.foundationBottom, 0.55);
        if (lod > 1)
          prism(o, 'stone', [[t - 0.5, A.plinthTop - 0.07], [t + 0.5, A.plinthTop - 0.07], [t + 0.5, A.plinthTop + 0.07], [t - 0.5, A.plinthTop + 0.07]], low, 0, face === 0 ? 1.16 : 0.96, C.stone, { back: false });
      }
      // Corner piers of the upper storey and the strips between its windows.
      if (lod > 1)
        prism(o, 'brick', [[s * 3.2 - 0.38, L2], [s * 3.2 + 0.38, L2], [s * 3.2 + 0.38, L3 - 0.5], [s * 3.2 - 0.38, L3 - 0.5]], high, -0.05, 0.16, C.brick, { back: false });
      if (lod > 1) {
        prism(o, 'brick', [[s * 1.1 - 0.15, L2 + 0.1], [s * 1.1 + 0.15, L2 + 0.1], [s * 1.1 + 0.15, L3 - 0.5], [s * 1.1 - 0.15, L3 - 0.5]], high, -0.05, 0.12, C.brick, { back: false });
        gablet(o, high, s * 3.2, 0.38, 0.24, L3 - 0.42, 0.75);
      }
    }
    belfryBay(o, lod, face);
  }
  portal(o, lod);
  const band = (y, Y, half) => box(o, 'stone', x - half, x + half, y, Y, z - half, z + half, C.stone);
  if (lod > 0) band(L1 - 0.1, L1 + 0.1, h + 0.1);
  band(L2 - 0.12, L2, h + 0.1);
  band(L3 - 0.55, L3, H + 0.22);
  if (lod > 1)
    for (const s of [-1, 1])
      B(o, 'stone', towerFace(0, s * 2.46, A.plinthTop, 0.03), towerFace(0, s * h, A.plinthTop, 0.03), 0.14, 0.12, C.stone);
  // Drum under the slates, hidden behind the terracotta panels.
  if (lod > 0) box(o, 'stone', x - 2.6, x + 2.6, L3 - 0.1, A.spireBase + 0.05, z - 2.6, z + 2.6, C.stone);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const c = [x + sx * 2.98, z + sz * 2.98],
        n = lod === 0 ? 4 : 8;
      if (lod < 2) {
        loft(o, 'stone', c, [[L3 - 0.02, 0.58], [26, 0.6], [28.35, 0.05]], n, C.stone);
        continue;
      }
      loft(o, 'stone', c, [[L3 - 0.02, 0.58], [25.9, 0.58]], n, C.stone);
      loft(o, 'stone', c, [[25.85, 0.68], [26.15, 0.68], [26.25, 0.42], [28.35, 0.05]], n, C.stone);
      if (lod < 3) continue;
      loft(o, 'stone', c, [[28.3, 0.05], [28.42, 0.13], [28.56, 0.02]], 4, C.stone);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8;
        loft(o, 'stone', [c[0] + 0.6 * Math.cos(a), c[1] + 0.6 * Math.sin(a)], [[26.1, 0.09], [26.55, 0.015]], 4, C.stone);
      }
    }
  const rows = [1, 4, 14, 40][lod],
    base = lod > 0 ? A.spireBase : L3 - 0.05;
  for (let j = 0; j < rows; j++) {
    const t = j / rows,
      u = (j + 1) / rows,
      y = base + (A.spireTop - base) * t,
      Y = base + (A.spireTop - base) * u,
      r = A.spireBaseRadius + (A.spireTopRadius - A.spireBaseRadius) * t,
      q = A.spireBaseRadius + (A.spireTopRadius - A.spireBaseRadius) * u;
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + Math.PI / 8,
        b = ((i + 1) * TAU) / 8 + Math.PI / 8,
        P = (w, v, s) => [x + s * Math.cos(w), v, z + s * Math.sin(w)],
        col = C.roof.map((v) => v * (0.98 + (j % 5) * 0.008));
      Q(o, 'roof', [P(a, y, r), P(b, y, r), P(b, Y, q), P(a, Y, q)], [Math.cos((a + b) / 2), 0.2, Math.sin((a + b) / 2)], col);
    }
  }
  loft(
    o,
    'metal',
    [x, z],
    [
      [A.spireTop - 0.1, 0.45],
      ...(lod > 1
        ? [
            [A.spireTop + 0.1, 0.42],
            [42.8, 0.14],
            [42.86, 0.25],
            [43.02, 0.25],
          ]
        : []),
      [A.finialTop, 0.08],
    ],
    lod === 0 ? 4 : 8,
    C.metal,
  );
  B(o, 'metal', [x, A.finialTop - 0.05, z], [x, A.crossTop, z], 0.13, 0.13, C.gold);
  B(o, 'metal', [x, 44.5, z - 0.62], [x, 44.5, z + 0.62], 0.13, 0.13, C.gold);
  spireEvidence.push({ base: [x, A.spireBase, z], top: [x, A.crossTop, z], octagonal: true, allFourGables: true });
}
/** One of the four gabled brick bays with the louvers, between terracotta panels. */
function belfryBay(o, lod, face) {
  const plane = 3.28,
    place = (t, y, d) => towerFace(face, t, y, d, plane),
    flat = (q) => [q[0], q[2]],
    y0 = A.towerBelfryBase - 0.02,
    e = A.bayEave,
    w = 1.2,
    across = sub(place(1, 0, 0), place(0, 0, 0));
  wall(
    o,
    flat(place(-w, 0, 0)),
    flat(place(w, 0, 0)),
    y0,
    e,
    [{ center: w, width: 1.07, bottom: 23.45, height: 4.5, louver: true, depth: 0.3, label: 'physical-gabled-belfry-louver' }],
    lod,
  );
  for (const s of [-1, 1]) {
    Q(o, 'brick', [place(s * w, y0, 0), place(s * w, y0, -2.6), place(s * w, e, -2.6), place(s * w, e, 0)], across.map((v) => v * s), C.brick);
    // The bay has its own slate roof, which runs back into the spire.
    Q(o, 'roof', [place(s * w, e, 0), place(s * w, e, -3.28), place(0, A.bayRidge, -3.28), place(0, A.bayRidge, 0)], [across[0] * s, 0.7, across[2] * s], C.roof);
    if (lod > 1) {
      prism(o, 'brick', [[s * 1.02 - 0.27, y0], [s * 1.02 + 0.27, y0], [s * 1.02 + 0.27, 27.2], [s * 1.02 - 0.27, 27.2]], place, -0.3, 0.14, C.brick);
      buttress(o, place, s * 1.02, 0.27, 0.14, 27.2, 27.1, 0.4);
      const c = place(s * 1.02, 0, -0.1);
      loft(o, 'stone', [c[0], c[2]], [[27.5, 0.2], [28.55, 0.2], [28.6, 0.26], [28.75, 0.2], [30.35, 0.03]], lod === 2 ? 6 : 8, C.stone);
    } else if (lod === 1) {
      const c = place(s * 1.02, 0, -0.1);
      loft(o, 'stone', [c[0], c[2]], [[27.2, 0.3], [28.6, 0.26], [30.35, 0.03]], 4, C.stone);
    }
    // Terracotta panel between bay and corner turret.
    const panel = [
      [s * w, y0],
      [s * 2.6, y0],
      [s * 2.6, 25.35],
      [s * w, 26.1],
    ];
    if (lod === 0) Q(o, 'stone', panel.map(([t, y]) => place(t, y, -0.06)), sub(place(0, 0, 1), place(0, 0, 0)), C.stone);
    else prism(o, 'stone', panel, place, -0.3, -0.06, C.stone, { back: lod > 1 });
    if (lod > 1) {
      B(o, 'stone', place(s * w, 26.12, -0.15), place(s * 2.55, 25.38, -0.15), 0.34, 0.16, C.stone);
      for (const t of [1.62, 2.12]) B(o, 'stone', place(s * t, y0 + 0.1, -0.04), place(s * t, 25.2, -0.04), 0.09, 0.09, C.stone);
    }
  }
  if (lod === 0) {
    T(o, 'stone', [place(-w, e, 0), place(w, e, 0), place(0, A.towerGableTop, 0)], sub(place(0, 0, 1), place(0, 0, 0)), C.stone);
    return;
  }
  prism(o, 'brick', [[-w + 0.1, e - 0.02], [w - 0.1, e - 0.02], [0, A.towerGableTop - 0.15]], place, -0.3, 0.02, C.brick);
  for (const s of [-1, 1])
    B(o, 'stone', place(s * (w - 0.1), e, -0.1), place(0, A.towerGableTop, -0.1), 0.2, 0.44, C.stone);
  if (lod > 1) {
    const c = place(0, 0, -0.1);
    loft(o, 'stone', [c[0], c[2]], [[A.towerGableTop - 0.1, 0.08], [A.towerGableTop + 0.35, 0.22], [31.72, 0.04]], 4, C.stone);
  }
}
export function buildStPetersBasilicaColumbia(o, _frame, lod = 3) {
  for (const a of [nativeEvidence, recessEvidence, roofEvidence, partEvidence, spireEvidence])
    a.length = 0;
  body(o, lod);
  tower(o, lod);
}
export const stPetersBasilicaColumbiaSkyline = (o) => buildStPetersBasilicaColumbia(o, null, 0),
  stPetersBasilicaColumbiaDistrict = (o) => buildStPetersBasilicaColumbia(o, null, 1),
  stPetersBasilicaColumbiaStreet = (o) => buildStPetersBasilicaColumbia(o, null, 2),
  stPetersBasilicaColumbiaCloseup = (o) => buildStPetersBasilicaColumbia(o, null, 3);
export const stPetersBasilicaColumbiaModel = {
  id: 'basilica_of_st_peter_columbia_south_carolina',
  key: 'basilica_of_st_peter_columbia_south_carolina',
  cell: 'dn/dnn',
  title: 'Basilica of Saint Peter, Columbia',
  wikidataId: 'Q7591423',
  category: p.category,
  recipe: 'st-peters-basilica-columbia-model.mjs',
  progressLedger: 'qualla-002.PROGRESS.md',
  surfaces,
  build: buildStPetersBasilicaColumbia,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  orientationPolicy: 'approximate-visualization',
  groundContactBasis: p.sectionBasis,
  brief:
    'Whole actual native39-control Columbia basilica/connectedwing/corridor compound: dark red brick high nave/low sideaisles/shallow transepts/polygonalapse/ambulatory, physical lancet/rose/entrance recesses with original plain tinted glazing/tracery, stepped buttresses/corbel cornices, central entrance tower/tripartite window/twelve upper lancets/four actual louver recesses/white Gothic gables and pinnacles/slate octagonal spire/LatinCross. Whole northern attached brick wing and eastconnector retained with original bounded sections/fenestration. Exact cleared published Qualla2009KudzuVine ownPD photo first; no copied stainedglass/art/photo pixels. Heights follow the public-domain USGS laser survey of 2019: ridge 17.3m, tower ledges 17.75m and 23m, cross arms 44.5m over the entrance street; the 163ft=49.68m of the 1989 text is not borne out by it. Whole compound exceeds church-only dimensions. Hidden front/wing/currentfinish/exactgradecontact original estimates.',
  camera: [115, F + 64, 125],
  lookAt: [0, F + 17, 0],
  portableGroundY: F - 0.7,
  sunDirection: [-8, 14, 9],
  mediumFiContext: { scale: '1.1', groundY: F - 0.6 },
  embeddedCanonicalGraphs: ['brick', 'stone_limestone', 'slate', 'metal_painted'],
  qaCameras: [
    {
      name: 'whole-opposite-church-wing-and-connector',
      position: [-112, F + 62, -125],
      lookAt: [0, F + 16, 0],
    },
    {
      name: 'tower-deep-door-tripartite-window-and-lancets',
      position: toWorld([63, 20, 36]),
      lookAt: toWorld([26, 16, 20]),
    },
    {
      name: 'gabled-louvered-belfry-pinnacles-and-slate-spire',
      position: toWorld([47, 32, 41]),
      lookAt: toWorld([26.275, 28.5, 20.1365]),
    },
    {
      name: 'transept-rose-sideaisle-and-five-bay-clerestory',
      position: toWorld([1, 17, 58]),
      lookAt: toWorld([7, 9, 23]),
    },
    {
      name: 'whole-modern-attached-wing-and-open-courtyard',
      position: toWorld([-52, 23, -43]),
      lookAt: toWorld([-2, 5, -4]),
    },
  ],
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/st-peters-basilica-columbia-runtime-overlay.mjs',
    level: 'skyline',
    export: 'stPetersBasilicaColumbiaSkyline',
    errorMeters: 1.4,
    surfaces,
    authoredLevels: {
      district: { export: 'stPetersBasilicaColumbiaDistrict', errorMeters: 0.6, surfaces },
      street: { export: 'stPetersBasilicaColumbiaStreet', errorMeters: 0.18, surfaces },
      closeup: { export: 'stPetersBasilicaColumbiaCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    p.geometryBasis,
    p.sectionBasis,
    'Cleared published Qualla2009KudzuVine own/PD-self original individually inspected/nativeSHA1matched and unchanged policy guard passed. Abductive conflictedhero, attribution/sharealike photos, uncertain historical postcard and Flickr some-rights-reserved source excluded unchanged without source/rights repair or same-image bypass. Primary architect/committee NationalRegister text factual dimensions/details only; no nomination photographs or protected stained-glass/figure art copied. Openings, buttresses, portal gable and belfry follow open photographs of 2009, 2016, 2018 and 2025; windows of the wing and of the north aisle and fine tracery are estimates. Generic plain glazing/original tracery, no interior/art/cemetery/separate school/grounds/trees/sourcepixels.',
    'Original independent256m129x12916641samples/one rawtile/fixedSW93.0425m provider-relative source datum frozen before all floors/sections/geometry. Floor.7179m fixed once from original eastern entry sample before geometry; nativebbox frame unchanged/no terrainfit/flatten/reacquisition/modelraising. The foundation reaches 2.5 m below the entrance street, because the ground falls about 2 m to the northwest wing in the public-domain USGS 3DEP survey. Threshold heights are estimates. The placement record replaces the mapped building. Flat reviewground/syntheticneighbors are fixtures.',
  ],
};
