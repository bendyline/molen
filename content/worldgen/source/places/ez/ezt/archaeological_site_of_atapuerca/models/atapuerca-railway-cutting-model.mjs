import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.88 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  floor: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const color = {
  limestone: rgb('c0afa0'),
  pale: rgb('cbb6a1'),
  soil: rgb('ac957c'),
  roof: rgb('a7aaa2'),
  underside: rgb('89877b'),
  steel: rgb('90938c'),
  forest: rgb('7a8c7e'),
  wood: rgb('a29370'),
  gravel: rgb('b8a68b'),
  door: rgb('55554b'),
  cave: rgb('32312d'),
  beds: ['9e7156', 'b88563', 'a2735d', 'b4977d', 'a98466', 'c1a489', 'afa08e'].map(rgb),
};
const at = ([x, z], h) => [x, h, z];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const centroid = (p) => p.reduce((q, v) => q.map((n, i) => n + v[i] / p.length), [0, 0]);
const point = ([x, , z]) => [x, z];
const skin = (out, slot, F, u, U, h, H, d, tint) =>
  quad4(out, slot, F.P(u, h, d), F.P(U, h, d), F.P(U, H, d), F.P(u, H, d), tint);

function facing(out, slot, q, normal, tint) {
  const [a, b, c] = q,
    [u, v, w] = sub(b, a),
    [x, y, z] = sub(c, a);
  if (dot([v * z - w * y, w * x - u * z, u * y - v * x], normal) < 0) q.reverse();
  tri(out, slot, q[0], q[1], q[2], tint);
  tri(out, slot, q[0], q[2], q[3], tint);
}

function cutting(out, level) {
  const stations = site.trenches;
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1],
      b = stations[i];
    const toe = (q, j) => at(q.walls[j].toe, q.foot);
    facing(out, 'floor', [toe(a, 0), toe(b, 0), toe(b, 1), toe(a, 1)], [0, 1, 0], color.gravel);
    for (let side = 0; side < 2; side++) {
      const A = a.walls[side],
        B = b.walls[side];
      const topA = at(A.top, A.topH),
        topB = at(B.top, B.topH);
      const nearA = toe(a, side),
        nearB = toe(b, side);
      const towards = sub(a.p, A.toe),
        inward = [towards[0], 0, towards[1]];
      facing(
        out,
        'earth',
        [topA, topB, at(B.shoulder, B.shoulderH), at(A.shoulder, A.shoulderH)],
        [0, 1, 0],
        color.soil,
      );
      const segments =
        level >= 2
          ? Math.max(1, Math.ceil(Math.hypot(...sub(A.top, B.top)) / (level === 3 ? 3.5 : 7)))
          : 1;
      const layers = [1, 3, 6, 8][level];
      const edge = (k, j) => {
        const u = k / segments,
          v = j / layers;
        const t =
          v +
          (v === 0 || v === 1
            ? 0
            : (Math.sin((i * 5 + u * 5 + side) * 0.96 + j * 3) * 0.18) / layers);
        const p = mix(mix(nearA, nearB, u), mix(topA, topB, u), t);
        if (k > 0 && k < segments && j > 0 && j < layers) {
          const r = 0.33 * Math.sin(k * 6.1 + i + j * 2.9);
          p[0] += towards[0] * r * 0.17;
          p[2] += towards[1] * r * 0.17;
        }
        return p;
      };
      for (let k = 0; k < segments; k++)
        for (let j = 0; j < layers; j++) {
          const n = (j + Math.floor((i + k * 0.3) / 3) + side) % color.beds.length;
          facing(
            out,
            j >= layers * 0.67 ? 'stone' : 'earth',
            [edge(k, j), edge(k + 1, j), edge(k + 1, j + 1), edge(k, j + 1)],
            inward,
            j >= layers * 0.67 ? (n % 2 ? color.pale : color.limestone) : color.beds[n],
          );
        }
    }
  }
}

