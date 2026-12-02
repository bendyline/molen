import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import survey from '../stack-controls.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  wet: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.87 },
  growth: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
};

const palette = {
  brick: rgb('a66049'),
  ochre: rgb('c18b6e'),
  seam: rgb('ceaa91'),
  rust: rgb('784739'),
  wet: rgb('303532'),
  damp: rgb('4c483c'),
  olive: rgb('676e52'),
  moss: rgb('8b8960'),
  shadow: rgb('3a3831'),
};

const bands = [
  [-1.25, 1],
  [0, 1],
  [2.15, 1],
  [3.36, 0.994],
  [4.15, 0.967],
  [5.0, 0.94],
  [6.86, 0.929],
  [8.24, 0.891],
  [9.42, 0.866],
  [10.84, 0.817],
  [11.55, 0.79],
  [12.92, 0.747],
  [14.28, 0.696],
  [15.17, 0.69],
  [16.71, 0.68],
  [18.41, 0.669],
  [19.22, 0.681],
  [20.88, 0.664],
  [22.35, 0.657],
  [23.34, 0.684],
  [25.39, 0.69],
  [26.24, 0.68],
  [27.42, 0.681],
  [28.33, 0.662],
  [29.13, 0.664],
  [30.4, 0.651],
  [31.15, 0.625],
];
const skylineBands = [0, 2, 4, 7, 10, 13, 16, 20, 24, 26];
const subdivisions = [1, 1, 2, 3];
const spacing = [5.1, 2.35, 1.24, 0.72];
const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const subtract = (a, b) => a.map((value, i) => value - b[i]);
const noise = (x, z, y) =>
  0.47 * Math.sin(0.74 * x + 0.49 * z + 0.53 * y) +
  0.31 * Math.sin(1.43 * x - 1.23 * z - 0.28 * y) +
  0.22 * Math.sin(1.8 * x + 0.84 * z + 2.1 * y);
const ledgeNoise = (x, z, y) =>
  0.62 * Math.sin(0.54 * x + 0.47 * z + 0.63 * y) + 0.38 * Math.sin(0.69 * x - 0.64 * z - 1.06 * y);
const signed = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + x * b[1] - b[0] * z;
  }, 0);

function sampleOutline(lod) {
  const ring = signed(survey.outline) > 0 ? [...survey.outline].reverse() : survey.outline;
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing[lod]);
    return Array.from({ length: n }, (_, j) => lerp(a, b, j / n));
  });
}

function shape([x, z], [h, width]) {
  const exposed = clamp((h - 2.15) / 5);
  const shoulder = clamp((h - 4) / 11.7);
  const crown = clamp((h - 26.2) / 4.95);
  const distance = Math.hypot(x, z);
  const radial = distance > 1e-6 ? [x / distance, z / distance] : [0, 0];
  const jitter = exposed * (0.32 + 0.11 * shoulder) * noise(x, z, h * 0.72);
  const landward = clamp((5 - 0.65 * x - 0.66 * z) / 19);
  const fracture = 0.12 * Math.sin(0.54 * z - 0.31 * x) * exposed;
  const lowToe = landward * Math.sin(clamp((h - 2.15) / 15) * Math.PI);
  const crest = 2.45 - 1.58 * Math.abs((x + 0.32 * z - 5) / 14) - 0.52 * Math.abs((z - 2) / 17);
  const bedding = exposed * (0.039 * x + 0.025 * z);
  const y = h + bedding + crown * crest + exposed * 0.2 * noise(x, z, h * 0.43);
  return [
    x * width + 3.4 * shoulder - 1.2 * lowToe + radial[0] * jitter + fracture,
    y,
    z * (width + shoulder * 0.05) + 2.5 * shoulder - 1.8 * lowToe + radial[1] * jitter,
  ];
}

