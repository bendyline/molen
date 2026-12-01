import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../kiva-plan.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96, doubleSided: true },
  top: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.99, doubleSided: true },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 1, doubleSided: true },
};
const stone = ['bda585', 'a89179', 'b4a28b', 'b9a486', 'ae9b87'].map(rgb);
const wear = rgb('ccba9f');
const soil = rgb('cbbb9c');
const floorY = -1.17;
const rimInner = 7.26;
const wrap = (angle) => (angle < 0 ? angle + 2 * Math.PI : angle);
const meshRing = plan.outline
  .slice()
  .sort((a, b) => wrap(Math.atan2(a[1], a[0])) - wrap(Math.atan2(b[1], b[0])));
const mix = (a, b, t) => a + (b - a) * t;

function terrain(x, z) {
  const { origin, resolution, values } = plan.stock;
  const u = x - origin[0],
    v = z - origin[1];
  const i = Math.floor(u),
    j = Math.floor(v),
    k = j * resolution + i;
  return mix(
    mix(values[k], values[k + 1], u - i),
    mix(values[k + resolution], values[k + resolution + 1], u - i),
    v - j,
  );
}
function box(out, x, z, w, d, height, shade) {
  const ring = [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x + w / 2, z + d / 2],
    [x - w / 2, z + d / 2],
  ];
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = ring[i],
      [c, e] = ring[(i + 1) % ring.length];
    quad4(out, 'wall', [c, floorY, e], [a, floorY, b], [a, height, b], [c, height, e], shade);
  }
  quad4(out, 'top', ...[3, 2, 1, 0].map((i) => [ring[i][0], height, ring[i][1]]), wear);
}
function build(out, detail) {
  const subdivisions = [1, 2, 3, 4][detail];
  const outer = meshRing.flatMap((a, i) => {
    const b = meshRing[(i + 1) % meshRing.length];
    return Array.from({ length: subdivisions }, (_, j) => [
      mix(a[0], b[0], j / subdivisions),
      mix(a[1], b[1], j / subdivisions),
    ]);
  });
  const data = outer.map(([x, z]) => {
    const angle = Math.atan2(z, x),
      length = Math.hypot(x, z);
    const y =
      terrain(x, z) + 0.22 + 0.13 * Math.sin(angle * 2 + 0.8) + 0.08 * Math.sin(angle * 5.7 + 0.2);
    return {
      x: x * (1 + 0.045 / length),
      z: z * (1 + 0.045 / length),
      angle,
      y,
      insideX: rimInner * Math.cos(angle),
      insideZ: rimInner * Math.sin(angle),
    };
  });
  for (const [i, a] of data.entries()) {
    const b = data[(i + 1) % data.length];
    const shade = stone[Math.floor(i / subdivisions) % stone.length];
    const p = (edge, y) => [edge.x, y, edge.z];
    const q = (edge, y) => [edge.insideX, y, edge.insideZ];
    tri(out, 'soil', [0, floorY, 0], p(b, floorY), p(a, floorY), soil);
    quad4(out, 'wall', q(a, floorY), q(b, floorY), q(b, b.y), q(a, a.y), shade);
    quad4(out, 'top', p(b, b.y), p(a, a.y), q(a, a.y), q(b, b.y), wear);
    quad4(out, 'wall', p(b, floorY - 0.22), p(a, floorY - 0.22), p(a, a.y), p(b, b.y), shade);
    // Pale bench remnants follow the northern and western interior.
    if (detail >= 1 && Math.cos(a.angle + 2.3) > -0.48) {
      const bench = (edge, y) => [edge.insideX * 0.928, y, edge.insideZ * 0.928];
      const benchY = floorY + 0.29 + 0.055 * Math.sin(a.angle * 4);
      quad4(
        out,
        'wall',
        bench(a, floorY),
        bench(b, floorY),
        bench(b, benchY),
        bench(a, benchY),
        shade,
      );
      quad4(out, 'top', q(b, benchY), q(a, benchY), bench(a, benchY), bench(b, benchY), wear);
    }
  }
  for (const [x, z, w, d, h] of [
    [-2.42, -2.72, 0.73, 1.2, 0.3],
    [-2.64, -0.86, 0.74, 1.34, 0.25],
    [-2.53, 1.6, 0.67, 1.1, 0.27],
    [2.34, -2.55, 0.68, 1.17, 0.23],
    [2.63, -0.54, 0.75, 1.2, 0.21],
    [2.41, 1.82, 0.69, 1.16, 0.29],
    [-0.83, 2.99, 1.34, 0.48, 0.14],
    [0.94, 3.16, 0.63, 0.43, 0.15],
  ])
    box(out, x, z, w, d, floorY + h, stone[2]);
  if (detail >= 2) {
    const fragments = [
      [-4.6, -0.8],
      [-3.1, -4.9],
      [3.8, 3.8],
      [5.2, 0.9],
      [1.9, 5.2],
      [-3, 3.72],
    ];
    for (const [i, [x, z]] of fragments.entries())
      box(out, x, z, 0.22 + i * 0.017, 0.23 + i * 0.028, floorY + 0.14, stone[i % stone.length]);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
