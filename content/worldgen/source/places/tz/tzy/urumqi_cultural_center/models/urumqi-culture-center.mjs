import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72, metallic: 0.18 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.67, metallic: 0.24 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.42 },
};
const pale = rgb('d0d3ce');
const white = rgb('d9dbd3');
const gray = rgb('a4ada9');
const stone = rgb('a7ada4');
const deep = rgb('556b6c');
const glasses = ['617979', '607372', '6e8383', '576d70', '759093'].map(rgb);
const petals = [
  { angle: Math.PI / 6, inner: 74, outer: 201, half: 56, height: 31.7 },
  { angle: Math.PI / 2, inner: 76, outer: 199, half: 57, height: 34.8 },
  { angle: (5 * Math.PI) / 6, inner: 77, outer: 202, half: 56, height: 31.8 },
  { angle: (7 * Math.PI) / 6, inner: 74, outer: 202, half: 58, height: 35.0 },
  { angle: (3 * Math.PI) / 2, inner: 78, outer: 212, half: 65, height: 37.3 },
  { angle: (11 * Math.PI) / 6, inner: 73, outer: 196, half: 54, height: 32.7 },
];
function solid(out, slot, center, bands, sides, color, top = true) {
  lathe(
    out,
    slot,
    center,
    bands.map(([y, r]) => [y, r, r]),
    sides,
    color,
    { capTop: top },
  );
}
function petal(out, d, detail) {
  const sides = detail === 'master' ? 32 : detail === 'district' ? 18 : 8;
  const c = Math.cos(d.angle),
    s = Math.sin(d.angle);
  const point = ([x, y, z]) => [x * c + z * s, y, -x * s + z * c];
  const ring = (level, index) => {
    const a = (2 * Math.PI * index) / sides;
    const fore = (1 - Math.cos(a)) * 0.5;
    const x = Math.sin(a) * d.half * (0.79 + fore * 0.26);
    const z = d.inner + (d.outer - d.inner) * fore;
    const roofY = d.height * (0.67 + fore * 0.33);
    const [expand, y] = [
      [0.66, 0],
      [0.74, 1.4],
      [0.78, 2.8],
      [0.91, roofY * 0.5],
      [1, roofY * 0.74],
      [1.02, roofY * 0.77],
      [0.96, roofY * 0.89],
      [0.65, roofY * 0.96],
      [0.25, roofY],
    ][level];
    const longCenter = (d.inner + d.outer) * 0.5;
    return point([x * expand, y, longCenter + (z - longCenter) * expand]);
  };
  const strips =
    detail === 'skyline'
      ? [
          [0, 2, 'concrete'],
          [2, 4, 'glass'],
          [4, 6, 'shell'],
          [6, 8, 'shell'],
        ]
      : [
          [0, 1, 'concrete'],
          [1, 2, 'wall'],
          [2, 3, 'glass'],
          [3, 4, 'glass'],
          [4, 5, 'trim'],
          [5, 6, 'shell'],
          [6, 7, 'shell'],
          [7, 8, 'shell'],
        ];
  for (const [lo, hi, slot] of strips)
    for (let i = 0; i < sides; i++) {
      const a = ring(lo, i),
        b = ring(lo, i + 1),
        c = ring(hi, i + 1),
        d = ring(hi, i);
      const color =
        slot === 'glass'
          ? glasses[i % glasses.length]
          : slot === 'concrete'
            ? stone
            : slot === 'trim'
              ? gray
              : slot === 'shell'
                ? white
                : pale;
      tri(out, slot, b, a, d, color);
      tri(out, slot, b, d, c, color);
      if (slot === 'glass' && detail === 'master') beam(out, 'trim', a, d, 0.32, 0.25, gray);
    }
  const center = point([0, d.height, (d.inner + d.outer) * 0.5]);
  for (let i = 0; i < sides; i++) tri(out, 'shell', center, ring(8, i + 1), ring(8, i), pale);
  if (detail === 'master') {
    for (let i = 0; i < sides; i += 2) beam(out, 'trim', ring(5, i), ring(7, i), 0.13, 0.13, gray);
  }
}
function tower(out, detail) {
  const n = detail === 'master' ? 36 : detail === 'district' ? 18 : 9;
  const body = [
    [4, 9.8],
    [11, 7.65],
    [22, 7.14],
    [34, 8.9],
    [46, 12.0],
    [58.2, 16.4],
    [67.0, 19.0],
    [73.5, 18.2],
    [76.2, 15.0],
    [77.7, 12.2],
  ];
  solid(
    out,
    'concrete',
    [0, 0],
    [
      [0, 12],
      [0.48, 12],
      [0.9, 10.5],
    ],
    n,
    stone,
  );
  solid(out, 'glass', [0, 0], body, n, deep);
  const tally = detail === 'master' ? 18 : 8;
  for (let i = 0; i < tally; i++) {
    const a = (i * 2 * Math.PI) / tally;
    const coord = ([y, r]) => [(r + 0.16) * Math.cos(a), y, (r + 0.16) * Math.sin(a)];
    if (detail === 'master')
      for (let j = 0; j < body.length - 2; j++)
        beam(out, 'trim', coord(body[j]), coord(body[j + 1]), 0.13, 0.14, gray);
    const point = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
    if (i < tally / 2) beam(out, 'glass', point(8.45, 0.67), point(9.16, 8.6), 1.25, 1.22, deep);
  }
}
function build(out, detail) {
  for (const shape of petals) petal(out, shape, detail);
  tower(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
