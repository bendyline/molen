import { createRequire } from 'node:module';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const terrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { intersection } = terrain('polygon-clipping');
const earcut = worldgen('earcut').default;

export const surfaces = {
  lava: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.96 },
  canopy: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Low tropical scrub',
    roughness: 0.98,
  },
  trail: { slot: 'trim', graph: 'gravel', roughness: 0.99 },
};

const { gridOrigin, spacing, metersAboveDatum, baseContour, summitMetres } = site.elevationControl;
const rim = outwardRing(site.outline);
const parcel = [[...rim, rim[0]]];
const ranges = [0, 1].map((i) => [
  Math.min(...rim.map((p) => p[i])),
  Math.max(...rim.map((p) => p[i])),
]);
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const edgeSegments = rim.map((p, i) => [p, rim[(i + 1) % rim.length]]);
const cliffSegments = site.cliffLines.flatMap((r) => r.slice(1).map((p, i) => [r[i], p]));
const trailSegments = site.upperTrail.slice(1).map((p, i) => [site.upperTrail[i], p]);
const leafy = rgb('566748'),
  darkLeaf = rgb('3e5538'),
  softLeaf = rgb('718054'),
  moss = rgb('686f4c');
const basalt = rgb('7e7b6d'),
  ashen = rgb('aaa493'),
  darkBasalt = rgb('65635c');
const grit = rgb('9e8b66'),
  dryDust = rgb('b2a27d');

function distance(x, z, segments) {
  let best = Infinity;
  for (const [[a, b], [c, d]] of segments) {
    const u = c - a,
      v = d - b;
    const s = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1));
    best = Math.min(best, (x - a - s * u) ** 2 + (z - b - s * v) ** 2);
  }
  return Math.sqrt(best);
}

function contains(x, z) {
  return edgeSegments.reduce(
    (found, [[a, b], [c, d]]) =>
      found !== (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)),
    false,
  );
}

function raw(x, z) {
  const u = (x - gridOrigin[0]) / spacing,
    v = (z - gridOrigin[1]) / spacing;
  const i = Math.floor(u),
    j = Math.floor(v);
  const a = u - i,
    b = v - j;
  const left = metersAboveDatum[j],
    right = metersAboveDatum[j + 1];
  return (
    (left[i] * (1 - a) + left[i + 1] * a) * (1 - b) + (right[i] * (1 - a) + right[i + 1] * a) * b
  );
}

const summit = summitMetres - site.terrainDatum;
const base = baseContour - site.terrainDatum;
const lift = summit - raw(0, 0);
function cleft(x, z) {
  const center = 3 + 0.19 * x + 7 * Math.sin(x * 0.013);
  const narrow = Math.max(9, Math.min(32, 9 + x * 0.122));
  return (
    smooth(clamp(1 - Math.abs(z - center) / narrow)) *
    smooth(clamp(x / 46)) *
    smooth(clamp((315 - x) / 104))
  );
}

/** Restore the summit height progressively above its native foothills. */
function grade(x, z, stage) {
  const radius = Math.hypot(x, z);
  if (radius < 0.0001) return summit;
  const native = raw(x, z);
  const margin = distance(x, z, edgeSegments);
  const connection = smooth(clamp(margin / 49));
  const increase = Math.pow(clamp((native - base) / (raw(0, 0) - base)), 1.48);
  const needle = Math.min(5, radius * 0.22);
  const crestSupport = 1 - 0.88 * smooth(clamp((radius - 174) / 264));
  const facets = Math.sin((x + z * 0.37) * 0.075) + 0.48 * Math.cos(z * 0.081 - x * 0.11);
  return Math.min(
    summit - needle,
    native +
      connection *
        (lift * increase * crestSupport - 37 * cleft(x, z) + facets * [0.4, 1.2, 2.2, 3.1][stage]),
  );
}

function surfaceColor(x, z, y) {
  const steep = Math.hypot(raw(x + 4, z) - raw(x - 4, z), raw(x, z + 4) - raw(x, z - 4)) / 8;
  const mapped = clamp((48 - distance(x, z, cliffSegments)) / 48);
  const rockStripe = Math.cos(z * 0.043 - x * 0.012) + 0.2 * Math.sin(z * 0.12 + x * 0.02);
  const coverage = clamp((y - 110) / 160) * clamp((x + 119) / 236) * (0.63 + 0.23 * rockStripe);
  const exposure =
    coverage + mapped * 0.73 + clamp((steep - 0.57) / 0.92) * 0.32 + cleft(x, z) * 0.47;
  const green = mix(
    darkLeaf,
    leafy,
    0.47 + 0.2 * Math.cos(x * 0.034 + z * 0.046) + 0.19 * Math.sin(z * 0.031 - x * 0.056),
  );
  const streak = 0.28 + 0.31 * Math.sin(z * 0.072 + x * 0.013 + 0.012 * y) ** 2;
  if (exposure > 0.49) {
    const rock = mix(mix(darkBasalt, basalt, clamp(exposure)), ashen, streak);
    return [
      'lava',
      mix(green, mix(rock, moss, 0.15 * clamp(rockStripe)), clamp(0.39 + (exposure - 0.49) * 1.09)),
    ];
  }
  return ['canopy', mix(green, softLeaf, 0.12 + 0.1 * Math.sin(x * 0.169 - z * 0.121))];
}

