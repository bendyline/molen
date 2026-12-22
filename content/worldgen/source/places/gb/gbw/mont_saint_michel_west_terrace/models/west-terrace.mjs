import { createRequire } from 'node:module';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const terrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const earcut = worldgen('earcut').default;
const { intersection, difference } = terrain('polygon-clipping');
export const surfaces = {
  retaining: { slot: 'wall', graph: 'stone_granite', roughness: 0.94 },
  flags: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.86 },
  coping: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  recess: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
};

const [stone, block, ochre, grey, slab, clay, lichen, recess] = [
  '8b806b',
  'a69a81',
  'a78968',
  '787466',
  'aba18c',
  'b49b81',
  '818064',
  '535044',
].map(rgb);
const { rotatedOutline: outline, axes } = site;
const plan = [[[...outline, outline[0]]]];
const center = axes.origin;
const clamp = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const returnEdge = 6.37;
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const ringArea = outline.reduce((s, [x, z], i) => {
  const [a, b] = outline[(i + 1) % outline.length];
  return s + x * b - z * a;
}, 0);
const world = ([x, z]) =>
  axes.east.map((v, i) => v * (x - center[0]) + axes.south[i] * (z - center[1]));
const vector = ([x, z]) => axes.east.map((v, i) => v * x + axes.south[i] * z);
const xyz = ([x, z], y) => {
  const p = world([x, z]);
  return [p[0], y, p[1]];
};