function visitorBridge(out, level) {
  const p = site.deck;
  const F = wallFace(...p.path),
    [a, b] = p.heights,
    W = p.width / 2;
  const P = (u, h, v) => F.P(u, a + ((b - a) * u) / F.length + h, v);
  facing(
    out,
    'floor',
    [P(0, 0, W), P(F.length, 0, W), P(F.length, 0, -W), P(0, 0, -W)],
    [0, 1, 0],
    color.gravel,
  );
  for (const s of [-1, 1]) {
    const v = s * W;
    facing(
      out,
      'stone',
      [P(0, -0.44, v), P(F.length, -0.44, v), P(F.length, 0, v), P(0, 0, v)],
      [s * F.normal[0], 0, s * F.normal[1]],
      color.limestone,
    );
    if (!level) continue;
    beam(out, 'frame', P(0, 1.03, v), P(F.length, 1.03, v), 0.092, 0.09, color.steel);
    const n = level >= 2 ? 12 : 6;
    for (let i = 0; i <= n; i++) {
      const u = (i * F.length) / n;
      beam(out, 'frame', P(u, 0, v), P(u, 1.03, v), 0.067, 0.064, color.steel);
    }
  }
}

function splitRoof(ring, signed, side) {
  const points = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      x = signed(a) * side,
      y = signed(b) * side;
    if (x >= 0) points.push(a);
    if ((x < 0 && y > 0) || (x > 0 && y < 0)) points.push(mix(a, b, x / (x - y)));
  }
  return points;
}

