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
  brick: rgb('a4654e'),
  warm: rgb('bb8e71'),
  streak: rgb('c5a089'),
  rust: rgb('875143'),
  wet: rgb('454039'),
  damp: rgb('6b5948'),
  olive: rgb('71774a'),
  moss: rgb('929461'),
  shadow: rgb('3a3930'),
};
const bands = [
  [-1.27, 1],
  [0.65, 1],
  [2.15, 1],
  [2.72, 0.992],
  [3.34, 0.974],
  [3.92, 0.956],
  [4.38, 0.916],
  [5.05, 0.892],
  [5.68, 0.872],
  [6.12, 0.83],
  [6.42, 0.858],
  [7.05, 0.818],
  [7.73, 0.791],
  [8.27, 0.8],
  [8.63, 0.797],
  [9.05, 0.741],
  [9.42, 0.728],
  [9.62, 0.715],
];
const skylineBands = [0, 2, 4, 7, 10, 13, 15, 17];
const subdivisions = [1, 1, 2, 3];
const spacing = [3.8, 1.7, 0.82, 0.47];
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
  const exposed = clamp((h - 2.15) / 3.8);
  const upper = clamp((h - 2.5) / 6.35);
  const n = Math.hypot(x, z) || 1;
  const seam = exposed * (0.19 + 0.09 * upper) * noise(x, z, h * 0.68);
  const rear = clamp((z + 5.8 - 0.25 * x) / 17.7);
  const shoulder = clamp((z + 1.9) / 15.7);
  const highHead = clamp((-x + 0.26 * z + 1.4) / 11.0);
  const y =
    h -
    upper * (rear * 3.38 + 0.8 * shoulder) +
    upper * highHead * 0.67 +
    exposed * (0.24 * ledgeNoise(x, z, h * 0.65) - 0.035 * z + 0.022 * x);
  return [
    x * (width + 0.031 * upper) - 0.7 * upper + (seam * x) / n,
    y,
    z * (width - 0.14 * upper) - 0.84 * upper + (seam * z) / n,
  ];
}

function finish(x, y, z) {
  const ripple = noise(x, z, y);
  const layer = y + 0.043 * z - 0.026 * x;
  const laminations = (Math.cos(layer * 2.84 + 0.42) + 1) * 0.5;
  if (y < 3.53 + 0.26 * ripple)
    return [
      'wet',
      lerp(palette.wet, palette.damp, clamp(0.35 + 0.3 * laminations + 0.24 * ripple)),
    ];
  const pockets = 0.59 * ledgeNoise(x, z, y) + 0.41 * ripple;
  if (y > 4.15 && z > -0.3 && pockets > 0.15) {
    return [
      'growth',
      lerp(palette.olive, palette.moss, clamp(0.2 + 0.46 * pockets + 0.16 * ripple)),
    ];
  }
  const highStria = Math.exp(-Math.pow(layer - 7.06, 2) / 0.26);
  const burnt = lerp(
    palette.brick,
    palette.warm,
    clamp(0.36 + 0.3 * Math.cos(layer * 0.76 - 0.91) + 0.18 * ripple),
  );
  return [
    'sandstone',
    lerp(
      lerp(burnt, palette.rust, clamp(0.2 + 0.32 * laminations - 0.12 * ripple)),
      palette.streak,
      0.39 * highStria,
    ),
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
      growth > 0.14 && z > -2
        ? lerp(palette.olive, palette.moss, clamp(0.3 + 0.27 * growth))
        : lerp(palette.brick, palette.warm, clamp(0.47 + 0.3 * growth));
    if (Math.hypot(...cross(subtract(b, a), subtract(c, a))) > 0.00001)
      tri(out, growth > 0.14 && z > -2 ? 'growth' : 'sandstone', a, b, c, color);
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
