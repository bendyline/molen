import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Folded glass towers and rhomboid-panel conference pods along Nanjing's riverfront. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaza: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  shell: { slot: 'wall', graph: 'concrete_panel', roughness: 0.81, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.91, metallic: 0 },
  fin: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.5, metallic: 0.23 },
  glass: {
    slot: 'window',
    localRef: 'palette:#557989',
    name: 'blue-grey curtain glazing',
    roughness: 0.25,
    metallic: 0.18,
  },
  landscaping: {
    slot: 'foundation',
    localRef: 'palette:#748161',
    name: 'podium garden',
    roughness: 0.96,
    metallic: 0,
  },
};
const glass = [
  [0.26, 0.38, 0.45],
  [0.28, 0.41, 0.48],
  [0.31, 0.43, 0.49],
  [0.36, 0.48, 0.52],
  [0.29, 0.39, 0.45],
];
const white = [0.78, 0.79, 0.77];
const pale = [0.67, 0.68, 0.66];
const graph = [0.52, 0.54, 0.5];
const towers = [
  { x: -63, z: 0, height: 315, mirror: 1, w: 30, d: 29 },
  { x: 58, z: 0, height: 255, mirror: -1, w: 27.6, d: 25.5 },
];
const outline = [
  [-1, -0.56],
  [-1, 0.33],
  [-0.75, 0.83],
  [-0.29, 1],
  [0.44, 0.96],
  [0.86, 0.68],
  [1, 0.13],
  [0.81, -0.57],
  [0.41, -0.96],
  [-0.42, -1],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function mix(a, b, t) {
  return a.map((value, i) => value + (b[i] - value) * t);
}
function towerRing(tower, t) {
  const { x, z, height, mirror, w, d } = tower;
  const flare = 1.16 - 0.23 * Math.sin(t * Math.PI) - 0.26 * t;
  const drift = -mirror * (6.8 * Math.sin(t * 2.1) + 5.9 * t);
  const crestSlope = (u, v) => 3.2 * (1 - mirror * u) + 2.3 * (v + 1);
  const highest = Math.min(...outline.map(([u, v]) => crestSlope(u, v)));
  return outline.map(([u, v], i) => {
    const fall = Math.max(0, (t - 0.72) / 0.28) * (crestSlope(u, v) - highest);
    const wrinkle = (i === 2 || i === 6 ? 3.1 : 0) * Math.sin(t * Math.PI);
    return [
      x + drift + u * (w * flare + wrinkle),
      27 + (height - 27) * t - fall,
      z + v * (d * flare + wrinkle) + 4.4 * t * mirror,
    ];
  });
}
function tower(out, form, detail) {
  const steps = { master: 30, district: 12, skyline: 6 }[detail];
  const rings = Array.from({ length: steps + 1 }, (_, j) => towerRing(form, j / steps));
  for (let j = 1; j < rings.length; j++) {
    for (let i = 0; i < outline.length; i++) {
      const k = (i + 1) % outline.length;
      const a = rings[j - 1][i],
        b = rings[j - 1][k],
        c = rings[j][k],
        d = rings[j][i];
      const columns = detail === 'master' ? 8 : detail === 'district' ? 4 : 1;
      for (let n = 0; n < columns; n++) {
        const lower = n / columns,
          upper = (n + 1) / columns;
        const q = [mix(a, b, lower), mix(a, b, upper), mix(d, c, upper), mix(d, c, lower)];
        face(
          out,
          'glass',
          q,
          glass[(n * (detail === 'master' ? 3 : 2) + i + (j % 2)) % glass.length],
        );
      }
      if (![0, 2, 4, 6, 8].includes(i)) continue;
      const at = (h) => 0.26 + 0.23 * Math.sin(i * 0.63 + h * 4.3 * form.mirror);
      const u = at((j - 1) / steps),
        v = at(j / steps);
      const breadth = (i === 2 || i === 6 ? 0.36 : 0.19) * (1.3 - (j / steps) * 0.62);
      const n = normalFor(a, b, c).map((value) => value * 0.18);
      const offset = (point) => point.map((value, m) => value + n[m]);
      face(
        out,
        'fin',
        [
          offset(mix(a, b, u)),
          offset(mix(a, b, u + breadth)),
          offset(mix(d, c, v + breadth)),
          offset(mix(d, c, v)),
        ],
        j % 3 === 0 ? pale : white,
      );
    }
  }
  const top = rings.at(-1);
  const horizontal = top.map(([x, , z]) => [x, form.height - 14, z]);
  loft(out, 'roof', [horizontal, top], graph);
}
const pods = [
  { center: [-58, -6], rx: 43, rz: 44, top: 39, offset: [-7, 1] },
  { center: [55, -7], rx: 41, rz: 44, top: 35, offset: [6, 0] },
  { center: [-39, 118], rx: 46, rz: 89, top: 39, offset: [-15, 5] },
  { center: [37, 119], rx: 40, rz: 90, top: 34, offset: [15, 3] },
];

function pod(out, form, detail) {
  const {
    center: [x, z],
    rx,
    rz,
    top,
    offset: [dx, dz],
  } = form;
  const sides = { master: 28, district: 16, skyline: 10 }[detail];
  const lower = radialRing(0.62, rx * 0.69, rz * 0.73, sides, [x, z], 0.15);
  const floor = radialRing(14.0, rx * 0.88, rz * 0.87, sides, [x, z], 0.15);
  const shoulder = radialRing(23, rx, rz, sides, [x + dx * 0.35, z + dz * 0.35], 0.15);
  const crest = radialRing(top, rx * 0.82, rz * 0.71, sides, [x + dx, z + dz], 0.15);
  const cap = radialRing(top + 2.1, rx * 0.56, rz * 0.43, sides, [x + dx, z + dz], 0.15);
  loft(out, 'glass', [lower, floor], glass[0]);
  loft(out, 'shell', [floor, shoulder, crest, cap], white);
  const bands = detail === 'master' ? 6 : detail === 'district' ? 3 : 0;
  for (let j = 0; j < bands; j++) {
    const base = j < bands * 0.5 ? floor : shoulder,
      upper = j < bands * 0.5 ? shoulder : crest;
    const t = ((2 * j) / bands) % 1,
      radius = j < bands * 0.5 ? 0.78 : 0.61;
    for (let i = 0; i < sides; i++) {
      if ((i + 2 * j) % 7 === 0) continue;
      const k = (i + 1) % sides;
      const a = mix(base[i], base[k], 0.5),
        b = mix(upper[i], upper[k], 0.5);
      const m1 = mix(a, b, t + 0.02),
        m2 = mix(a, b, Math.min(t + 1.43 / bands, 0.99));
      const side1 = mix(
        mix(base[i], base[k], 0.17),
        mix(upper[i], upper[k], 0.17),
        t + 0.86 / bands,
      );
      const side2 = mix(
        mix(base[i], base[k], 0.83),
        mix(upper[i], upper[k], 0.83),
        t + 0.86 / bands,
      );
      const n = normalFor(base[i], base[k], upper[k]);
      face(
        out,
        'glass',
        [side1, m1, side2, m2].map((point) => point.map((value, k) => value + n[k] * radius)),
        glass[(i + j) % glass.length],
      );
    }
  }
}

function podium(out, detail) {
  const apron = [
    [-105, -62],
    [-104, 14],
    [-98, 135],
    [-86, 205],
    [76, 208],
    [86, 120],
    [95, 7],
    [98, -58],
  ];
  const slab = (y) => apron.map(([x, z]) => [x, y, z]);
  loft(out, 'plaza', [slab(0), slab(0.63)], graph);
  for (const volume of pods) pod(out, volume, detail);
  const level = (y) => [
    [-78, y, 23],
    [-78, y, 49],
    [76, y, 51],
    [76, y, 22],
  ];
  loft(out, 'shell', [level(19), level(29)], pale);
  box(out, 'shell', [-15, 21, -39], [12, 34, 27], pale);
  box(out, 'shell', [-12, 21, 48], [13, 33, 104], pale);
  if (detail === 'skyline') return;
  for (const x of [-73, 66]) {
    loft(
      out,
      'landscaping',
      [radialRing(0.62, 17, 15, 14, [x, 113]), radialRing(0.81, 17, 15, 14, [x, 113])],
      [0.34, 0.41, 0.28],
    );
  }
}

function build(out, detail) {
  podium(out, detail);
  for (const form of towers) tower(out, form, detail);
}
export const buildModel = outward((out) => build(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
