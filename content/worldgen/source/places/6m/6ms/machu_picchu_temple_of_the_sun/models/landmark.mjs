import { readFileSync } from 'node:fs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  masonry: surface('wall', 'stone_granite', 0.93),
  bedrock: surface('foundation', 'stone_granite', 0.985),
  court: surface('foundation', 'gravel', 0.98),
};
const {
  axis: [U, V],
  curves,
  curvedHeight,
  boulderTop,
  topRim,
  footElevations,
  courtRim,
  courtFoot,
  walls,
} = JSON.parse(readFileSync(new URL('../torreon-plan.json', import.meta.url), 'utf8'));
const C = palette({
  pale: 'aeaca5',
  granite: 'a0998e',
  mica: 'c2bdb1',
  ash: '91928b',
  dark: '767970',
  joint: '69695c',
  grey: '8d8c83',
  stone: '8f8b80',
  silver: 'aaa99d',
  soil: '867d5e',
  moss: '797e57',
});
const UP = [0, 1, 0];
const world = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const random = (i, j, k = 0) =>
  (((Math.imul(i + 67, 482111) ^ Math.imul(j + 119, 720051) ^ Math.imul(k + 563, 3353968)) >>> 0) %
    11887) /
  11887;
const tint = (a, b, k) => lerp(a, b, k);
const at = ([x, z], y) => [x, y, z];
function transformed(out) {
  const draw = (method) => (slot, key, points, normal, uv, color) =>
    out[method](slot, key, points.map(world), world(normal), uv, color);
  return {
    addTriangle: draw('addTriangle'),
    addQuad: draw('addQuad'),
    addConvexPolygon: draw('addConvexPolygon'),
  };
}

function cubic(points, t) {
  const a = lerp(points[0], points[1], t),
    b = lerp(points[1], points[2], t),
    c = lerp(points[2], points[3], t);
  return lerp(lerp(a, b, t), lerp(b, c, t), t);
}
function makePath(points) {
  const segments = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      size = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segments.push({
      a,
      b,
      start: length,
      end: length + size,
      size,
      normal: [(b[1] - a[1]) / size, (a[0] - b[0]) / size],
    });
    length += size;
  }
  function sample(s) {
    const d = Math.min(length, Math.max(0, s));
    const part = segments.find((p) => d <= p.end) ?? segments.at(-1);
    return { point: lerp(part.a, part.b, (d - part.start) / part.size), normal: part.normal };
  }
  return { length, sample };
}
const arc = makePath(
  curves.flatMap((p, j) =>
    Array.from({ length: j === 0 ? 29 : 28 }, (_, i) => cubic(p, (i + (j > 0 ? 1 : 0)) / 28)),
  ),
);
const see = (path, s, h, depth) => {
  const {
    point: [x, z],
    normal: [a, b],
  } = path.sample(s);
  return [x + a * depth, h, z + b * depth];
};
const wallNormal = ({ sample }, s, scale) => {
  const {
    normal: [a, b],
  } = sample(s);
  return [a * scale, 0, b * scale];
};
const windows = [
  { name: 'east', u: 0.246, width: 0.643, narrow: 0.14, base: 1.53, top: 2.37 },
  { name: 'southeast', u: 0.601, width: 0.716, narrow: 0.145, base: 1.49, top: 2.33 },
];
const openingSpan = (w, path, h) => {
  const width = w.width - w.narrow * Math.min(1, Math.max(0, (h - w.base) / (w.top - w.base)));
  const x = path.length * w.u;
  return [x - width / 2, x + width / 2];
};

