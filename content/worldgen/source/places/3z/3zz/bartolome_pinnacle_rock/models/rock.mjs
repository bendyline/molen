import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  rind: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  basalt: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.92 },
};

export const shore = [
  [-48.9, 1.55],
  [-38.8, 1.98],
  [-31.1, 0.03],
  [-26.1, -8.4],
  [-22.3, -16.3],
  [-14.5, -19.3],
  [-9, -26.8],
  [3.9, -27.8],
  [7.9, -38.0],
  [16.6, -39.5],
  [19.9, -27.0],
  [16.1, -13.5],
  [17.1, -6.2],
  [30.9, -4.2],
  [33.5, -1.3],
  [35.3, 10.1],
  [41.7, 13.7],
  [40.9, 26.3],
  [24, 34.4],
  [11.1, 32.1],
  [7.9, 23.6],
  [2.6, 4.33],
  [-23.7, 2.47],
  [-41.4, 7.76],
  [-46.0, 7.34],
];
export const spine = [
  [-18, -1.8],
  [-16.5, -9.4],
  [-11.8, -17.9],
  [-6.9, -24.8],
  [0.5, -25.8],
  [8.6, -24.2],
  [12.9, -20.7],
  [15.1, -14.8],
  [13.6, -8.4],
  [12, -4.0],
  [8.3, -1.0],
  [3.6, 1.4],
  [-4.7, 0.5],
  [-13.8, -2.5],
];
const profiles = [
  [0.3, -3.2, -11.5, 1.02, 1.03],
  [1.4, -3.1, -11.6, 1, 1],
  [3.4, -3.1, -11.8, 0.97, 0.95],
  [6.2, -2.5, -11.8, 0.9, 0.91],
  [9.8, -1.95, -11.9, 0.82, 0.86],
  [13.4, -1.23, -12.3, 0.77, 0.79],
  [17.8, -0.6, -12.5, 0.73, 0.76],
  [21.9, 0.22, -12.85, 0.68, 0.71],
  [25.2, 1.1, -13.17, 0.62, 0.65],
  [29.5, 2.08, -13.47, 0.51, 0.58],
  [33.3, 2.88, -14.02, 0.39, 0.48],
  [36.1, 3.47, -14.1, 0.31, 0.41],
  [38.9, 4.2, -14.56, 0.24, 0.3],
  [41.15, 4.79, -14.9, 0.14, 0.19],
  [42.2, 4.87, -15.03, 0.082, 0.1],
];
const base = ['776b5b', '7b725f', '8a7c65', '8a816d', '908571', '786954', '807665'].map(rgb);
const rim = ['a29679', 'a6997e', '938975', '827761', 'a18465'].map(rgb);
const foot = ['4e4e46', '65594a', '695c48', '6e6350', '54554a'].map(rgb);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wave = (u, v) =>
  0.51 * Math.sin(u * 0.43 + v * 0.36) +
  0.31 * Math.sin(v * 0.77 - u * 0.58) +
  0.18 * Math.sin(u * 0.91 + v * 0.83);
