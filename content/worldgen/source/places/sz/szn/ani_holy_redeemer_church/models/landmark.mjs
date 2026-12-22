import { readFileSync } from 'node:fs';
import {
  block,
  closed,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'stone_sandstone_raw', 0.93),
  carved: surface('trim', 'stone_sandstone_raw', 0.86),
  dark: surface('trim', 'stone_basalt_raw', 0.93),
  rubble: surface('foundation', 'stone_limestone_weathered', 0.97),
  roof: surface('roof', 'stone_limestone_raw', 0.95),
  plaster: surface('wall', 'plaster_lime', 0.96),
};
const P = palette({
  ochre: '9a7d65',
  warm: 'a98b73',
  umber: '7d6f60',
  charcoal: '797772',
  red: '9c745e',
  chisel: 'ae977d',
  edge: 'aa9a81',
  core: '9b8d74',
  broken: '887b67',
  earth: '817862',
  moss: '7d7a58',
  interior: 'b7ab98',
  light: 'c1b19d',
  dark: '585046',
  shadow: '685a4e',
});
const { groundGrades } = JSON.parse(
  readFileSync(new URL('../redeemer-plan.json', import.meta.url), 'utf8'),
);
const RAD = Math.PI / 180;
const START = 77.2 * RAD,
  END = 266.65 * RAD;
const BASE = 2.67,
  BASE_TOP = 12.45,
  DRUM_LOW = 14.3,
  DRUM_HIGH = 22.63,
  PEAK = 27.0;
const OUTER = 9.16,
  OUTER_DRUM = 7.28,
  INNER = 6.66,
  INNER_DRUM = 6.21;
/** How far the masonry goes into the ground the plan gives, meters. */
const FOOTING = 1.6;
const S = [3, 6, 10, 15];
const limit = (x, a, b) => Math.max(a, Math.min(b, x));
const tone = (a, b, t) => a.map((c, i) => mix(c, b[i], t));
const rand = (a, b, c = 0) =>
  ((((a * 173 + b * 907 + c * 337 + a * b * 71 + 293) % 1021) + 1021) % 1021) / 1021;
const grade = (x, z) => {
  const center = groundGrades[4][2];
  return center - 0.254 * x + 0.101 * z + (z > 0 ? 0.034 * z : 0);
};
const polar = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const outward = (a) => [Math.cos(a), 0, Math.sin(a)];
const arch = (c, y, r, h, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const theta = (Math.PI * i) / n;
    return [c - r * Math.cos(theta), y + h * Math.sin(theta)];
  });
const opening = (q, n) =>
  q.round
    ? Array.from({ length: 2 * n }, (_, i) => {
        const a = (Math.PI * i) / n;
        return [q.c + q.r * Math.cos(a), q.k + q.r * Math.sin(a)];
      })
    : [[q.c - q.r, q.b], ...arch(q.c, q.k, q.r, q.h, n), [q.c + q.r, q.b]];