function shelter(out, mesh, p, level) {
  const F = facade(p.center, p.axis);
  const v = (q) => dot(sub(q, p.center), F.normal),
    u = (q) => dot(sub(q, p.center), F.along);
  const [a, b] = p.rim,
    mid = (a + b) * 0.5;
  const slope = (q) => v(q) - mid;
  const height = (q) => p.eave + p.rise * Math.max(0, 1 - (Math.abs(slope(q)) / (b - a)) * 2);
  for (const side of [-1, 1]) {
    const r = splitRoof(p.ring, slope, side);
    const cap = (slot, h, n, tint) =>
      mesh.addCap(slot, 'palette:#ffffff', r, [], h, n, (q) => q, tint);
    if (!cap('roof', height, [0, 1, 0], color.roof))
      throw Error(`Could not triangulate ${p.name} shelter`);
    if (level && !cap('roof', (q) => height(q) - 0.13, [0, -1, 0], color.underside))
      throw Error(`Could not line ${p.name} shelter`);
  }
  const corners = p.ring.filter((x, i, r) => {
    const d = sub(x, r[(i + 1) % r.length]),
      a = sub(x, r[(i + r.length - 1) % r.length]);
    return Math.abs(d[0] * a[1] - d[1] * a[0]) > 1;
  });
  for (const a of corners) {
    const point = mix(p.center, a, 0.884);
    beam(
      out,
      'frame',
      at(point, p.floor - 0.57),
      at(point, height(point) - 0.03),
      level === 0 ? 0.23 : 0.16,
      0.17,
      color.steel,
    );
  }
  if (level)
    for (let i = 0; i < p.ring.length; i++) {
      const a = p.ring[i],
        b = p.ring[(i + 1) % p.ring.length];
      beam(
        out,
        'frame',
        at(a, height(a) - 0.19),
        at(b, height(b) - 0.19),
        0.097,
        0.12,
        color.steel,
      );
    }
  if (p.type === 'visitor') return;
  const [lo, hi] = [Math.min, Math.max].map((fn) => fn(...p.ring.map(u)));
  const uphill = p.type === 'fantasma' ? 1 : v(p.bench) < mid ? 1 : -1;
  const rockD = uphill > 0 ? b - 1.05 : a + 1.05;
  const S = facade(
    point(F.P(0, 0, rockD)),
    F.along.map((n) => -uphill * n),
  );
  const [lower, upper] =
    Math.sign(S.along[0] * F.along[0] + S.along[1] * F.along[1]) > 0 ? [lo, hi] : [-hi, -lo];
  const W = (upper - lower) * 0.5;
  const opening = p.type === 'galeria' || p.type === 'fantasma' ? Math.min(3.05, W * 0.39) : 0;
  const U = (upper + lower) * 0.5;
  const rockTop = p.eave - 0.62;
  const ridge = p.ridge.slice().sort((a, b) => dot(sub(a.p, b.p), S.along));
  const shelf = (r, i) =>
    S.P(
      lower + ((upper - lower) * i) / (ridge.length - 1),
      rockTop + 0.065 * Math.sin(i * 2.8),
      -0.17,
    );
  const back = (r) => at(r.p, Math.max(p.floor + 0.21, Math.min(r.height, rockTop + 0.97)));
  for (let i = 1; i < ridge.length; i++) {
    const a = ridge[i - 1],
      b = ridge[i];
    facing(
      out,
      'stone',
      [shelf(a, i - 1), shelf(b, i), back(b), back(a)],
      [0, 1, 0],
      color.limestone,
    );
  }
  for (const [i, side] of [
    [0, -1],
    [ridge.length - 1, 1],
  ]) {
    const r = ridge[i],
      c = shelf(r, i),
      B = back(r);
    facing(
      out,
      'earth',
      [[c[0], p.floor - 0.09, c[2]], at(r.p, p.floor - 0.09), B, c],
      [side * S.along[0], 0, side * S.along[1]],
      color.soil,
    );
  }
  if (
    !mesh.addCap(
      'floor',
      'palette:#ffffff',
      p.ring,
      [],
      () => p.floor + 0.034,
      [0, 1, 0],
      (q) => q,
      color.gravel,
    )
  )
    throw Error(`Could not triangulate ${p.name} excavation floor`);
  const fields = opening
    ? [
        [lower, U - opening],
        [U + opening, upper],
      ]
    : [[lower, upper]];
  for (const [left, right] of fields) {
    const count = level >= 2 ? Math.max(1, Math.ceil((right - left) / 2.3)) : level ? 4 : 1;
    const tiers = [1, 4, 7, 10][level];
    const P = (k, j) => {
      const y = j / tiers,
        u = left + ((right - left) * k) / count;
      const d = 0.31 * Math.sin(k * 3.21 + j * 4.91) + 0.16 * Math.cos(u * 0.89);
      return S.P(u, p.floor + (rockTop - p.floor) * y + Math.sin(u * 1.23 + j * 2.1) * 0.086, d);
    };
    for (let j = 0; j < tiers; j++)
      for (let k = 0; k < count; k++) {
        facing(
          out,
          j < tiers * 0.75 ? 'earth' : 'stone',
          [P(k, j), P(k + 1, j), P(k + 1, j + 1), P(k, j + 1)],
          [S.normal[0], 0, S.normal[1]],
          color.beds[(j + k) % color.beds.length],
        );
      }
  }
  if (opening)
    cavern(out, S, U, opening, p.floor, Math.min(3.4, rockTop - p.floor - 0.9), rockTop, level);
  if (!level) return;
  const span = upper - lower,
    left = lower + 0.22,
    right = upper - 0.22;
  const n = Math.max(2, Math.ceil(span / (level === 3 ? 2.28 : level === 2 ? 3.42 : 5.92)));
  const floors = Math.max(1, Math.min(5, Math.floor((rockTop - p.floor) / 2.35)));
  const g = p.floor,
    h = (rockTop - g) / floors;
  const scaffold = p.type === 'galeria' ? color.forest : color.steel;
  for (const row of [1.06, 2.58]) {
    for (let i = 0; i <= n; i++) {
      const u = left + ((right - left) * i) / n;
      beam(
        out,
        'frame',
        S.P(u, g - 0.06, row),
        S.P(u, rockTop - 0.12, row),
        0.058,
        0.062,
        scaffold,
      );
    }
    for (let j = 1; j <= floors; j++) {
      const y = g + h * j - 0.36;
      beam(out, 'frame', S.P(left, y, row), S.P(right, y, row), 0.064, 0.066, scaffold);
      if (row === 1.06)
        fbox(
          out,
          'wood',
          S,
          left + 0.02,
          right - 0.02,
          y - 0.11,
          y - 0.022,
          0.83,
          2.71,
          color.wood,
        );
      if (level >= 2)
        for (let i = 0; i < n; i++) {
          const a = left + ((right - left) * i) / n,
            b = left + ((right - left) * (i + 1)) / n;
          beam(
            out,
            'frame',
            S.P(a, y - h + 0.095, row),
            S.P(b, y - 0.055, row),
            0.046,
            0.05,
            scaffold,
          );
          if (level === 3)
            beam(
              out,
              'frame',
              S.P(b, y - h + 0.095, row),
              S.P(a, y - 0.055, row),
              0.043,
              0.043,
              scaffold,
            );
        }
    }
  }
}

