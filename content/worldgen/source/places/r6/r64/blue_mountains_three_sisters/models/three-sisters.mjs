import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  ledge: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  forest: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Cliff-top heath and eucalypt foliage',
    roughness: 0.98,
  },
};

const warm = rgb('a78064');
const rough = rgb('88796a');
const recess = rgb('4e4b46');
const buff = rgb('c6ac8b');
const greys = ['504943', '7e7666', '948679', 'c2aa8c', '666458'].map(rgb);
const greens = ['5c6647', '7a8260', '657552', '8c8966', '445544'].map(rgb);
const clamp = (n) => Math.max(0, Math.min(1, n));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// The three crest coordinates and elevations come from mapped peaks. The intermediate
// foot and ledge profiles are modeled from the Echo Point view and the paired cliff traces.
// Each row holds normalized height, half-width, half-depth, center offsets and layer relief.
const profiles = [
  [
    [0, 29, 31, -6, 12, 1.4],
    [0.19, 28, 29, -4, 10, 1.2],
    [0.38, 26, 23, -3, 7, 1.8],
    [0.48, 23, 19, -4, 6, 1.4],
    [0.58, 21, 17, -2, 4, 2.5],
    [0.646, 23, 18, -3, 2, 1.3],
    [0.7163, 23, 17.05, -1.5, 1.8, 0.38],
    [0.754, 17, 13.5, -2, 1.05, 0.9],
    [0.797, 19.5, 15.5, -4, 1.78, 2.0],
    [0.825, 24.2, 16, -4.7, 1.25, 0.66],
    [0.861, 23, 16.7, -3.27, 0.95, 0.56],
    [0.887, 18.9, 14.2, -1.56, 0.01, 0.92],
    [0.912, 18.7, 15, 1.19, -1.88, 0.82],
    [0.943, 16.2, 14.2, 1.46, -2.58, 1.05],
    [0.968, 14.4, 12.2, 1.3, -1.07, 0.85],
    [0.981, 11.9, 9.6, 0.62, -0.9, 0.63],
    [0.993, 6.2, 6.1, 0.33, -0.41, 0.21],
  ],
  [
    [0, 27, 28, 2, 4, 1.7],
    [0.18, 27, 28.4, 2.5, 3.5, 2.1],
    [0.35, 26, 26.5, 2.3, 0, 1.4],
    [0.47, 26.8, 23.2, 3.3, -0.88, 1.5],
    [0.562, 22.7, 20.1, 2.34, -0.5, 1.31],
    [0.618, 22, 18.2, 0.67, 1.12, 1.84],
    [0.692, 21.6, 18, 0.56, 1.55, 1.84],
    [0.732, 24.2, 16.1, 0.22, 1.44, 1.22],
    [0.777, 20.3, 16, 1.5, 1.14, 2.1],
    [0.822, 19.7, 15.2, 1.82, 0.81, 1.4],
    [0.865, 15.7, 13, 0.58, 0.78, 0.9],
    [0.898, 14.3, 11, -0.37, 0.44, 1.08],
    [0.925, 13.1, 10.7, -1.38, 0.7, 0.55],
    [0.945, 10.2, 8.8, -1.45, 1.4, 0.76],
    [0.962, 8, 7.5, -0.67, 1.4, 0.85],
    [0.98, 5.78, 5, -0.33, 0.46, 0.34],
    [0.994, 3.31, 3.09, -0.08, 0.16, 0.1],
  ],
  [
    [0, 25, 29, 0, -7, 1.11],
    [0.17, 25.2, 29, 0, -6.3, 1.4],
    [0.31, 23.3, 28, 0, -6.25, 2.1],
    [0.43, 22, 25.5, 0.9, -5.5, 1.23],
    [0.535, 19.8, 23, 1.9, -4.3, 1.38],
    [0.637, 19.9, 17.8, 2.48, -3.1, 1.97],
    [0.714, 17.6, 16.8, 2.4, -2.63, 1.27],
    [0.762, 17.1, 16.4, 2.76, -1.85, 0.84],
    [0.791, 16.3, 15.2, 3.57, -1.58, 1.25],
    [0.826, 16.0, 14.7, 3.95, -2.2, 0.87],
    [0.864, 15.8, 13.6, 4.12, -2.38, 1.62],
    [0.894, 15.1, 12.8, 3.26, -1.84, 0.72],
    [0.922, 14.1, 11.5, 1.5, -1.8, 0.93],
    [0.945, 12.3, 10.2, 0.98, -1.09, 1.1],
    [0.97, 11.3, 8.5, 0.55, -0.78, 0.63],
    [0.986, 8.3, 6.9, 0.75, -0.64, 0.41],
    [0.994, 4.48, 3.82, 0.33, -0.31, 0.14],
  ],
];

