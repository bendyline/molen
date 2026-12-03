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
  orange: rgb('a96b48'),
  ochre: rgb('bd835c'),
  rust: rgb('8e5033'),
  wet: rgb('494338'),
  damp: rgb('656052'),
  olive: rgb('626340'),
  moss: rgb('818257'),
  shadow: rgb('57563f'),
};

const bands = [
  [-1.2, 0.98],
  [0.7, 1.024],
  [2.5, 1.024],
  [3.4, 1.014],
  [5.35, 1.01],
  [6.1, 0.976],
  [6.55, 1.012],
  [7.25, 1.028],
  [8.15, 0.981],
  [9.68, 0.969],
  [10.12, 0.953],
  [10.65, 0.974],
  [11.85, 0.927],
  [13.2, 0.884],
  [14.85, 0.845],
  [15.35, 0.738],
  [16.4, 0.689],
];
const skylineBands = [0, 2, 4, 5, 7, 9, 11, 14, 16];
const subdivisions = [1, 1, 2, 3];
const spacing = [4.9, 3, 1.4, 0.8];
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
  const above = clamp((h - 2) / 14.4);
  const weather = clamp((h - 2.55) / 6.5);
  const nx = x / Math.hypot(x, z),
    nz = z / Math.hypot(x, z);
  const d = weather * (0.27 + 0.28 * above) * noise(x, z, h);
  const spit = 0.022 * Math.sin(0.35 * x - 0.43 * z + 0.44 * h) * weather;
  const crown = clamp((h - 6) / 10.4);
  const elevation = h + Math.max(0, h - 2.15) * (survey.aboveWaterHeight / (16.4 - 2.15) - 1);
  return [
    x * (width + spit) + 0.85 * above * weather + nx * d,
    elevation +
      crown * ((0.85 * x) / 9 - (1.4 * z) / 9) +
      weather * (0.24 * noise(x, z, h * 0.42) + 0.42 * Math.sin(0.13 * x + 0.18 * z)),
    z * (width + spit) - 0.53 * above * weather + nz * d,
  ];
}

function finish(x, y, z) {
  const ripple = noise(x, z, y);
  const beds = Math.cos((y + 0.052 * z + 0.028 * x) * 2.6);
  if (y < 3.25 + 0.22 * ripple) {
    return ['wet', lerp(palette.wet, palette.damp, clamp(0.36 + 0.25 * beds + 0.2 * ripple))];
  }
  const pockets = 0.64 * ledgeNoise(x, z, y) + 0.36 * ripple;
  const shrubline = 0.54 - clamp((y - 5) / 9) * 0.53 + Math.max(0, beds) * 0.1;
  if (y > 6.2 && pockets > shrubline) {
    return [
      'growth',
      lerp(palette.olive, palette.moss, clamp(0.43 + 0.45 * pockets + 0.22 * ripple)),
    ];
  }
  const mineral = lerp(palette.orange, palette.ochre, clamp(0.44 + 0.29 * beds + 0.13 * ripple));
  return [
    'sandstone',
    lerp(mineral, palette.rust, clamp(0.23 + 0.16 * Math.cos(y * 0.9) - 0.15 * ripple)),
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
      growth > -0.37
        ? lerp(palette.olive, palette.moss, clamp(0.4 + 0.36 * growth))
        : lerp(palette.rust, palette.ochre, clamp(0.36 + 0.29 * growth));
    if (Math.hypot(...cross(subtract(b, a), subtract(c, a))) > 0.00001)
      tri(out, growth > -0.37 ? 'growth' : 'sandstone', a, b, c, color);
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
    () => -1.2,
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
