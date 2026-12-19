import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  wetRock: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.89 },
  talus: { slot: 'trim', graph: 'gravel', roughness: 0.95 },
  moss: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'Tepui scrub and rainforest edge',
    roughness: 0.96,
  },
  river: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Gauya channel and froth',
    roughness: 0.54,
  },
  cascade: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'Aerated falling water',
    roughness: 0.82,
    alphaMode: 'BLEND',
    baseColorFactor: [0.93, 0.97, 0.98, 0.62],
  },
  mist: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Light scatter in ragged mist',
    roughness: 1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.91, 0.95, 0.96, 0.26],
  },
};

const [umber, ochre, slate, dark, soil, leaf, fern, waterBlue, white, mistBlue] = [
  '805c4b',
  'a68360',
  '69564b',
  '433c35',
  '74604c',
  '4d6451',
  '68734d',
  '52868b',
  'e5e9de',
  'c6d8d6',
].map(rgb);
const { flowColumns, terrainDatum } = site;
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mainStart = flowColumns.findIndex((row) => row[0] === 0);
const mainEnd = flowColumns.findIndex((row) => row[0] === 57);
const end = flowColumns.length - 1;

function grade(x, z) {
  const { origin, extent, resolution, values } = site.terrain;
  const spacing = extent / (resolution - 1);
  const u = (x - origin[0]) / spacing,
    v = (z - origin[1]) / spacing;
  const i = Math.floor(u),
    j = Math.floor(v);
  const at = (p, q) => values[p + q * resolution];
  return lerp(
    lerp(at(i, j), at(i + 1, j), u - i),
    lerp(at(i, j + 1), at(i + 1, j + 1), u - i),
    v - j,
  );
}

function face(out, slot, a, b, c, target, tint) {
  const [u, v, w] = b.map((n, i) => n - a[i]);
  const [x, y, z] = c.map((n, i) => n - a[i]);
  const n = [v * z - w * y, w * x - u * z, u * y - v * x];
  if (Math.hypot(...n) < 1e-4) return;
  const forward = n.reduce((sum, v, i) => sum + v * target[i], 0) > 0;
  tri(out, slot, a, ...(forward ? [b, c] : [c, b]), tint);
}

function gradePoint(row, k, t) {
  const [x, c, left, right, height] = row;
  const dz = t < 0 ? c - left : right - c;
  const z = c + t * dz;
  const side = smooth(1 - Math.abs(t));
  const edge = smooth(
    clamp(Math.min((x - flowColumns[0][0]) / 35, (flowColumns[end][0] - x) / 35)),
  );
  const wall = k >= mainStart && k <= mainEnd;
  const flank = wall ? Math.sin((k - mainStart) * 0.24) : 0;
  const notch = (wall ? 12 + 34 * flank : 0) * Math.sin(t * 3.6) * Math.abs(t) * side * edge;
  const relief =
    (Math.sin(z * 0.18 + x * 0.16) * 10 +
      Math.cos(z * 0.47 - x * 0.38) * 4.4 +
      Math.sin(z * 0.35 + x * 0.73) * 3.5) *
    Math.min(1, Math.abs(t) * 6);
  const sx = x + notch;
  const ground = grade(sx, z);
  const slope = Math.abs(t);
  const mixWeight =
    (wall ? smooth(1 - Math.pow(slope, 2.15)) : smooth(1 - Math.pow(slope, 1.31))) * edge;
  return [
    sx,
    lerp(ground, height - terrainDatum - 0.92 + relief * (wall ? 1 : 0.33), mixWeight),
    z,
  ];
}