function nativeGrade(p) {
  const [x, z] = world(p);
  const { origin, extent, resolution, values } = site.terrain;
  const u = ((x - origin[0]) / extent) * (resolution - 1),
    v = ((z - origin[1]) / extent) * (resolution - 1);
  const i = Math.floor(u),
    j = Math.floor(v);
  const at = (a, b) => values[a + b * resolution];
  return lerp(
    lerp(at(i, j), at(i + 1, j), u - i),
    lerp(at(i, j + 1), at(i + 1, j + 1), u - i),
    v - j,
  );
}
function upperGrade([x, z]) {
  const high = x < -36 ? Math.max(-0.28, (x + 36) * 0.013) : (x + 36) * 0.025;
  return Math.max(high + 0.022 * Math.sin(z * 0.14) - 0.012, nativeGrade([x, z]) + 0.075);
}
function lowerGrade(p) {
  return nativeGrade(p) + 0.19;
}
function pavingY(p) {
  return p[1] <= returnEdge ? upperGrade(p) : lowerGrade(p);
}
function triangle(out, slot, a, b, c, normal, tint) {
  const [x, y, z] = b.map((v, i) => v - a[i]);
  const [u, v, w] = c.map((p, i) => p - a[i]);
  const n = [y * w - z * v, z * u - x * w, x * v - y * u];
  if (Math.hypot(...n) < 1e-6) return;
  const sign = n.reduce((s, a, i) => s + a * normal[i], 0);
  tri(out, slot, a, ...(sign >= 0 ? [b, c] : [c, b]), tint);
}
function face(out, slot, a, b, c, d, normal, tint) {
  triangle(out, slot, a, b, c, normal, tint);
  triangle(out, slot, a, c, d, normal, tint);
}
function triangles(poly, draw) {
  const coords = [],
    holes = [];
  for (const [i, ring] of poly.entries()) {
    if (i) holes.push(coords.length / 2);
    for (const pt of ring.slice(0, -1)) coords.push(...pt);
  }
  const idx = earcut(coords, holes, 2);
  const p = (k) => coords.slice(k * 2, k * 2 + 2);
  for (let i = 0; i < idx.length; i += 3) draw(p(idx[i]), p(idx[i + 1]), p(idx[i + 2]));
}
function box(x, z, u, v) {
  return [
    [
      [x, z],
      [u, z],
      [u, v],
      [x, v],
      [x, z],
    ],
  ];
}
function pave(out, level) {
  const upper = intersection(plan, box(-78, -27, -31, returnEdge));
  const lower = intersection(plan, box(-78, returnEdge, -31, 28));
  const sizes = [
    [8.38, 6.9],
    [3.43, 2.4],
    [1.77, 0.88],
    [1.06, 0.53],
  ];
  const [row, depth] = sizes[level];
  const border = [0, 0.017, 0.013, 0.012][level];
  for (let j = 0, z = -24.75; z < returnEdge; j++, z += depth) {
    for (let i = 0, x = -76 + (j % 2) * row * 0.5; x < -32.75; i++, x += row) {
      const shade = clamp(
        0.35 + 0.25 * Math.sin(i * 1.87 + j * 0.77) + 0.22 * Math.cos(i * 0.71 - j * 1.42),
      );
      const weather = clamp(0.2 + 0.4 * Math.sin(i * 0.37 + j * 0.67) + 0.12 * Math.cos(j * 0.59));
      const tint = mix(mix(slab, clay, shade * 0.68), lichen, weather * 0.35);
      const inset = border;
      for (const poly of intersection(upper, box(x, z, x + row, z + depth))) {
        triangles(poly, (a, b, c) =>
          triangle(
            out,
            'flags',
            ...[a, b, c].map((p) => xyz(p, upperGrade(p) - 0.025)),
            [0, 1, 0],
            mix(grey, slab, 0.35),
          ),
        );
      }
      if (level === 0) continue;
      for (const poly of intersection(
        upper,
        box(x + inset, z + inset, x + row - inset, z + depth - inset),
      )) {
        triangles(poly, (a, b, c) =>
          triangle(out, 'flags', ...[a, b, c].map((p) => xyz(p, upperGrade(p))), [0, 1, 0], tint),
        );
      }
    }
  }
  const step = [5.4, 2.65, 1.4, 0.72][level];
  const cross = lower
    .flatMap(([ring]) => ring.slice(0, -1).map((a, i) => [a, ring[i + 1]]))
    .filter(([a, b]) => Math.abs(a[1] - returnEdge) < 1e-7 && Math.abs(b[1] - returnEdge) < 1e-7);
  for (const [a, b] of cross) {
    const rows = Math.ceil(length(a, b) / step);
    const n = vector([0, 1]);
    for (let i = 0; i < rows; i++) {
      const s = mix(a, b, i / rows),
        t = mix(a, b, (i + 1) / rows);
      face(
        out,
        'retaining',
        xyz(s, lowerGrade(s)),
        xyz(t, lowerGrade(t)),
        xyz(t, upperGrade(t)),
        xyz(s, upperGrade(s)),
        [n[0], 0, n[1]],
        wallFinish(s[0], upperGrade(s), -1, true),
      );
    }
  }
}

function wallFinish(s, y, edge, active) {
  const band = clamp(
    0.35 + 0.25 * Math.sin(y * 1.95 + edge * 0.61) + 0.19 * Math.cos(s * 2.3 - y * 0.83),
  );
  const colour = mix(mix(stone, block, band), ochre, 0.16 + 0.13 * Math.sin(s * 0.43 + y * 0.39));
  return mix(colour, active ? grey : lichen, 0.17 + 0.15 * Math.cos(s * 0.93 + y * 0.65));
}

