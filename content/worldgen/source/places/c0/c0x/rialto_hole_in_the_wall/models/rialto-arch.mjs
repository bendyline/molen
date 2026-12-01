import { createRequire } from 'node:module';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const terrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const earcut = worldgen('earcut').default;
const { intersection, difference } = terrain('polygon-clipping');

export const surfaces = {
  bedrock: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  scour: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.89 },
  turf: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Saline moss and coastal heath',
    roughness: 0.96,
  },
  shingle: { slot: 'trim', graph: 'gravel', roughness: 0.95 },
  sea: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Pacific water inside the arch',
    roughness: 0.51,
  },
};

const [slate, chalk, damp, wet, grass, peat, pebble, seaBlue] = [
  '626563',
  '848780',
  '484f4d',
  '383e3f',
  '66714a',
  '555942',
  '756c61',
  '4f7b8b',
].map(rgb);
const { aperture, outline, sea } = site;
const openingBase = -1.25;
const plan = [[...outline, outline[0]]];
const step = [4.9, 2.6, 1.36, 0.69];
const bottomLeft = [Math.min(...outline.map((p) => p[0])), Math.min(...outline.map((p) => p[1]))];
const topRight = [Math.max(...outline.map((p) => p[0])), Math.max(...outline.map((p) => p[1]))];
const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const ringArea = outline.reduce((sum, [x, z], i) => {
  const [a, b] = outline[(i + 1) % outline.length];
  return sum + x * b - z * a;
}, 0);
const leftOpening = Math.min(...aperture.map((p) => p[0]));
const rightOpening = Math.max(...aperture.map((p) => p[0]));

function sourceGrade(x, z) {
  const { origin, resolution, values } = site.terrain;
  const a = x - origin[0],
    b = z - origin[1];
  const i = Math.floor(a),
    j = Math.floor(b);
  const u = a - i,
    v = b - j;
  const at = (p, q) => values[p + q * resolution];
  return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v);
}

function grade(x, z) {
  const seamWeight = smooth(clamp((topRight[0] - x) / 3.4));
  const broadShoulder = 7.8 + 3.65 * Math.exp(-(((x + 4.9) / 5.1) ** 2 + ((z + 0.7) / 5.4) ** 2));
  const abrasion =
    0.61 * Math.sin(0.63 * x + 0.4 * z) +
    0.27 * Math.sin(1.76 * x - 0.91 * z) +
    0.16 * Math.cos(2.3 * x + 1.51 * z);
  const westShoulder = broadShoulder + abrasion;
  const eastLedge = Math.max(0.46, sourceGrade(x, z) + 0.38 * Math.sin(0.85 * x + 0.71 * z));
  const sculpted = lerp(westShoulder, eastLedge, smooth(clamp((x - 1.1) / 7.7)));
  return lerp(sourceGrade(x, z), sculpted, seamWeight);
}

function rockPoint(x, y, z) {
  const above = clamp((y - sea) / 7.9);
  const seam = smooth(clamp((topRight[0] - x) / 3.8));
  const width = clamp((-1.7 - x) / 10.7);
  const drift = Math.max(
    0,
    Math.min(1.6, (0.55 + 0.25 * Math.sin(y * 2.6 + x * 0.57 + z * 0.48)) * above + above * 1.08),
  );
  const [north, south] = shoreline(x);
  const core = (north + south) / 2;
  const untouched = Math.abs(x) < 1.95 && y < 5.12;
  const rounding = untouched ? 0 : clamp((Math.abs(x) - 1.7) / 1.3 + clamp((y - 5.12) / 2.15));
  const bedding =
    0.035 * Math.sin(6.1 * y + 2.2 * x - 0.73 * z) +
    0.026 * Math.cos(10.5 * y - 1.12 * x + 0.83 * z);
  return [x + width * drift * seam, y, z + (core - z) * (0.26 + bedding) * above * rounding * seam];
}

function triangulate(polygon, draw) {
  const coordinates = [],
    holes = [];
  for (const [i, ring] of polygon.entries()) {
    if (i > 0) holes.push(coordinates.length / 2);
    for (const point of ring.slice(0, -1)) coordinates.push(...point);
  }
  const indices = earcut(coordinates, holes, 2);
  const point = (i) => coordinates.slice(i * 2, i * 2 + 2);
  for (let i = 0; i < indices.length; i += 3)
    draw(point(indices[i]), point(indices[i + 1]), point(indices[i + 2]));
}

