/** Whole Qeysarieh building with its open courts, portal and domed hall; mapped plan, estimated heights. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url))),
  R = P.nativeRing,
  H = P.courtHoles;
export const surfaces = {
  wall: { slot: 'wall', graph: 'brick', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98, metallic: 0 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95, metallic: 0 },
  trim: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.7, metallic: 0 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.9, metallic: 0 },
};
const colors = {
  wall: rgb('b99063'),
  roof: rgb('bfaa86'),
  base: rgb('b5a17d'),
  trim: rgb('648e9c'),
  door: rgb('574434'),
};
export const componentEvidence = [];
const CEILING = P.roofTop - 0.12,
  /** The slanting walls on both sides of the portal, as high as its arch. */
  FLANKS = [9, 12],
  EXIT = P.northExit.edge,
  hall = local(P.mainHall.start, P.mainHall.end),
  hallBays = Array.from(
    { length: P.mainHall.bays },
    (_, i) => (hall.L * (i + 0.5)) / P.mainHall.bays,
  ),
  domeCentres = hallBays.map((u) => {
    const [x, , z] = hall.point(u, 0);
    return [x, z];
  });
function face(o, k, p, n, tint = colors[k]) {
  let no = normalFor(...p);
  if (n && no.reduce((s, v, i) => s + v * n[i], 0) < 0) {
    p = [...p].reverse();
    no = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, no, (q) => [q[0], q[1]], tint);
}
function cap(o, k, outer, holes, y, up) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      outer,
      holes,
      () => y,
      [0, up, 0],
      (p) => p,
      colors[k],
    )
  )
    throw Error('Invalid original Qeysarieh cap');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3)
    face(
      o,
      k,
      Array.from(m.indices.slice(i, i + 3)).map((j) =>
        Array.from(m.positions.slice(j * 3, j * 3 + 3)),
      ),
      [0, up, 0],
    );
}
const area = (r) =>
  r.reduce((s, a, i) => {
    const b = r[(i + 1) % r.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0);
function walls(o, k, r, y0, y1, inside = false, skip = []) {
  const sign = Math.sign(area(r)) * (inside ? -1 : 1);
  for (let i = 0; i < r.length; i++) {
    if (skip.includes(i)) continue;
    const a = r[i],
      b = r[(i + 1) % r.length];
    face(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [(b[1] - a[1]) * sign, 0, -(b[0] - a[0]) * sign],
    );
  }
}
function local(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return {
    L,
    t,
    point: (u, y, n = 0) => [a[0] + t[0] * u - t[1] * n, y, a[1] + t[1] * u + t[0] * n],
  };
}
function blockOn(o, k, a, b, u0, u1, y0, y1, n0, n1) {
  const p = local(a, b).point;
  const r = [
    [u0, n0],
    [u1, n0],
    [u1, n1],
    [u0, n1],
  ].map(([u, n]) => p(u, 0, n));
  const rr = r.map((p) => [p[0], p[2]]);
  walls(o, k, rr, y0, y1);
  cap(o, k, rr, [], y0, -1);
  cap(o, k, rr, [], y1, 1);
}
function archPath(w, spring, crown, N) {
  return Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    return [
      -w / 2 + w * u,
      spring +
        (crown - spring) * (1 - Math.abs(2 * u - 1)) * 0.55 +
        (crown - spring) * Math.sin(Math.PI * u) * 0.45,
    ];
  });
}
/** A wall `n0` to `n1` thick over `u0` to `u1`, with an open pointed arch of width `w` around `uc`. */
function archedWall(o, a, b, u0, u1, uc, w, spring, crown, top, n0, n1, N) {
  const { point } = local(a, b),
    flat = (n) => {
      const p = point(0, 0, n),
        q = point(0, 0, n0 + n1 - n);
      return [p[0] - q[0], 0, p[2] - q[2]];
    },
    curve = archPath(w, spring, crown, N).map(([x, y]) => [uc + x, y]),
    [l, r] = [uc - w / 2, uc + w / 2],
    along = [point(1, 0)[0] - a[0], 0, point(1, 0)[2] - a[1]];
  for (const n of [n0, n1]) {
    for (const [p, q] of [
      [u0, l],
      [r, u1],
    ])
      face(
        o,
        'wall',
        [point(p, P.floor, n), point(q, P.floor, n), point(q, top, n), point(p, top, n)],
        flat(n),
      );
    for (let i = 0; i < N; i++)
      face(
        o,
        'wall',
        [
          point(...curve[i], n),
          point(...curve[i + 1], n),
          point(curve[i + 1][0], top, n),
          point(curve[i][0], top, n),
        ],
        flat(n),
      );
  }
  for (const [u, s] of [
    [l, 1],
    [r, -1],
  ])
    face(
      o,
      'wall',
      [point(u, P.floor, n0), point(u, P.floor, n1), point(u, spring, n1), point(u, spring, n0)],
      along.map((v) => v * s),
    );
  for (let i = 0; i < N; i++)
    face(
      o,
      'wall',
      [
        point(...curve[i], n0),
        point(...curve[i], n1),
        point(...curve[i + 1], n1),
        point(...curve[i + 1], n0),
      ],
      [0, -1, 0],
    );
  if (top > P.roofTop)
    face(
      o,
      'roof',
      [point(u0, top, n0), point(u1, top, n0), point(u1, top, n1), point(u0, top, n1)],
      [0, 1, 0],
    );
}
/** The portal's back wall: doorway to the hall, tiled inscription band, plaster and three windows. */
function portalBack(o, lod) {
  const { start: a, end: b, top, doorWidth, doorSpring, doorCrown } = P.portal,
    { L } = local(a, b),
    c = L / 2;
  archedWall(o, a, b, 0, L, c, doorWidth, doorSpring, doorCrown, top, -0.3, 0, [3, 4, 8, 14][lod]);
  if (lod === 0) return;
  blockOn(o, 'trim', a, b, 0.05, L - 0.05, 5.45, 5.95, 0, 0.07);
  blockOn(o, 'roof', a, b, 0.05, L - 0.05, 5.95, 8.95, 0, 0.03);
  if (lod > 1)
    for (const u of [-1.4, 0, 1.4]) blockOn(o, 'door', a, b, c + u - 0.35, c + u + 0.35, 6.3, 7.3, 0, 0.08);
}
/** A wall beside the portal: two storeys of blind niches between tile bands. */
function portalFlank(o, edge, lod) {
  const a = R[edge],
    b = R[edge + 1],
    { L, point } = local(a, b),
    { flankTop } = P.portal,
    [from, to] = edge === FLANKS[0] ? [0.4, L - 1.7] : [1.7, L - 0.4],
    w = (to - from) / 2,
    out = [-(b[1] - a[1]), 0, b[0] - a[0]];
  blockOn(o, 'wall', a, b, 0, L, P.roofTop, flankTop, -0.6, 0);
  if (lod === 0) return;
  for (const [y0, y1] of [
    [P.floor + 0.35, 4.55],
    [4.95, flankTop - 0.35],
  ]) {
    for (const c of [from + w / 2, to - w / 2]) {
      const n = w - 0.75,
        curve = archPath(n, y1 - 1.75, y1 - 0.35, [0, 4, 6, 10][lod]);
      face(
        o,
        'wall',
        [
          point(c - n / 2, y0 + 0.2, 0.03),
          ...curve.map(([x, y]) => point(c + x, y, 0.03)),
          point(c + n / 2, y0 + 0.2, 0.03),
        ],
        out,
        rgb('8f7049'),
      );
      if (lod < 2) continue;
      for (let i = 1; i < curve.length; i++)
        beam(
          o,
          'trim',
          point(c + curve[i - 1][0], curve[i - 1][1] + 0.05, 0.05),
          point(c + curve[i][0], curve[i][1] + 0.05, 0.05),
          0.1,
          0.08,
          colors.trim,
        );
      if (y0 > 4) blockOn(o, 'trim', a, b, c - 0.45, c + 0.45, y0 + 0.5, y0 + 1.6, 0.03, 0.07);
    }
    if (lod > 1) {
      for (const u of [from, from + w, to]) blockOn(o, 'trim', a, b, u - 0.1, u + 0.1, y0, y1, 0, 0.05);
      for (const y of [y0, y1]) blockOn(o, 'trim', a, b, from - 0.1, to + 0.1, y - 0.1, y + 0.1, 0, 0.06);
    }
  }
}
function northExit(o, lod) {
  const a = R[EXIT],
    b = R[(EXIT + 1) % R.length],
    { L, t } = local(a, b),
    e = P.mainHall.end,
    { width, spring, crown, depth } = P.northExit;
  archedWall(
    o,
    a,
    b,
    0,
    L,
    (e[0] - a[0]) * t[0] + (e[1] - a[1]) * t[1],
    width,
    spring,
    crown,
    P.roofTop,
    0,
    -depth,
    [3, 4, 8, 14][lod],
  );
}
/** Where a line along the hall, `n` beside its axis, meets the wall a-b. */
function hallMeets(n, a, b) {
  const p = hall.point(0, 0, n),
    d = [b[0] - a[0], b[1] - a[1]];
  return (
    ((a[0] - p[0]) * d[1] - (a[1] - p[2]) * d[0]) / (hall.t[0] * d[1] - hall.t[1] * d[0])
  );
}
/** The shop walls, shop fronts and ceiling of the hall from the portal to the north exit. */
function mainHall(o, lod) {
  const { halfWidth } = P.mainHall,
    { point } = hall,
    N = [0, 0, 12, 20][lod],
    span = (n) => [
      hallMeets(n, P.portal.start, P.portal.end) + 0.3,
      hallMeets(n, R[EXIT], R[(EXIT + 1) % R.length]) - P.northExit.depth,
    ],
    across = [-hall.t[1], 0, hall.t[0]],
    ring = [];
  for (const side of [-1, 1]) {
    const n = side * halfWidth,
      [from, to] = span(n),
      inward = across.map((v) => -v * side);
    ring.push(...(side < 0 ? [from, to] : [to, from]).map((u) => [point(u, 0, n)[0], point(u, 0, n)[2]]));
    face(
      o,
      'wall',
      [point(from, P.floor, n), point(to, P.floor, n), point(to, CEILING, n), point(from, CEILING, n)],
      inward,
    );
    for (const u of hallBays) {
      const w = 3.6,
        nn = n - side * 0.04,
        curve = archPath(w, 2.75, 4.7, lod === 2 ? 5 : 8);
      face(
        o,
        'door',
        [
          point(u - w / 2, P.floor + 0.12, nn),
          ...curve.map(([x, y]) => point(u + x, y, nn)),
          point(u + w / 2, P.floor + 0.12, nn),
        ],
        inward,
      );
      for (let i = 1; i < curve.length; i++)
        beam(
          o,
          'base',
          point(u + curve[i - 1][0], curve[i - 1][1] + 0.07, nn - side * 0.03),
          point(u + curve[i][0], curve[i][1] + 0.07, nn - side * 0.03),
          0.14,
          0.12,
          colors.base,
        );
      for (const du of [-w / 2, w / 2])
        beam(
          o,
          'base',
          point(u + du, P.floor + 0.12, nn - side * 0.03),
          point(u + du, 2.82, nn - side * 0.03),
          0.14,
          0.12,
          colors.base,
        );
    }
  }
  // The pointed brick ribs between two bays, as photographs of the bazaar show them.
  const M = lod === 2 ? 4 : 8,
    half = halfWidth + 0.1,
    rise = (n) =>
      4 + 1.6 * (0.55 * (1 - Math.abs(n) / half) + 0.45 * Math.cos((Math.PI * n) / (2 * half)));
  for (let j = 1; j < hallBays.length; j++) {
    const s = (hallBays[j - 1] + hallBays[j]) / 2;
    for (let i = 0; i < M; i++) {
      const u = -half + (2 * half * i) / M,
        v = -half + (2 * half * (i + 1)) / M;
      for (const d of [-0.22, 0.22])
        face(
          o,
          'wall',
          [
            point(s + d, rise(u), u),
            point(s + d, rise(v), v),
            point(s + d, CEILING, v),
            point(s + d, CEILING, u),
          ],
          [hall.t[0] * Math.sign(d), 0, hall.t[1] * Math.sign(d)],
        );
      face(
        o,
        'wall',
        [
          point(s - 0.22, rise(u), u),
          point(s - 0.22, rise(v), v),
          point(s + 0.22, rise(v), v),
          point(s + 0.22, rise(u), u),
        ],
        [0, -1, 0],
      );
    }
  }
  cap(
    o,
    'wall',
    ring,
    domeCentres.map((c) =>
      Array.from({ length: N }, (_, i) => [
        c[0] + P.vaultRadius * Math.cos((2 * Math.PI * i) / N),
        c[1] + P.vaultRadius * Math.sin((2 * Math.PI * i) / N),
      ]),
    ),
    CEILING,
    -1,
  );
}
function portal(o, lod) {
  const { start: a, end: b, spring, crown, top, depth } = P.portal,
    { L, point } = local(a, b),
    N = [4, 6, 10, 16][lod],
    curve = archPath(L, spring, crown, N);
  for (let i = 0; i < N; i++) {
    const x = curve[i][0] + L / 2,
      xx = curve[i + 1][0] + L / 2,
      y = curve[i][1],
      yy = curve[i + 1][1];
    for (const n of [0, depth])
      face(
        o,
        'wall',
        [point(x, y, n), point(xx, yy, n), point(xx, top, n), point(x, top, n)],
        [0, 0, n === 0 ? -1 : 1],
      );
    face(
      o,
      'wall',
      [point(x, y, 0), point(x, y, depth), point(xx, yy, depth), point(xx, yy, 0)],
      [0, -1, 0],
    );
    face(
      o,
      'roof',
      [point(x, top, 0), point(xx, top, 0), point(xx, top, depth), point(x, top, depth)],
      [0, 1, 0],
    );
  }
  blockOn(o, 'wall', a, b, -0.65, 0, P.floor, top, 0, depth);
  blockOn(o, 'wall', a, b, L, L + 0.65, P.floor, top, 0, depth);
  if (lod > 0) {
    for (const u of [-0.35, L + 0.35])
      blockOn(o, 'trim', a, b, u - 0.12, u + 0.12, P.floor + 0.3, top - 0.15, depth, depth + 0.04);
    blockOn(o, 'trim', a, b, 0, L, top - 0.42, top - 0.15, depth, depth + 0.04);
    for (let i = 1; i < curve.length; i++) {
      const p = curve[i - 1],
        q = curve[i];
      beam(
        o,
        'trim',
        point(p[0] + L / 2, p[1] + 0.14, depth + 0.05),
        point(q[0] + L / 2, q[1] + 0.14, depth + 0.05),
        0.18,
        0.16,
        colors.trim,
      );
    }
  }
}
function dome(o, c, lod) {
  const N = [6, 8, 12, 20][lod],
    K = [2, 3, 5, 8][lod],
    tmax = Math.acos(P.oculusRadius / P.vaultRadius),
    point = (j, i, inner = false) => {
      const t = (tmax * j) / K,
        a = (2 * Math.PI * i) / N,
        r = P.vaultRadius * Math.cos(t);
      return [
        c[0] + r * Math.cos(a),
        P.vaultBase + P.vaultRise * Math.sin(t) - (inner ? 0.12 : 0),
        c[1] + r * Math.sin(a),
      ];
    };
  for (let j = 0; j < K; j++)
    for (let i = 0; i < N; i++) {
      const pts = [point(j, i), point(j, i + 1), point(j + 1, i + 1), point(j + 1, i)],
        mid = pts.reduce((a, p) => a.map((v, k) => v + p[k] / 4), [0, 0, 0]);
      face(o, 'roof', pts, [mid[0] - c[0], Math.max(0.3, mid[1] - P.vaultBase), mid[2] - c[1]]);
      if (lod > 1)
        face(
          o,
          'wall',
          [
            point(j, i, true),
            point(j + 1, i, true),
            point(j + 1, i + 1, true),
            point(j, i + 1, true),
          ],
          [-(mid[0] - c[0]), -0.4, -(mid[2] - c[1])],
        );
    }
  for (let i = 0; i < N; i++)
    face(
      o,
      'base',
      [point(K, i), point(K, i + 1), point(K, i + 1, true), point(K, i, true)],
      [0, 1, 0],
    );
}
function courtShops(o, r, lod) {
  if (lod === 0) return;
  const sign = Math.sign(area(r));
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      { L, point } = local(a, b),
      bays = Math.max(1, Math.floor(L / 4.6));
    for (let j = 0; j < bays; j++) {
      const u = ((j + 0.5) * L) / bays,
        w = Math.min(3.3, L / bays - 0.5),
        N = [0, 3, 5, 7][lod],
        curve = archPath(w, 2.75, 4.8, N),
        n = sign * 0.028;
      const points = [
        point(u - w / 2, P.floor + 0.15, n),
        ...curve.map(([x, y]) => point(u + x, y, n)),
        point(u + w / 2, P.floor + 0.15, n),
      ];
      face(o, 'door', points, [-(b[1] - a[1]) * sign, 0, (b[0] - a[0]) * sign]);
      if (lod > 1) {
        for (let k = 1; k < curve.length; k++)
          beam(
            o,
            'base',
            point(u + curve[k - 1][0], curve[k - 1][1] + 0.08, sign * 0.06),
            point(u + curve[k][0], curve[k][1] + 0.08, sign * 0.06),
            0.16,
            0.12,
            colors.base,
          );
        for (const du of [-w / 2, w / 2])
          beam(
            o,
            'base',
            point(u + du, P.floor + 0.15, sign * 0.06),
            point(u + du, 2.75, sign * 0.06),
            0.17,
            0.12,
            colors.base,
          );
      }
      if (lod > 2)
        for (const du of [-0.65, 0, 0.65])
          beam(
            o,
            'door',
            point(u + du, 0.5, sign * 0.07),
            point(u + du, 2.5, sign * 0.07),
            0.045,
            0.04,
            rgb('88704e'),
          );
    }
  }
}
export function buildHouse(o, _f, lod = 3) {
  componentEvidence.length = 0;
  const N = [6, 8, 12, 20][lod],
    domeHoles = domeCentres.map((c) =>
      Array.from({ length: N }, (_, i) => [
        c[0] + P.vaultRadius * Math.cos((2 * Math.PI * i) / N),
        c[1] + P.vaultRadius * Math.sin((2 * Math.PI * i) / N),
      ]),
    );
  for (const i of FLANKS) portalFlank(o, i, lod);
  walls(o, 'base', R, P.foundationBottom, P.floor);
  for (const h of H) walls(o, 'base', h, P.foundationBottom, P.floor, true);
  cap(o, 'base', R, H, P.foundationBottom, -1);
  cap(o, 'base', R, H, P.floor, 1);
  walls(o, 'wall', R, P.floor, P.roofTop, false, [10, 11, EXIT]);
  for (const h of H) walls(o, 'wall', h, P.floor, P.roofTop, true);
  cap(o, 'roof', R, [...H, ...domeHoles], P.roofTop, 1);
  for (const c of domeCentres) dome(o, c, lod);
  portal(o, lod);
  portalBack(o, lod);
  northExit(o, lod);
  if (lod > 1) mainHall(o, lod);
  if (lod > 0) {
    for (const r of [R, ...H])
      for (let i = 0; i < r.length; i++) {
        if (r === R && [10, 11, ...FLANKS].includes(i)) continue;
        const a = r[i],
          b = r[(i + 1) % r.length];
        beam(
          o,
          'roof',
          [a[0], P.parapetTop - 0.11, a[1]],
          [b[0], P.parapetTop - 0.11, b[1]],
          0.24,
          0.22,
          colors.roof,
        );
      }
    for (const h of H) courtShops(o, h, lod);
  }
  if (lod > 1) {
    for (let i = 0; i < R.length; i++) {
      if ([9, 10, 11, 12].includes(i)) continue;
      const a = R[i],
        b = R[(i + 1) % R.length],
        { L, point } = local(a, b),
        steps = Math.floor(L / 8);
      for (let j = 1; j < steps; j++) {
        const [x, , z] = point((j * L) / steps, 0);
        if (Math.hypot(x - P.mainHall.end[0], z - P.mainHall.end[1]) < 3.2) continue;
        beam(
          o,
          'wall',
          point((j * L) / steps, P.floor + 0.1, -0.03),
          point((j * L) / steps, P.roofTop - 0.15, -0.03),
          0.18,
          0.12,
          rgb('a78258'),
        );
      }
    }
  }
  componentEvidence.push({
    lod,
    originalOuterControls: 18,
    allOpenCourts: H.length,
    completeOuterAndInnerElevations: true,
    hallBaysWithRoofLights: hallBays.length,
    mainPortalOpen: true,
    northExitOpen: true,
    estimatedBayCensus: true,
    notWholeGrandBazaarProxy: true,
  });
}
export const houseSkyline = outward((o, f) => buildHouse(o, f, 0), { maxTriangles: 1000 }),
  houseDistrict = outward((o, f) => buildHouse(o, f, 1), { maxTriangles: 4000 }),
  houseStreet = outward((o, f) => buildHouse(o, f, 2), { maxTriangles: 16000 }),
  houseCloseup = outward((o, f) => buildHouse(o, f, 3));
