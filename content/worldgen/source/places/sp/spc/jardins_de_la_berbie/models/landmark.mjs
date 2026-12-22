import { createRequire } from 'node:module';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');

export const surfaces = {
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  retaining: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.99 },
  tessera: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.98 },
  grass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 1 },
  topiary: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};

const { axis, front, terracePolygon, beds, medallion, terraceFloor, gradeGrid } = controls;
const tau = 2 * Math.PI;
const gravel = rgb('d5c7ab'),
  green = rgb('929070'),
  shrub = rgb('627044'),
  growth = rgb('788e49');
const rock = rgb('a1917d'),
  frame = rgb('bba886'),
  olive = rgb('728951');
const tint = (c, s) => c.map((x) => x * s);
const mix = (a, b, t) => a + (b - a) * t;
const tone = (i, j) =>
  0.58 * Math.sin(i * 6.771 + j * 4.549) + 0.42 * Math.cos(i * 10.27 - j * 6.511);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const P = ([u, v], y) => W(u, y, v);
const XZ = ([u, v]) => {
  const [x, , z] = P([u, v], 0);
  return [x, z];
};

function grade(u, v) {
  const { center, values } = gradeGrid,
    x = u + center,
    z = v + center;
  const i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(values[j][i], values[j][i + 1], x - i),
    mix(values[j + 1][i], values[j + 1][i + 1], x - i),
    z - j,
  );
}

function floor(out, slot, polygon, y, color) {
  const points = polygon.map((p) => P(p, y)),
    idx = earcut(polygon.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = idx.slice(i, i + 3).map((j) => points[j]);
    const l = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    tri(out, slot, a, l > 0 ? b : c, l > 0 ? c : b, tint(color, 0.984 + 0.026 * tone(i, 96)));
  }
}

function terrace(out) {
  floor(out, 'gravel', terracePolygon, terraceFloor, gravel);
  const ring = outwardRing(terracePolygon.map(XZ));
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      side = wallFace(a, b);
    const plan = ([x, z]) => [x * axis[0] + z * axis[1], x * front[0] + z * front[1]];
    const edgeA = Math.min(terraceFloor - 0.25, grade(...plan(a)) - 0.27),
      edgeB = Math.min(terraceFloor - 0.25, grade(...plan(b)) - 0.27);
    const c = tint(rock, 0.95 + 0.061 * tone(i, 8));
    quad4(
      out,
      'retaining',
      side.P(0, edgeA),
      side.P(side.length, edgeB),
      side.P(side.length, terraceFloor),
      side.P(0, terraceFloor),
      c,
    );
  }
}

function ribbon(out, path, width, height, base, color, slot, closed = false, chamfer = true) {
  const n = path.length;
  const edges = path.map(([u, v], i) => {
    const a = path[closed ? (i + n - 1) % n : Math.max(0, i - 1)],
      b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const du = b[0] - a[0],
      dv = b[1] - a[1],
      d = Math.hypot(du, dv);
    const j = (width * (1 + 0.035 * tone(i, n)) * 0.5) / d;
    return [
      [u - j * dv, v + j * du],
      [u + j * dv, v - j * du],
    ];
  });
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b] = edges[i],
      [c, d] = edges[(i + 1) % n],
      top = base + height;
    const C = tint(color, 0.967 + 0.075 * tone(i, n));
    const crown = chamfer && slot === 'topiary' && height > 0.04;
    const inset = (a, b) => a.map((v, i) => mix(v, b[i], 0.17));
    const an = crown ? inset(a, b) : a,
      bn = crown ? inset(b, a) : b,
      cn = crown ? inset(c, d) : c,
      dn = crown ? inset(d, c) : d;
    const shoulder = crown ? top - 0.1 : top;
    quad4(out, slot, P(an, top), P(cn, top), P(dn, top), P(bn, top), C);
    if (height > 0.04) {
      quad4(out, slot, P(c, base), P(a, base), P(a, shoulder), P(c, shoulder), tint(C, 0.88));
      quad4(out, slot, P(b, base), P(d, base), P(d, shoulder), P(b, shoulder), tint(C, 0.91));
      if (crown) {
        quad4(out, slot, P(c, shoulder), P(a, shoulder), P(an, top), P(cn, top), tint(C, 0.966));
        quad4(out, slot, P(b, shoulder), P(d, shoulder), P(dn, top), P(bn, top), tint(C, 0.979));
      }
      if (!closed && i === 0)
        quad4(out, slot, P(a, base), P(b, base), P(bn, top), P(an, top), tint(C, 0.92));
      if (!closed && i === n - 2)
        quad4(out, slot, P(d, base), P(c, base), P(cn, top), P(dn, top), tint(C, 0.93));
    }
  }
}