const tiers = [
  { facets: 10, rows: [0, 2, 6, 7, 9, 11, 13, 15, 16], foliage: 2 },
  { facets: 17, rows: [0, 1, 2, 3, 5, 6, 7, 8, 9, 11, 13, 15, 16], foliage: 7 },
  { facets: 25, rows: profiles[0].map((_, i) => i), foliage: 18 },
  { facets: 38, rows: profiles[0].map((_, i) => i), foliage: 40 },
];

function section(pillar, rowIndex, facets, stage) {
  const [h, rx, rz, dx, dz, wave] = profiles[pillar][rowIndex];
  const {
    local: [cx, cz],
    elevation,
  } = site.rockControls[pillar];
  const top = elevation - site.terrainDatum;
  return Array.from({ length: facets }, (_, j) => {
    const a = (-j * Math.PI * 2) / facets - 0.35;
    const sectors =
      0.98 + 0.14 * Math.cos(a * 3 + 0.75 * pillar) + 0.077 * Math.sin(5 * a + 0.84 * pillar);
    const corr =
      0.062 * Math.sin(a * 9 + rowIndex * 0.19) + 0.04 * Math.cos(a * 13 + rowIndex * 0.25);
    const terrace = 0.024 * Math.sin(Math.PI * rowIndex * 0.66 + a * 5.2);
    const r = sectors + (corr + terrace) * (0.36 + stage * 0.21);
    const ledge =
      wave *
      (0.48 * Math.cos(a * 3.1 + pillar * 0.43) +
        0.22 * Math.sin(a * 4.9 + pillar * 0.13) +
        0.13 * Math.sin(a * 11));
    const bridgeShoulder =
      pillar === 0 && rowIndex === 6 ? 2.85 * Math.max(0, (-Math.sin(a) - 0.44) / 0.56) : 0;
    return [
      cx + dx + rx * r * Math.cos(a),
      Math.min(top - 0.04, Math.max(0, h * top + ledge)),
      cz + dz + rz * r * Math.sin(a) - bridgeShoulder,
    ];
  });
}

function rockTone(a, b, c, level, pillar) {
  const x = (a[0] + b[0] + c[0]) / 3;
  const y = (a[1] + b[1] + c[1]) / 3;
  const z = (a[2] + b[2] + c[2]) / 3;
  const depth =
    0.48 + 0.21 * Math.sin(x * 0.078 + z * 0.07) + 0.15 * Math.sin(x * 0.32 + level * 0.46);
  const stratification = (y + x * 0.046 + z * 0.075) * 0.423;
  const dark = clamp(Math.max(0, Math.cos(stratification + pillar * 0.17) - 0.53) * 0.85);
  const flake = clamp(Math.max(0, Math.sin(stratification * 1.4 + z * 0.05) - 0.36) * 0.45);
  const amber = clamp(0.39 + Math.cos(level * 0.74 + pillar) * 0.22);
  return mix(mix(mix(rough, warm, amber), recess, dark + 0.1 * (1 - depth)), buff, flake);
}

function fracturedLedge(a, b, peak, j, i, pillar, t) {
  const [x, y, z] = mix(a, b, t);
  const [u, , v] = peak;
  const width = Math.max(1, Math.hypot(x - u, z - v));
  const course = Math.max(0.16, Math.min(1.5, (b[1] - a[1]) * 0.093));
  const strata = Math.sin(j * 2.37 + pillar * 0.71 + i * 0.31);
  const out = (0.31 + 0.31 * strata) * course * (t > 0.31 ? -0.64 : 1.6);
  return [
    x + ((x - u) * out) / width,
    y + (t > 0.31 ? 0.15 : -0.08) * course * Math.sin(i * 0.86 + j),
    z + ((z - v) * out) / width,
  ];
}