function cuts(min, max, step) {
  const values = [];
  for (const [a, b] of [
    [min, 0],
    [0, max],
  ]) {
    const count = Math.ceil((b - a) / step);
    for (let j = 0; j < count; j++) values.push(a + ((b - a) * j) / count);
  }
  return [...values, max];
}

function sides(a, b, c) {
  return (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
}

function surfaceWeights([x, z], [a, b, c]) {
  const p = [x, 0, z];
  const area = sides(a, b, c);
  const u = sides(p, b, c) / area;
  const v = sides(a, p, c) / area;
  return [u, v, 1 - u - v];
}

const heightOf = (face, weights) => face.reduce((sum, point, i) => sum + point[1] * weights[i], 0);

function skin(out, stage) {
  const step = [64, 37, 16, 8.25][stage];
  const [columns, rows] = ranges.map(([minimum, maximum]) => cuts(minimum, maximum, step));
  const cells = new Map();
  for (let i = 1; i < columns.length; i++)
    for (let j = 1; j < rows.length; j++) {
      const a = columns[i - 1],
        b = rows[j - 1],
        c = columns[i],
        d = rows[j];
      const window = [
        [
          [a, b],
          [c, b],
          [c, d],
          [a, d],
          [a, b],
        ],
      ];
      const faces = [];
      for (const [ring] of intersection(parcel, window)) {
        const points = ring.slice(0, -1);
        const placed = points.map(([x, z]) => [x, grade(x, z, stage), z]);
        const list = earcut(points.flat());
        for (let k = 0; k < list.length; k += 3) {
          const [a, b, c] = list.slice(k, k + 3).map((index) => placed[index]);
          const area = sides(a, b, c);
          if (Math.abs(area) < 0.00001) continue;
          const center = a.map((v, i) => (v + b[i] + c[i]) / 3);
          const [slot, col] = surfaceColor(center[0], center[2], center[1]);
          tri(out, slot, a, ...(area > 0 ? [b, c] : [c, b]), col);
          faces.push([a, b, c]);
        }
      }
      if (faces.length) cells.set(i + columns.length * j, faces);
    }
  for (const [[x, z], [u, v]] of edgeSegments) {
    const a = [x, raw(x, z) + 0.025, z],
      b = [u, raw(u, v) + 0.025, v];
    const c = [u, b[1] - 7, v],
      d = [x, a[1] - 7, z];
    tri(out, 'canopy', a, b, c, darkLeaf);
    tri(out, 'canopy', a, c, d, darkLeaf);
  }
  function height(x, z) {
    const i = columns.findIndex((v) => v > x),
      j = rows.findIndex((v) => v > z);
    for (const face of cells.get(i + columns.length * j) ?? []) {
      const weights = surfaceWeights([x, z], face);
      if (Math.min(...weights) >= -0.0001) return heightOf(face, weights);
    }
    return grade(x, z, stage);
  }
  function facesUnder(points) {
    const bounds = [0, 1].map((axis) => [
      Math.min(...points.map((p) => p[axis])),
      Math.max(...points.map((p) => p[axis])),
    ]);
    const faces = [];
    for (let i = 1; i < columns.length; i++) {
      if (columns[i] < bounds[0][0] || columns[i - 1] > bounds[0][1]) continue;
      for (let j = 1; j < rows.length; j++) {
        if (rows[j] < bounds[1][0] || rows[j - 1] > bounds[1][1]) continue;
        faces.push(...(cells.get(i + columns.length * j) ?? []));
      }
    }
    return faces;
  }
  return { height, facesUnder };
}

function drapeTrail(out, facesUnder) {
  const first = site.trailFit.joinedAt;
  const second = site.upperTrail[1];
  const joinDirection = second.map((value, i) => value - first[i]);
  const leadIn = first.map(
    (value, i) => value - (joinDirection[i] * 0.18) / Math.hypot(...joinDirection),
  );
  const samples = [leadIn, ...site.upperTrail.slice(1)];
  const edges = samples.map(([x, z], i) => {
    const before = samples[Math.max(i - 1, 0)],
      next = samples[Math.min(i + 1, samples.length - 1)];
    const d = next.map((v, j) => v - before[j]);
    const n = Math.hypot(...d) || 1;
    const r = i === 0 ? 0.19 : i === samples.length - 1 ? 0.43 : 0.79 + 0.11 * Math.sin(i * 0.61);
    const u = (d[1] * r) / n,
      v = (-d[0] * r) / n;
    return [
      [x - u, z - v],
      [x + u, z + v],
    ];
  });
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = edges[i - 1],
      [c, d] = edges[i];
    const strip = [a, b, d, c, a];
    const tone = mix(grit, dryDust, 0.26 + 0.17 * Math.cos(i * 0.49));
    for (const face of facesUnder(strip)) {
      const flat = face.map(([x, , z]) => [x, z]);
      for (const [ring] of intersection([strip], [[...flat, flat[0]]])) {
        const coords = ring.slice(0, -1);
        const placed = coords.map(([x, z]) => [
          x,
          heightOf(face, surfaceWeights([x, z], face)) + 0.11,
          z,
        ]);
        const list = earcut(coords.flat());
        for (let k = 0; k < list.length; k += 3) {
          const [u, v, w] = list.slice(k, k + 3).map((index) => placed[index]);
          const wind = sides(u, v, w);
          if (Math.abs(wind) < 0.00001) continue;
          tri(out, 'trail', u, ...(wind > 0 ? [v, w] : [w, v]), tone);
        }
      }
    }
  }
}

