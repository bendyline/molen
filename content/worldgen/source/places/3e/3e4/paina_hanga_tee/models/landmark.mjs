import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.99 },
};

const { grades, ring } = site;
const colors = ['675f50', '756e60', '867c6a', '514f46', '6c6851', '7e7969'].map(rgb);
const tau = 2 * Math.PI;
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
  const bottom = sample(x, z) - 0.068;
  const n = [4, 5, 7, 9][level];
  const profile =
    level < 2
      ? [
          [0, 0.78],
          [0.48, 1],
          [1, 0.49],
        ]
      : [
          [0, 0.74],
          [0.26, 1],
          [0.76, 0.85],
          [1, 0.52],
        ];
  const color = colors[seed % colors.length];
  const [ux, uz] = [Math.cos(yaw), Math.sin(yaw)];
  const rings = profile.map(([elevation, radius], row) =>
    Array.from({ length: n }, (_, index) => {
      const a = (-tau * index) / n + seed * 1.67;
      const irregular = 1 + 0.18 * Math.sin(seed * 2.53 + index * 2.91 + row * 1.37);
      const v = radius * irregular * Math.cos(a) * along + elevation * along * 0.18;
      const u = radius * irregular * Math.sin(a) * across;
      return [
        x + v * ux - u * uz,
        bottom + (height + 0.068) * (elevation + 0.087 * Math.sin(seed * 1.41 + index * 2.88)),
        z + v * uz + u * ux,
      ];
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

const segments = ring.map(([x, z], i) => {
  const [nx, nz] = ring[(i + 1) % ring.length];
  return { x, z, dx: nx - x, dz: nz - z, length: Math.hypot(nx - x, nz - z) };
});
const circumference = segments.reduce((total, segment) => total + segment.length, 0);
const count = 37;
const rim = Array.from({ length: count }, (_, i) => {
  let distance = ((i + 0.19 + 0.27 * Math.sin(i * 5.713)) * circumference) / count;
  const edge = segments.find(({ length }) => {
    if (distance <= length) return true;
    distance -= length;
    return false;
  });
  const { x, z, dx, dz, length } = edge;
  const t = distance / length;
  const step = 0.1 * Math.sin(i * 4.188);
  const rhythm = 0.5 + 0.5 * Math.sin(i * 2.833 + 2.015);
  const buried = [4, 9, 18, 27, 28, 32].includes(i);
  return {
    x: x + dx * t - (step * dz) / length,
    z: z + dz * t + (step * dx) / length,
    yaw: Math.atan2(dz, dx) + 0.41 * Math.cos(i * 5.791),
    along: 0.26 + 0.3 * rhythm,
    across: 0.18 + 0.19 * rhythm,
    height: buried ? 0.045 + 0.05 * rhythm : 0.098 + 0.248 * rhythm,
    seed: i,
  };
});
// Two smaller interior stones (seen in ground photographs) at a generic spot: 0.8 m apart at the ring centre.
const interior = [
  { x: -0.4, z: 0, yaw: 0.23, along: 0.36, across: 0.25, height: 0.44, seed: 44 },
  { x: 0.4, z: 0, yaw: 0.48, along: 0.28, across: 0.25, height: 0.19, seed: 49 },
];

function build(out, level) {
  for (const block of rim) {
    if (level === 0 && block.height < 0.085) continue;
    stone(out, block, level);
  }
  for (const block of interior) stone(out, block, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