function face(out, slot, a, b, c, normal, tint) {
  const [x, y, z] = b.map((v, i) => v - a[i]);
  const [p, q, r] = c.map((v, i) => v - a[i]);
  const cross = [y * r - z * q, z * p - x * r, x * q - y * p];
  if (Math.hypot(...cross) < 1e-5) return;
  const outward = cross.reduce((sum, v, i) => sum + v * normal[i], 0) > 0;
  tri(out, slot, a, ...(outward ? [b, c] : [c, b]), tint);
}

function rockTint(x, y, z, inside = false) {
  const round =
    0.44 +
    0.33 * Math.sin(y * 1.23 - x * 0.58 + z * 0.25) +
    0.16 * Math.cos(y * 3.68 - x * 1.17 + z * 0.37);
  const dry = clamp((y - sea + 0.22) / 2.8);
  return mix(
    mix(wet, damp, clamp(round)),
    mix(slate, chalk, clamp(round)),
    inside ? dry * 0.58 : dry,
  );
}

function crest(out, level) {
  const gap = step[level];
  for (let x = bottomLeft[0]; x < topRight[0] - 0.001; x += gap) {
    for (let z = bottomLeft[1]; z < topRight[1] - 0.001; z += gap) {
      const clip = [
        [x, z],
        [x + gap, z],
        [x + gap, z + gap],
        [x, z + gap],
        [x, z],
      ];
      for (const poly of intersection(plan, [clip])) {
        triangulate(poly, (a, b, c) => {
          const point = ([x, z]) => rockPoint(x, grade(x, z), z);
          const u = (a[0] + b[0] + c[0]) / 3,
            v = (a[1] + b[1] + c[1]) / 3;
          const height = grade(u, v);
          const groundCover =
            0.51 +
            0.21 * Math.sin(u * 0.86 - v * 0.45) +
            0.23 * Math.sin(0.92 * v + 0.5 * u) +
            0.11 * Math.cos(u * 2 - v * 2.7);
          const loam = height > 6.4 && groundCover > 0.55 && u > -8.15;
          face(
            out,
            loam ? 'turf' : 'bedrock',
            point(a),
            point(b),
            point(c),
            [0, 1, 0],
            loam ? mix(peat, grass, clamp(groundCover)) : rockTint(u, height, v),
          );
        });
      }
    }
  }
}

function shoreSections(a, b, gap) {
  const section = [0, 1];
  for (let axis = 0; axis < 2; axis++) {
    const [first, last] = [a[axis], b[axis]];
    if (Math.abs(last - first) < 1e-7) continue;
    const start = bottomLeft[axis];
    for (let row = start + gap; row < topRight[axis]; row += gap) {
      const t = (row - first) / (last - first);
      if (t > 1e-8 && t < 1 - 1e-8) section.push(t);
    }
  }
  return section
    .sort((a, b) => a - b)
    .filter((t, i, values) => i === 0 || t - values[i - 1] > 1e-8);
}

function sideFaces(out, level) {
  const bands = [3, 5, 10, 19][level];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const vector = [b[1] - a[1], 0, a[0] - b[0]].map((n) => Math.sign(ringArea) * n);
    const xSpan = [Math.min(a[0], b[0]), Math.max(a[0], b[0])];
    const crossesOpening =
      xSpan[1] > leftOpening && xSpan[0] < rightOpening && xSpan[1] - xSpan[0] > 1e-7;
    const mouth = crossesOpening
      ? [aperture.map(([x, y]) => [(x - a[0]) / (b[0] - a[0]), y])]
      : undefined;
    if (mouth) mouth[0].push(mouth[0][0]);
    const section = shoreSections(a, b, step[level]);
    for (let j = 0; j < section.length - 1; j++) {
      const [from, to] = section.slice(j, j + 2);
      const [x, z] = mix(a, b, from),
        [e, w] = mix(a, b, to);
      const [head, tail] = [grade(x, z), grade(e, w)];
      for (let k = 0; k < bands; k++) {
        const low = k / bands,
          high = (k + 1) / bands;
        const band = [
          [from, lerp(openingBase, head, low)],
          [to, lerp(openingBase, tail, low)],
          [to, lerp(openingBase, tail, high)],
          [from, lerp(openingBase, head, high)],
        ];
        band.push(band[0]);
        const visible = mouth ? difference([band], mouth) : [[band]];
        for (const poly of visible)
          triangulate(poly, (a, b, c) => {
            const point = ([t, y]) =>
              rockPoint(
                lerp(x, e, (t - from) / (to - from)),
                y,
                lerp(z, w, (t - from) / (to - from)),
              );
            const aa = point(a),
              bb = point(b),
              cc = point(c);
            const [u, h, v] = aa.map((n, s) => (n + bb[s] + cc[s]) / 3);
            face(out, h < sea + 0.28 ? 'scour' : 'bedrock', aa, bb, cc, vector, rockTint(u, h, v));
          });
      }
    }
  }
}