function bezier(a, b, c, d, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      s = 1 - t;
    return a.map(
      (x, j) => s * s * s * x + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t * t * t * d[j],
    );
  });
}

function fanBed(out, bed, level) {
  floor(out, 'grass', bed.outline, terraceFloor + 0.077, tint(green, bed.side < 0 ? 0.988 : 1.046));
  const width = level === 0 ? 0.43 : 0.52;
  ribbon(out, bed.outline, width, 0.4, terraceFloor + 0.06, shrub, 'topiary', true, level > 0);
  const [u, v] = bed.center;
  for (const [i, [x, z]] of bed.spokes.entries()) {
    if (level === 0 && i % 2 !== 0) continue;
    const s = bed.side;
    const n = [5, 10, 16, 25][level];
    const a = [u + s * (1.01 + 0.17 * Math.abs(i - 3)), v + (i - 3) * 0.36];
    const b = [mix(u, x, 0.31), mix(v, z, 0.41) + 0.85 * tone(i, 2)];
    const c = [mix(u, x, 0.78), z + (i < 3 ? -0.38 : 0.26)];
    const d = [x + s * 0.04, z];
    const path = bezier(a, b, c, d, n);
    ribbon(
      out,
      path,
      level === 0 ? 0.48 : 0.62,
      0.31,
      terraceFloor + 0.1,
      i % 2 === 0 ? growth : tint(shrub, 1.17),
      'topiary',
      false,
      level > 0,
    );
    if (level > 0) {
      const edging = path.map(([a, b], j) => [
        a + 0.13 * bed.side,
        b + (i <= 3 ? 0.54 : -0.54) * (1 + 0.05 * tone(i, j)),
      ]);
      ribbon(out, edging, 0.31, 0.014, terraceFloor + 0.093, tint(gravel, 1.11), 'gravel');
    }
    if (level > 1 && (i === 0 || i === 6)) {
      const spiral = Array.from({ length: 11 + 8 * level }, (_, j) => {
        const t = j / (10 + 8 * level),
          a = (i === 0 ? -0.84 : 0.54) + bed.side * tau * 0.91 * t;
        const r = 0.26 + (1 - t) * 0.98;
        return [x + s * r * Math.cos(a), z + r * Math.sin(a)];
      });
      ribbon(out, spiral, 0.27, 0.29, terraceFloor + 0.09, tint(shrub, 1.15), 'topiary');
    }
  }
  if (level > 0) {
    const center = [u - bed.side * 0.53, v];
    ribbon(
      out,
      circle(center, 1.48, [10, 18, 24, 32][level]),
      0.35,
      0.36,
      terraceFloor + 0.12,
      growth,
      'topiary',
      true,
    );
  }
}

function circle(center, r, n) {
  return Array.from({ length: n }, (_, i) => [
    center[0] + r * Math.cos((i * tau) / n),
    center[1] + r * Math.sin((i * tau) / n),
  ]);
}

function roundGarden(out, level) {
  const r = medallion.radius,
    N = [16, 26, 42, 60][level],
    center = medallion.center;
  const outer = circle(center, r, N);
  floor(out, 'grass', outer, terraceFloor + 0.077, tint(olive, 1.03));
  ribbon(out, outer, 0.39, 0.36, terraceFloor + 0.061, shrub, 'topiary', true, level > 0);
  ribbon(
    out,
    circle(center, r * 0.81, N),
    0.29,
    0.31,
    terraceFloor + 0.096,
    tint(growth, 1.09),
    'topiary',
    true,
    level > 0,
  );
  if (level === 0) return;
  const flower = Array.from({ length: N }, (_, i) => {
    const a = (i * tau) / N,
      b = r * (0.44 + 0.145 * Math.cos(5 * a));
    return [center[0] + b * Math.cos(a), center[1] + b * Math.sin(a)];
  });
  ribbon(out, flower, 0.38, 0.34, terraceFloor + 0.09, growth, 'topiary', true);
  floor(out, 'tessera', circle(center, 0.85, N), terraceFloor + 0.132, frame);
  if (level > 1) {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5,
        p = [center[0] + r * 0.686 * Math.cos(a), center[1] + r * 0.686 * Math.sin(a)];
      ribbon(
        out,
        circle(p, 0.54, 12),
        0.21,
        0.25,
        terraceFloor + 0.08,
        tint(shrub, 1.2),
        'topiary',
        true,
      );
    }
  }
}

function build(out, level) {
  terrace(out);
  for (const bed of beds) fanBed(out, bed, level);
  roundGarden(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['gravel'], grade: -13 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['gravel'], grade: -13, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['gravel'], grade: -13 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['gravel'], grade: -13 });
export const buildMaster = buildCloseup;
