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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tuff: surface('wall', 'stone_sandstone_raw', 0.91),
  ochre: surface('trim', 'stone_sandstone_raw', 0.88),
  basalt: surface('trim', 'stone_basalt_raw', 0.92),
  rubble: surface('foundation', 'stone_sandstone_raw', 0.97),
  roof: surface('roof', 'stone_limestone_weathered', 0.92),
  moss: surface('roof', 'stone_sandstone_raw', 0.97),
};
const C = palette({
  field: 'a38c76',
  alternate: 'b49279',
  charcoal: '827f77',
  deep: '665549',
  trim: 'bb9d7b',
  highlight: 'c3ab8d',
  cream: 'b29b79',
  rubble: '9c8c76',
  core: '91816a',
  slab: '908a76',
  dark: '625c52',
  moss: '817d56',
});
const {
  axis: [U, V],
  locations,
} = JSON.parse(readFileSync(new URL('../ani-plan.json', import.meta.url), 'utf8'));
const [SW, SE, NE, NW] = ['southwest', 'southeast', 'northeast', 'northwest'].map(
  (key) => locations[key][2],
);
const W = 16.88,
  L = 10.57,
  EAVE = 12.65,
  TOP = 20.01;
const SAMPLES = [3, 6, 12, 18];
const STONE = ['tuff', 'ochre', 'basalt'];
const pos = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const ground = (x, z) => {
  const a = Math.max(0, Math.min(1, (x + 17.3) / 34.6));
  const b = Math.max(0, Math.min(1, (z + 11.05) / 22.1));
  return mix(mix(NW, NE, a), mix(SW, SE, a), b);
};
function turn(out) {
  return {
    addTriangle(k, r, p, n, u, c) {
      out.addTriangle(k, r, p.map(pos), pos(n), u, c);
    },
    addQuad(k, r, p, n, u, c) {
      out.addQuad(k, r, p.map(pos), pos(n), u, c);
    },
    addConvexPolygon(k, r, p, n, u, c) {
      out.addConvexPolygon(k, r, p.map(pos), pos(n), u, c);
    },
  };
}
const tone = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const noise = (a, b, c = 0) =>
  ((((a * 173 + b * 907 + c * 337 + a * b * 71 + 293) % 1021) + 1021) % 1021) / 1021;
