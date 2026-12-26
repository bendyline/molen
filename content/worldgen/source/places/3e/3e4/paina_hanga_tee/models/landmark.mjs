import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const { grades } = site;
const colors = ['504b42', '60584e', '6e6457', '484640', '655f54'].map(rgb);
const tau = 2 * Math.PI;
// Stones reach this far down, so that they stay in the ground where the terrain drops away.
const root = 0.5;
const mix = (a, b, t) => a + (b - a) * t;
const colorAt = (color, shade) => color.map((channel) => channel * shade);

function sample(x, z) {
  const u = x + 12,
    v = z + 12,
    a = Math.floor(u),
    b = Math.floor(v);
  return mix(
    mix(grades[b][a], grades[b][a + 1], u - a),
    mix(grades[b + 1][a], grades[b + 1][a + 1], u - a),
    v - b,
  );
}

function stone(out, stone, level) {
  const { x, z, across, along, height, yaw, seed } = stone;
  const n = [4, 5, 7, 9][level];
  // Height above ground as a share of the stone, and width; the first row is the buried foot.
  const profile = [
    [
      [-1, 0.85],
      [1, 0.62],
    ],
    [
      [-1, 0.8],
      [0.48, 1],
      [1, 0.49],
    ],
    [
      [-1, 0.74],
      [0.26, 1],
      [0.76, 0.85],
      [1, 0.52],
    ],
    [
      [-1, 0.74],
      [0.26, 1],
      [0.76, 0.85],
      [1, 0.52],
    ],
  ][level];
  const color = colors[seed % colors.length];
  const [ux, uz] = [Math.cos(yaw), Math.sin(yaw)];
  const rings = profile.map(([elevation, radius], row) =>
    Array.from({ length: n }, (_, index) => {
      const a = (-tau * index) / n + seed * 1.67;
      const irregular = 1 + 0.18 * Math.sin(seed * 2.53 + index * 2.91 + row * 1.37);
      const v = radius * irregular * Math.cos(a) * along + Math.max(0, elevation) * along * 0.13;
      const u = radius * irregular * Math.sin(a) * across;
      const vertexX = x + v * ux - u * uz;
      const vertexZ = z + v * uz + u * ux;
      const crest =
        elevation < 0
          ? -root
          : elevation * height + 0.075 * height * Math.sin(seed * 1.41 + index * 2.88);
      return [vertexX, sample(vertexX, vertexZ) + crest, vertexZ];
    }),
  );
  for (let row = 1; row < rings.length; row++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const c = colorAt(color, 0.9 + 0.11 * Math.cos(i * 3.55 + row * 3.15 + seed));
      const a = rings[row - 1][i],
        b = rings[row - 1][j],
        d = rings[row][i],
        e = rings[row][j];
      tri(out, 'basalt', a, b, e, c);
      tri(out, 'basalt', a, e, d, c);
    }
  }
  const top = rings.at(-1);
  const center = top[0].map((_, axis) => top.reduce((sum, point) => sum + point[axis], 0) / n);
  for (let i = 0; i < n; i++) {
    tri(
      out,
      'basalt',
      center,
      top[i],
      top[(i + 1) % n],
      colorAt(color, 0.96 + 0.075 * Math.cos(i * 3.16 + seed)),
    );
  }
}

// The park operator describes a ten-meter circle. The open photograph of 2010 shows it as a close row of
// low stones, larger to the east and smaller to the west, with a pair of stones in the middle.
const ringRadius = 5;
const count = 64;
const rim = Array.from({ length: count }, (_, i) => {
  const angle = (tau * (i + 0.2 * Math.sin(i * 3.43))) / count;
  const radius = ringRadius - 0.2 + 0.11 * Math.sin(i * 2.07);
  const width = 0.5 + 0.5 * Math.sin(i * 2.83 + 0.93);
  const relief = 0.5 + 0.5 * Math.sin(i * 4.18 + 1.87);
  const size = 0.86 + 0.26 * Math.cos(angle + 0.35);
  return {
    x: radius * Math.cos(angle),
    z: radius * Math.sin(angle),
    yaw: angle + Math.PI * 0.5 + 0.45 * Math.cos(i * 1.87),
    along: size * (0.16 + 0.12 * width),
    across: size * (0.12 + 0.08 * width),
    height: size * (0.1 + 0.13 * relief),
    seed: i + 71,
  };
});
const middle = [
  { x: 0.32, z: -0.12, yaw: 0.6, along: 0.2, across: 0.16, height: 0.34, seed: 9 },
  { x: -0.23, z: -0.44, yaw: 2.1, along: 0.15, across: 0.12, height: 0.17, seed: 23 },
];

function build(out, level) {
  for (const block of [...rim, ...middle]) stone(out, block, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