function stones(out, path, positions, y0, y1, base, faceDepth, lod, row, tag) {
  const [a, b, c, d] = positions;
  const end = path.length;
  const upper = y1 > 2.79 && tag === 0;
  const k = random(row, tag, Math.round(a * 33));
  const topNoise = upper ? 0.012 + 0.032 * k : 0;
  const yLo = base + y0,
    yHi = base + y1 - topNoise;
  const front = (x, z, y, t) => see(path, Math.min(end, Math.max(0, x)), y, z + t);
  const inset = y0 * 0.027;
  const dx = lod === 0 ? 0.001 : 0.0023;
  const inner = faceDepth + y0 * 0.028;
  const solid = [
    front(a + dx, -inset, yLo, 0),
    front(b - dx, -inset, yLo, 0),
    front(d - dx, -inset - (y1 - y0) * 0.028, yHi, 0),
    front(c + dx, -inset - (y1 - y0) * 0.028, yHi, 0),
    front(a + dx, -inner, yLo, 0),
    front(b - dx, -inner, yLo, 0),
    front(d - dx, -inner, yHi, 0),
    front(c + dx, -inner, yHi, 0),
  ];
  const mid = (a + b) * 0.5,
    n = wallNormal(path, mid, 1),
    inv = n.map((v) => -v);
  const color = tint(
    tint(C.granite, C.ash, k * 0.45),
    C.mica,
    0.1 + 0.29 * random(row, tag, Math.round(b * 87)),
  );
  const shade = tint(color, C.dark, 0.26 + random(row, tag, 1) * 0.12);
  const send = (f, n, c) =>
    face(
      out,
      'masonry',
      f.map((i) => solid[i]),
      n,
      c,
    );
  const bevel = lod > 1 && b - a > 0.145 ? Math.min(0.018, (y1 - y0) * 0.12) : 0;
  if (bevel) {
    const ca = see(path, a + dx + bevel, yLo + bevel, -inset + 0.017 + 0.013 * k);
    const cb = see(path, b - dx - bevel, yLo + bevel, -inset + 0.017 + 0.013 * k);
    const cc = see(path, d - dx - bevel, yHi - bevel, -inset - 0.008 + 0.015 * k);
    const cd = see(path, c + dx + bevel, yHi - bevel, -inset - 0.008 + 0.015 * k);
    face(out, 'masonry', [ca, cb, cc, cd], n, color);
    face(out, 'masonry', [solid[0], solid[1], cb, ca], n, shade);
    face(out, 'masonry', [solid[1], solid[2], cc, cb], n, tint(color, C.grey, 0.34));
    face(out, 'masonry', [solid[2], solid[3], cd, cc], UP, tint(color, C.mica, 0.24));
    face(out, 'masonry', [solid[3], solid[0], ca, cd], n, tint(color, C.grey, 0.23));
  } else send([0, 1, 2, 3], n, color);
  send([4, 7, 6, 5], inv, shade);
  send([3, 2, 6, 7], UP, tint(color, C.pale, 0.32));
  send([0, 4, 5, 1], [0, -1, 0], shade);
  send([0, 3, 7, 4], wallNormal(path, Math.max(0, a), -1), shade);
  send([1, 5, 6, 2], wallNormal(path, Math.min(end, b), 1), shade);
}

function wall(out, path, lengthY, base, thickness, lod, holes, tag) {
  const rows =
    lod === 0
      ? [0, lengthY * 0.48, lengthY]
      : lod === 1
        ? [0, lengthY * 0.21, lengthY * 0.43, lengthY * 0.62, lengthY * 0.84, lengthY]
        : Array.from(
            { length: (lod === 3 ? 12 : 8) + 1 },
            (_, i) => (lengthY * i) / (lod === 3 ? 12 : 8),
          );
  for (const p of holes) rows.push(p.base, p.top);
  rows.sort((a, b) => a - b);
  const heights = rows.filter((r, i) => i === 0 || r - rows[i - 1] > 0.042);
  for (let row = 1; row < heights.length; row++) {
    const y0 = heights[row - 1],
      y1 = heights[row],
      mid = (y0 + y1) * 0.5;
    const blockers = holes.filter((o) => o.base < mid && mid < o.top);
    const lobes = blockers.map((o) => ({
      lo: openingSpan(o, path, y0),
      hi: openingSpan(o, path, y1),
    }));
    const end = path.length;
    const slots = [];
    let startBottom = 0,
      startTop = 0;
    for (const { lo, hi } of lobes) {
      slots.push([startBottom, lo[0], startTop, hi[0]]);
      startBottom = lo[1];
      startTop = hi[1];
    }
    slots.push([startBottom, end, startTop, end]);
    for (const [a, b, c, d] of slots) {
      const per = [1.59, 0.92, 0.64, 0.49][lod];
      const n = Math.max(1, Math.ceil((b - a) / per));
      let start = 0;
      for (let j = 0; j < n; j++) {
        const v = j === n - 1 ? 1 : (j + 1 + (random(row, j, tag) - 0.5) * 0.3) / n;
        stones(
          out,
          path,
          [mix(a, b, start), mix(a, b, v), mix(c, d, start), mix(c, d, v)],
          y0,
          y1,
          base,
          thickness,
          lod,
          row,
          tag,
        );
        start = v;
      }
    }
  }
}