function addCourse(out, pillar, peak, previous, row, j, number, stage) {
  const length = row.length;
  const split = stage === 3 && j > 3 ? [0.22, 0.37, 0.64] : stage >= 2 && j > 3 ? [0.42] : [];
  const ring = [
    previous,
    ...split.map((t) => row.map((p, i) => fracturedLedge(previous[i], p, peak, j, i, pillar, t))),
    row,
  ];
  for (let l = 1; l < ring.length; l++) {
    const upper = ring[l],
      lower = ring[l - 1];
    for (let i = 0; i < length; i++) {
      const n = (i + 1) % length;
      const a = lower[i],
        b = lower[n],
        c = upper[n],
        d = upper[i];
      let color = rockTone(a, c, d, number, pillar);
      if (split.length > 1) {
        if (l === 2)
          color = mix(color, buff, 0.11 + 0.26 * Math.max(0, Math.sin(j * 1.7 + i * 0.39)));
        if (l === 3)
          color = mix(color, recess, 0.13 + 0.22 * Math.max(0, Math.sin(j * 0.9 + i * 0.51)));
      }
      const surface = number % 4 === 1 ? 'ledge' : 'sandstone';
      tri(out, surface, a, c, d, color);
      tri(out, surface, a, b, c, mix(color, greys[(j + i) % greys.length], 0.089));
    }
  }
}

function botanical(out, point, seed, stage, crest) {
  const [x, y, z] = point;
  const foliage = greens[(seed * 7) % greens.length];
  const spread = (crest ? 1.7 : 1.1) + (seed % 9) * 0.19;
  const height = (crest ? 1.5 : 1) + (seed % 7) * 0.24;
  const sides = stage < 2 ? 4 : 5;
  const crown = [
    x + Math.cos(seed) * spread * 0.28,
    y + height,
    z + Math.sin(seed) * spread * 0.44,
  ];
  const rim = (j) => {
    const a = (j * Math.PI * 2) / sides + seed * 0.61;
    const r = spread * (0.83 + 0.19 * Math.sin(j * 2.6 + seed));
    return [x + r * Math.cos(a), y - 0.22 + Math.sin(a * 2.7) * 0.38, z + r * Math.sin(a)];
  };
  for (let j = 0; j < sides; j++)
    tri(
      out,
      'forest',
      crown,
      rim(j + 1),
      rim(j),
      mix(foliage, greens[(seed + j + 2) % greens.length], 0.45),
    );
}

function buildPillar(out, pillar, stage) {
  const { facets, rows, foliage } = tiers[stage];
  const levels = rows.map((i) => section(pillar, i, facets, stage));
  const top = site.rockControls[pillar];
  const [x, z] = top.local;
  const peak = [x, top.elevation - site.terrainDatum, z];
  for (let j = 1; j < levels.length; j++) {
    addCourse(out, pillar, peak, levels[j - 1], levels[j], j, rows[j], stage);
  }
  const crown = levels.at(-1);
  for (let j = 0; j < facets; j++)
    tri(
      out,
      'ledge',
      peak,
      crown[j],
      crown[(j + 1) % facets],
      mix(buff, rough, 0.18 + 0.04 * (j % 5)),
    );
  const foot = levels[0];
  for (let j = 0; j < facets; j++)
    tri(out, 'sandstone', [x, 0, z], foot[(j + 1) % facets], foot[j], rough);
  for (let j = 0; j < foliage; j++) {
    const last = j < Math.ceil(foliage * 0.44);
    const index = last
      ? levels.length - 1
      : Math.max(1, levels.length - 4 - ((j * 13) % Math.max(1, levels.length - 4)));
    const seed = j * 29 + pillar * 82;
    const point = levels[index][(seed * 7 + pillar) % facets];
    const shift = last ? 0.83 : 0.985;
    botanical(
      out,
      [x + (point[0] - x) * shift, point[1] - 0.44, z + (point[2] - z) * shift],
      seed,
      stage,
      last,
    );
  }
}

function build(out, stage) {
  for (let i = 0; i < 3; i++) buildPillar(out, i, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
