import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: surface('wall', 'brick_longformat', 0.96),
  dressed: surface('trim', 'brick_stack', 0.95),
  limestone: surface('foundation', 'stone_limestone_raw', 0.95),
  repaired: surface('foundation', 'stone_limestone_weathered', 0.96),
  marble: surface('wall', 'stone_marble', 0.84),
  post: surface('trim', 'wood_plain', 0.92),
  door: surface('door', 'wood_vertical', 0.9),
};
const c = palette({
  wall: 'b8a690',
  plaster: 'c7b69c',
  face: 'c4b19a',
  old: 'aa957f',
  seam: '9f8a72',
  gray: 'a59e92',
  light: 'ccc3b2',
  grout: 'a5947e',
  dark: '82705e',
  grayMarble: '93958e',
  agedMarble: '7e827f',
  wood: '8a624d',
  shade: '725342',
});
const {
  axis: [U, V],
  nativePlan: p,
  lowerStep,
  steps,
} = JSON.parse(readFileSync(new URL('../abdulahad-plan.json', import.meta.url), 'utf8'));
const { footing, innerY } = steps;
const UP = [0, 1, 0];
const rot = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const rnd = (n, k) => ((((401 * n + 719 * k + 67 * n * k + 737) % 1481) + 1481) % 1481) / 1481;
const blend = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
function mapped(o) {
  const wrap = (k) => (s, r, p, n, u, t) => o[k](s, r, p.map(rot), rot(n), u, t);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const box = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function shape(out, slot, outline, holes, at, normal, col) {
  const v = outline.concat(...holes);
  let s = outline.length;
  const triangles = earcut(
    v.flat(),
    holes.map((row) => {
      const i = s;
      s += row.length;
      return i;
    }),
  );
  for (let i = 0; i < triangles.length; i += 3) {
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((j) => at(v[j])),
      normal,
      col,
    );
  }
}
function arch(cx, r, b, s, h, n) {
  const a = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      v = 1 - u;
    return [cx + r * v, mix(s, h, mix(Math.sqrt(1 - v * v), Math.pow(u, 0.64), 0.53))];
  });
  return [
    [cx - r, b],
    [cx + r, b],
    ...a,
    ...a
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [2 * cx - x, y]),
  ];
}
function wallFrame(index) {
  const a = p[index],
    b = p[(index + 1) % p.length],
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  const edge = [dx / len, dz / len],
    norm = [-edge[1], 0, edge[0]];
  const plane =
    (d) =>
    ([x, y]) => [a[0] + x * edge[0] + norm[0] * d, y, a[1] + x * edge[1] + norm[2] * d];
  return { len, edge, norm, plane };
}
function strip(out, outer, inner, planeA, planeB, n, slot, col, first = 1) {
  for (let i = first; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    face(
      out,
      slot,
      [planeA(outer[i]), planeA(outer[j]), planeB(inner[j]), planeB(inner[i])],
      n,
      col,
    );
  }
}
function reveal(out, outer, inner, part, inset, color) {
  const { plane, edge } = part;
  const a = plane(0),
    b = plane(inset);
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length,
      p = outer[i],
      q = outer[j];
    const dx = q[0] - p[0],
      dy = q[1] - p[1];
    face(
      out,
      'wall',
      [a(p), a(q), b(inner[j]), b(inner[i])],
      [-edge[0] * dy, dx, -edge[1] * dy],
      color,
    );
  }
}
function panelBlock(out, part, slot, x0, x1, low, hi, d0, d1, t) {
  const { plane, norm, edge } = part;
  const a = plane(d0),
    b = plane(d1),
    outer = box(x0, x1, low, hi);
  face(out, slot, outer.map(b), norm, t);
  face(
    out,
    slot,
    outer.map(a),
    norm.map((v) => -v),
    t,
  );
  for (const [i, n] of [
    [0, [0, -1, 0]],
    [1, [edge[0], 0, edge[1]]],
    [2, UP],
    [3, [-edge[0], 0, -edge[1]]],
  ]) {
    const j = (i + 1) % outer.length;
    face(out, slot, [a(outer[i]), a(outer[j]), b(outer[j]), b(outer[i])], n, t);
  }
}
function lattice(out, part, center, bottom, top, depth, n, tint) {
  const { plane, norm } = part;
  for (let j = 0; j < n; j++) {
    const y = mix(bottom + 0.088, top - 0.14, j / n),
      span =
        0.34 *
        Math.sqrt(
          Math.max(0, 1 - Math.pow(Math.max(0, (y - bottom) / (top - bottom) - 0.56) * 2.27, 2)),
        );
    for (let i = -2; i < 3; i++) {
      const x = center + 0.136 * i + (j % 2) * 0.066;
      if (Math.abs(x - center) > span) continue;
      const w = 0.056,
        e = 0.067;
      const dark = blend(tint, c.dark, 0.24 + rnd(i, j) * 0.26);
      face(
        out,
        'dressed',
        [
          [x - w, y],
          [x, y + e],
          [x + w, y],
          [x, y - e],
        ].map(plane(depth)),
        norm,
        dark,
      );
    }
  }
}
function lowWall(out, i, lod) {
  const part = wallFrame(i),
    { len, plane, norm } = part;
  const h = [3.64, 3.86, 0, 3.5, 3.58, 3.6][i];
  const inset = -0.58;
  const n = [3, 5, 8, 11][lod];
  const details = (i === 1 || i === 0 || i === 5) && lod > 0;
  const count = i === 1 ? 8 : i === 0 ? 7 : 4;
  const windows = details
    ? Array.from({ length: count }, (_, j) => 0.83 + ((j + 0.5) * (len - 1.66)) / count)
    : [];
  const holes = windows.map((x) => arch(x, 0.44, innerY + 0.92, innerY + 1.75, innerY + 2.44, n));
  const outer = box(0, len, footing, h);
  shape(out, 'wall', outer, holes, plane(0), norm, c.wall);
  shape(
    out,
    'wall',
    outer,
    holes,
    plane(inset),
    norm.map((v) => -v),
    c.face,
  );

  for (const [u, sign] of [
    [0, -1],
    [len, 1],
  ]) {
    const a = plane(0),
      b = plane(inset),
      target = [part.edge[0] * sign, 0, part.edge[1] * sign];
    face(out, 'wall', [a([u, footing]), b([u, footing]), b([u, h]), a([u, h])], target, c.wall);
  }
  panelBlock(
    out,
    part,
    'dressed',
    -0.025,
    len + 0.025,
    h - 0.155,
    h + 0.05,
    inset - 0.08,
    0.09,
    c.face,
  );
  panelBlock(
    out,
    part,
    'limestone',
    0,
    len,
    footing,
    innerY + 0.192,
    inset - 0.037,
    0.068,
    c.light,
  );
  for (const [j, q] of holes.entries()) {
    const center = windows[j];
    const rim = arch(center, 0.54, innerY + 0.88, innerY + 1.78, innerY + 2.57, n);
    for (const [d, normal] of [
      [0.023, norm],
      [inset - 0.024, norm.map((v) => -v)],
    ]) {
      strip(out, rim, q, plane(d), plane(d), normal, 'dressed', c.plaster);
    }
    reveal(out, q, q, part, inset, c.old);
    shape(out, 'wall', q, [], plane(inset * 0.52), norm, c.seam);
    shape(
      out,
      'wall',
      q,
      [],
      plane(inset * 0.53),
      norm.map((v) => -v),
      c.seam,
    );
    if (lod > 1) {
      lattice(out, part, center, innerY + 0.96, innerY + 2.33, inset * 0.5, 7, c.gray);
      lattice(
        out,
        { ...part, norm: norm.map((v) => -v) },
        center,
        innerY + 0.96,
        innerY + 2.33,
        inset * 0.55,
        7,
        c.gray,
      );
    }
  }
  if (i !== 1 && i !== 0) return;
  const piers =
    lod === 0
      ? [0.34, len - 0.33]
      : Array.from({ length: count + 1 }, (_, j) => mix(0.32, len - 0.32, j / count));
  for (const x of piers) {
    panelBlock(
      out,
      part,
      'wall',
      x - 0.205,
      x + 0.205,
      innerY + 0.17,
      h + 0.11,
      inset - 0.084,
      0.121,
      c.wall,
    );
    panelBlock(
      out,
      part,
      'dressed',
      x - 0.31,
      x + 0.31,
      h + 0.063,
      h + 0.252,
      inset - 0.12,
      0.192,
      c.face,
    );
    const a = plane(0.032),
      b = plane(inset * 0.64),
      m = plane(inset * 0.28);
    const top = m([x, h + 0.62]),
      corners = [
        a([x - 0.3, h + 0.247]),
        a([x + 0.3, h + 0.247]),
        b([x + 0.3, h + 0.247]),
        b([x - 0.3, h + 0.247]),
      ];
    for (let j = 0; j < corners.length; j++) {
      face(out, 'wall', [corners[j], corners[(j + 1) % corners.length], top], UP, c.face);
    }
  }
}
function entranceWall(out, lod) {
  const part = wallFrame(2),
    { len, plane, norm } = part;
  const h = 6.31,
    inset = -0.66,
    n = [3, 5, 8, 13][lod];
  const z = Array.from({ length: 3 }, (_, i) => 3.0 + i * 4.55);
  const arches = z.map((x) => arch(x, 1.61, innerY - 0.025, 3.94, 5.48, n));
  shape(out, 'wall', box(0, len, footing, h), arches, plane(0), norm, c.face);
  panelBlock(out, part, 'wall', 0, len, footing, h, inset, inset + 0.074, c.wall);
  panelBlock(
    out,
    part,
    'dressed',
    -0.07,
    len + 0.014,
    h - 0.19,
    h + 0.1,
    inset - 0.058,
    0.102,
    c.face,
  );
  panelBlock(out, part, 'repaired', 0, len, footing, innerY, inset, 0.127, c.light);
  for (const [i, a] of arches.entries()) {
    const x = z[i],
      deeper = arch(x, 1.43, innerY - 0.025, 3.88, 5.38, n);
    const outer = arch(x, 1.77, innerY + 0.03, 4.02, 5.63, n);
    strip(out, outer, a, plane(0.023), plane(0.023), norm, 'dressed', c.plaster);
    reveal(out, a, deeper, part, inset * 0.63, c.old);
    shape(out, 'wall', deeper, [], plane(inset * 0.65), norm, c.face);
    face(
      out,
      'door',
      box(x - 0.571, x + 0.571, innerY + 0.016, innerY + 2.08).map(plane(inset * 0.6)),
      norm,
      c.wood,
    );
    panelBlock(
      out,
      part,
      'dressed',
      x - 0.649,
      x + 0.649,
      innerY + 2.07,
      innerY + 2.18,
      inset * 0.67,
      inset * 0.42,
      c.dark,
    );
    const screen = arch(x, 0.411, innerY + 2.29, innerY + 2.96, innerY + 3.71, n);
    shape(out, 'dressed', screen, [], plane(inset * 0.58), norm, c.seam);
    if (lod > 0) lattice(out, part, x, innerY + 2.37, innerY + 3.6, inset * 0.57, 7, c.light);
  }
  for (const x of [0.278, 5.23, 9.85, 14.36]) {
    panelBlock(out, part, 'wall', x - 0.16, x + 0.16, innerY, h - 0.19, inset, 0.098, c.wall);
    if (lod > 1)
      for (let i = 0; i < 18; i++) {
        const y = innerY + 0.19 + i * 0.279,
          w = 0.168 + rnd(i, 11) * 0.075;
        face(out, 'dressed', box(x - w, x + w, y, y + 0.077).map(plane(0.103)), norm, c.old);
      }
  }
  const [l, r] = [5.58, 9.52];
  for (const [d0, d1, y] of [
    [0.02, 0.71, innerY],
    [0.69, 1.36, (innerY + lowerStep) * 0.52],
    [1.33, 2.25, lowerStep],
  ]) {
    panelBlock(out, part, 'limestone', l, r, footing, y, d0, d1, c.light);
  }
}
function court(out, lod) {
  // Follow the full measured plan, including the northeastern recess.
  const outline = p;
  shape(out, 'limestone', outline, [], ([x, z]) => [x, innerY, z], UP, c.light);
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      { norm } = wallFrame(i);
    face(
      out,
      'repaired',
      [
        [a[0], footing, a[1]],
        [b[0], footing, b[1]],
        [b[0], innerY, b[1]],
        [a[0], innerY, a[1]],
      ],
      norm,
      c.gray,
    );
  }
  if (lod < 2) return;
  for (let j = 0; j < 43; j++) {
    const x = -9.21 + rnd(j, 12) * 18.13,
      z = -8.5 + rnd(j, 7) * 21.79;
    const w = 0.21 + rnd(j, 55) * 0.29,
      d = 0.155 + rnd(j, 89) * 0.24;
    face(
      out,
      'limestone',
      [
        [x, innerY + 0.011, z],
        [x + w, innerY + 0.011, z],
        [x + w, innerY + 0.011, z + d],
        [x, innerY + 0.011, z + d],
      ],
      UP,
      blend(c.light, c.gray, 0.109 + rnd(j, 22) * 0.28),
    );
  }
}
function tomb(out, lod) {
  const x = -2.9,
    z = 0.64,
    w = 5.43,
    d = 3.23,
    y = innerY + 0.2;
  block(out, 'repaired', x - 0.21, innerY - 0.003, z - 0.18, w + 0.42, 0.21, d + 0.36, c.gray);
  block(out, 'marble', x, y, z, w, 1.62, d, c.agedMarble);
  block(out, 'marble', x - 0.087, y + 1.49, z - 0.083, w + 0.174, 0.171, d + 0.171, c.grayMarble);
  block(out, 'limestone', x - 0.14, y + 1.59, z - 0.14, w + 0.28, 0.105, d + 0.28, c.light);
  if (lod === 0) return;
  for (const side of [-1, 1]) {
    const z1 = side < 0 ? z - 0.013 : z + d + 0.013;
    const count = lod === 1 ? 5 : 7;
    for (let i = 0; i < count; i++) {
      const a = x + 0.092 + (i * (w - 0.18)) / count,
        b = a + (w - 0.18) / count - 0.05;
      const tint = blend(c.grayMarble, c.agedMarble, 0.23 + rnd(i, 31) * 0.57);
      face(
        out,
        'marble',
        [
          [a, y + 0.069, z1],
          [b, y + 0.069, z1],
          [b, y + 1.449, z1],
          [a, y + 1.449, z1],
        ],
        [0, 0, side],
        tint,
      );
    }
  }
  for (const sign of [-1, 1]) {
    const x1 = sign < 0 ? x - 0.014 : x + w + 0.016;
    for (let i = 0; i < 4; i++) {
      const a = z + 0.09 + (i * (d - 0.17)) / 4,
        b = a + (d - 0.17) / 4 - 0.05;
      face(
        out,
        'marble',
        [
          [x1, y + 0.077, a],
          [x1, y + 0.077, b],
          [x1, y + 1.446, b],
          [x1, y + 1.446, a],
        ],
        [sign, 0, 0],
        blend(c.grayMarble, c.agedMarble, 0.23 + rnd(i, 34) * 0.6),
      );
    }
  }
}
function canopy(out, lod) {
  const x1 = 5.98,
    x2 = 10.29,
    z1 = -3.96,
    z2 = 6.63,
    roof = 4.22;
  block(
    out,
    'limestone',
    x1 - 0.21,
    innerY,
    z1 - 0.17,
    x2 - x1 + 0.2,
    0.127,
    z2 - z1 + 0.34,
    c.light,
  );
  block(
    out,
    'post',
    x1 - 0.105,
    roof - 0.261,
    z1 - 0.122,
    x2 - x1 + 0.24,
    0.29,
    z2 - z1 + 0.244,
    c.shade,
  );
  block(
    out,
    'dressed',
    x1 - 0.15,
    roof + 0.002,
    z1 - 0.164,
    x2 - x1 + 0.27,
    0.17,
    z2 - z1 + 0.328,
    c.face,
  );
  const row = [-3.61, 1.3, 6.25];
  for (const [x, z] of [...row.map((z) => [x1 + 0.126, z]), [x2 - 0.12, 6.25]]) {
    block(out, 'repaired', x - 0.355, innerY + 0.112, z - 0.367, 0.71, 0.256, 0.734, c.gray);
    block(
      out,
      'wall',
      x - 0.24,
      innerY + 0.3,
      z - 0.242,
      0.48,
      roof - 0.277 - innerY - 0.3,
      0.484,
      c.wall,
    );
    for (let t = 0; t < 3; t++) {
      const k = 0.5 + t * 0.096;
      block(out, 'dressed', x - k / 2, roof - 0.364 + t * 0.115, z - k / 2, k, 0.115, k, c.face);
    }
  }
  for (const z of [row[0], row[2]]) {
    const x = x1 + 0.126,
      y = roof + 0.1;
    block(out, 'dressed', x - 0.28, y, z - 0.28, 0.56, 0.186, 0.56, c.face);
    if (lod === 0) continue;
    const n = lod === 1 ? 4 : 13;
    const layers =
      lod === 1
        ? [
            [y + 0.186, 0.26],
            [y + 0.57, 0],
          ]
        : [
            [y + 0.176, 0.29],
            [y + 0.286, 0.311],
            [y + 0.409, 0.264],
            [y + 0.527, 0.161],
            [y + 0.59, 0],
          ];
    const at = (a, h, r) => [x + r * Math.sin(a), h, z + r * Math.cos(a)];
    for (let j = 0; j < layers.length - 1; j++) {
      const [g, r] = layers[j],
        [h, s] = layers[j + 1];
      for (let i = 0; i < n; i++) {
        const a = (i * Math.PI * 2) / n,
          b = ((i + 1) * Math.PI * 2) / n,
          m = (a + b) * 0.5;
        const points = [at(a, g, r), at(b, g, r), at(b, h, s)];
        if (s > 0) points.push(at(a, h, s));
        face(out, 'dressed', points, [Math.sin(m), 0.51, Math.cos(m)], c.face);
      }
    }
  }
  if (lod < 2) return;
  for (let i = 0; i < 35; i++) {
    const z = z1 + ((i + 0.5) * (z2 - z1)) / 35;
    block(out, 'post', x1 - 0.167, roof - 0.328, z - 0.033, x2 - x1 + 0.26, 0.093, 0.067, c.wood);
  }
}
function build(out, lod) {
  out = mapped(out);
  court(out, lod);
  for (const i of [0, 1, 3, 4, 5]) lowWall(out, i, lod);
  entranceWall(out, lod);
  tomb(out, lod);
  canopy(out, lod);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