const m = (a, b, t) => a.map((p, i) => mix(p, b[i], t));
function panel(out, key, a, b, c, d, tone) {
  tri(out, key, a, b, c, tone);
  tri(out, key, a, c, d, tone);
}
function samples(ring, n) {
  return ring.flatMap((p, j) =>
    Array.from({ length: n }, (_, i) => m(p, ring[(j + 1) % ring.length], i / n)),
  );
}
function shelfHeight(x, z) {
  const east = clamp((x - 16) / 24, 0, 1),
    inshore = clamp((z + 7) / 26, 0, 1);
  const shoulder = 6.1 * east * east * (3 - 2 * east) * inshore * inshore * (3 - 2 * inshore);
  return 1.55 + 3.2 * clamp((x + 30) / 70, 0, 1) + shoulder + 0.36 * wave(x, z);
}
function brokenShelf(out, [x, z, a, b, h], seed) {
  const y = shelfHeight(x, z),
    lower = [],
    upper = [];
  for (let i = 0; i < 7; i++) {
    const angle = (Math.PI * 2 * i) / 7;
    const variation = 1 + 0.16 * wave(i * 4 + seed, z);
    const u = a * Math.cos(angle) * variation,
      v = b * Math.sin(angle) * variation;
    lower.push([x + u, y - 0.85, z + v]);
    upper.push([x + 0.79 * u, y + h * (0.7 + 0.25 * wave(seed, i)), z + 0.77 * v]);
  }
  const crown = [x - 0.12 * a, y + h, z + 0.13 * b];
  for (let i = 0; i < 7; i++) {
    const j = (i + 1) % 7,
      tone = foot[(i + seed) % foot.length];
    panel(out, 'basalt', lower[j], lower[i], upper[i], upper[j], tone);
    tri(out, 'basalt', upper[j], upper[i], crown, tone);
  }
}
function rockPoint(section, p, index, n, detail) {
  const [y, x, z, w, d] = section;
  const v = clamp(Math.min((y - 0.2) / 2, (42.25 - y) * 0.7), 0, 1);
  const j = index / n;
  const cliff = [1.0, 0.57, 0.88, 0.77, 0.56, 0.93, 0.7, 0.26, 0.94, 0.57, 0.94, 0.49, 0.78, 0.46][
    Math.floor(j) % 14
  ];
  const bedding =
    0.19 * Math.sin((y - 0.12 * p[0]) * 1.31) + 0.14 * Math.sin(y * 0.6 - p[0] * 0.52);
  const bruise = 1.04 * wave(j * 4.6, y) + 0.46 * Math.sin(j * 5.07 - y * 0.51) + bedding;
  const faceShift = (0.6 + cliff) * bruise * v * detail;
  return [
    x + (p[0] + 3.2) * w + faceShift,
    y + v * (0.31 * wave(p[0], y) + 0.081 * (p[0] + 3.2) - 0.037 * (p[1] + 11.5)),
    z + (p[1] + 11.5) * d + v * (0.83 * wave(j * 3.2, y) + 0.41 * Math.cos(y * 0.45 + j * 0.73)),
  ];
}
function buildRock(out, split, rowsPerControl) {
  const upperShore = shore.map(([x, z], index) => {
    const inset = (0.085 + 0.026 * wave(index, x)) * clamp((42 - x) / 12, 0, 1);
    return [mix(x, 1, inset), mix(z, -5, inset)];
  });
  const coast = samples(shore, split);
  const levels = [0, 0.44, 0.73, 1];
  const top = samples(
    upperShore.map(([x, z]) => [x, shelfHeight(x, z), z]),
    split,
  );
  const edgePoint = (index, t) => {
    const [x, z] = coast[index],
      u = top[index];
    const slope = t < 0.5 ? t * 0.64 : t;
    const offset = Math.sin(Math.PI * t) * 0.28 * wave(x, z);
    return [mix(x, u[0], slope), mix(-0.85, u[1], t) + offset, mix(z, u[2], slope)];
  };
  for (let i = 0; i < levels.length - 1; i++)
    for (let j = 0; j < coast.length; j++) {
      const k = (j + 1) % coast.length;
      const t = levels[i],
        v = levels[i + 1];
      panel(
        out,
        'basalt',
        edgePoint(k, t),
        edgePoint(j, t),
        edgePoint(j, v),
        edgePoint(k, v),
        foot[(i + Math.floor(j / split)) % foot.length],
      );
    }
  const cap = withFootprintCaps(out);
  if (
    !cap.addCap(
      'basalt',
      'palette:#ffffff',
      upperShore,
      [],
      ([x, z]) => shelfHeight(x, z),
      [0, 1, 0],
      (p) => p,
      foot[3],
    )
  )
    throw new Error('Invalid Pinnacle Rock foreshore cap');
  const ledges = [
    [-34, 1.7, 2.9, 0.95, 0.86],
    [-27, -4.4, 2, 1.3, 1.4],
    [-10, -20.6, 2.2, 1.2, 1.35],
    [12, -31.4, 2.6, 2, 1.62],
    [15, -7.2, 2.35, 1.76, 1.13],
    [19, -1.3, 1.55, 1.65, 1.25],
    [29, 9.4, 2.1, 1.93, 1.85],
    [22, 14.4, 3.8, 2.19, 1.11],
  ];
  for (let i = 0; i < ledges.length; i += split === 1 ? 2 : 1) brokenShelf(out, ledges[i], i);
  const profile = profiles.flatMap((control, j) =>
    j === profiles.length - 1
      ? [control]
      : Array.from({ length: rowsPerControl }, (_, i) =>
          m(control, profiles[j + 1], i / rowsPerControl),
        ),
  );
  const surface = samples(spine, split);
  for (let i = 0; i < profile.length - 1; i++) {
    for (let j = 0; j < surface.length; j++) {
      const k = (j + 1) % surface.length;
      const a = rockPoint(profile[i], surface[j], j, split, split < 3 ? 0.52 : 0.98);
      const b = rockPoint(profile[i], surface[k], k, split, split < 3 ? 0.52 : 0.98);
      const c = rockPoint(profile[i + 1], surface[k], k, split, split < 3 ? 0.52 : 0.98);
      const d = rockPoint(profile[i + 1], surface[j], j, split, split < 3 ? 0.52 : 0.98);
      const rock = a[1] - 0.12 * a[0] + 0.059 * a[2];
      const column = j / split;
      const rind =
        rock > 5.8 &&
        0.65 * wave(column * 4.5, rock) + 0.35 * Math.sin(column * 1.83 + rock * 0.13) > 0.18;
      const dark = rock < 2.3 || wave(column * 2 + 6, rock) + 0.48 * Math.sin(rock * 1.17) < -0.65;
      const mat = dark ? 'basalt' : rind ? 'rind' : 'tuff';
      const palette = dark ? foot : rind ? rim : base;
      const index = Math.abs(Math.floor(rock * 0.65 + column * 2.8)) % palette.length;
      const tone = palette[index].map((c) => c * (1 + 0.05 * wave(column, rock)));
      panel(out, mat, b, a, d, c, tone);
    }
  }
  const ridge = profile.at(-1);
  const summit = [5.13, 42.7, -15.25];
  for (let j = 0; j < surface.length; j++) {
    const k = (j + 1) % surface.length;
    tri(
      out,
      'tuff',
      rockPoint(ridge, surface[k], k, split, 1),
      rockPoint(ridge, surface[j], j, split, 1),
      summit,
      rim[2],
    );
  }
}
export const buildSkyline = (out) => buildRock(out, 1, 1);
export const buildDistrict = (out) => buildRock(out, 2, 2);
export const buildStreet = (out) => buildRock(out, 3, 4);
export const buildCloseup = (out) => buildRock(out, 5, 7);
export const buildMaster = buildCloseup;
