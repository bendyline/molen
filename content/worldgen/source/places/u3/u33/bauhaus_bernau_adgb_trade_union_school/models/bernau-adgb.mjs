import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  red: { slot: 'door', graph: 'metal_painted', roughness: 0.85 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.8 },
  clear: {
    slot: 'window',
    localRef: 'palette:#9bb7bd',
    name: 'Bernau corridor clear glazing',
    roughness: 0.24,
    alphaMode: 'BLEND',
    baseColorFactor: [0.85, 0.9, 0.93, 0.48],
    doubleSided: true,
  },
};
const c = Object.fromEntries(
  Object.entries({
    wall: 'ddc28a',
    warm: 'c8ac73',
    band: 'b2ada0',
    base: '867b5e',
    roof: '3e4642',
    steel: '68716c',
    dark: '3f4946',
    window: '596b72',
    frost: '81948c',
    red: 'a93825',
    clear: '9bafb1',
  }).map(([k, v]) => [k, rgb(v)]),
);
const { u, v } = site.axes;
const P = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const W = (p, y) => {
  const [x, z] = P(p);
  return [x, y, z];
};
const { main, corridor, gym } = site.plan;
const d = main[42].map((x, i) => x - main[41][i]),
  len = Math.hypot(...d);
const dormU = d.map((x) => x / len),
  dormV = [-dormU[1], dormU[0]];
