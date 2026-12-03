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
  orange: rgb('b17b55'),
  ochre: rgb('c79872'),
  rust: rgb('956342'),
  wet: rgb('363832'),
  damp: rgb('534b3c'),
  olive: rgb('5b6643'),
  moss: rgb('7f8755'),
  shadow: rgb('474437'),
};

const bands = [
  [-1.28, 0.98],
  [0.8, 1.016],
  [2.15, 1.018],
  [3.88, 1.0],
  [4.6, 0.988],
  [6.3, 1.014],
  [7.02, 0.991],
  [8.83, 0.962],
  [9.35, 0.945],
  [10.44, 0.963],
  [11.07, 0.93],
  [12.3, 0.941],
  [13.39, 0.902],
  [13.78, 0.771],
  [14.31, 0.733],
  [15.38, 0.742],
  [16.44, 0.706],
  [17.06, 0.696],
  [18.4, 0.689],
  [19.09, 0.648],
  [20.13, 0.632],
  [21.45, 0.608],
  [22.01, 0.564],
];
const skylineBands = [0, 2, 4, 6, 8, 11, 13, 16, 19, 22];
const subdivisions = [1, 1, 2, 3];
const spacing = [4.8, 2.65, 1.28, 0.76];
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
  const face = clamp((h - 2.15) / 7.5);
  const crown = clamp((h - 10.4) / 7.05);
  const shoulder = x * 0.041 - z * 0.056;
  const r = Math.hypot(x, z);
  const n = r > 1e-6 ? [x / r, z / r] : [0, 0];
  const jitter = face * (0.18 + crown * 0.31) * noise(x, z, h * 0.75);
  const sideStep = crown * 0.19 * Math.sin(0.51 * z - 0.29 * x);
  const higherCrest = clamp((-x - 0.54 * z + 3) / 13);
  const shelfDip = face * (0.056 * x + 0.043 * z);
  const y = h + face * (0.24 * noise(x, z, h * 0.4) - 0.12 * Math.sin(0.33 * z));
  const summitShift = crown * (1.1 * higherCrest - 0.48);
  return [
    x * (width + sideStep * 0.06) - crown * 1.65 + n[0] * jitter,
    y - shelfDip + crown * shoulder + summitShift,
    z * (width - sideStep * 0.035) - crown * 1.82 + n[1] * jitter,
  ];
}

function finish(x, y, z) {
  const ripple = noise(x, z, y);
  const bed = y + 0.054 * x + 0.048 * z;
  const darkLamina = Math.max(0, Math.cos(bed * 2.58 + 0.75));
  if (y < 3.45 + 0.2 * ripple)
    return ['wet', lerp(palette.wet, palette.damp, clamp(0.25 + 0.3 * darkLamina + 0.22 * ripple))];
  const pockets = 0.67 * ledgeNoise(x, z, y) + 0.33 * ripple;
  const atShoulder = y > 10.1 && y < 14.6;
  const threshold = atShoulder ? 0.36 : Math.max(0.42, 0.78 - clamp((y - 12) / 12) * 0.41);
  if (y > 6.85 && pockets > threshold)
    return [
      'growth',
      lerp(palette.olive, palette.moss, clamp(0.44 + 0.44 * pockets + 0.16 * ripple)),
    ];
  const lighter = clamp(0.49 + 0.34 * Math.cos(bed * 0.58 - 0.82) + 0.16 * ripple);
  const mineral = lerp(palette.orange, palette.ochre, lighter);
  return [
    'sandstone',
    lerp(mineral, palette.rust, clamp(0.22 + 0.37 * darkLamina - 0.12 * ripple)),
  ];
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
      growth > 0.08
        ? lerp(palette.olive, palette.moss, clamp(0.4 + 0.36 * growth))
        : lerp(palette.rust, palette.ochre, clamp(0.36 + 0.29 * growth));
    if (Math.hypot(...cross(subtract(b, a), subtract(c, a))) > 0.00001)
      tri(out, growth > 0.08 ? 'growth' : 'sandstone', a, b, c, color);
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
    () => -1.28,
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
