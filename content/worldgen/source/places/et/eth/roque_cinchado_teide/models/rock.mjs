import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.94 },
  oxidized: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.96 },
};

const beds = [
  // Height, center east/south, ellipse radii, color and surface.
  [-4.35, 0.33, 0.04, 3.37, 2.61, '633f35', 'oxidized'],
  [-0.65, 0.17, 0.13, 3.68, 2.88, '77473b', 'oxidized'],
  [0.81, -0.19, 0.13, 3.92, 2.94, '9a6454', 'oxidized'],
  [2.04, -0.45, 0.24, 4.14, 3.13, '8a5043', 'oxidized'],
  [3.33, 0.03, 0.23, 3.6, 2.95, '8e5849', 'oxidized'],
  [5.11, 0.51, -0.05, 3.09, 2.79, '845348', 'oxidized'],
  [6.25, 0.51, -0.19, 2.91, 2.65, '966559', 'oxidized'],
  [7.42, 0.36, -0.12, 3.1, 2.68, 'a2705d', 'oxidized'],
  [8.71, 0.28, -0.11, 3.25, 2.91, '955f50', 'oxidized'],
  [9.85, 0.17, 0.0, 3.56, 3.25, 'aa765c', 'oxidized'],
  [10.24, 0.22, 0.03, 3.66, 3.3, '85675b', 'basalt'],
  [10.78, 0.16, 0.19, 4.09, 3.7, '998278', 'basalt'],
  [11.68, -0.01, 0.3, 4.41, 3.75, '806a60', 'basalt'],
  [12.51, -0.16, 0.25, 4.11, 3.63, '725d53', 'basalt'],
  [13.1, -0.25, 0.41, 4.4, 3.8, '9e8477', 'basalt'],
  [14.16, -0.46, 0.48, 4.68, 4.03, '968074', 'basalt'],
  [15.42, -0.49, 0.46, 4.82, 4.07, '776051', 'basalt'],
  [15.88, -0.52, 0.6, 4.93, 4.2, 'aa8975', 'tuff'],
  [17.28, -0.79, 0.53, 5.21, 4.65, 'a4836e', 'tuff'],
  [17.94, -0.89, 0.51, 5.03, 4.51, '796259', 'basalt'],
  [18.7, -1.21, 0.66, 4.88, 4.42, 'aa8c78', 'tuff'],
  [19.71, -1.44, 0.77, 5.02, 4.62, 'bb956e', 'tuff'],
  [20.31, -1.6, 0.66, 5.25, 4.69, 'ae9177', 'tuff'],
  [21.27, -1.67, 0.68, 4.96, 4.49, '82695b', 'basalt'],
  [21.95, -1.93, 0.75, 4.83, 4.41, '9b7e6b', 'tuff'],
  [23.27, -2.05, 0.75, 4.73, 4.39, 'ba9c78', 'tuff'],
  [24.88, -2.13, 0.87, 4.74, 4.32, 'af9780', 'tuff'],
  [26.12, -2.32, 0.95, 4.86, 4.42, '866853', 'basalt'],
  [27.31, -2.38, 0.96, 5.02, 4.31, 'a3836d', 'tuff'],
  [28.55, -2.43, 0.91, 4.75, 4.14, 'a18370', 'tuff'],
  [29.34, -2.35, 0.88, 4.14, 3.65, 'a88a76', 'tuff'],
];

const skyline = [0, 2, 6, 9, 13, 16, 19, 23, 27, 30];
const district = [0, 2, 3, 5, 6, 8, 10, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 30];
const angularSteps = [10, 18, 36, 64];
const subdivisions = [1, 1, 2, 3];
const lerp = (a, b, t) => a + (b - a) * t;
const stable = (p) => Math.round(p * 1000) * 0.001;

