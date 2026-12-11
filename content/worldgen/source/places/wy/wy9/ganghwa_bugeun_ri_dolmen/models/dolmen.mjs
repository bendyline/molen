import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = { stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 } };
const capColor = rgb('b9b09c'),
  slabColor = rgb('aaa28e');
function tri(out, points, color, expected) {
  let n = normalFor(...points);
  if (n.reduce((sum, v, i) => sum + v * expected[i], 0) < 0) {
    points = [points[0], points[2], points[1]];
    n = normalFor(...points);
  }
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    points,
    n,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}
const tint = (color, k) => color.map((v) => Math.min(1, Math.max(0, v * k)));
const plan = [
  [-3.22, -0.98],
  [-2.94, -1.72],
  [-1.6, -2.12],
  [0.3, -2.2],
  [2.4, -1.9],
  [3.18, -1.1],
  [3.25, 0.35],
  [2.8, 1.55],
  [1.4, 2.1],
  [-0.4, 2.08],
  [-2.3, 1.55],
  [-3.15, 0.6],
];
function outline(detail) {
  const rows = [];
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i],
      b = plan[(i + 1) % plan.length];
    for (let j = 0; j < detail; j++) {
      const t = j / detail;
      rows.push(a.map((v, k) => v + (b[k] - v) * t));
    }
  }
  return rows;
}
const underside = (x, z) => 1.68 + 0.03 * x + 0.025 * z + 0.05 * Math.sin(x + z);
function cap(out, tier) {
  const ring = outline([1, 2, 3, 5][tier]),
    n = ring.length;
  const profiles = [0, 0.28, 0.7, 1],
    rings = profiles.map((f, j) =>
      ring.map(([x, z]) => {
        const wave = Math.sin(x * 2.7 + z * 1.3),
          edge = [0.9 + 0.045 * wave, 1, 0.985 + 0.035 * Math.sin(x * 3 - z), 0.93 + 0.03 * wave][
            j
          ],
          wear = tier ? Math.sin(x * 6.2 + z * 4.9 + j * 0.9) * 0.012 : 0,
          xx = x * (edge + wear),
          zz = z * (edge - wear * 0.6),
          low = underside(xx, zz),
          high = Math.min(
            2.6,
            2.47 + 0.045 * xx - 0.035 * zz + 0.055 * Math.sin(xx * 1.8 + zz * 0.7),
          ),
          phase = f + (j === 1 || j === 2 ? 0.12 * wave : 0);
        return [xx, low + (high - low) * phase, zz];
      }),
    );
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        p = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        e = [ring[i][0], 0.1, ring[i][1]],
        color = tint(capColor, 0.94 + 0.065 * Math.sin(i * 1.13 + j * 2.7));
      tri(out, [p[0], p[1], p[2]], color, e);
      tri(out, [p[0], p[2], p[3]], color, e);
    }
  // An irregular continuous crown, not a smooth ellipsoid or a stack of boxes.
  let previous = rings.at(-1);
  const divisions = [1, 2, 3, 5][tier];
  for (let row = 1; row <= divisions; row++) {
    const factor = 1 - row / (divisions + 1),
      current = ring.map(([x, z]) => {
        const xx = x * factor * 0.92,
          zz = z * factor * 0.92;
        return [
          xx,
          Math.min(2.6, 2.48 + 0.035 * xx - 0.025 * zz + 0.045 * Math.sin(xx * 2.4 + zz * 1.4)),
          zz,
        ];
      });
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        color = tint(capColor, 0.96 + 0.035 * Math.sin(ring[i][0] * 1.2 + ring[i][1] * 0.8));
      tri(out, [previous[i], previous[k], current[k]], color, [0, 1, 0]);
      tri(out, [previous[i], current[k], current[i]], color, [0, 1, 0]);
    }
    previous = current;
  }
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    tri(out, [previous[i], previous[k], [0, 2.48, 0]], capColor, [0, 1, 0]);
    tri(out, [rings[0][i], rings[0][k], [0, 1.68, 0]], tint(capColor, 0.94), [0, -1, 0]);
  }
}
function slab(out, sign, tier) {
  const levels = tier ? [0, 0.22, 0.58, 0.85, 1] : [0, 0.5, 1],
    sides = [
      [-1, -0.75],
      [-0.55, -1],
      [0.65, -0.92],
      [1, -0.4],
      [0.85, 0.78],
      [0.25, 1],
      [-0.85, 0.88],
    ],
    rings = levels.map((f, j) =>
      sides.map(([u, v], i) => {
        const x = sign * (1.4 - 0.36 * f) + u * (0.3 - 0.035 * f) + 0.025 * Math.sin(i * 2 + j),
          z = v * (1.16 - 0.12 * f) + sign * 0.08 + 0.025 * Math.sin(i + j * 1.7),
          bottom = -0.32,
          top = underside(x, z) + 0.035;
        return [x, bottom + (top - bottom) * f, z];
      }),
    );
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < sides.length; i++) {
      const k = (i + 1) % sides.length,
        p = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        e = [sides[i][0], 0, sides[i][1]],
        color = tint(slabColor, 0.95 + 0.07 * Math.sin(i * 1.9 + j * 0.7 + sign));
      tri(out, [p[0], p[1], p[2]], color, e);
      tri(out, [p[0], p[2], p[3]], color, e);
    }
  for (const [ring, normal] of [
    [rings[0], [0, -1, 0]],
    [rings.at(-1), [0, 1, 0]],
  ]) {
    const center = [0, 1, 2].map((k) => ring.reduce((v, p) => v + p[k], 0) / ring.length);
    for (let i = 0; i < ring.length; i++)
      tri(out, [ring[i], ring[(i + 1) % ring.length], center], slabColor, normal);
  }
}
function build(out, tier) {
  slab(out, -1, tier);
  slab(out, 1, tier);
  cap(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
