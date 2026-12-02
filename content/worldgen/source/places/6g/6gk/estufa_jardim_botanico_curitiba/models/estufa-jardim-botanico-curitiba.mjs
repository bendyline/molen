import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, doubleSided: true },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.23,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.57],
    doubleSided: true,
  },
  leaf: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.84, doubleSided: true },
};
const pale = rgb('d1d9ce');
const pure = rgb('e0e0d4');
const shade = rgb('b1bbb1');
const grade = rgb('a7a79a');
const darker = rgb('8a998a');
const plant = ['5d795a', '557752', '77906a'].map(rgb);
const glass = ['8ab2af', '84aba9', '8fb8b3', '99b6ae'].map(rgb);
const roofs = [
  { x: -9.77, rx: 4.96, rz: 6.72, base: 7.77, top: 13.98 },
  { x: 0, rx: 5.12, rz: 7.34, base: 8.69, top: 17.23 },
  { x: 9.77, rx: 4.96, rz: 6.72, base: 7.77, top: 13.98 },
];
const profile = [
  [0, 1],
  [0.24, 1.005],
  [0.49, 0.87],
  [0.72, 0.66],
  [0.9, 0.39],
  [1, 0.11],
];

function quad4(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function dome(out, vol, detail) {
  const n = detail === 0 ? 8 : detail === 1 ? 18 : 30;
  const pt = (row, t, offset = 0) => {
    const [height, r] = profile[row];
    return [
      vol.x + Math.cos(t) * (vol.rx * r + offset),
      vol.base + (vol.top - vol.base) * height,
      Math.sin(t) * (vol.rz * r + offset),
    ];
  };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      b = ((i + 1) / n) * 2 * Math.PI;
    for (let j = 0; j < profile.length - 1; j++) {
      quad4(
        out,
        'glass',
        pt(j, a),
        pt(j + 1, a),
        pt(j + 1, b),
        pt(j, b),
        glass[(i + 2 * j) % glass.length],
      );
      const thin = (detail === 0 ? 0.11 : 0.082) / Math.max(0.87, vol.rx * profile[j][1]);
      quad4(
        out,
        'iron',
        pt(j, a - thin, 0.033),
        pt(j + 1, a - thin, 0.033),
        pt(j + 1, a + thin, 0.033),
        pt(j, a + thin, 0.033),
        pale,
      );
      if (detail > 0 && j % 2 === 0) {
        const d = pt(j, a, 0.044),
          e = pt(j, b, 0.044);
        quad4(out, 'iron', d, [d[0], d[1] + 0.056, d[2]], [e[0], e[1] + 0.056, e[2]], e, shade);
      }
    }
    const cap = profile.length - 1;
    tri(out, 'roof', [vol.x, vol.top + 0.025, 0], pt(cap, b), pt(cap, a), pale);
  }
  const end = vol.x === 0 ? 18 : vol.top + 0.59;
  abox(out, 'iron', [vol.x - 0.13, vol.top - 0.05, -0.13], [vol.x + 0.13, end, 0.13], pure);
}

function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  box('base', -15.44, 0, -7.68, 15.44, 0.55, 7.68, grade);
  box('base', -5.27, 0, 7.46, 5.27, 0.23, 11, grade);
  box('base', -4.98, 0.2, 7.42, 4.98, 0.42, 9.82, pale);
  box('base', -4.7, 0.39, 7.41, 4.7, 0.56, 8.72, pale);
  box('iron', -15, 0.56, -7.38, 15, 0.98, 7.38, pure);
  box('roof', -15.11, 6.87, -7.47, 15.11, 7.19, 7.47, shade);
  for (const vol of roofs) {
    if (vol.x === 0) box('glass', -4.9, 6.92, -7.27, 4.9, 8.72, 7.27, glass[0]);
    else {
      box('glass', vol.x - vol.rx + 0.13, 6.91, -6.57, vol.x + vol.rx - 0.13, 7.83, 6.57, glass[2]);
    }
    dome(out, vol, detail);
  }
  const frameRuns = [
    { a: [-15, 7.45], b: [15, 7.45], count: detail === 0 ? 7 : detail === 1 ? 10 : 15 },
    { a: [15, 7.45], b: [15, -7.45], count: detail === 0 ? 4 : detail === 1 ? 7 : 10 },
    { a: [15, -7.45], b: [-15, -7.45], count: detail === 0 ? 7 : detail === 1 ? 10 : 15 },
    { a: [-15, -7.45], b: [-15, 7.45], count: detail === 0 ? 4 : detail === 1 ? 7 : 10 },
  ];
  for (const { a, b, count } of frameRuns) {
    const pt = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
    for (let j = 0; j < count; j++) {
      const start = j / count,
        end = (j + 1) / count;
      const lo = pt(start, 0.91),
        hi = pt(end, 0.91),
        upper = pt(end, 6.91),
        lower = pt(start, 6.91);
      quad4(out, 'glass', lo, hi, upper, lower, glass[j % glass.length]);
      box('iron', lo[0] - 0.12, 0.53, lo[2] - 0.12, lo[0] + 0.12, 7.02, lo[2] + 0.12, pale);
      if (detail > 0) {
        const bottom = pt(start, 0.91),
          left = pt(start, 3.81),
          right = pt(end, 3.81);
        const top = pt((start + end) / 2, 6.56);
        const near = (from, to) => beam(out, 'iron', from, to, 0.076, 0.088, pure);
        near(left, top);
        near(top, right);
        near(left, right);
        if (detail > 1) near(bottom, left);
      }
    }
  }
  box('iron', -2.22, 0.55, 7.44, -2.03, 6.58, 7.9, pure);
  box('iron', 2.03, 0.55, 7.44, 2.22, 6.58, 7.9, pure);
  for (const [x, z, h] of [
    [-8.8, -2.9, 4.4],
    [-4.7, 2.7, 4.75],
    [0, -3.12, 5.5],
    [5.89, 2.58, 4.62],
    [9.19, -2.37, 4.2],
  ]) {
    if (detail === 0) continue;
    box('leaf', x - 0.12, 0.91, z - 0.12, x + 0.12, h, z + 0.12, darker);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const tip = [x + 1.7 * Math.cos(a), h - 0.36, z + 1.7 * Math.sin(a)];
      const near = [x + 0.62 * Math.cos(a + 0.47), h + 0.25, z + 0.62 * Math.sin(a + 0.47)];
      const far = [x + 0.62 * Math.cos(a - 0.47), h + 0.27, z + 0.62 * Math.sin(a - 0.47)];
      quad4(out, 'leaf', [x, h, z], near, tip, far, plant[i % 3]);
    }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