function edgeWall(out, level, a, b, i) {
  const L = length(a, b);
  if (L < 0.038) return;
  const unit = b.map((v, j) => (v - a[j]) / L);
  const outwards = [unit[1] * Math.sign(ringArea), -unit[0] * Math.sign(ringArea)];
  const n = vector(outwards);
  const front = (s, y, d = 0) =>
    xyz(
      a.map((v, i) => v + unit[i] * s + outwards[i] * d),
      y,
    );
  const grade = (a[1] + b[1]) / 2 <= returnEdge ? upperGrade : lowerGrade;
  const top = (s) => grade(mix(a, b, s / L)) - 0.023;
  const base = (s) => Math.min(top(s) - 0.46, nativeGrade(mix(a, b, s / L)) - 1.04);
  const lengths = [6.3, 2.75, 1.56, 1.12];
  const runs = Math.ceil(L / lengths[level]);
  if (grade === lowerGrade) {
    for (let j = 0; j < runs; j++) {
      const start = (L * j) / runs;
      const stop = (L * (j + 1)) / runs;
      face(
        out,
        'coping',
        front(start, top(start)),
        front(stop, top(stop)),
        front(stop, top(stop), -0.4),
        front(start, top(start), -0.4),
        [0, 1, 0],
        wallFinish((start + stop) / 2, top(start), i, true),
      );
    }
  }
  const centerHeight = top(L * 0.5) - base(L * 0.5);
  const weatheredSupport = (a[0] + b[0]) * 0.5 < -50.2 && centerHeight > 4.3;
  const nrow = Math.max(1, Math.ceil(centerHeight / [9.5, 3.55, 1.61, 0.83][level]));
  const arches = [];
  if (level >= 2 && weatheredSupport && L > 5.9 && (i % 3 === 0 || L > 13)) {
    const count = L > 15 ? 2 : 1;
    for (let k = 1; k <= count; k++) {
      const m = (L * k) / (count + 1),
        s0 = m - 0.4,
        s1 = m + 0.4;
      const floor = Math.min(top(m) - 2.65, Math.max(base(m) + 0.45, top(m) - 5.5));
      const lip = floor + 1.25;
      const rim = [
        [s0, floor],
        [s1, floor],
        [s1, lip],
      ];
      for (let j = 1; j <= 6; j++) {
        const phi = (Math.PI * j) / 6;
        rim.push([m + 0.4 * Math.cos(phi), lip + Math.sin(phi) * 0.32]);
      }
      arches.push([...rim, rim[0]]);
      const draw = ([s, y], depth) => front(s, y, depth);
      triangles([arches.at(-1)], (a, b, c) =>
        triangle(
          out,
          'recess',
          draw(a, -0.34),
          draw(b, -0.34),
          draw(c, -0.34),
          [n[0], 0, n[1]],
          recess,
        ),
      );
      for (let p = 0; p < rim.length; p++) {
        const a = rim[p],
          b = rim[(p + 1) % rim.length];
        const u = b[0] - a[0],
          v = b[1] - a[1];
        const target = [n[1] * v, -u, -n[0] * v];
        face(
          out,
          'recess',
          draw(a, 0),
          draw(b, 0),
          draw(b, -0.34),
          draw(a, -0.34),
          target,
          mix(grey, recess, 0.28),
        );
      }
    }
  }
  for (let j = 0; j < runs; j++) {
    const start = (L * j) / runs,
      stop = (L * (j + 1)) / runs;
    for (let k = 0; k < nrow; k++) {
      const lo = k / nrow,
        hi = (k + 1) / nrow;
      const z0 = lerp(base(start), top(start), lo);
      const z1 = lerp(base(stop), top(stop), lo);
      const w0 = lerp(base(start), top(start), hi);
      const w1 = lerp(base(stop), top(stop), hi);
      const ring = [
        [start, z0],
        [stop, z1],
        [stop, w1],
        [start, w0],
        [start, z0],
      ];
      const shade = wallFinish((start + stop) / 2, (z0 + z1 + w0 + w1) / 4, i, weatheredSupport);
      const draw = ([s, y]) => front(s, y);
      const cut = arches.length ? difference([ring], ...arches.map((x) => [x])) : [[ring]];
      for (const poly of cut)
        triangles(poly, (a, b, c) =>
          triangle(out, 'retaining', draw(a), draw(b), draw(c), [n[0], 0, n[1]], shade),
        );
    }
  }
}