function shoreline(x) {
  const roots = [];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    if (Math.abs(b[0] - a[0]) < 1e-7) continue;
    const f = (x - a[0]) / (b[0] - a[0]);
    if (f >= 0 && f <= 1) roots.push(lerp(a[1], b[1], f));
  }
  return [Math.min(...roots), Math.max(...roots)];
}

function chamberRing(t) {
  return aperture.map(([x, y], i) => {
    const [north, south] = shoreline(x);
    const inside = Math.sin(Math.PI * t);
    const narrow = Math.sin(2.4 * t + i * 1.62);
    const shifted = x * (1 - 0.07 * inside) + inside * (0.09 + 0.16 * narrow);
    const sill = 1.03 + 0.2 * Math.sin(2.8 * t + 0.49 * i) + 0.26 * Math.sin(Math.PI * t);
    const ht =
      y < 1
        ? lerp(y, sill, inside)
        : y - 0.18 * inside + inside * (0.12 * Math.cos(i * 0.82 - t * 7));
    return [shifted, ht, lerp(north, south, t)];
  });
}

function waterSection(ring) {
  const edge = [];
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length];
    if (a[1] < sea === b[1] < sea) continue;
    edge.push(mix(a, b, (sea - a[1]) / (b[1] - a[1])));
  }
  return edge.sort((a, b) => a[0] - b[0]);
}

function tunnel(out, level) {
  const rows = [2, 5, 10, 18][level];
  const rings = Array.from({ length: rows + 1 }, (_, i) => chamberRing(i / rows));
  for (let k = 0; k < rows; k++) {
    const a = rings[k],
      b = rings[k + 1];
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      const [x, y, z] = a[i].map((v, d) => (v + a[j][d] + b[i][d] + b[j][d]) / 4);
      const slot = y < sea + 0.23 ? 'scour' : 'bedrock';
      const target = [-x, 2.33 - y, 0];
      face(out, slot, a[i], b[i], b[j], target, rockTint(x, y, z, true));
      face(out, slot, a[i], b[j], a[j], target, rockTint(x, y, z, true));
    }
    const [left, right] = waterSection(a);
    const [farLeft, farRight] = waterSection(b);
    face(out, 'sea', left, right, farRight, [0, 1, 0], seaBlue);
    face(out, 'sea', left, farRight, farLeft, [0, 1, 0], seaBlue);
  }
}

function detachedBeds(out, level) {
  const count = [0, 9, 24, 52][level];
  for (let i = 0; i < count; i++) {
    const x = -8.91 + ((i * 0.618033989) % 1) * 18.13;
    const [n, s] = shoreline(x);
    const z = lerp(n, s, 0.14 + 0.72 * ((i * 0.754877666) % 1));
    const height = grade(x, z);
    const radius = 0.23 + ((i * 0.414213562) % 1) * 0.71;
    if (Math.hypot(x + 0.28, z) < 2.7 || height < sea + 0.12 || x + radius > topRight[0] - 0.1)
      continue;
    const crest = rockPoint(x - 0.24 * radius, height + radius * 0.45, z + 0.13 * radius);
    const shards = Array.from({ length: 5 }, (_, j) => {
      const az = (j / 5 + i * 0.23) * 2 * Math.PI;
      const xx = x + radius * Math.cos(az),
        zz = z + radius * Math.sin(az) * 0.48;
      return rockPoint(xx, grade(xx, zz) - 0.17, zz);
    });
    if (shards.some(([x, , z]) => z < shoreline(x)[0] || z > shoreline(x)[1])) continue;
    for (let j = 0; j < shards.length; j++) {
      face(
        out,
        'shingle',
        crest,
        shards[j],
        shards[(j + 1) % shards.length],
        [0, 1, 0],
        mix(pebble, slate, 0.09 * j),
      );
    }
  }
}

function build(out, level) {
  crest(out, level);
  sideFaces(out, level);
  tunnel(out, level);
  detachedBeds(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