function groundSkin(out, level) {
  const cross = [6, 14, 28, 48][level];
  const stations = flowColumns
    .map((_, i) => i)
    .filter(
      (i) =>
        level >= 2 ||
        i === end ||
        i === mainStart ||
        i === mainEnd ||
        i === flowColumns.findIndex((r) => r[0] === 493) ||
        i % (level === 0 ? 3 : 2) === 0,
    );
  const rows = stations.flatMap((i, k) => {
    const j = stations[k + 1];
    if (j === undefined || i < mainStart || j > mainEnd || level < 2)
      return [{ i, row: flowColumns[i] }];
    const a = flowColumns[i],
      b = flowColumns[j];
    const subdivisions = level === 3 ? 3 : 2;
    return Array.from({ length: subdivisions }, (_, s) => ({
      i: lerp(i, j, s / subdivisions),
      row: mix(a, b, s / subdivisions),
    }));
  });
  for (let k = 0; k < rows.length - 1; k++) {
    const { i, row: r } = rows[k];
    const { i: j, row: s } = rows[k + 1];
    for (let a = 0; a < cross; a++) {
      const t = (2 * a) / cross - 1,
        u = (2 * (a + 1)) / cross - 1,
        v = (t + u) / 2;
      const corners = [
        gradePoint(r, i, t),
        gradePoint(r, i, u),
        gradePoint(s, j, u),
        gradePoint(s, j, t),
      ];
      const [x, y, z] = corners[0].map((_, i) => corners.reduce((sum, p) => sum + p[i], 0) / 4);
      const steep = i >= mainStart && j <= mainEnd;
      const stripe = clamp(
        0.47 + 0.31 * Math.sin(y * 0.047 + z * 0.033) + 0.26 * Math.cos(y * 0.11 - z * 0.025),
      );
      const crack = clamp(
        0.45 + 0.41 * Math.cos(z * 0.43 + 0.09 * x) + 0.19 * Math.sin(z * 0.14 - x * 0.17),
      );
      const seep = steep && Math.abs(v) < 0.2 + 0.045 * Math.sin(y * 0.02);
      const rockFace = steep && (Math.abs(v) < 0.65 || stripe > 0.61 || crack > 0.71);
      const exposed = rockFace || (Math.abs(v) < 0.28 && x > 45 && x < 632);
      const canopy = clamp(
        0.46 + 0.34 * Math.sin(x * 0.031 + z * 0.2) + 0.22 * Math.cos(x * 0.18 - z * 0.053),
      );
      const slot = seep ? 'wetRock' : rockFace ? 'sandstone' : exposed ? 'talus' : 'moss';
      const rock = mix(mix(slate, umber, crack), ochre, stripe * 0.75);
      const color = seep
        ? mix(dark, slate, 0.36 + 0.37 * stripe)
        : rockFace
          ? rock
          : exposed
            ? mix(soil, umber, stripe * 0.6)
            : mix(leaf, fern, canopy * 0.68);
      face(out, slot, corners[0], corners[1], corners[2], [0.19, 1, 0], color);
      face(
        out,
        slot,
        corners[0],
        corners[2],
        corners[3],
        [0.19, 1, 0],
        mix(color, steep ? slate : leaf, 0.09),
      );
    }
  }
}

function channel(out, start, stop) {
  for (let i = start; i < stop; i++) {
    const a = flowColumns[i],
      b = flowColumns[i + 1];
    const stream = ([x, z, , , y], d) => {
      const w = x < 0 ? 2.25 : x > 454 && x < 533 ? 3.8 : 2.18;
      return [x, y - terrainDatum + 0.35, z + w * d];
    };
    const p = stream(a, -1),
      q = stream(a, 1),
      r = stream(b, 1),
      s = stream(b, -1);
    const rocky = a[0] > 413 && a[0] < 530;
    const tint = rocky ? mix(white, waterBlue, 0.46 + 0.1 * Math.sin(i * 2.1)) : waterBlue;
    face(out, 'river', p, q, r, [1, 1, 0], tint);
    face(out, 'river', p, r, s, [1, 1, 0], tint);
  }
}

function fallingWater(out, level, spray) {
  const start = flowColumns[mainStart];
  const steps = [9, 15, 26, 45][level];
  const sides = spray ? [5, 7, 9, 10][level] : [4, 6, 8, 10][level];
  const slot = spray ? 'mist' : 'cascade';
  const bottom = flowColumns[mainEnd];
  const point = (v, k) => {
    const phi = (k * 2 * Math.PI) / sides,
      v2 = v * v;
    const x = lerp(start[0] + 0.9, bottom[0] + 3, v) + Math.sin(v * Math.PI) * 16;
    const breaker = v2 * Math.sin(phi * 3.4 + 0.4);
    const y =
      lerp(start[4], bottom[4] + (spray ? 0 : 82), v) - terrainDatum + (spray ? 16 : 28) * breaker;
    const z = lerp(start[1], bottom[1], v2) + 5.7 * Math.sin(v * 9.6) * v;
    const billow = (Math.sin(v * 29 + phi * 2.0) * 0.63 + Math.sin(v * 51 - phi * 1.8) * 0.37) * v;
    const flare = Math.sin(Math.PI * clamp((v - 0.39) / 0.61));
    const radius = Math.max(
      0.81,
      1.74 +
        (spray ? 19.5 : 4.1) * v2 +
        (spray ? 12.9 : 1.1) * flare +
        (spray ? 7.5 : 5.1) * billow,
    );
    return [x + Math.cos(phi) * radius * (spray ? 0.55 : 0.18), y, z + Math.sin(phi) * radius];
  };
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      u = (i + 1) / steps;
    for (let k = 0; k < sides; k++) {
      const p = point(t, k),
        q = point(t, k + 1),
        r = point(u, k + 1),
        s = point(u, k);
      const angle = ((k + 0.5) * 2 * Math.PI) / sides;
      const normal = [Math.cos(angle), 0, Math.sin(angle)];
      const tint = mix(
        white,
        mistBlue,
        clamp((spray ? 0.38 : 0.17) + 0.18 * Math.cos(4.3 * t + angle) + 0.28 * t),
      );
      face(out, slot, p, q, r, normal, tint);
      face(out, slot, p, r, s, normal, tint);
    }
  }
}