function cavern(out, F, U, W, floor, height, top, level) {
  const count = [5, 8, 13, 18][level],
    spring = floor + height * 0.25;
  const arc = Array.from({ length: count + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / count);
    return [
      U + Math.cos(a) * W,
      spring + Math.sin(a) * height * 0.75 * Math.max(0.74, 1 + 0.13 * Math.sin(5.2 * a)),
    ];
  });
  const P = ([u, y], d) => F.P(u, y, d);
  for (let i = 1; i < arc.length; i++) {
    const a = arc[i - 1],
      b = arc[i];
    quad4(
      out,
      'stone',
      P(a, 0.02),
      P(b, 0.02),
      F.P(b[0], top, -0.14),
      F.P(a[0], top, -0.14),
      color.limestone,
    );
    quad4(out, 'stone', P(a, -2.1), P(b, -2.1), P(b, 0.02), P(a, 0.02), color.soil);
    tri(out, 'shadow', F.P(U, spring, -2.19), P(b, -2.19), P(a, -2.19), color.cave);
  }
  for (const side of [-1, 1]) {
    const u = U + side * W;
    const q = [
      F.P(u, floor, 0.02),
      F.P(u, spring, 0.02),
      F.P(u, spring, -2.1),
      F.P(u, floor, -2.1),
    ];
    if (side === -1) q.reverse();
    quad4(out, 'stone', ...q, color.soil);
  }
  skin(out, 'shadow', F, U - W, U + W, floor, spring, -2.19, color.cave);
}

function caveMouth(out, p, level) {
  const F = facade(p.center, p.axis),
    W = p.width / 2;
  const top = p.base + p.height + 1.0;
  cavern(out, F, 0, W, p.base, p.height, top, level);
  for (const side of [-1, 1]) {
    const a = side * W,
      b = side * (W + 2.17);
    facing(
      out,
      'stone',
      [
        F.P(a, p.base - 0.63, 0.02),
        F.P(b, p.base - 0.47, 0.25),
        F.P(b, p.base + p.height * 0.62, -0.2),
        F.P(a, top, -0.14),
      ],
      [F.normal[0], 0, F.normal[1]],
      color.limestone,
    );
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  cutting(out, level);
  visitorBridge(out, level);
  for (const p of site.shelters) shelter(out, mesh, p, level);
  for (const p of site.aux)
    extrude(mesh, 'stone', p.ring, p.grade - 0.51, p.grade + p.height, color.limestone, {
      topSlot: 'roof',
      topColor: color.roof,
    });
  for (const p of site.caves) caveMouth(out, p, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['earth', 'floor'], grade: -11, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['earth', 'floor'], grade: -11, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['earth', 'floor'], grade: -11 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['earth', 'floor'], grade: -11 });
export const buildMaster = buildCloseup;