function ringPoint(a, b, t, phase, lod) {
  const [height, centerX, centerZ, radiusX, radiusZ] = a
    .slice(0, 5)
    .map((x, i) => lerp(x, b[i], t));
  const angle = phase + 0.41;
  const i = Math.sin(angle),
    j = Math.cos(angle);
  const textureAmplitude = [0.017, 0.028, 0.036, 0.044][lod];
  const lowerHollow = Math.max(0, 1 - Math.abs(height - 3.7) / 2.7);
  const hollowFacing = Math.max(0, Math.cos(angle - 0.99));
  const crown = Math.max(0, Math.min(1, (height - 11) / 16));
  const shoulder =
    Math.sin(3 * angle + 0.32) * 0.115 +
    Math.sin(5 * angle + 3.3) * 0.077 +
    Math.sin(9 * angle + height * 0.16) * 0.042;
  const rough =
    textureAmplitude * Math.sin(19 * angle - height * 0.71) +
    textureAmplitude * 0.55 * Math.sin(29 * angle + height * 1.6);
  const radial = 1 + shoulder + rough - lowerHollow * hollowFacing * hollowFacing * 0.53;
  const x = radiusX * radial * j + Math.sin(angle * 2) * crown * 0.32;
  const z = radiusZ * (1 + 0.26 * crown) * radial * i + Math.sin(angle * 4) * crown * 0.38;
  const y =
    height -
    0.222 * x +
    0.071 * z +
    0.22 * Math.sin(angle * 3 + 0.5) +
    0.14 * Math.sin(angle * 7 - height * 0.3);
  return [stable(x + centerX), stable(y * 0.955), stable(z + centerZ)];
}

function build(out, lod) {
  const chosen = (lod === 0 ? skyline : lod === 1 ? district : beds.map((_, i) => i)).map(
    (i) => beds[i],
  );
  const n = angularSteps[lod],
    count = subdivisions[lod];
  const circle = (a, b, t) =>
    Array.from({ length: n }, (_, i) => ringPoint(a, b, t, (2 * Math.PI * i) / n, lod));
  let low = circle(chosen[0], chosen[1], 0);
  for (let i = 0; i < chosen.length - 1; i++) {
    const a = chosen[i],
      b = chosen[i + 1],
      base = rgb(a[5]),
      slot = a[6];
    for (let level = 1; level <= count; level++) {
      const high = circle(a, b, level / count);
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        const hue = base.map((v) =>
          Math.min(1, v * (1 + 0.024 * Math.sin(j * 2.81 + i * 0.87 + level * 0.957))),
        );
        tri(out, slot, low[j], high[j], high[k], hue);
        tri(out, slot, low[j], high[k], low[k], hue);
      }
      low = high;
    }
  }
  const top = chosen.at(-1),
    cap = [top[1] - 0.29, 28.2, top[2] - 0.36];
  const foot = chosen[0],
    toe = circle(foot, chosen[1], 0),
    base = [foot[1], foot[0] * 0.955 - 0.06, foot[2]];
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    tri(out, top[6], low[k], low[j], cap, rgb(top[5]));
    tri(out, foot[6], toe[j], toe[k], base, rgb(foot[5]));
  }
  // The exposed bed at the foot continues into the slope on the west side.
  const countAtFoot = [9, 16, 22, 34][lod];
  const rim = (size, y) =>
    Array.from({ length: countAtFoot }, (_, i) => {
      const a = (i * 2 * Math.PI) / countAtFoot;
      const r = size * (1 + 0.18 * Math.sin(3 * a + 0.6) + 0.08 * Math.sin(7 * a));
      return [
        stable(r * 5.4 * Math.cos(a) - 0.79),
        stable(y + Math.sin(4 * a + 0.2) * 0.48),
        stable(r * 4.12 * Math.sin(a) + 0.34),
      ];
    });
  const skirts = [rim(1.32, -2.85), rim(1.17, -0.45), rim(0.8, 0.98), rim(0.57, 1.46)];
  for (let r = 0; r + 1 < skirts.length; r++) {
    const color = rgb(['80574a', '8d6657', '9b7566'][r]);
    for (let j = 0; j < countAtFoot; j++) {
      const k = (j + 1) % countAtFoot,
        a = skirts[r],
        b = skirts[r + 1];
      tri(out, 'oxidized', a[j], b[j], b[k], color);
      tri(out, 'oxidized', a[j], b[k], a[k], color);
    }
  }
  const topRim = skirts.at(-1);
  for (let j = 0; j < countAtFoot; j++) {
    const k = (j + 1) % countAtFoot;
    tri(out, 'oxidized', topRim[k], topRim[j], [-0.74, 1.52, 0.29], rgb('9b7566'));
    tri(out, 'oxidized', skirts[0][j], skirts[0][k], [-0.74, -2.95, 0.29], rgb('80574a'));
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