const dorm = ([x, z]) => [x * dormU[0] + z * dormU[1], x * dormV[0] + z * dormV[1]];
const D = ([x, z]) => [x * dormU[0] + z * dormV[0], x * dormU[1] + z * dormV[1]];
const draw = (out, F, a, b, lo, hi, d, role, tint) => {
  if (b - a < 0.003 || hi - lo < 0.003) return;
  const p = F.P,
    q = [p(a, lo, d), p(b, lo, d), p(b, hi, d), p(a, hi, d)];
  if (role === 'window')
    out.addQuad(
      role,
      'metric:uv',
      q,
      [F.normal[0], 0, F.normal[1]],
      [
        [0.32, 0.32],
        [0.68, 0.32],
        [0.68, 0.68],
        [0.32, 0.68],
      ],
      tint,
    );
  else quad4(out, role, ...q, tint);
};
const transform = (ring, T = P) => ring.map(T);
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const cuts = (ring, axis, n, keepLess) => {
  const out = [],
    inside = (p) => (keepLess ? p[axis] <= n : p[axis] >= n);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (inside(a) !== inside(b)) {
      const t = (n - a[axis]) / (b[axis] - a[axis]);
      out.push(a.map((v, j) => v + (b[j] - v) * t));
    }
    if (inside(b)) out.push(b);
  }
  return out.filter(
    (p, i) => Math.hypot(...p.map((v, j) => v - out[(i + 1) % out.length][j])) > 0.006,
  );
};
function cap(out, ring, height, faceUp, role, tint) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = ids.slice(i, i + 3).map((k) => ring[k]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.00002) continue;
    const points = area < 0 === faceUp ? [a, b, c] : [a, c, b];
    tri(out, role, ...points.map((p) => [p[0], height(p), p[1]]), tint);
  }
}
function slab(out, ring, lo, hi, role = 'roof', tint = c.roof, T = P) {
  const edges = outwardRing(transform(ring, T));
  for (let i = 0; i < edges.length; i++) {
    const [x, z] = edges[i],
      [p, q] = edges[(i + 1) % edges.length];
    if (Math.hypot(x - p, z - q) < 0.002) continue;
    quad4(out, role, [x, lo, z], [p, lo, q], [p, hi, q], [x, hi, z], tint);
  }
  cap(out, edges, () => hi, true, role, tint);
  cap(out, edges, () => lo, false, role, tint);
}
function glazedWall(out, F, lo, hi, openings, detail, tint = c.wall) {
  const stops = [...new Set([0, F.length, ...openings.flatMap((w) => [w.a, w.b])])].sort(
    (a, b) => a - b,
  );
  if (detail <= 1) draw(out, F, 0, F.length, lo, hi, 0, 'brick', tint);
  else
    for (let j = 1; j < stops.length; j++) {
      const a = stops[j - 1],
        b = stops[j],
        m = (a + b) / 2;
      let base = lo;
      for (const w of openings.filter((q) => q.a < m && q.b > m).sort((a, b) => a.lo - b.lo)) {
        draw(out, F, a, b, base, w.lo, 0, 'brick', tint);
        base = w.hi;
      }
      draw(out, F, a, b, base, hi, 0, 'brick', tint);
    }
  const wholeRows = new Map();
  if (detail === 0)
    for (const w of openings) {
      const old = wholeRows.get(w.lo);
      if (old) old.b = w.b;
      else wholeRows.set(w.lo, { ...w });
    }
  for (const w of detail === 0 ? wholeRows.values() : openings) {
    const { a, b, lo, hi } = w,
      depth = detail <= 1 ? 0.025 : -0.2;
    const p = F.P;
    if (detail > 1) {
      quad4(out, 'brick', p(a, lo, 0), p(a, lo, depth), p(a, hi, depth), p(a, hi, 0), tint);
      quad4(out, 'brick', p(b, lo, depth), p(b, lo, 0), p(b, hi, 0), p(b, hi, depth), tint);
      quad4(out, 'brick', p(a, hi, depth), p(b, hi, depth), p(b, hi, 0), p(a, hi, 0), tint);
      quad4(out, 'brick', p(a, lo, 0), p(b, lo, 0), p(b, lo, depth), p(a, lo, depth), tint);
    }
    draw(out, F, a, b, lo, hi, depth + 0.005, 'window', w.frost ? c.frost : c.window);
    if (detail <= 1) continue;
    const role = w.red ? 'red' : 'steel',
      tone = w.red ? c.red : c.dark;
    const bar = (a, b, y0, y1, color = tone) =>
      detail > 2
        ? fbox(out, role, F, a, b, y0, y1, depth + 0.009, depth + 0.055, color)
        : draw(out, F, a, b, y0, y1, depth + 0.024, role, color);
    bar(a, a + 0.055, lo, hi);
    bar(b - 0.055, b, lo, hi);
    bar(a + 0.055, b - 0.055, hi - 0.05, hi);
    bar(a + 0.055, b - 0.055, lo, lo + 0.049);
    if (w.split && detail > 1) {
      for (let i = 1; i < w.split; i++) {
        const x = a + ((b - a) * i) / w.split;
        bar(x - 0.025, x + 0.025, lo, hi, c.steel);
      }
      if (hi - lo > 0.85) bar(a + 0.045, b - 0.045, hi - 0.325, hi - 0.29, c.steel);
    }
  }
}
function openingRow(length, y, height, count, fraction, options = {}) {
  const inset = Math.min(0.82, length * 0.095),
    span = (length - 2 * inset) / count;
  return Array.from({ length: count }, (_, i) => {
    const mid = inset + (i + 0.5) * span,
      w = (span * fraction) / 2;
    return { a: mid - w, b: mid + w, lo: y, hi: y + height, ...options };
  });
}
function shell(out, ring, lo, hi, windows, detail, transformCoord = P) {
  const edges = outwardRing(transform(ring, transformCoord));
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i],
      b = edges[(i + 1) % edges.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.012) continue;
    const F = wallFace(a, b);
    glazedWall(out, F, lo, hi, windows(F, a, b), detail);
  }
  slab(out, ring, hi, hi + 0.11, 'roof', c.roof, transformCoord);
}
const section = main.map(dorm),
  mainBase = 0.88;