const root = 'content/worldgen/source/places/tj/tju/qeysarieh_bazaar_isfahan',
  camera = [155, 145, 180],
  look = [0, 3, 0];
export const houseModel = {
  id: P.model,
  key: P.model,
  cell: 'tj/tju',
  title: 'Qeysarieh Bazaar, Isfahan',
  recipe: 'house-model.mjs',
  surfaces,
  build: outward(buildHouse),
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief: P.limitations.join(' '),
  camera,
  lookAt: look,
  portableGroundY: -0.53,
  // The site grade makes the ground under the whole building level.
  mediumFiContext: { scale: 1, groundY: 0 },
  embeddedCanonicalGraphs: [
    'brick',
    'plaster_lime',
    'stone_sandstone',
    'tile_ceramic',
    'wood_plain',
  ],
  qaCameras: [
    { name: 'portal-from-the-square', position: [16.5, 2, 52], lookAt: [13.7, 5.4, 30] },
    {
      name: 'through-the-hall-from-the-north-exit',
      position: hall.point(hall.L - 1.5, P.floor + 1.7, 0.2),
      lookAt: hall.point(hall.L - 40, P.floor + 2.4),
    },
    {
      name: 'north-exit-to-the-covered-passage',
      position: [-1, 2, -58],
      lookAt: [P.mainHall.end[0], 3, P.mainHall.end[1]],
    },
    { name: 'main-portal-and-vaulted-roof', position: [48, 19, 85], lookAt: [12, 5, 28] },
    { name: 'whole-three-courts-and-entire-roof', position: [-130, 170, -145], lookAt: look },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-qeysarieh-building-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.4,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.25, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.12, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.01, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense:
    'Originaldeterministicproceduralgeometry/repositorylicense. OriginalcompleteOSMnumericalplan/ODbLcredit; clearedpublishedQuallaCoste1840engraving/death1879/1867publication publicdomain, nativeoriginalbytes/expirygrant bound. No photo-derivedcolorpixels orcommercialimagery. Wholeexterior/vault/portal/finish estimatesexplicit.',
};
