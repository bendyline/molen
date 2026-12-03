import { createRequire } from 'node:module';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const loadTerrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const loadWorldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { intersection } = loadTerrain('polygon-clipping');
const earcut = loadWorldgen('earcut').default;
export const surfaces = {
  calcite: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.89 },
  silt: { slot: 'foundation', graph: 'gravel', roughness: 0.92 },
  pool: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Mineral-blue terrace water',
    roughness: 0.34,
  },
  leaf: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Alpine shrubs and grasses',
    roughness: 0.96,
  },
  wood: { slot: 'trim', graph: 'wood_log', roughness: 0.97 },
};
const [warm, vanilla, pale, brown, olive, lightWater, cyan, teal, green, fern, fir, bark] = [
  'b29a58',
  'dbbc76',
  'ded7ab',
  '86704c',
  '84956a',
  'afd9d2',
  '66d3cc',
  '64b9be',
  'a6b58f',
  '7b934e',
  '55743d',
  '8c7660',
].map(rgb);
const { outline } = site;
const boundary = outline.map((p, i) => [p, outline[(i + 1) % outline.length]]);
const mask = [[...outline, outline[0]]];
const frame = [
  [-74, -95],
  [100, -95],
  [100, 84],
  [-74, 84],
];
const clamp = (t) => Math.max(0, Math.min(1, t));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const xyz = ([x, z], y) => [x, y, z];
const phase = (x, z) => 0.47 * Math.sin(x * 0.63 + z * 0.27) + 0.53 * Math.cos(x * 0.18 - z * 0.77);
const spread = ([x, z]) => [0.88 * x + 0.47 * z, -0.47 * x + 0.88 * z];
const dot = ([x, z], [a, b]) => x * a + z * b;
const distance = ([x, z], [a, b]) => Math.hypot(x - a, z - b);
function minEdge(p) {
  return Math.min(
    ...boundary.map(([a, b]) => {
      const d = b.map((v, i) => v - a[i]);
      const e = p.map((v, i) => v - a[i]);
      const t = clamp(dot(d, e) / dot(d, d));
      return distance(p, mix(a, b, t));
    }),
  );
}
function grade(x, z) {
  const { origin, extent, resolution, values } = site.terrain;
  const d = (resolution - 1) / extent;
  const a = (x - origin[0]) * d,
    b = (z - origin[1]) * d;
  const i = Math.floor(a),
    j = Math.floor(b),
    s = a - i,
    t = b - j;
  const at = (i, j) => values[i + resolution * j];
  return lerp(lerp(at(i, j), at(i + 1, j), s), lerp(at(i, j + 1), at(i + 1, j + 1), s), t);
}
const signed = ([x, , z], [a, , b], [c, , d]) => (b - z) * (c - x) - (a - x) * (d - z);
function up(out, slot, a, b, c, tint) {
  const sign = signed(a, b, c);
  if (Math.abs(sign) > 1e-7) tri(out, slot, a, ...(sign > 0 ? [b, c] : [c, b]), tint);
}
function upperQuad(out, slot, a, b, c, d, tint) {
  up(out, slot, a, b, c, tint);
  up(out, slot, a, c, d, tint);
}
function halfplane(ring, normal, offset) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    const a = dot(spread(p), normal) - offset,
      b = dot(spread(q), normal) - offset;
    if (a <= 0) out.push(p);
    if (a <= 0 !== b <= 0) out.push(mix(p, q, a / (a - b)));
  }
  return out;
}
const broadPools = [
  { p: [-23, -7], range: 12, weight: 43 },
  { p: [12, -15], range: 12.25, weight: 54 },
  { p: [36, -29], range: 13.5, weight: 54 },
  { p: [60, -53], range: 11.5, weight: 42 },
  { p: [-26, 37], range: 10.8, weight: 38 },
  { p: [5, 24], range: 9.6, weight: 31 },
];
function sites(n, stage) {
  const result = [];
  for (let j = -Math.ceil(110 / n); j <= Math.ceil(97 / n); j++)
    for (let i = -Math.ceil(85 / n); i <= Math.ceil(110 / n); i++) {
      const x = n * (i + (j % 2) * 0.49 + 0.28 * Math.sin(i * 1.95 - j * 2.68));
      const z = n * (j + 0.29 * Math.cos(i * 4.29 + j * 5.36));
      if (x < -85 || x > 111 || z < -104 || z > 94) continue;
      if (stage > 1 && broadPools.some(({ p, range }) => distance(p, [x, z]) < range)) continue;
      const rank = Math.sin(x * 0.043 - z * 0.096);
      const weight = n * n * (0.31 * Math.sin(i * 2.88 + j * 4.27) + 0.16 * rank);
      result.push({ p: [x, z], weight });
    }
  return stage > 1 ? [...result, ...broadPools] : result;
}
function cells(stage) {
  const spacing = [37, 19, 10.7, 6.24][stage];
  const centers = sites(spacing, stage);
  const all = [];
  for (const center of centers) {
    const { p, weight } = center;
    const a = spread(p);
    let bounds = frame;
    for (const neighbor of centers) {
      if (center === neighbor || distance(p, neighbor.p) > spacing * 3.8 || bounds.length < 3)
        continue;
      const b = spread(neighbor.p);
      const direction = b.map((v, i) => (v - a[i]) * [0.79, 1.24][i]);
      const target = (dot(a, direction) + dot(b, direction) + weight - neighbor.weight) * 0.5;
      bounds = halfplane(bounds, direction, target);
    }
    if (bounds.length < 3) continue;
    for (const [ring] of intersection(mask, [[...bounds, bounds[0]]])) {
      const polygon = ring.slice(0, -1);
      const area =
        Math.abs(
          polygon.reduce((sum, [x, z], i) => {
            const [u, v] = polygon[(i + 1) % polygon.length];
            return sum + x * v - z * u;
          }, 0),
        ) * 0.5;
      if (area < 0.15) continue;
      all.push({ ring: polygon, area });
    }
  }
  return all;
}
function colorAt(x, z, area, y) {
  const mineral = clamp(
    0.43 + 0.3 * Math.sin(x * 0.052 - z * 0.035) + 0.25 * Math.cos(z * 0.107 - x * 0.04),
  );
  const depth = clamp(
    0.19 + 0.31 * clamp(area / 45) + 0.48 * Math.sin(0.071 * x + 0.097 * z + 5.3) ** 2,
  );
  const main = clamp((area - 35) / 51) * 0.81;
  const water = mix(
    green,
    mix(cyan, teal, depth * 0.65),
    clamp(mineral * 0.7 + depth * 0.46 + main),
  );
  return mix(water, lightWater, clamp((y - 1.2) * 0.06 + (1 - depth) * 0.3 - main * 0.24));
}
function curlEdges(original, stage) {
  if (stage < 2) return original;
  const curved = [];
  for (let i = 0; i < original.length; i++) {
    const a = original[i],
      b = original[(i + 1) % original.length];
    curved.push(a);
    const mid = mix(a, b, 0.5),
      length = distance(a, b);
    if (length < 1.75 || minEdge(mid) < 0.48) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const orientation = dx > 1e-6 || (Math.abs(dx) <= 1e-6 && dz > 0) ? 1 : -1;
    const count = Math.min(4, Math.max(2, Math.ceil(length / (stage === 3 ? 3.9 : 6.8))));
    const bend = Math.min(0.96, length * 0.145) * phase(...mid);
    for (let j = 1; j < count; j++) {
      const t = j / count,
        p = mix(a, b, t);
      const amount =
        Math.sin(Math.PI * t) * orientation * bend * (0.67 + 0.33 * Math.cos(phase(...mid) * 2));
      if (minEdge(p) > 0.45)
        curved.push([p[0] - (dz / length) * amount, p[1] + (dx / length) * amount]);
      else curved.push(p);
    }
  }
  return curved;
}
function terracedCell(out, { ring: original, area }, stage) {
  const ring = curlEdges(original, stage);
  const center = [0, 1].map((i) => ring.reduce((sum, p) => sum + p[i], 0) / ring.length);
  const [x, z] = center;
  const y = 0.44 * Math.floor((grade(x, z) + 0.18 * phase(x, z)) / 0.44) - 0.17;
  const water = colorAt(x, z, area, y);
  const dryness = clamp(0.46 + 0.46 * Math.sin(0.37 * x - 0.43 * z));
  const exposed =
    Math.sin(x * 0.174 + z * 0.087) * Math.cos(z * 0.114 - x * 0.13) > 0.57 && area < 72;
  const trim = clamp(
    0.095 + dryness * 0.18 + (stage === 0 ? 0.098 : 0) - 0.044 * clamp((area - 25) / 80),
  );
  const insets = ring.map((p) => mix(p, center, trim));
  const saturated = ring.map((p) => mix(p, center, trim * 0.47));
  const crest = ring.map((p, i) => {
    const wet = y + 0.085 + 0.3 * dryness + 0.097 * phase(...p);
    return xyz(saturated[i], wet);
  });
  const eaves = ring.map((p) => {
    const edgeJoin = clamp(1 - minEdge(p) / 0.37);
    const h = lerp(y + 0.02 + 0.06 * phase(...p), grade(...p), edgeJoin);
    return xyz(p, h);
  });
  const margins = insets.map((p) => xyz(p, y));
  const tint = mix(warm, vanilla, 0.62 + dryness * 0.2);
  const foot = eaves.map((p) => [p[0], Math.min(p[1] - 0.88, y - 1.53), p[2]]);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const [a, b, c, d] = [margins[i], margins[j], crest[j], crest[i]];
    const tone = mix(tint, pale, clamp(0.24 + 0.29 * phase(a[0], a[2]) + 0.22 * dryness));
    upperQuad(out, 'calcite', a, b, c, d, tone);
    upperQuad(out, 'calcite', d, c, eaves[j], eaves[i], mix(tone, warm, 0.14));
    quad4(out, 'silt', eaves[i], eaves[j], foot[j], foot[i], mix(brown, tone, 0.27));
  }
  const ids = earcut(insets.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = ids.slice(i, i + 3).map((k) => margins[k]);
    const variation = clamp(
      0.17 + 0.24 * phase((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3),
    );
    const tint = exposed
      ? mix(warm, pale, 0.54 + variation * 0.36)
      : mix(water, lightWater, variation);
    up(out, exposed ? 'silt' : 'pool', a, b, c, tint);
  }
  return { at: crest[0], area, edge: minEdge(center) };
}
function shrub(out, at, seed, stage) {
  const [x, y, z] = at;
  const h = 0.66 + 0.74 * Math.sin(seed * 3.42) ** 2;
  const trunk = [x + 0.12, y + h * 0.85, z - 0.04];
  const radius = 0.046;
  const root = [
    [x - radius, y - 0.07, z],
    [x, y - 0.07, z - radius],
    [x + radius, y - 0.07, z],
    [x, y - 0.07, z + radius],
  ];
  for (let i = 0; i < root.length; i++)
    tri(out, 'wood', root[i], root[(i + 1) % root.length], trunk, bark);
  for (let j = 0; j < (stage === 3 ? 5 : 3); j++) {
    const a = j * 2.399 + seed,
      d = h * 0.48,
      s = x + Math.cos(a) * d,
      t = z + Math.sin(a) * d;
    const y0 = y + h * (0.48 + 0.32 * Math.sin(a) ** 2);
    const size = h * (0.31 + 0.15 * Math.cos(j * 1.42 + seed) ** 2);
    const c = [s, y0 + size * 0.73, t];
    const loop = Array.from({ length: 5 }, (_, i) => {
      const t0 = (i / 5) * 2 * Math.PI + a;
      return [s + size * Math.cos(t0), y0 - size * 0.09, t + size * 0.78 * Math.sin(t0)];
    });
    for (let i = 0; i < loop.length; i++)
      up(
        out,
        'leaf',
        c,
        loop[i],
        loop[(i + 1) % loop.length],
        mix(fir, fern, 0.4 + 0.28 * Math.sin(i + j + seed)),
      );
    const k = [s, y0 - size * 0.56, t];
    for (let i = 0; i < loop.length; i++) {
      const a0 = loop[i],
        b = loop[(i + 1) % loop.length];
      tri(out, 'leaf', k, a0, b, mix(fir, olive, 0.29));
    }
  }
}
function build(out, stage) {
  const features = cells(stage).map((c) => terracedCell(out, c, stage));
  if (stage < 2) return;
  for (const [i, { at, edge, area }] of features.entries()) {
    if (edge > 1.5 && area > 3.9 && Math.sin(i * 2.415) > 0.96) shrub(out, at, i, stage);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