function mainSchool(out, detail) {
  const all = cuts(section, 0, -11.13, true);
  const refectory = cuts(all, 1, -9.93, false),
    curve = cuts(all, 1, -9.93, true);
  shell(
    out,
    refectory,
    -1.66,
    7.08,
    (F) => {
      if (F.length < 5.8) return [];
      const front = F.normal[1] > 0.35;
      return [
        ...openingRow(
          F.length,
          front ? 2.15 : 1.3,
          front ? 2.22 : 2.08,
          Math.max(2, Math.round(F.length / 4.7)),
          0.78,
          { split: 3 },
        ),
        ...openingRow(F.length, 5.08, 0.92, Math.max(2, Math.round(F.length / 4.4)), 0.69, {
          split: 2,
        }),
      ];
    },
    detail,
    (p) => P(D(p)),
  );
  shell(
    out,
    curve,
    -0.92,
    4.31,
    (F) =>
      F.length < 4
        ? []
        : openingRow(F.length, 1.52, 1.66, Math.max(1, Math.round(F.length / 3.2)), 0.7, {
            split: 2,
          }),
    detail,
    (p) => P(D(p)),
  );
  slab(out, rect(-37.32, -18.1, -4.75, 14.4), 7.07, 8.3, 'brick', c.wall, (p) => P(D(p)));
  slab(out, rect(-37.43, -18.02, -4.88, 14.5), 8.28, 8.43, 'roof', c.roof, (p) => P(D(p)));
  const lightFace = wallFace(P(D([-36.77, 14.41])), P(D([-18.21, 14.41])));
  draw(out, lightFace, 1.0, lightFace.length - 1, 7.36, 7.91, 0.016, 'window', c.window);
  if (detail > 0)
    for (const x of [-38.32, -36.87, -35.42]) {
      slab(out, rect(x, x + 0.62, -4.5, -3.88), 7.09, 9.13, 'brick', c.warm, (p) => P(D(p)));
      slab(out, rect(x - 0.07, x + 0.69, -4.57, -3.8), 9.13, 9.23, 'concrete', c.band, (p) =>
        P(D(p)),
      );
    }
}
const floor = [0.77, 0.21, -0.71, -1.75, -2.77];
const xStops = [-11.14, section[4][0], section[2][0], section[0][0], section[50][0], 96.8];
const bayColor = ['77706a', '4d687e', '526c58', 'a88a42', 'a64f3e'].map(rgb);
function dormitories(out, detail) {
  for (let i = 0; i < 5; i++) {
    const body = cuts(cuts(section, 0, xStops[i], false), 0, xStops[i + 1], true);
    const ring = i === 0 ? cuts(body, 1, 7.34, true) : body;
    const y = floor[i],
      roof = y + 8.55;
    shell(
      out,
      ring,
      y - 1.8,
      roof,
      (F) => {
        const nx = F.normal[0],
          nz = F.normal[1],
          s = nx * v[0] + nz * v[1];
        if (F.length < 2.5 || Math.abs(s) < 0.5) return [];
        const southeast = s > 0.5;
        const count = Math.max(1, Math.round(F.length / (southeast ? 3.55 : 5.45)));
        const rows = [];
        for (let level = 0; level < 3; level++)
          rows.push(
            ...openingRow(
              F.length,
              y + (0.64 + level * 2.66) + (southeast ? 0 : 1.28),
              southeast ? 1.75 : 0.38,
              count,
              southeast ? 0.68 : 0.76,
              { split: southeast ? 3 : 4 },
            ),
          );
        if (southeast && detail > 0)
          rows.push(...openingRow(F.length, y - 1.16, 0.77, count, 0.7, { split: 2 }));
        return rows;
      },
      detail,
      (p) => P(D(p)),
    );
    const exterior = outwardRing(transform(ring, (p) => P(D(p))));
    for (let j = 0; j < exterior.length; j++) {
      const a = exterior[j],
        b = exterior[(j + 1) % exterior.length];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 4) continue;
      const F = wallFace(a, b),
        s = F.normal[0] * v[0] + F.normal[1] * v[1];
      if (Math.abs(s) < 0.5) continue;
      for (let k = 0; k < 3; k++) {
        const top = y + k * 2.66 + (s > 0 ? 2.39 : 2.32);
        draw(out, F, 0.13, F.length - 0.13, top, top + 0.28, 0.012, 'concrete', c.band);
      }
      if (s < 0 && detail === 3 && F.length > 10) {
        for (let k = 0; k < 3; k++)
          draw(
            out,
            F,
            0.14,
            0.3,
            y + k * 2.65 + 1.25,
            y + k * 2.65 + 1.62,
            0.019,
            'steel',
            bayColor[i],
          );
      }
    }
  }
}
function glassStrip(
  out,
  a,
  b,
  baseA,
  baseB,
  h,
  detail,
  { clear = false, trim = 0.05, pitch = 1.3 } = {},
) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length < 0.035) return;
  const lerp = (t, y) =>
    W(
      a.map((v, j) => v + (b[j] - v) * t),
      baseA + (baseB - baseA) * t + y,
    );
  const places = Math.max(1, Math.round(length / (detail === 0 ? 5.1 : pitch)));
  const q = [lerp(0, 0), lerp(1, 0), lerp(1, h), lerp(0, h)];
  if (clear && detail > 1) quad4(out, 'clear', ...q, c.clear);
  else {
    const F = wallFace(P(a), P(b));
    out.addQuad(
      'window',
      'metric:uv',
      q,
      [F.normal[0], 0, F.normal[1]],
      [
        [0.35, 0.4],
        [0.64, 0.4],
        [0.64, 0.61],
        [0.35, 0.61],
      ],
      c.window,
    );
  }
  const horizontal = [0, h];
  if (detail > 0) horizontal.push(h * 0.47);
  for (const y of horizontal) {
    const major = y === 0 || y === h,
      w = major ? trim : 0.025;
    if (detail > 0 && major) beamPath(out, 'red', [lerp(0, y), lerp(1, y)], w, w, c.red);
    else
      quad4(
        out,
        major ? 'red' : 'steel',
        lerp(0, y - w),
        lerp(1, y - w),
        lerp(1, y + w),
        lerp(0, y + w),
        major ? c.red : c.steel,
      );
  }
  if (detail > 0)
    for (let k = 0; k <= places; k++) {
      const t = k / places,
        major = k === 0 || k === places || k % 4 === 0,
        w = (major ? trim : 0.018) / length;
      quad4(
        out,
        major ? 'red' : 'steel',
        lerp(t - w, 0),
        lerp(t + w, 0),
        lerp(t + w, h),
        lerp(t - w, h),
        major ? c.red : c.steel,
      );
    }
}
function glassRoom(out, ring, y, h, detail) {
  slab(out, ring, y - 0.76, y, 'concrete', c.band);
  const edge = outwardRing(ring);
  for (let j = 0; j < edge.length; j++)
    glassStrip(out, edge[j], edge[(j + 1) % edge.length], y, y, h, detail, {
      clear: true,
      pitch: 1.08,
    });
  slab(out, ring, y + h, y + h + 0.13, 'roof', c.roof);
}
const corridorFloor = (x) => {
  const points = [
    [-12, 0.89],
    [8, 0.5],
    [31, -0.24],
    [52, -1.02],
    [75, -2.16],
    [97, -3.1],
  ];
  const i = points.findIndex((row) => row[0] >= x);
  if (i === 0) return points[0][1];
  if (i < 0) return points.at(-1)[1];
  const [a, b] = points.slice(i - 1, i + 1);
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
function glazedConnector(out, detail) {
  const shape = [
    corridor[0],
    [8, -4.18],
    [31, -4.18],
    [52, -4.18],
    [75, -4.18],
    ...corridor.slice(1, 6),
    [96.43, 2.66],
    [-11.56, 2.64],
  ];
  const ring = outwardRing(shape),
    floor = (p) => corridorFloor(p[0]);
  // Sloped floor and roof follow the host grade along the whole outer corridor.
  const roof = transform(ring);
  const floorAtLocal = ([x, z]) => corridorFloor(x * u[0] + z * u[1]);
  cap(out, roof, floorAtLocal, true, 'concrete', c.band);
  cap(out, roof, (p) => 3.06 + floorAtLocal(p), true, 'roof', c.roof);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      ya = floor(a),
      yb = floor(b);
    if (Math.min(a[1], b[1]) < -0.9) {
      glassStrip(out, a, b, ya + 0.14, yb + 0.14, 2.76, detail, { clear: true, pitch: 1.34 });
      quad4(
        out,
        'concrete',
        W(a, ya - 0.79),
        W(b, yb - 0.79),
        W(b, yb + 0.12),
        W(a, ya + 0.12),
        c.band,
      );
      quad4(out, 'roof', W(a, ya + 2.9), W(b, yb + 2.9), W(b, yb + 3.06), W(a, ya + 3.06), c.roof);
    }
  }
}
function wintergarden(out, detail) {
  const rim = [...main.slice(6, 11), [-9.62, 7.53], [-0.55, 7.39]];
  glassRoom(out, rim, mainBase, 3.31, detail);
}
function sportsWing(out, detail) {
  const fy = -3.82,
    top = 3.83;
  shell(
    out,
    gym,
    fy - 1.34,
    top,
    (F) => {
      if (F.length < 4.5) return [];
      const count = Math.max(2, Math.round(F.length / 5.1));
      const wide = Math.abs(F.normal[0] * u[0] + F.normal[1] * u[1]) > 0.77;
      return wide
        ? openingRow(F.length, fy + 0.63, 3.2, count, 0.78, { split: 4 })
        : [
            ...openingRow(F.length, fy + 0.66, 1.76, count, 0.78, { split: 3 }),
            ...openingRow(F.length, top - 1.58, 0.87, count, 0.73, { split: 3 }),
          ];
    },
    detail,
  );
  // The original glazed stair rises along the short southeast return beside the corridor mouth.
  const F = wallFace(P(gym[2]), P(gym[1]));
  const start = F.origin,
    along = F.along,
    normal = F.normal;
  const S = (t, d) => [
    start[0] + along[0] * t + normal[0] * d,
    start[1] + along[1] * t + normal[1] * d,
  ];
  const [a, b, x, y] = [S(0.75, 0), S(F.length - 0.56, 0), S(F.length - 0.56, 2.69), S(0.75, 2.69)];
  const toPlan = ([x, z]) => [x * u[0] + z * u[1], x * v[0] + z * v[1]];
  const low = fy + 0.45,
    high = fy + 5.02;
  const bottom = [low, high, high, low],
    rim = [a, b, x, y].map(toPlan);
  quad4(out, 'concrete', W(rim[0], low), W(rim[1], high), W(rim[2], high), W(rim[3], low), c.band);
  quad4(
    out,
    'roof',
    W(rim[0], low + 3.11),
    W(rim[3], low + 3.11),
    W(rim[2], high + 3.11),
    W(rim[1], high + 3.11),
    c.roof,
  );
  for (let i = 1; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    const a = rim[j],
      b = rim[i],
      A = bottom[j],
      B = bottom[i];
    glassStrip(out, a, b, A + 0.38, B + 0.38, 2.58, detail, { clear: true, pitch: 1.12 });
    quad4(
      out,
      'concrete',
      W(a, A - 0.188),
      W(b, B - 0.188),
      W(b, B + 0.38),
      W(a, A + 0.38),
      c.band,
    );
    quad4(out, 'roof', W(a, A + 2.95), W(b, B + 2.95), W(b, B + 3.11), W(a, A + 3.11), c.roof);
  }
  if (detail > 0) {
    for (const t of [2.95, 6.27, 9.8, 12.21]) {
      const [x, z] = toPlan(S(t, 2.57)),
        highY = low + ((high - low) * t) / F.length;
      slab(
        out,
        rect(x - 0.2, x + 0.2, z - 0.2, z + 0.2),
        fy - 0.7,
        highY - 0.1,
        'concrete',
        c.band,
      );
    }
    if (detail > 1) {
      const n = detail === 3 ? 28 : 17;
      for (let j = 0; j < n; j++) {
        const t0 = (j / n) * (F.length - 1.4) + 0.75,
          t1 = ((j + 1) / n) * (F.length - 1.4) + 0.75;
        const ring = [S(t0, 0.07), S(t1, 0.07), S(t1, 2.63), S(t0, 2.63)].map(toPlan);
        const step = low + ((high - low) * (j + 1)) / n;
        slab(out, ring, step - 0.19, step, 'concrete', c.band);
      }
    }
  }
}
function build(out, detail) {
  mainSchool(out, detail);
  dormitories(out, detail);
  glazedConnector(out, detail);
  wintergarden(out, detail);
  sportsWing(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