const frame = (key, offset = 0) => {
  const long = key === 'n' || key === 's';
  const sign = key === 's' || key === 'e' ? 1 : -1;
  const d = (long ? L : W) + offset;
  return {
    key,
    long,
    normal: long ? [0, 0, sign] : [sign, 0, 0],
    half: long ? W : L,
    p(u, y, v = 0) {
      return long ? [u, y, sign * (d + v)] : [sign * (d + v), y, u];
    },
  };
};
function filled(out, slot, outer, holes, lift, normal, color) {
  const points = outer.concat(...holes);
  let next = outer.length;
  const starts = holes.map((ring) => {
    const start = next;
    next += ring.length;
    return start;
  });
  const indices = earcut(points.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => points[j]);
    const [[a, b], [c, d], [e, f]] = p;
    if (Math.abs((c - a) * (f - b) - (d - b) * (e - a)) > 1e-7)
      face(out, slot, p.map(lift), normal, color);
  }
}
const within = ([x, y], polygon) => {
  let inside = false;
  for (const [[a, b], [c, d]] of pairs(closed(polygon))) {
    if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) inside = !inside;
  }
  return inside;
};
function panel(out, slot, w, a, b, y, h, depth, color, tilt = 0) {
  face(
    out,
    slot,
    [w.p(a, y, depth), w.p(b, y + tilt, depth), w.p(b, h + tilt, depth), w.p(a, h, depth)],
    w.normal,
    color,
  );
}
function roundLine(center, spring, radius, rise, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const a = (Math.PI * i) / count;
    return [center - radius * Math.cos(a), spring + rise * Math.sin(a)];
  });
}
function openingShape(q, count) {
  if (q.circle)
    return Array.from({ length: count * 2 }, (_, i) => {
      const a = (2 * Math.PI * i) / (count * 2);
      return [q.c + q.r * Math.cos(a), q.k + q.r * Math.sin(a)];
    });
  const path = q.h
    ? roundLine(q.c, q.k, q.r, q.h, count)
    : [
        [q.c - q.r, q.k],
        [q.c + q.r, q.k],
      ];
  return [[q.c - q.r, q.b], ...path, [q.c + q.r, q.b]];
}
function archBand(out, w, center, spring, radius, rise, width, depth, count, color, parts = false) {
  const inner = roundLine(center, spring, radius, rise, count);
  const outer = roundLine(center, spring, radius + width, rise + width, count);
  for (let i = 0; i < count; i++) {
    const t = parts ? noise(i, Math.round(center * 10), 4) : 0.4;
    face(
      out,
      'ochre',
      [
        w.p(...outer[i], depth),
        w.p(...outer[i + 1], depth),
        w.p(...inner[i + 1], depth),
        w.p(...inner[i], depth),
      ],
      w.normal,
      tone(color, C.cream, t * 0.35),
    );
  }
}
function oculusBand(out, w, q, count) {
  const inner = openingShape(q, count),
    outer = openingShape({ ...q, r: q.r + 0.2 }, count);
  for (let i = 0; i < inner.length; i++) {
    const n = (i + 1) % inner.length;
    face(
      out,
      'ochre',
      [
        w.p(...outer[i], 0.11),
        w.p(...outer[n], 0.11),
        w.p(...inner[n], 0.12),
        w.p(...inner[i], 0.12),
      ],
      w.normal,
      C.trim,
    );
  }
}
function shaft(out, w, u, b, t, r, lod) {
  const sides = lod === 0 ? 1 : lod === 1 ? 3 : 7;
  for (let i = 0; i < sides; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / sides,
      d = -Math.PI / 2 + (Math.PI * (i + 1)) / sides;
    const p = (angle, y) => w.p(u + r * Math.sin(angle), y, 0.022 + r * Math.cos(angle));
    face(
      out,
      'ochre',
      [p(a, b), p(d, b), p(d, t), p(a, t)],
      w.normal,
      tone(C.trim, C.alternate, (i % 2) * 0.18),
    );
  }
  if (lod > 0) {
    panel(out, 'ochre', w, u - r * 1.75, u + r * 1.75, b - 0.12, b + 0.17, r * 0.78, C.cream);
    panel(out, 'ochre', w, u - r * 1.66, u + r * 1.66, t - 0.13, t + 0.15, r * 0.74, C.trim);
  }
}
const DOOR = { c: 0, r: 1.3, b: -0.51, k: 2.55, h: 1.32, door: true };
const rose = { c: 0, r: 0.35, k: 16.09, circle: true };
const eastNiches = [-4.73, 4.73].map((c) => ({
  c,
  r: 1.32,
  b: 0.89,
  k: 8.63,
  h: 1.31,
  niche: true,
}));
const slit = (c, b, k, r = 0.29, h = 0.29) => ({ c, b, k, r, h });
const plans = {
  w: {
    holes: [
      DOOR,
      rose,
      slit(0, 5.7, 10.16, 0.65, 0),
      slit(-4.85, 5.62, 8.9),
      slit(4.85, 5.62, 8.9),
      slit(8.9, 6.08, 7.92, 0.19, 0.22),
    ],
    bays: [-10.38, -7.24, -3.04, 3.04, 7.24, 10.38],
  },
  e: {
    holes: [
      slit(0, 5.3, 10.6, 0.36, 0.4),
      slit(-7.89, 5.65, 8.26, 0.27, 0.25),
      slit(7.88, 5.76, 8.05, 0.24, 0.26),
      slit(-8.16, 1.18, 2.38, 0.3, 0.26),
      slit(8.21, 1.05, 2.54, 0.31, 0.23),
      ...eastNiches,
    ],
    bays: [-10.38, -6.37, -3.04, 3.04, 6.37, 10.38],
  },
  s: {
    holes: [
      { ...DOOR, r: 1.19 },
      rose,
      slit(0, 5.9, 10.42, 0.57, 0.1),
      ...[-14.0, -10.45, -6.0, 6.0, 10.25, 13.9].map((x) => slit(x, 6.25, 8.71, 0.2, 0.21)),
    ],
    bays: [-16.7, -12.24, -8.27, -3.9, 3.9, 8.27, 12.24, 16.7],
  },
  n: {
    holes: [
      { ...DOOR, r: 1.22, b: 1.04, k: 3.2, h: 1.15 },
      rose,
      slit(0, 6.7, 10.44, 0.59, 0.14),
      ...[-5.85, 6.03, 10.13, 13.78].map((x) => slit(x, 6.1, 8.83, 0.21, 0.23)),
    ],
    bays: [-7.9, -3.9, 3.9, 8.27, 12.24, 16.7],
  },
};
function wallOutline(w, lod) {
  const H = w.half;
  const broken = (path) => {
    if (lod < 2) return path;
    const segments = pairs(path).flatMap(([a, b], i) => {
      const delta = [b[0] - a[0], b[1] - a[1]],
        magnitude = Math.hypot(...delta);
      const split = (t, k) => [
        mix(a[0], b[0], t) - (delta[1] / magnitude) * k,
        mix(a[1], b[1], t) + (delta[0] / magnitude) * k,
      ];
      const scale = Math.min(0.15, magnitude * 0.08);
      return [
        a,
        split(0.3, (noise(i, 31) - 0.2) * scale),
        split(0.68, (noise(i, 42) - 0.7) * scale),
      ];
    });
    return [...segments, path.at(-1)];
  };
  if (w.long) {
    const base = [
      [-H, -0.68],
      [H, -0.68],
      [H, EAVE],
      [5.5, EAVE],
      [5.5, 16.45],
      [3.44, 17.9],
      [0.53, 19.91],
      [0, TOP],
      [-2.72, 18.45],
      [-5.5, 16.52],
      [-5.5, EAVE],
      [-7.75, EAVE],
    ];
    return w.key === 'n'
      ? base.concat(
          broken([
            [-8.57, 11.5],
            [-8.72, 9.69],
            [-9.28, 7.91],
            [-10.8, 6.7],
            [-10.2, 5.17],
            [-11.33, 4.74],
            [-12.81, 4.89],
            [-13.32, 3.56],
            [-14.38, 2.65],
            [-15.27, 3.0],
            [-H, 2.52],
          ]),
        )
      : base.concat([[-H, EAVE]]);
  }
  const end = [
    [-H, -0.68],
    [H, -0.68],
    [H, EAVE],
    [5.23, 15.09],
    [5.23, 16.73],
    [2.79, 18.2],
    [0.22, 19.97],
    [-0.47, 19.83],
    [-2.71, 18.29],
    [-5.23, 16.6],
    [-5.23, 15.09],
  ];
  return w.key === 'w'
    ? end.concat(
        broken([
          [-7.43, 14.01],
          [-8.41, 12.64],
          [-8.59, 11.42],
          [-9.46, 10.98],
          [-9.56, 9.03],
          [-10.13, 8.76],
          [-H, 8.45],
        ]),
      )
    : end.concat([[-H, EAVE]]);
}
function cutJambs(out, w, q, count) {
  const p = openingShape(q, count);
  for (const [[x, y], [u, v]] of pairs(closed(p))) {
    const outer = w.p(x, y),
      end = w.p(u, v),
      inEnd = w.p(u, v, -1.14),
      inward = w.p(x, y, -1.14);
    const dx = end[0] - outer[0],
      dz = end[2] - outer[2],
      dy = v - y;
    const normal = w.long ? [dy, -dx, 0] : [0, dz, -dy];
    face(out, 'ochre', [outer, end, inEnd, inward], normal, tone(C.deep, C.rubble, 0.25));
  }
}
function facade(out, w, lod) {
  const count = SAMPLES[lod];
  const outline = wallOutline(w, lod);
  const plan = plans[w.key];
  const selected = plan.holes.filter((q) => lod > 0 || q.door || q.circle || q.niche || q.c === 0);
  const holes = selected.map((q) => openingShape(q, count));
  const tint = w.key === 's' ? tone(C.field, C.alternate, 0.1) : C.field;
  filled(out, 'tuff', outline, holes, ([x, y]) => w.p(x, y), w.normal, tint);
  filled(
    out,
    'tuff',
    outline,
    selected.filter((q) => !q.niche).map((q) => openingShape(q, count)),
    ([x, y]) => w.p(x, y, -1.14),
    w.normal.map((v) => -v),
    C.deep,
  );
  for (const q of selected) {
    if (q.niche) continue;
    if (lod > 0 || q.door) cutJambs(out, w, q, count);
    if (q.circle) {
      if (lod > 0) oculusBand(out, w, q, count);
      continue;
    }
    if (q.door) {
      archBand(out, w, q.c, q.k, q.r, q.h, 0.23, 0.24, count, C.highlight, lod > 1);
      shaft(out, w, q.c - q.r - 0.12, Math.max(q.b, -0.3), q.k, 0.14, lod);
      shaft(out, w, q.c + q.r + 0.12, Math.max(q.b, -0.3), q.k, 0.14, lod);
      if (lod > 1)
        archBand(out, w, q.c, q.k, q.r + 0.31, q.h + 0.3, 0.12, 0.31, count, C.trim, true);
    } else if (lod > 0 && q.c === 0) {
      const d = 0.11;
      panel(out, 'ochre', w, -q.r - 0.14, q.r + 0.14, q.b - 0.19, q.b, d, C.highlight);
      panel(out, 'ochre', w, -q.r - 0.17, -q.r - 0.035, q.b, q.k, d, C.trim);
      panel(out, 'ochre', w, q.r + 0.035, q.r + 0.17, q.b, q.k, d, C.trim);
      panel(out, 'basalt', w, -q.r - 0.16, q.r + 0.16, q.k, q.k + 0.16, d, C.charcoal);
    }
  }
  for (const [[a, b], i] of pairs(plan.bays).map((p, i) => [p, i])) {
    const c = (a + b) / 2,
      r = (b - a) / 2 - 0.075;
    const spring = Math.abs(c) < 0.1 ? 10.98 : 8.99;
    const h = Math.abs(c) < 0.1 ? 2.85 : Math.min(2.27, r * 1.03);
    if (w.key === 'w' && b < -7) continue;
    archBand(out, w, c, spring, r, h, 0.18, 0.14, count, C.trim, lod > 1);
    if (lod > 1) archBand(out, w, c, spring, r + 0.225, h + 0.22, 0.066, 0.064, count, C.cream);
    if (i === 0 || (w.key === 'w' && i === 1)) shaft(out, w, a, 1.08, spring, 0.105, lod);
    shaft(out, w, b, 1.08, spring, 0.106, lod);
  }
  // Open east exterior niches terminate in deeply shadowed semicircular shells.
  if (w.key === 'e') {
    for (const q of eastNiches) {
      const { c } = q,
        points = openingShape(q, count);
      const path = roundLine(c, q.k, q.r, q.h, count);
      for (let i = 0; i < count; i++) {
        const a = path[i],
          b = path[i + 1];
        const pivot = w.p(c, q.k, -0.76);
        face(
          out,
          'rubble',
          [w.p(...a), w.p(...b), pivot],
          w.normal,
          tone(C.deep, C.highlight, noise(i, 2) * 0.27),
        );
      }
      const profile = [
        [-q.r, 0],
        [-q.r * 0.52, -0.54],
        [0, -0.76],
        [q.r * 0.52, -0.54],
        [q.r, 0],
      ];
      for (const [[x, a], [y, b]] of pairs(profile))
        face(
          out,
          'rubble',
          [w.p(c + x, q.b, a), w.p(c + y, q.b, b), w.p(c + y, q.k, b), w.p(c + x, q.k, a)],
          w.normal,
          tone(C.deep, C.rubble, (a + b + 1.7) * 0.2),
        );
      face(
        out,
        'ochre',
        points
          .slice(0, 2)
          .map(([x, y]) => w.p(x, y))
          .concat([w.p(c, q.b, -0.76)]),
        up,
        C.core,
      );
      archBand(out, w, c, q.k, q.r, q.h, 0.17, 0.21, count, C.highlight, lod > 1);
      if (lod > 0) {
        shaft(out, w, c - q.r, 0.9, q.k, 0.115, lod);
        shaft(out, w, c + q.r, 0.9, q.k, 0.115, lod);
      }
    }
  }
  if (lod > 0) {
    // Edge thickness remains visible around the damaged north-west corner.
    for (const [[a, b], [c, d]] of pairs(outline.slice(2)))
      if (w.key === 'n' || w.key === 'w')
        face(out, 'rubble', [w.p(a, b), w.p(c, d), w.p(c, d, -1.14), w.p(a, b, -1.14)], up, C.core);
    for (const y of [0.42, 0.73, 1.08])
      for (const [a, b] of [
        [-w.half + 0.1, -1.8],
        [1.8, w.half - 0.1],
      ])
        panel(out, 'basalt', w, a, b, y, y + 0.14, 0.105, C.charcoal);
  }
  if (lod >= 1) coursing(out, w, outline, holes, lod);
  if (lod >= 2 && (w.key === 's' || w.key === 'w')) inscriptions(out, w, lod);
}
function coursing(out, w, outer, holes, lod) {
  const height = lod === 1 ? 0.82 : lod === 2 ? 0.63 : 0.46;
  const width = lod === 1 ? 1.62 : lod === 2 ? 1.22 : 0.9;
  for (let j = 0; j * height < 19.4; j++) {
    const base = j * height + 0.11;
    for (let i = 0; i * width < w.half * 2; i++) {
      const a = -w.half + i * width + (j % 2) * width * 0.5 + noise(i, j, 4) * 0.18;
      const b = a + width * 0.978;
      const y = base + 0.018,
        h = base + height * 0.973;
      const sample = [
        [a, y],
        [b, y],
        [b, h],
        [a, h],
        [(a + b) / 2, (y + h) / 2],
      ];
      if (
        !sample.every((p) => within(p, outer)) ||
        holes.some(
          (r) =>
            sample.some((p) => within(p, r)) ||
            r.some(([x, y0]) => x > a && x < b && y0 > y && y0 < h),
        )
      )
        continue;
      if (w.key === 'e' && h < 10 && [4.73, -4.73].some((c) => a < c + 1.4 && b > c - 1.4))
        continue;
      const t = noise(i, j, w.key.charCodeAt(0));
      if (t < 0.62 && lod === 1) continue;
      const part = t < 0.17 ? 2 : t > 0.66 ? 1 : 0;
      const color = tone([C.field, C.alternate, C.charcoal][part], C.cream, noise(i, j, 6) * 0.22);
      panel(out, STONE[part], w, a, b, y, h, 0.013 + noise(j, i, 5) * 0.006, color);
    }
  }
}
function inscriptions(out, w, lod) {
  const pos = w.key === 's' ? -5.55 : 5.27;
  for (let line = 0; line < (lod === 2 ? 5 : 10); line++) {
    const y = 4.77 - line * 0.126;
    for (let ch = 0; ch < 7 + Math.floor(noise(line, 120) * 6); ch++) {
      const x = pos + (ch - 4) * 0.126;
      const b = y - 0.075 - noise(ch, line) * 0.018;
      panel(out, 'basalt', w, x, x + 0.019, b, y, 0.038, tone(C.trim, C.deep, 0.31));
      if (lod === 3 && (ch + line) % 3 !== 0)
        panel(
          out,
          'basalt',
          w,
          x + 0.02,
          x + 0.083,
          y - 0.025,
          y - 0.01,
          0.038,
          tone(C.trim, C.deep, 0.38),
        );
    }
  }
}
function plinth(out, lod) {
  const count = lod === 0 ? 1 : 3;
  for (let row = 0; row < count; row++) {
    const offset = 0.4 - row * 0.116,
      y = 0.51 + row * 0.073;
    for (const key of ['n', 'e', 's', 'w']) {
      const w = frame(key, offset);
      const H = w.half + offset;
      for (const [a, b] of [
        [-H, -1.53],
        [1.53, H],
      ].filter(() => key !== 'e')) {
        const A = w.p(a, y),
          B = w.p(b, y),
          g = (x) => Math.min(y - 0.12, ground(...[x[0], x[2]]) - 0.37);
        face(
          out,
          'basalt',
          [A, B, w.p(b, g(B)), w.p(a, g(A))],
          w.normal,
          tone(C.slab, C.rubble, row * 0.16),
        );
        if (lod > 0) face(out, 'ochre', [A, B, w.p(b, y, -0.162), w.p(a, y, -0.162)], up, C.slab);
        if (lod >= 2 && row === 0)
          for (let j = 0; a + (j + 0.8) * 0.83 < b; j++) {
            const x = a + j * 0.83 + 0.03,
              v = x + 0.77 - noise(j, 13) * 0.12;
            const floor = (u) => {
              const p = w.p(u, y);
              return g(p);
            };
            for (let k = 0; k < 11; k++) {
              const h = y - 0.22 - k * 0.29,
                low = h - 0.245;
              if (Math.max(floor(x), floor(v)) + 0.025 > low) break;
              panel(
                out,
                k % 3 === 0 ? 'basalt' : 'rubble',
                w,
                x,
                v,
                low,
                h,
                0.019,
                tone(C.rubble, C.charcoal, noise(j, k, 19) * 0.49),
              );
            }
          }
      }
      if (key === 'e') {
        const a = w.p(-H, y),
          b = w.p(H, y);
        face(
          out,
          'basalt',
          [
            a,
            b,
            w.p(H, Math.min(y - 0.12, ground(b[0], b[2]) - 0.37)),
            w.p(-H, Math.min(y - 0.12, ground(a[0], a[2]) - 0.37)),
          ],
          w.normal,
          C.charcoal,
        );
      }
    }
  }
  for (const key of ['n', 's', 'w']) {
    const w = frame(key);
    const [x, , z] = w.p(0, 0, 2);
    const low = locations[{ n: 'northApproach', s: 'southApproach', w: 'westernApproach' }[key]][2];
    const g = mix(low, ground(x, z), 0.61);
    const high = key === 'n' ? 1.04 : -0.51;
    for (let i = 0; i < (lod === 0 ? 1 : 4); i++) {
      const steps = lod === 0 ? 1 : 4,
        a = (steps - i) * 0.45,
        b = a - 0.45;
      const upper = mix(Math.min(g + 0.045, high - 0.18), high, (i + 1) / steps),
        base = Math.min(upper - 0.16, g - 0.22);
      const half = 1.65 + (steps - i) * 0.046;
      face(
        out,
        'ochre',
        [w.p(-half, upper, a), w.p(half, upper, a), w.p(half, upper, b), w.p(-half, upper, b)],
        up,
        C.slab,
      );
      face(
        out,
        'basalt',
        [w.p(-half, base, a), w.p(half, base, a), w.p(half, upper, a), w.p(-half, upper, a)],
        w.normal,
        C.charcoal,
      );
    }
  }
}
function roofPanel(out, a, b, c, d, lod, seed) {
  const low = (v) => [v[0], v[1] - 0.42, v[2]];
  face(out, 'roof', [a, b, c, d], up, C.slab);
  face(out, 'rubble', [low(a), low(b), low(c), low(d)], [0, -1, 0], C.deep);
  for (const [p, q] of pairs(closed([a, b, c, d])))
    face(out, 'rubble', [p, q, low(q), low(p)], [q[2] - p[2], 0, p[0] - q[0]], C.core);
  if (lod < 1) return;
  const n = lod === 1 ? 4 : lod === 2 ? 10 : 16;
  const pick = (u, v, raise = 0.027) =>
    a.map((p, i) => mix(mix(p, b[i], u), mix(d[i], c[i], u), v) + (i === 1 ? raise : 0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const t = noise(i + seed, j, seed);
      if (t < 0.34) continue;
      const x = (i + 0.05 + noise(j, i, seed) * 0.16) / n,
        z = (j + 0.03) / n;
      const u = x + (0.74 + t * 0.12) / n,
        v = z + (0.65 + t * 0.22) / n;
      const moss = t > 0.72;
      face(
        out,
        moss ? 'moss' : 'roof',
        [pick(x, z), pick(u, z), pick(u, v), pick(x, v)],
        up,
        moss ? tone(C.moss, C.slab, noise(j, i, seed) * 0.31) : tone(C.slab, C.rubble, t * 0.69),
      );
    }
  }
}
function roofs(out, lod) {
  for (const sign of [-1, 1]) {
    const end = sign * W,
      middle = sign * 5.56;
    for (const side of [-1, 1]) {
      const Z = side * 5.17;
      roofPanel(
        out,
        [end, TOP - 0.12, 0],
        [middle, TOP - 0.03, 0],
        [middle, 16.59, Z],
        [end, 16.61, Z],
        lod,
        11 + sign + side * 2,
      );
      const x0 = sign < 0 && side < 0 ? -7.68 : end;
      const normal = [0, 0, side];
      face(
        out,
        'tuff',
        [
          [end, 15.07, Z],
          [middle, 15.07, Z],
          [middle, 16.59, Z],
          [end, 16.61, Z],
        ],
        normal,
        C.alternate,
      );
      roofPanel(
        out,
        [x0, 15.09, Z],
        [middle, 15.09, Z],
        [middle, EAVE, side * L],
        [x0, EAVE, side * L],
        lod,
        23 + sign + side * 3,
      );
      const x = side * 5.49,
        z = sign * L,
        z0 = sign * 4.65;
      roofPanel(
        out,
        [0, TOP - 0.05, z],
        [0, TOP - 0.07, z0],
        [x, 16.54, z0],
        [x, 16.5, z],
        lod,
        34 + sign + side * 2,
      );
      const four = [
        [x, 16.54, z0],
        [side * 5.56, 16.57, z0],
        [side * 5.56, 15.09, sign * 5.17],
        [x, 13.23, z],
      ];
      face(out, 'roof', four.slice(0, 3), up, C.slab);
      face(out, 'roof', [four[0], four[2], four[3]], up, C.slab);
    }
  }
  // Four irregular exposed crossing wall stubs frame the roof opening.
  for (const [i, [x, z, h]] of [
    [-4.85, -4.75, 19.38],
    [4.82, -4.78, 19.04],
    [4.93, 4.73, 19.63],
    [-4.98, 4.83, 18.84],
  ].entries()) {
    const w = 0.78,
      d = 0.64,
      y = 16.06;
    const top = [
      [x - w, h - 0.23, z - d],
      [x + w, h, z - d],
      [x + w, h - 0.44, z + d],
      [x - w, h - 0.3, z + d],
    ];
    face(out, 'rubble', top, up, C.core);
    for (const [a, b] of pairs(closed(top)))
      face(
        out,
        'rubble',
        [a, b, [b[0], y, b[2]], [a[0], y, a[2]]],
        [b[2] - a[2], 0, a[0] - b[0]],
        tone(C.core, C.dark, i * 0.058),
      );
    if (lod > 1)
      for (let j = 0; j < (lod === 2 ? 6 : 16); j++) {
        const x0 = x - w + noise(j, i, 61) * (w * 2 - 0.16),
          z0 = z - d + noise(j, i, 34) * (d * 2 - 0.16);
        block(out, 'rubble', x0, h - 0.45, z0, 0.14, 0.15 + noise(i, j) * 0.27, 0.13, C.rubble);
      }
  }
}
function interiorArc(out, w, height, radius, spring, depth, lod) {
  const outer = roundLine(0, spring, radius + 0.5, height + 0.68, SAMPLES[lod]);
  const inner = roundLine(0, spring, radius, height, SAMPLES[lod]);
  for (let i = 0; i < inner.length - 1; i++) {
    const p = inner[i],
      q = inner[i + 1],
      a = outer[i],
      b = outer[i + 1];
    for (const off of [-depth, depth])
      face(
        out,
        'ochre',
        [w.p(...p, off), w.p(...q, off), w.p(...b, off), w.p(...a, off)],
        w.normal.map((n) => n * Math.sign(off)),
        C.cream,
      );
    const normal = [
      w.normal[2] * (q[1] - p[1]),
      -Math.abs(q[0] - p[0]),
      -w.normal[0] * (q[1] - p[1]),
    ];
    face(
      out,
      'tuff',
      [w.p(...p, -depth), w.p(...q, -depth), w.p(...q, depth), w.p(...p, depth)],
      normal,
      C.deep,
    );
  }
}
function interior(out, lod) {
  for (const x of [-5.2, 5.15]) {
    for (const z of [-4.61, 4.63]) {
      block(out, 'tuff', x - 1.12, 0.12, z - 0.99, 2.24, 11.0, 1.98, C.deep);
      if (lod > 0) {
        block(out, 'ochre', x - 1.27, 0.17, z - 1.18, 2.54, 0.31, 2.36, C.trim);
        for (const dx of [-0.98, 0.98])
          for (const dz of [-0.94, 0.94])
            block(out, 'ochre', x + dx - 0.23, 0.46, z + dz - 0.23, 0.46, 10.67, 0.46, C.trim);
        block(out, 'ochre', x - 1.28, 10.92, z - 1.17, 2.56, 0.35, 2.34, C.highlight);
      }
    }
    interiorArc(
      out,
      { normal: [1, 0, 0], p: (z, y, s) => [x + s, y, z] },
      5.65,
      3.55,
      10.88,
      0.58,
      lod,
    );
  }
  for (const z of [-4.61, 4.63])
    interiorArc(
      out,
      { normal: [0, 0, 1], p: (x, y, s) => [x, y, z + s] },
      5.81,
      4.07,
      10.91,
      0.56,
      lod,
    );
  const n = [5, 11, 22, 26][lod],
    start = 12.6,
    radius = 4.72,
    half = 4.2;
  const apse = Array.from({ length: n + 1 }, (_, i) => {
    const a = (Math.PI * i) / n;
    return [start + radius * Math.sin(a), -half * Math.cos(a)];
  }).map(([x, z]) => [Math.min(x, W - 1.28), z]);
  for (const [[a, b], i] of pairs(apse).map((pair, i) => [pair, i])) {
    face(
      out,
      'tuff',
      [
        [a[0], 0.2, a[1]],
        [b[0], 0.2, b[1]],
        [b[0], 11.66, b[1]],
        [a[0], 11.66, a[1]],
      ],
      [-1, 0, 0],
      tone(C.deep, C.alternate, noise(i, 8) * 0.24),
    );
    if (lod > 0) {
      face(
        out,
        'ochre',
        [
          [a[0] - 0.31, 1.0, a[1]],
          [b[0] - 0.31, 1.0, b[1]],
          [b[0] - 0.31, 1.45, b[1]],
          [a[0] - 0.31, 1.45, a[1]],
        ],
        [-1, 0, 0],
        C.cream,
      );
      if (i % 2 === 0)
        block(out, 'ochre', a[0] - 0.4, 1.23, a[1] - 0.062, 0.17, 2.97, 0.14, C.trim);
    }
  }
}
function damage(out, lod) {
  const n = lod === 0 ? 0 : lod === 1 ? 13 : lod === 2 ? 65 : 155;
  for (let i = 0; i < n; i++) {
    const along = noise(i, 17),
      cross = noise(i, 31);
    const x = -15.97 + along * 6.8,
      z = -10.32 + cross * 2.55;
    const y = ground(x, z) + 0.13 + noise(i, 93) * 0.17;
    const size = 0.14 + noise(i, 44) * 0.51;
    const top = [
      [x - size, y, z],
      [x, y + size * 0.42, z - size],
      [x + size, y + size * 0.16, z - 0.05],
      [x + 0.13, y - size * 0.11, z + size * 0.73],
    ];
    face(out, 'rubble', top, up, tone(C.rubble, C.dark, noise(i, 53) * 0.42));
    if (lod > 1)
      for (const [a, b] of pairs(closed(top)))
        face(
          out,
          'rubble',
          [a, b, [b[0], a[1] - 0.27, b[2]], [a[0], a[1] - 0.27, a[2]]],
          [b[2] - a[2], 0, a[0] - b[0]],
          C.core,
        );
  }
}
function build(target, lod) {
  const out = turn(target);
  plinth(out, lod);
  for (const key of ['n', 'w', 'e', 's']) facade(out, frame(key), lod);
  roofs(out, lod);
  interior(out, lod);
  damage(out, lod);
}
export const buildMaster = outward((out) => build(out, 3), { ground: ['moss'], grade: -4 });
export const buildSkyline = outward((out) => build(out, 0), { ground: ['moss'], grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['moss'], grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['moss'], grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['moss'], grade: -4 });