function forest(out, stage, height) {
  const count = [24, 62, 210, 460][stage],
    facets = [4, 5, 6, 7][stage];
  const [[a, b], [c, d]] = ranges;
  let added = 0;
  for (let i = 0; added < count && i < 3300; i++) {
    const x = a + (b - a) * ((0.174 + i * 0.6180339887498948) % 1),
      z = c + (d - c) * ((0.762 + i * 0.7548776662466927) % 1);
    if (
      !contains(x, z) ||
      distance(x, z, edgeSegments) < 8 ||
      distance(x, z, trailSegments) < 3.6 ||
      Math.hypot(x, z) < 21
    )
      continue;
    const y = height(x, z);
    if (surfaceColor(x, z, y)[0] === 'lava' || y > summit - 7) continue;
    const canopyHeight =
      (1.9 + 4.2 * (0.5 + 0.5 * Math.cos(i * 0.632))) * (1 - 0.45 * clamp((y - 300) / 180));
    const radius = 2.2 + 2.8 * (0.5 + 0.5 * Math.sin(i * 2.141));
    const arches = stage === 3 ? 3 : stage === 2 ? 2 : 1;
    for (let n = 0; n < arches; n++) {
      const dx = 0.34 * n * radius * Math.cos(i * 0.67 + n * 0.9),
        dz = 0.39 * n * radius * Math.sin(i * 0.68 + n * 0.7);
      const head = [x + dx + 0.19 * radius, y + canopyHeight * (1 - n * 0.18), z + dz];
      const outer = Array.from({ length: facets }, (_, j) => {
        const turn = (-j * 2 * Math.PI) / facets + n * 0.41 + i * 0.74;
        const r = radius * (1 - 0.22 * n) * (0.82 + 0.21 * Math.cos(i * 0.15 + j * 1.78));
        return [
          x + dx + r * Math.cos(turn),
          y + canopyHeight * (0.38 + 0.16 * Math.sin(j * 0.44 + i * 0.92)),
          z + dz + r * Math.sin(turn),
        ];
      });
      for (let j = 0; j < facets; j++) {
        const a = outer[j],
          b = outer[(j + 1) % facets];
        const tone = mix(
          mix(darkLeaf, leafy, 0.48 + 0.34 * Math.sin(i * 0.63)),
          softLeaf,
          0.19 + 0.16 * Math.sin(j * 1.62 + n),
        );
        tri(out, 'canopy', head, a, b, tone);
        if (stage >= 2)
          tri(out, 'canopy', [x + dx, y + 0.06, z + dz], b, a, mix(tone, darkLeaf, 0.38));
      }
    }
    added++;
  }
}

function build(out, stage) {
  const { height, facesUnder } = skin(out, stage);
  drapeTrail(out, facesUnder);
  forest(out, stage, height);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['lava'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['lava'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['lava'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['lava'] });
export const buildMaster = buildCloseup;