function finish(x, y, z) {
  const ripple = noise(x, z, y);
  const bed = y - 0.039 * x - 0.025 * z;
  const laminations = (Math.cos(bed * 2.16 + 0.71) + 1) * 0.5;
  if (y < 3.98 + 0.18 * ripple)
    return [
      'wet',
      lerp(palette.wet, palette.damp, clamp(0.18 + 0.29 * laminations + 0.2 * ripple)),
    ];
  const pockets = 0.63 * ledgeNoise(x, z, y) + 0.37 * ripple;
  if (y > 8 && (y > 28.4 ? pockets > 0.27 : y < 14 && pockets > 0.73))
    return [
      'growth',
      lerp(palette.olive, palette.moss, clamp(0.28 + 0.43 * pockets + 0.15 * ripple)),
    ];
  const thinLayer = Math.exp(-((bed - 26.45) * (bed - 26.45)) / 0.88);
  const warm = clamp(0.37 + 0.25 * Math.cos(bed * 0.51 - 0.62) + 0.15 * ripple);
  const mineral = lerp(palette.brick, palette.ochre, warm);
  const redBeds = lerp(mineral, palette.rust, clamp(0.17 + 0.31 * laminations - 0.13 * ripple));
  return ['sandstone', lerp(redBeds, palette.seam, 0.44 * thinLayer)];
}
function crown(out, top, lod) {
  const heights = new Map(top.map(([x, y, z]) => [`${x},${z}`, y]));
  const ring = top.map(([x, , z]) => [x, z]);
  const builder = new MeshBufferBuilder();
  builder.addCap(
    'wall',
    'palette:#ffffff',
    ring,
    [],
    ([x, z]) => heights.get(`${x},${z}`),
    [0, 1, 0],
    (p) => p,
    palette.olive,
  );
  const mesh = builder.finalize();
  function paint(a, b, c, depth) {
    if (depth > 0) {
      const ab = lerp(a, b, 0.5),
        bc = lerp(b, c, 0.5),
        ca = lerp(c, a, 0.5);
      paint(a, ab, ca, depth - 1);
      paint(ab, b, bc, depth - 1);
      paint(ca, bc, c, depth - 1);
      paint(ab, bc, ca, depth - 1);
      return;
    }
    const [x, y, z] = a.map((v, i) => (v + b[i] + c[i]) / 3);
    const growth = ledgeNoise(x, z, y) + 0.43 * noise(x, z, y);
    const color =
      growth > -0.14
        ? lerp(palette.olive, palette.moss, clamp(0.34 + 0.35 * growth))
        : lerp(palette.brick, palette.ochre, clamp(0.52 + 0.27 * growth));
    if (Math.hypot(...cross(subtract(b, a), subtract(c, a))) > 0.00001)
      tri(out, growth > -0.14 ? 'growth' : 'sandstone', a, b, c, color);
  }
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const [a, b, c] = Array.from(mesh.indices.slice(i, i + 3), (j) =>
      Array.from(mesh.positions.slice(j * 3, j * 3 + 3)),
    );
    paint(a, b, c, lod > 1 ? 2 : 1);
  }
}

function build(out, lod) {
  const outline = sampleOutline(lod);
  const coarse = lod === 0 ? skylineBands.map((i) => bands[i]) : bands;
  const rows = coarse
    .flatMap((band, i) => {
      if (i === coarse.length - 1) return [band];
      return Array.from({ length: subdivisions[lod] }, (_, j) =>
        lerp(band, coarse[i + 1], j / subdivisions[lod]),
      );
    })
    .map((row) => outline.map((p) => shape(p, row)));
  let distance = 0;
  for (let j = 0; j < outline.length; j++) {
    const k = (j + 1) % outline.length;
    const next =
      distance + Math.hypot(outline[k][0] - outline[j][0], outline[k][1] - outline[j][1]);
    for (let i = 0; i < rows.length - 1; i++) {
      const points = [rows[i][j], rows[i][k], rows[i + 1][k], rows[i + 1][j]];
      const [a, b, c, d] = points;
      const [x, y, z] = a.map((v, index) => (v + b[index] + c[index] + d[index]) / 4);
      const [surface, color] = finish(x, y, z);
      const normal = normalize(cross(subtract(c, a), subtract(d, b)));
      out.addQuad(
        surface,
        'metric:uv',
        points,
        normal,
        [
          [distance, a[1]],
          [next, b[1]],
          [next, c[1]],
          [distance, d[1]],
        ],
        color,
      );
    }
    distance = next;
  }
  const caps = withFootprintCaps(out);
  crown(out, rows.at(-1), lod);
  const base = survey.outline.map((point) => shape(point, bands[0])).map(([x, , z]) => [x, z]);
  caps.addCap(
    'wet',
    'palette:#ffffff',
    base,
    [],
    () => bands[0][0],
    [0, -1, 0],
    (p) => p,
    palette.shadow,
  );
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