function wetBoulders(out, level) {
  const count = [0, 15, 55, 117][level];
  for (let i = 0; i < count; i++) {
    const row = flowColumns[mainEnd + ((i * 17) % (end - mainEnd))];
    const n = 0.18 + 0.67 * ((i * 0.6180339887) % 1);
    const t = i % 2 === 0 ? n : -n;
    const [x, y, z] = gradePoint(row, mainEnd + 1, t);
    const scale = 2.1 + 5.8 * ((i * 0.414213562) % 1);
    const apex = [x - scale * 0.16, y + scale * 0.32, z + scale * 0.14];
    const ring = [
      [-1.0, -0.5],
      [-0.26, -1],
      [0.9, -0.26],
      [0.75, 0.79],
      [-0.7, 0.65],
    ].map(([u, v]) => [x + u * scale, y - scale * 0.23, z + v * scale * 0.72]);
    const tint = mix(soil, slate, 0.62);
    for (let j = 0; j < ring.length; j++)
      face(
        out,
        'talus',
        apex,
        ring[j],
        ring[(j + 1) % ring.length],
        [0, 1, 0],
        mix(tint, ochre, 0.08 * j),
      );
  }
}

function ravineCanopy(out, level) {
  const count = [0, 0, 46, 147][level];
  for (let i = 0; i < count; i++) {
    const j = mainEnd + 1 + ((i * 19) % (end - mainEnd - 2));
    const [x, y, z] = gradePoint(
      flowColumns[j],
      j,
      (i % 2 === 0 ? -1 : 1) * (0.39 + 0.39 * ((i * 0.6180339887) % 1)),
    );
    const radius = 1.55 + 3.8 * ((i * 0.38196601125) % 1);
    const elevation = y + radius * 1.4;
    const tint = mix(leaf, fern, 0.13 + 0.53 * ((i * 0.2718281828) % 1));
    const center = [x, elevation + radius * 0.58, z];
    const ring = Array.from({ length: 6 }, (_, k) => {
      const angle = (k / 6 + i * 0.225) * 2 * Math.PI;
      return [
        x + radius * Math.cos(angle),
        elevation + radius * (0.14 * Math.cos(3 * angle) - 0.2),
        z + radius * Math.sin(angle),
      ];
    });
    for (let j = 0; j < 6; j++) {
      const a = ring[j],
        b = ring[(j + 1) % 6];
      face(out, 'moss', center, a, b, [0, 1, 0], mix(tint, fern, (j % 3) * 0.071));
      face(
        out,
        'moss',
        [x, y - 0.18, z],
        a,
        b,
        [(a[0] + b[0]) / 2 - x, 0, (a[2] + b[2]) / 2 - z],
        mix(tint, dark, 0.25),
      );
    }
  }
}

function build(out, level) {
  groundSkin(out, level);
  channel(out, 0, mainStart);
  fallingWater(out, level, false);
  fallingWater(out, level, true);
  channel(out, mainEnd, end - 1);
  wetBoulders(out, level);
  ravineCanopy(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['moss', 'river', 'sandstone', 'talus', 'wetRock'], open: ['cascade', 'mist'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['moss', 'river', 'sandstone', 'talus', 'wetRock'], open: ['cascade', 'mist'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['moss', 'river', 'sandstone', 'talus', 'wetRock'], open: ['cascade', 'mist'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['moss', 'river', 'sandstone', 'talus', 'wetRock'], open: ['cascade', 'mist'] });
export const buildMaster = buildCloseup;