function rock(out, lod) {
  const center = [2.15, -2.92],
    top = boulderTop;
  const corners = topRim.length;
  const bands = lod < 2 ? 3 : 5;
  const surfacePoint = (i, t) => {
    const outline = topRim[i];
    const expand = 1 - (1 - t) * 0.116 - (1 - t) * Math.max(0, i - 4) * 0.005;
    const side = lerp(center, outline, expand);
    side[0] -= (1 - t) * 0.26;
    const y = mix(footElevations[i] - 0.39, top + 0.022 - 0.029 * random(i, 12), t);
    return at(side, y);
  };
  for (let i = 0; i < corners; i++) {
    const j = (i + 1) % corners;
    const [x, z] = topRim[i],
      normal = [x - center[0], 0, z - center[1]];
    for (let r = 0; r < bands; r++) {
      const a = r / bands,
        b = (r + 1) / bands;
      const points = [
        surfacePoint(i, a),
        surfacePoint(j, a),
        surfacePoint(j, b),
        surfacePoint(i, b),
      ];
      const c = tint(C.grey, C.stone, random(i, r, 3) * 0.73);
      if (lod < 2) {
        face(out, 'bedrock', points, normal, c);
        continue;
      }
      const c0 = tint(c, C.dark, random(i, r, 11) * 0.14);
      const center = points[0].map((v, k) => points.reduce((sum, p) => sum + p[k], 0) / 4);
      center[0] += normal[0] * 0.009 * random(i, r, 73);
      center[2] += normal[2] * 0.008 * random(i, r, 9);
      for (let d = 0; d < 4; d++) {
        face(
          out,
          'bedrock',
          [points[d], points[(d + 1) % 4], center],
          normal,
          tint(c0, C.silver, random(i, r, d) * 0.115),
        );
      }
    }
  }
  const faces = earcut(topRim.flat());
  for (let i = 0; i < faces.length; i += 3) {
    const f = faces.slice(i, i + 3).map((k) => surfacePoint(k, 1));
    face(out, 'bedrock', f, UP, tint(C.granite, C.grey, random(i, 2) * 0.54));
  }
  const carved = [
    [0.72, -4.0, 2.0, 0.28, 1.14],
    [1.25, -2.95, 1.57, 0.17, 0.95],
    [1.02, -2.06, 1.0, 0.08, 0.55],
  ];
  for (const [i, [x, z, wide, high, deep]] of carved.entries()) {
    const base = top - 0.04;
    block(out, 'bedrock', x, base, z, wide, high + 0.04, deep, tint(C.pale, C.grey, i * 0.18));
  }
}

function outerWalls(out, lod) {
  const { west, north, east, south } = walls;
  wall(out, makePath([...west].reverse()), 1.75, 0.24, 0.5, lod, [], 1);
  wall(out, makePath(north), 2.16, 0.21, 0.53, lod, [], 2);
  wall(out, makePath(east), 2.84, boulderTop, 0.58, lod, [], 3);
  for (const [j, range] of [
    [0, [south[0], [-1.45, 5.35]]],
    [1, [[0.08, 5.38], south[1]]],
  ]) {
    wall(out, makePath([...range].reverse()), 1.38, 0.17, 0.51, lod, [], 4 + j);
  }
  const floor = 0.242;
  const t = earcut(courtRim.flat()),
    p = courtRim.map(([x, z]) => [x, floor, z]);
  for (let i = 0; i < t.length; i += 3) {
    face(
      out,
      'court',
      t.slice(i, i + 3).map((j) => p[j]),
      UP,
      tint(C.soil, C.moss, random(i, 71) * 0.43),
    );
  }
  for (const [i, front] of p.entries()) {
    const j = (i + 1) % p.length,
      back = p[j];
    const n = [front[2] - back[2], 0, back[0] - front[0]];
    face(
      out,
      'bedrock',
      [[front[0], courtFoot[i], front[2]], [back[0], courtFoot[j], back[2]], back, front],
      n,
      C.grey,
    );
  }
  if (lod === 0) return;
  // Recess frames and a worn sill remain on the north access, apart from the windows.
  block(out, 'masonry', 1.05, 0.19, -4.65, 1.26, 0.21, 0.51, C.pale);
  block(out, 'masonry', 1.25, 0.4, -4.7, 1.12, 0.17, 0.44, C.granite);
}

function stonePegs(out, lod) {
  if (lod === 0) return;
  for (const [i, w] of windows.entries()) {
    const x = arc.length * w.u;
    const bottom = w.base + boulderTop - 0.06;
    const tall = w.top + boulderTop + 0.004;
    const starts = i === 0 ? [-0.29, 0.32] : [-0.36, 0.31, 0.65, 0.97];
    const levels = [
      [bottom, starts],
      [tall, [-0.277, 0.276]],
    ];
    for (const [y, marks] of levels) {
      for (const step of marks) {
        const p = see(arc, x + step, y, 0.071);
        const size = lod === 3 ? 0.084 : 0.088;
        sphere(
          out,
          'masonry',
          p,
          [size, 0.071, size],
          tint(C.mica, C.grey, !i ? 0.29 : 0.38),
          lod === 3 ? 8 : 5,
          lod === 3 ? 5 : 3,
        );
      }
    }
  }
}

function build(out, lod) {
  const mesh = transformed(out);
  rock(mesh, lod);
  wall(mesh, arc, curvedHeight, boulderTop, 0.63, lod, windows, 0);
  outerWalls(mesh, lod);
  stonePegs(mesh, lod);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['bedrock'], grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['bedrock'], grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['bedrock'], grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['bedrock'], grade: -3 });
export const buildMaster = buildCloseup;