function parapet(out, level, a, b, i) {
  const L = length(a, b),
    x = (a[0] + b[0]) * 0.5,
    z = (a[1] + b[1]) * 0.5;
  if (L < 0.135 || x > -35.1 || z > 21.4 || (x > -49.7 && z < -19.1)) return;
  if ((a[0] < -71 && b[0] > -70 && z > 5.9) || (x > -50.5 && z > 10.3)) return;
  const unit = b.map((v, j) => (v - a[j]) / L);
  const t = [unit[1] * Math.sign(ringArea), -unit[0] * Math.sign(ringArea)];
  const n = vector(t);
  const near = (s, depth) => a.map((v, i) => v + unit[i] * s + t[i] * depth);
  const pt = (s, depth, y) => xyz(near(s, depth), pavingY(near(s, Math.min(0, depth))) + y);
  const runs = Math.max(1, Math.ceil(L / [9.5, 4.7, 2.25, 1.22][level]));
  const summits =
    level < 2
      ? [
          [-0.42, 1.04],
          [0.015, 1.04],
        ]
      : [
          [-0.51, 1.03],
          [-0.43, 1.13],
          [-0.05, 1.13],
          [0.035, 1.04],
        ];
  for (let j = 0; j < runs; j++) {
    const s = (L * j) / runs,
      e = (L * (j + 1)) / runs;
    const tint = mix(block, lichen, 0.3 + 0.13 * Math.sin(i * 1.68 + j * 0.81));
    face(
      out,
      'retaining',
      pt(s, 0, -0.08),
      pt(e, 0, -0.08),
      pt(e, 0, 1.03),
      pt(s, 0, 1.03),
      [n[0], 0, n[1]],
      tint,
    );
    face(
      out,
      'retaining',
      pt(s, -0.42, -0.08),
      pt(e, -0.42, -0.08),
      pt(e, -0.42, 1.03),
      pt(s, -0.42, 1.03),
      [-n[0], 0, -n[1]],
      mix(tint, ochre, 0.14),
    );
    for (let k = 1; k < summits.length; k++) {
      const [u, h] = summits[k - 1],
        [v, g] = summits[k];
      face(
        out,
        'coping',
        pt(s, u, h),
        pt(e, u, h),
        pt(e, v, g),
        pt(s, v, g),
        [0, 1, 0],
        mix(tint, slab, 0.41),
      );
    }
  }
}

function eastSteps(out, level) {
  const landingJoin = -34.22;
  const blocks = [
    [-38.6, -8.2, landingJoin, 3.15, 0.12, true],
    [-36.22, -8.2, landingJoin, 3.15, 0.24, true],
    // Close the survey's sub-metre inset at the church façade with the photographed sill.
    [landingJoin, -8.2, -33.095, 3.15, 0.24, false],
  ];
  for (const [x, z, u, v, h, fitToArchive] of blocks) {
    const tint = mix(stone, slab, 0.58);
    const high = ([p, q]) => xyz([p, q], pavingY([p, q]) + h);
    const low = ([p, q]) => xyz([p, q], pavingY([p, q]) - 0.012);
    const shape = box(x, z, u, v);
    for (const polygon of fitToArchive ? intersection(plan, shape) : [shape]) {
      triangles(polygon, (a, b, c) =>
        triangle(out, 'coping', high(a), high(b), high(c), [0, 1, 0], tint),
      );
      for (const [a, b] of polygon[0].slice(0, -1).map((a, i) => [a, polygon[0][i + 1]])) {
        const n = vector([b[1] - a[1], a[0] - b[0]]);
        face(
          out,
          'coping',
          low(a),
          low(b),
          high(b),
          high(a),
          [n[0], 0, n[1]],
          mix(tint, grey, level > 1 ? 0.38 : 0.21),
        );
      }
    }
  }
}

function build(out, level) {
  pave(out, level);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const edges =
      a[1] < returnEdge === b[1] < returnEdge
        ? [[a, b]]
        : [
            [a, mix(a, b, (returnEdge - a[1]) / (b[1] - a[1]))],
            [mix(a, b, (returnEdge - a[1]) / (b[1] - a[1])), b],
          ];
    for (const [p, q] of edges) {
      edgeWall(out, level, p, q, i);
      parapet(out, level, p, q, i);
    }
  }
  eastSteps(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -34, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -34 });
export const buildStreet = outward((out) => build(out, 2), { grade: -34 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -34 });
export const buildMaster = buildCloseup;