function fill(out, slot, outer, holes, project, normal, color) {
  const all = outer.concat(...holes);
  let start = outer.length;
  const at = holes.map((p) => {
    const i = start;
    start += p.length;
    return i;
  });
  const idx = earcut(all.flat(), at);
  for (let i = 0; i < idx.length; i += 3) {
    const ps = idx.slice(i, i + 3).map((q) => all[q]);
    const [[a, b], [c, d], [e, f]] = ps;
    if (Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-8)
      face(out, slot, ps.map(project), normal, color);
  }
}
const contained = ([u, v], ps) => {
  let inside = false;
  for (const [[a, b], [c, d]] of pairs(closed(ps)))
    if (b > v !== d > v && u < a + ((c - a) * (v - b)) / (d - b)) inside = !inside;
  return inside;
};
function wall(a, b, r, inside = false) {
  const A = polar(a, r, 0),
    B = polar(b, r, 0),
    angle = (a + b) * 0.5;
  const width = Math.hypot(B[0] - A[0], B[2] - A[2]);
  const N = outward(angle).map((n) => (inside ? -n : n));
  return {
    N,
    width,
    p(x, y, d = 0) {
      const t = x / width + 0.5;
      return [mix(A[0], B[0], t) + d * N[0], y, mix(A[2], B[2], t) + d * N[2]];
    },
  };
}
function panel(out, slot, w, a, b, y, h, d, c) {
  face(out, slot, [w.p(a, y, d), w.p(b, y, d), w.p(b, h, d), w.p(a, h, d)], w.N, c);
}
function roundBand(out, w, c, y, r, h, width, d, lod, inside = false) {
  const n = S[lod],
    a = arch(c, y, r, h, n),
    b = arch(c, y, r + width, h + width, n);
  for (let i = 0; i < n; i++) {
    face(
      out,
      'carved',
      [w.p(...b[i], d), w.p(...b[i + 1], d), w.p(...a[i + 1], d), w.p(...a[i], d)],
      w.N,
      tone(
        inside ? P.light : P.chisel,
        inside ? P.interior : P.warm,
        rand(i, Math.round(c * 13), 1) * 0.28,
      ),
    );
    if (lod >= 2 && i % 2 === 0) {
      const p = [mix(a[i][0], b[i][0], 0.5), mix(a[i][1], b[i][1], 0.5)];
      const N = [mix(a[i + 1][0], b[i + 1][0], 0.5), mix(a[i + 1][1], b[i + 1][1], 0.5)];
      const x = mix(p[0], N[0], 0.5),
        y = mix(p[1], N[1], 0.5);
      const d0 = width * 0.12;
      face(
        out,
        'dark',
        [
          [x, y - d0],
          [x + d0, y],
          [x, y + d0],
          [x - d0, y],
        ].map(([p, q]) => w.p(p, q, d + 0.012)),
        w.N,
        tone(P.edge, P.charcoal, 0.37),
      );
    }
  }
}
function pillar(out, w, x, y, h, r, lod, inner = false) {
  const n = lod === 0 ? 1 : lod === 1 ? 4 : 7;
  const p = (a, b) => w.p(x + r * Math.sin(a), b, 0.034 + r * Math.cos(a));
  const c = inner ? P.light : P.chisel;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / n,
      b = -Math.PI / 2 + (Math.PI * (i + 1)) / n;
    face(out, 'carved', [p(a, y), p(b, y), p(b, h), p(a, h)], w.N, c);
  }
  if (lod > 0) {
    for (const t of [y, h - 0.1])
      panel(out, 'carved', w, x - r * 1.38, x + r * 1.38, t - 0.07, t + 0.12, r * 0.84, c);
  }
}
function openingRim(out, w, q, lod) {
  const h = opening(q, S[lod]);
  for (const [[a, b], [c, d]] of pairs(closed(h))) {
    const p = w.p(a, b),
      r = w.p(c, d);
    const dx = r[0] - p[0],
      dz = r[2] - p[2];
    face(
      out,
      'carved',
      [p, r, w.p(c, d, -0.78), w.p(a, b, -0.78)],
      [(d - b) * dx, -Math.hypot(dx, dz), (d - b) * dz],
      P.shadow,
    );
  }
  if (q.round) {
    const ext = opening({ ...q, r: q.r + 0.11 }, S[lod]);
    const n = h.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(
        out,
        'carved',
        [w.p(...ext[i], 0.12), w.p(...ext[j], 0.12), w.p(...h[j], 0.13), w.p(...h[i], 0.13)],
        w.N,
        P.chisel,
      );
    }
  } else {
    roundBand(out, w, q.c, q.k, q.r, q.h, q.door ? 0.2 : 0.079, 0.124, lod);
    if (q.door && lod > 1) {
      roundBand(out, w, q.c, q.k, q.r + 0.24, q.h + 0.24, 0.091, 0.19, lod);
      for (const n of [-1, 1]) pillar(out, w, q.c + n * (q.r + 0.24), q.b, q.k, 0.16, lod);
    }
  }
}
function blocksOnWall(out, w, outer, holes, lod, index, upper) {
  const dy = lod === 1 ? 0.68 : lod === 2 ? 0.46 : 0.38;
  const dx = lod === 1 ? 0.88 : lod === 2 ? 0.78 : 0.61;
  const half = w.width * 0.5;
  const bottom = upper ? DRUM_LOW + 0.06 : BASE + 0.04;
  const top = upper ? DRUM_HIGH - 0.12 : BASE_TOP - 0.22;
  for (let j = 0; bottom + j * dy < top; j++) {
    const y = bottom + j * dy,
      h = y + dy * 0.967;
    for (let i = 0; i * dx < 2 * half; i++) {
      const a = -half + i * dx + (j % 2) * dx * 0.42 + 0.026,
        b = a + dx * 0.952;
      const checks = [
        [a, y],
        [b, y],
        [b, h],
        [a, h],
        [(a + b) * 0.5, (y + h) * 0.5],
      ];
      if (
        !checks.every((p) => contained(p, outer)) ||
        holes.some(
          (p) =>
            checks.some((s) => contained(s, p)) ||
            p.some(([u, v]) => u > a && u < b && v > y && v < h),
        )
      )
        continue;
      const t = rand(i, j, index);
      if (lod === 1 && t < 0.58) continue;
      const color =
        t < 0.15 ? P.charcoal : t < 0.35 ? P.umber : t > 0.76 ? P.red : t > 0.57 ? P.warm : P.ochre;
      panel(
        out,
        t < 0.15 ? 'dark' : 'wall',
        w,
        a,
        b,
        y,
        h,
        0.014,
        tone(color, P.edge, rand(j, index, i) * 0.26),
      );
    }
  }
}
function rim(out, start, end, section, lod, slot, color) {
  const n = lod === 0 ? 10 : lod === 1 ? 15 : 26;
  for (let i = 0; i < n; i++) {
    const a = mix(start, end, i / n),
      b = mix(start, end, (i + 1) / n);
    for (const [[r, y], [s, h]] of pairs(section))
      face(
        out,
        slot,
        [polar(a, r, y), polar(b, r, y), polar(b, s, h), polar(a, s, h)],
        outward((a + b) * 0.5),
        color,
      );
  }
}
function facade(out, lod, upper) {
  const n = upper ? 9 : 10,
    start = upper ? START + 0.045 : START,
    end = upper ? END - 0.058 : END;
  const rt = upper ? OUTER_DRUM : OUTER,
    bottom = upper ? DRUM_LOW : BASE,
    top = upper ? DRUM_HIGH : BASE_TOP - 0.17;
  for (let i = 0; i < n; i++) {
    const a = mix(start, end, i / n),
      b = mix(start, end, (i + 1) / n);
    const w = wall(a, b, rt),
      H = w.width * 0.5;
    const low = 0;
    const outer = [
      [-H, bottom],
      [H, bottom],
      [H, top - low],
      [-H, top - low],
    ];
    const apertures = [];
    if (upper && i % 2 === 1) apertures.push({ c: 0.01, r: 0.18, b: 15.31, k: 18.3, h: 0.23 });
    if (!upper && i === 0)
      apertures.push({ c: -0.37, r: 0.73, b: BASE + 0.07, k: 5.08, h: 0.74, door: true });
    if (!upper && i === 2 && lod > 0) apertures.push({ c: 0.39, r: 0.204, k: 5.75, round: true });
    const cuts = apertures.map((q) => opening(q, S[lod]));
    fill(
      out,
      'wall',
      outer,
      cuts,
      ([x, y]) => w.p(x, y),
      w.N,
      tone(P.ochre, P.warm, rand(i, 7) * 0.27),
    );
    for (const q of apertures) openingRim(out, w, q, lod);
    const k = upper ? 19.68 : 8.57;
    const r = H - 0.16;
    roundBand(out, w, 0, k, r, upper ? 1.28 : 1.23, upper ? 0.196 : 0.217, 0.105, lod);
    if (lod >= 2) roundBand(out, w, 0, k, r + 0.245, upper ? 1.53 : 1.48, 0.067, 0.099, lod);
    const bottomShaft = upper ? DRUM_LOW + 0.23 : BASE + 0.31;
    pillar(out, w, -H + 0.13, bottomShaft, k, upper ? 0.101 : 0.128, lod);
    if (i === n - 1) pillar(out, w, H - 0.15, bottomShaft, k, 0.116, lod);
    if (lod > 0) blocksOnWall(out, w, outer, cuts, lod, i + (upper ? 34 : 0), upper);
    if (lod > 0 && !upper && i >= 2 && i <= 6) {
      const lo = BASE + 0.04;
      const far = -H + 0.14 + rand(i, 72) * 0.31,
        near = H - 0.085 - rand(i, 83) * 0.28;
      const widths = [far, far * 0.55, -0.06, near * 0.6, near];
      const patches = widths.map((x, j) => [
        x,
        lo + 0.52 + rand(j * 13 + i * 5, i * 3 + 17, 51) * (1.12 + (i % 3) * 0.4),
      ]);
      const shape = [[far, lo], [near, lo], ...patches.reverse()];
      fill(
        out,
        'rubble',
        shape,
        [],
        ([x, y]) => w.p(x, y, 0.035),
        w.N,
        tone(P.core, P.edge, rand(i, 41) * 0.46),
      );
      if (lod >= 2)
        for (let m = 0; m < 31; m++) {
          const x = mix(far + 0.14, near - 0.14, rand(m, i, 62)),
            y = lo + 0.11 + rand(m, i, 47) * 2.38;
          if (!contained([x, y], shape)) continue;
          const cloud = [
            [-0.13, 0],
            [-0.075, 0.089],
            [0.109, 0.066],
            [0.131, -0.027],
          ];
          face(
            out,
            'rubble',
            cloud.map(([a, b]) => w.p(x + a, y + b, 0.044)),
            w.N,
            tone(P.core, P.edge, rand(i, m, 14) * 0.56),
          );
        }
    }
    if (lod >= 2 && !upper && i < 5) {
      const C = i === 0 ? -0.35 : 0.1;
      for (let row = 0; row < (i < 3 ? 5 : 2); row++) {
        for (let j = 0; j < 10; j++) {
          const y = 10.69 + row * 0.103,
            x = C - H * 0.65 + j * 0.113 + rand(row, j, i) * 0.042;
          if (x > H - 0.15) continue;
          panel(out, 'dark', w, x, x + 0.022, y, y + 0.065, 0.035, tone(P.ochre, P.charcoal, 0.31));
        }
      }
    }
  }
}
function cutShell(out, lod) {
  for (const [i, angle] of [START, END].entries()) {
    const sign = i === 0 ? -1 : 1;
    const N = [-Math.sin(angle) * sign, 0, Math.cos(angle) * sign];
    const slices = [
      [BASE - 0.08, OUTER, INNER - 0.19],
      [4.08, OUTER, INNER - 0.19],
      [5.9, OUTER, INNER - 0.19],
      [8.13, OUTER, INNER - 0.19],
      [10.25, OUTER, INNER - 0.18],
      [BASE_TOP, OUTER + 0.17, 6.6],
      [DRUM_LOW, OUTER_DRUM, INNER_DRUM],
      [16.57, OUTER_DRUM + 0.06, INNER_DRUM],
      [18.44, OUTER_DRUM - 0.08, INNER_DRUM],
      [20.31, OUTER_DRUM - 0.05, INNER_DRUM],
      [DRUM_HIGH, OUTER_DRUM, INNER_DRUM],
    ];
    const p = (entry, f) => {
      const [y, out, inside] = entry;
      const adjustment =
        (i === 0 ? 0.045 : -0.058) * limit((y - BASE_TOP) / (DRUM_LOW - BASE_TOP), 0, 1);
      return polar(angle + adjustment, mix(inside, out, f), y);
    };
    for (const [[below, above], j] of pairs(slices).map((p, i) => [p, i])) {
      const ps = [p(below, 0), p(below, 1), p(above, 1), p(above, 0)];
      face(out, 'rubble', [ps[0], ps[1], ps[2]], N, tone(P.core, P.earth, rand(i, j) * 0.4));
      face(out, 'rubble', [ps[2], ps[3], ps[0]], N, tone(P.core, P.dark, rand(j, i) * 0.22));
      if (lod < 2) continue;
      const counts = lod === 2 ? 6 : 14;
      for (let k = 0; k < counts; k++) {
        const t = 0.1 + rand(k, j, i) * 0.8,
          f = 0.14 + rand(j, k, i) * 0.71;
        const base0 = p(below, f),
          top = p(above, f);
        const ctr = base0.map((x, i) => mix(x, top[i], t) + N[i] * 0.024);
        const size = 0.075 + rand(k, i, j) * 0.117;
        const points = [
          [-1, -1],
          [1, -0.65],
          [0.84, 1],
          [-0.65, 0.94],
        ].map(([f, h]) => [
          ctr[0] + Math.cos(angle) * f * size,
          ctr[1] + h * size * 0.54,
          ctr[2] + Math.sin(angle) * f * size,
        ]);
        face(out, 'rubble', points, N, tone(P.core, P.edge, rand(k, j, 82) * 0.57));
      }
    }
  }
}
function dome(out, lod) {
  const n = [9, 15, 23, 31][lod],
    start = START + 0.045,
    end = END - 0.058;
  const section = [
    [7.28, DRUM_HIGH - 0.08],
    [7.27, 22.87],
    [6.95, 23.3],
    [6.04, 24.43],
    [4.85, 25.34],
    [3.63, 26.08],
    [2.28, 26.71],
    [0.24, PEAK],
  ];
  rim(
    out,
    start,
    end,
    [
      [INNER_DRUM, DRUM_HIGH - 0.075],
      [6.89, DRUM_HIGH - 0.562],
    ],
    lod,
    'rubble',
    P.core,
  );
  const compact =
    lod === 0 ? [section[0], section[2], section[4], section[6], section[7]] : section;
  const uplift = (i, j) => (j < 2 ? 0 : (rand(i, j, 51) - 0.48) * (lod > 1 ? 0.3 : 0.13));
  const point = (i, j, inner = false) => {
    const [r, y] = compact[j];
    const variation = j === 0 ? 0 : (rand(j, i, 62) - 0.52) * (lod > 1 ? 0.16 : 0.049);
    const angle = mix(start, end, i / n) + (i === 0 || i === n ? variation * 0.21 : 0);
    return polar(
      angle,
      Math.max(0.18, r + variation - (inner ? 0.38 : 0)),
      y + uplift(i, j) - (inner ? 0.48 : 0),
    );
  };
  for (let j = 0; j < compact.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = point(i, j),
        b = point(i + 1, j),
        c = point(i + 1, j + 1),
        d = point(i, j + 1);
      const t = rand(i + 17, j, 38);
      const color = tone(P.broken, t > 0.64 ? P.edge : t > 0.27 ? P.core : P.moss, 0.38 + t * 0.36);
      const top = outward(mix(start, end, (i + 0.5) / n));
      face(out, 'roof', [a, b, c], up, color);
      face(out, 'roof', [a, c, d], up, color);
      if (lod >= 2 && t > 0.27) {
        const q = (u, v, y) =>
          a.map((p, k) => p + (c[k] - p) * u + (d[k] - p) * v + (k === 1 ? y : 0));
        const h = 0.019 + rand(i, j, 74) * 0.048;
        face(
          out,
          'roof',
          [q(0.18, 0.11, h), q(0.43, 0.063, h + 0.014), q(0.5, 0.24, h + 0.027), q(0.25, 0.275, h)],
          up,
          tone(color, P.core, 0.38),
        );
      }
      if (lod > 0 || j % 2 === 0) {
        const e = point(i, j, true),
          f = point(i + 1, j, true),
          g = point(i + 1, j + 1, true),
          h = point(i, j + 1, true);
        face(out, 'rubble', [e, f, g], [0, -1, 0], tone(P.core, P.dark, rand(i, j, 92) * 0.36));
        face(out, 'rubble', [e, g, h], [0, -1, 0], tone(P.core, P.dark, rand(i, j, 92) * 0.36));
      }
      if (i === 0 || i === n - 1) {
        const k = i === 0 ? i : i + 1,
          edgeN = [1, 0.02, -top[0] * 0.21];
        face(
          out,
          'rubble',
          [point(k, j), point(k, j + 1), point(k, j + 1, true), point(k, j, true)],
          edgeN,
          P.edge,
        );
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const a = point(i, compact.length - 1),
      b = point(i + 1, compact.length - 1);
    face(out, 'roof', [a, b, [-0.14, PEAK - 0.04, 0]], up, P.edge);
  }
}
function interior(out, lod) {
  const n = lod === 0 ? 3 : lod === 1 ? 7 : lod === 2 ? 13 : 18;
  const start = START,
    end = END;
  for (let room = 0; room < 4; room++) {
    const a = mix(start, end, room / 4),
      b = mix(start, end, (room + 1) / 4);
    const pt = (i, y, r) => polar(mix(a, b, i / n), r, y);
    const r = (i) => INNER - 0.19 + Math.sin((Math.PI * i) / n) * 0.88;
    const archHeight = (i) => 8.75 + Math.sin((Math.PI * i) / n) * 1.24;
    for (let i = 0; i < n; i++) {
      const h = archHeight(i),
        k = archHeight(i + 1),
        A = r(i),
        B = r(i + 1);
      const inward = outward(mix(a, b, (i + 0.5) / n)).map((n) => -n);
      const panel = [
        pt(i, BASE + 0.02, A),
        pt(i + 1, BASE + 0.02, B),
        pt(i + 1, 6.9, B),
        pt(i, 6.9, A),
      ];
      face(
        out,
        'plaster',
        panel,
        inward,
        tone(P.interior, P.shadow, rand(i, room, 75) * (lod > 1 ? 0.28 : 0.11)),
      );
      face(
        out,
        'plaster',
        [pt(i, 6.9, A), pt(i + 1, 6.9, B), pt(i + 1, k, INNER - 0.18), pt(i, h, INNER - 0.18)],
        inward,
        tone(P.interior, P.core, rand(i, room, 29) * 0.41),
      );
      face(
        out,
        'wall',
        [
          pt(i, h, INNER - 0.18),
          pt(i + 1, k, INNER - 0.18),
          pt(i + 1, BASE_TOP, 6.6),
          pt(i, BASE_TOP, 6.6),
        ],
        inward,
        tone(P.edge, P.umber, rand(i, room, 93) * 0.44),
      );
      if (lod >= 2) {
        const y = 3.16 + rand(i, room, 41) * 3.2,
          t = y + 0.22 + rand(i, room, 68) * 0.58;
        const q0 = pt(i + 0.19, y, r(i + 0.19) - 0.025),
          q1 = pt(i + 0.82, y + 0.05, r(i + 0.82) - 0.025);
        const q2 = pt(i + 0.69, t, r(i + 0.69) - 0.034),
          q3 = pt(i + 0.18, t - 0.05, r(i + 0.18) - 0.034);
        face(
          out,
          'plaster',
          [q0, q1, q2],
          [...inward],
          tone(P.interior, P.red, rand(i, room, 33) * 0.48),
        );
        face(
          out,
          'plaster',
          [q0, q2, q3],
          [...inward],
          tone(P.interior, P.red, rand(i, room, 33) * 0.48),
        );
      }
    }
    const w = wall(a + 0.019, b - 0.018, INNER - 0.27, true);
    roundBand(out, w, 0, 8.71, w.width / 2 - 0.058, 1.25, 0.118, 0.043, lod, true);
    const w0 = w.width * 0.5 - 0.071;
    if (lod > 0) {
      pillar(out, w, -w0, BASE + 0.25, 8.75, 0.121, lod, true);
      pillar(out, w, w0, BASE + 0.25, 8.75, 0.124, lod, true);
    }
  }
  const drumStart = START + 0.045,
    drumEnd = END - 0.058;
  const facets = 9;
  for (let j = 0; j < facets; j++) {
    const a = mix(drumStart, drumEnd, j / facets),
      b = mix(drumStart, drumEnd, (j + 1) / facets);
    const c = mix(START, END, j / facets),
      d = mix(START, END, (j + 1) / facets);
    const w = wall(a, b, INNER_DRUM, true),
      h = w.width * 0.5;
    face(
      out,
      'wall',
      [
        polar(c, 6.6, BASE_TOP - 0.16),
        polar(d, 6.6, BASE_TOP - 0.16),
        polar(b, INNER_DRUM, DRUM_LOW + 0.01),
        polar(a, INNER_DRUM, DRUM_LOW + 0.01),
      ],
      w.N,
      tone(P.core, P.dark, rand(j, 15) * 0.37),
    );
    const aperture = { c: 0.009, r: 0.16, b: 15.31, k: 18.3, h: 0.23 };
    const holes = j % 2 === 1 ? [opening(aperture, S[lod])] : [];
    fill(
      out,
      'wall',
      [
        [-h, DRUM_LOW],
        [h, DRUM_LOW],
        [h, DRUM_HIGH + 0.028],
        [-h, DRUM_HIGH + 0.028],
      ],
      holes,
      ([x, y]) => w.p(x, y),
      w.N,
      tone(P.edge, P.dark, rand(j, 43) * 0.38),
    );
  }
}
/**
 * The broken edge of the floor, from one end of the standing shell through the middle to the other:
 * the rubble fill under the paving, torn off when the eastern half fell, down into the ground.
 */
function brokenFloor(out, lod) {
  const steps = [2, 3, 9, 12][lod],
    rows = [1, 2, 5, 6][lod];
  const radii = [
    ...Array.from({ length: steps }, (_, i) => ((i + 1) / steps) * (INNER - 0.19)),
    OUTER,
    9.36,
  ];
  const side = (angle, sign) =>
    radii.map((r) => {
      const [x, , z] = polar(angle, r, 0);
      const top = r > OUTER ? BASE : r > INNER ? BASE - 0.08 : BASE + 0.031;
      return { x, z, top, n: [-Math.sin(angle) * sign, Math.cos(angle) * sign] };
    });
  const line = [
    ...side(END, 1).reverse(),
    { x: 0, z: 0, top: BASE + 0.031, n: [1, 0] },
    ...side(START, -1),
  ];
  const loose = (i, j, c) => rand(i * i * 3 + j * 5, j * j + i * j * 7, c);
  const point = ({ x, z, top, n }, i, j) => {
    const t = j / rows;
    // Flush with the shell at both ends and with the paving along the top.
    const end = i === 0 || i === line.length - 1;
    const out =
      j === 0 || end ? 0 : 0.12 + 1.05 * t * t + (loose(i, j, 23) - 0.5) * (lod > 1 ? 0.36 : 0.14);
    return [x + n[0] * out, mix(top, grade(x, z) - FOOTING, t), z + n[1] * out];
  };
  for (const [[p, q], i] of pairs(line).map((p, i) => [p, i]))
    for (let j = 0; j < rows; j++) {
      const [a, b, c, d] = [
        point(p, i, j),
        point(q, i + 1, j),
        point(q, i + 1, j + 1),
        point(p, i, j + 1),
      ];
      const n = [p.n[0] + q.n[0], 0.3, p.n[1] + q.n[1]];
      face(out, 'rubble', [a, b, c], n, tone(P.core, P.earth, loose(i, j, 5) * 0.6));
      face(out, 'rubble', [a, c, d], n, tone(P.core, P.broken, loose(i, j, 9) * 0.6));
    }
}
function groundWorks(out, lod) {
  brokenFloor(out, lod);
  const count = lod === 0 ? 10 : lod === 1 ? 16 : 26;
  for (let i = 0; i < count; i++) {
    const a = mix(START, END, i / count),
      b = mix(START, END, (i + 1) / count);
    const r = 9.36;
    const p = polar(a, r, BASE),
      q = polar(b, r, BASE);
    const y0 = grade(p[0], p[2]) - FOOTING,
      y1 = grade(q[0], q[2]) - FOOTING;
    const n = outward((a + b) * 0.5);
    face(
      out,
      'rubble',
      [polar(a, r, y0), polar(b, r, y1), q, p],
      n,
      tone(P.earth, P.core, rand(i, 19) * 0.66),
    );
    face(out, 'carved', [p, q, polar(b, OUTER, BASE), polar(a, OUTER, BASE)], up, P.edge);
    face(
      out,
      'rubble',
      [[0, BASE + 0.031, 0], polar(a, 7.67, BASE + 0.031), polar(b, 7.67, BASE + 0.031)],
      up,
      tone(P.core, P.broken, rand(i, 9) * 0.41),
    );
    if (lod > 0) {
      const u = polar(a, r - 0.064, BASE - 0.21),
        v = polar(b, r - 0.064, BASE - 0.21);
      face(out, 'carved', [u, v, q, p], n, P.chisel);
    }
  }
  // Preserved low foundations and weathered fallen stone in the open eastern portion.
  const lowArcs = [
    [-59, -13, 8.8],
    [2, 34, 8.82],
    [44, 77, 8.92],
  ];
  for (const [start, end, r] of lowArcs) {
    const n = lod === 0 ? 2 : lod === 1 ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const a = mix(start, end, i / n) * RAD,
        b = mix(start, end, (i + 1) / n) * RAD;
      const [x, , z] = polar(a, r, 0),
        [u, , v] = polar(b, r, 0);
      const y = grade(x, z),
        t = grade(u, v);
      const rise = 0.28 + rand(i, start, 14) * 0.48;
      const A = polar(a, r - 0.51, y + rise),
        B = polar(b, r - 0.51, t + rise),
        C = [u, t + rise, v],
        D = [x, y + rise, z];
      face(out, 'rubble', [A, B, C, D], up, tone(P.core, P.earth, rand(i, end, 13) * 0.44));
      face(
        out,
        'rubble',
        [D, C, [u, t - FOOTING, v], [x, y - FOOTING, z]],
        outward((a + b) * 0.5),
        P.broken,
      );
      if (lod > 1)
        face(
          out,
          'rubble',
          [A, B, polar(b, r - 0.51, t - FOOTING), polar(a, r - 0.51, y - FOOTING)],
          outward((a + b) * 0.5).map((n) => -n),
          P.broken,
        );
      const along = [-Math.sin(a), 0, Math.cos(a)];
      const cut = (p, q, level, normal) =>
        face(
          out,
          'rubble',
          [p, q, [q[0], level - FOOTING, q[2]], [p[0], level - FOOTING, p[2]]],
          normal,
          P.broken,
        );
      // Each piece stands at its own height: what shows above its neighbor is its broken end.
      if (lod > 1) cut(D, A, y, along.map((n) => -n));
      if (lod > 1) cut(B, C, t, along);
    }
  }
  const pieces = [0, 32, 104, 214][lod];
  for (let i = 0; i < pieces; i++) {
    const angle = mix(-91, 91, rand(i, 15)) * RAD;
    const r = mix(1.2, 8.9, rand(i, 48)),
      x = r * Math.cos(angle),
      z = r * Math.sin(angle);
    const y = grade(x, z) - 0.14;
    const s = 0.1 + rand(i, 71) * 0.27;
    const top = [
      [x - s, y + s * 0.61, z - 0.62 * s],
      [x + s * 0.69, y + s * 0.96, z - s],
      [x + s, y + s * 0.73, z + s * 0.69],
      [x - s * 0.55, y + s * 0.74, z + s],
    ];
    face(out, 'rubble', [top[0], top[1], top[2]], up, tone(P.core, P.edge, rand(i, 7) * 0.59));
    face(out, 'rubble', [top[0], top[2], top[3]], up, tone(P.core, P.earth, rand(i, 8) * 0.55));
    if (lod > 1) {
      for (const [a, b] of pairs(closed(top)))
        face(
          out,
          'rubble',
          [a, b, [b[0], y, b[2]], [a[0], y, a[2]]],
          [b[2] - a[2], 0, a[0] - b[0]],
          P.broken,
        );
    }
  }
  if (lod > 0) {
    // Visible fragments at the south portal edge and the damaged north pier.
    const field = [
      [-1.32, 8.68, 0.44, 1.22],
      [-1.54, -8.67, 0.43, 1.34],
      [1.71, 8.15, 0.62, 0.33],
      [2.24, 7.46, 0.46, 0.52],
      [-2.33, -8.55, 0.61, 0.29],
      [-4.03, 8.04, 0.37, 0.45],
    ];
    for (const [x, z, d, h] of field)
      block(
        out,
        'rubble',
        x - d,
        grade(x, z) - FOOTING,
        z - d,
        d * 1.65,
        h + FOOTING - 0.19,
        d * 1.66,
        tone(P.earth, P.core, rand(x * 15, z * 13) * 0.32),
      );
  }
}
function build(out, lod) {
  groundWorks(out, lod);
  facade(out, lod, false);
  facade(out, lod, true);
  rim(
    out,
    START,
    END,
    [
      [OUTER, BASE_TOP - 0.2],
      [9.31, BASE_TOP - 0.14],
      [9.35, BASE_TOP + 0.13],
      [9.13, BASE_TOP + 0.26],
      [OUTER_DRUM + 0.05, DRUM_LOW - 0.14],
      [OUTER_DRUM, DRUM_LOW + 0.04],
    ],
    lod,
    'rubble',
    P.core,
  );
  rim(
    out,
    START + 0.037,
    END - 0.05,
    [
      [OUTER_DRUM, DRUM_HIGH - 0.32],
      [7.39, DRUM_HIGH - 0.26],
      [7.41, DRUM_HIGH - 0.09],
      [OUTER_DRUM, DRUM_HIGH + 0.13],
    ],
    lod,
    'carved',
    P.chisel,
  );
  cutShell(out, lod);
  interior(out, lod);
  dome(out, lod);
}
export const buildMaster = outwardFaces((out) => build(out, 3), { grade: -3 });
export const buildSkyline = outwardFaces((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outwardFaces((out) => build(out, 1), { grade: -3 });
export const buildStreet = outwardFaces((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outwardFaces((out) => build(out, 3), { grade: -3 });
