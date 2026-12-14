/** Tapered clipped-corner office shaft with a folded, clear crystal crown. */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.46, metallic: 0.33 },
  shaft: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Deep blue office curtain wall',
    roughness: 0.42,
    metallic: 0.26,
  },
  crown: {
    slot: 'window',
    localRef: 'palette:#b8d9e6',
    name: 'Folded clear glazing at the architectural crown',
    baseColorFactor: [0.9, 0.96, 1, 0.83],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.28,
    metallic: 0.32,
  },
};
const blue = ['527485', '5c8396', '688c9c', '648498', '7394a2', '4c6e7e'].map(rgb);
const ice = ['aac1c8', '9ab4c8', 'c6d9d9', '7d9cac', 'bfd1d3', 'a6c3cf'].map(rgb);
const stone = rgb('b9bab0'),
  metal = rgb('c0c8c4'),
  shadow = rgb('3e5a68'),
  dark = rgb('798486');
const soffit = rgb('d4d1c2');

// Public exterior footprint controls in the corrected tower axes, in metres.
export const podium = [
  [30.55, -34.89],
  [30.61, 27.24],
  [23.39, 34.95],
  [-30.61, 34.78],
  [-30.52, -34.95],
];
export const eastAnnex = [
  [30.4, -15.15],
  [37.95, -15.8],
  [51.25, -5.09],
  [61.2, 8.94],
  [68.89, 22.83],
  [59.14, 26.94],
  [47.41, 27.7],
  [37.95, 25.27],
  [30.44, 20.58],
];
export const southAnnex = [
  [-19.54, 34.5],
  [16.05, 34.72],
  [17.76, 43.47],
  [21.58, 56.41],
  [19.01, 69.47],
  [12.45, 77.85],
  [4.03, 83.29],
  [-5.97, 83.92],
  [-15.55, 79.09],
  [-22.6, 71.87],
  [-25.09, 58.26],
  [-23.45, 46.4],
];
export const porte = [
  [-30.34, -16.55],
  [-30.35, 22.76],
  [-44.71, 25.67],
  [-56.18, 25.9],
  [-69.36, 21.58],
  [-63.19, 7.34],
  [-51, -9.55],
  [-40.97, -19.52],
];
export const gallery = [
  [46.4, 50.23],
  [48.52, 55.97],
  [39.05, 55.54],
  [29.88, 47.91],
  [29.78, 36.84],
  [35.8, 30.19],
  [48.47, 29.57],
  [55.12, 34.26],
  [57.75, 46.93],
  [49.08, 46.9],
  [48.57, 40.63],
  [41.64, 37.81],
  [38.17, 40.73],
  [37.08, 48.2],
  [41.2, 50.61],
];
const galleryLink = [
  [23.45, 34.9],
  [30.57, 27.3],
  [36.75, 31.9],
  [29.75, 40.1],
];
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
const pointAt = ([x, z], y) => [x, y, z];
function cap(out, slot, outline, y, color, upward) {
  const indices = earcut(outline.flat(), [], 2);
  for (let i = 0; i < indices.length; i += 3) {
    const vertices = indices.slice(i, i + 3).map((j) => pointAt(outline[j], y));
    if (normalFor(...vertices)[1] > 0 !== upward) vertices.reverse();
    tri(out, slot, ...vertices, color);
  }
}
function walls(out, slot, outline, low, high, color) {
  const signedArea = outline.reduce((sum, [x, z], i) => {
    const [u, v] = outline[(i + 1) % outline.length];
    return sum + x * v - z * u;
  }, 0);
  const ring = signedArea < 0 ? outline.toReversed() : outline;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    quad(out, slot, pointAt(a, low), pointAt(a, high), pointAt(b, high), pointAt(b, low), color);
  }
}
function slab(out, slot, outline, low, high, color, below) {
  walls(out, slot, outline, low, high, color);
  cap(out, slot, outline, high, color, true);
  if (below) cap(out, slot, outline, low, below, false);
}
function lerp(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function octagon(w, clip, y) {
  return [
    [-w + clip, y, w],
    [w - clip, y, w],
    [w, y, w - clip],
    [w, y, -w + clip],
    [w - clip, y, -w],
    [-w + clip, y, -w],
    [-w, y, -w + clip],
    [-w, y, w - clip],
  ];
}
function profile(y) {
  return octagon(28.55 - (3.02 * (y - 15.6)) / 390, 3.6 + (1.9 * (y - 15.6)) / 390, y);
}
function shell(out, detail) {
  const rows = [6, 19, 35, 48][detail];
  for (let floor = 0; floor < rows; floor++) {
    const lo = profile(15.6 + (390 * floor) / rows),
      hi = profile(15.6 + (390 * (floor + 1)) / rows);
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      const count = j % 2 === 0 ? [1, 3, 6, 9][detail] : 1;
      for (let i = 0; i < count; i++) {
        const a = lerp(lo[j], lo[k], i / count),
          b = lerp(lo[j], lo[k], (i + 1) / count);
        const c = lerp(hi[j], hi[k], (i + 1) / count),
          d = lerp(hi[j], hi[k], i / count);
        const accent = (j * 2 + i + (floor % 6 === 4 ? 1 : 0)) % 6;
        quad(out, 'shaft', a, b, c, d, blue[accent]);
      }
    }
  }
  const low = profile(16.4),
    high = profile(405.6);
  for (let j = 0; j < 8; j++) {
    const next = (j + 1) % 8;
    const n = j % 2 === 0 ? [3, 7, 14, 22][detail] : [1, 2, 3, 5][detail];
    for (let k = 0; k < n; k++) {
      const a = lerp(low[j], low[next], k / n),
        b = lerp(high[j], high[next], k / n);
      const drift = normalFor(low[j], low[next], high[next]);
      beam(
        out,
        'trim',
        a.map((v, i) => v + drift[i] * 0.19),
        b.map((v, i) => v + drift[i] * 0.19),
        k % 4 === 0 ? 0.32 : 0.18,
        0.24,
        k % 4 === 0 ? metal : dark,
      );
    }
  }
  for (const y of [18.2, 192.5, 207.0, 367.4, 399.8, 404.45]) {
    const points = profile(y);
    for (let j = 0; j < 8; j++) {
      if (detail === 0 && y !== 404.45) continue;
      beam(out, 'trim', points[j], points[(j + 1) % 8], 0.35, y > 399 ? 1.2 : 0.45, dark);
    }
  }
}
function crystal(out, detail) {
  const ribs = [0, 1, 2, 3][detail];
  const shapes = [
    [25.53, 5.5, 405.6],
    [25.25, 5.7, 416.2],
    [24.94, 5.45, 432.7],
    [23.22, 7.21, 447.3],
    [21.2, 8.61, 453.6],
  ].map(([w, c, y]) => octagon(w, c, y));
  for (let tier = 0; tier < shapes.length - 1; tier++) {
    const lower = shapes[tier],
      higher = shapes[tier + 1];
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      const a = lower[j],
        b = lower[k],
        c = higher[k],
        d = higher[j];
      const n = normalFor(a, b, c);
      const middle = lerp(lerp(a, b, 0.5), lerp(d, c, 0.5), 0.5).map(
        (v, i) => v + n[i] * (j % 2 ? 0.75 : 1.88),
      );
      tri(out, 'crown', a, b, middle, ice[(j + tier) % 6]);
      tri(out, 'crown', b, c, middle, ice[(j + tier + 2) % 6]);
      tri(out, 'crown', c, d, middle, ice[(j + tier + 4) % 6]);
      tri(out, 'crown', d, a, middle, ice[(j + 2 * tier + 1) % 6]);
      if (detail || j % 2 === 0) {
        const end = d[1] === 453.6 ? [d[0], 453.46, d[2]] : d;
        beam(out, 'trim', a, end, 0.28, 0.32, metal);
      }
      if (detail && j % 2 === 0) {
        beam(out, 'trim', a, middle, 0.34, 0.23, metal);
        beam(out, 'trim', middle, c, 0.31, 0.21, metal);
      }
      for (let i = 0; i < ribs; i++) {
        const t = (i + 1) / (ribs + 1);
        const p = lerp(a, d, t),
          q = lerp(b, c, t);
        beam(out, 'trim', p, q, 0.13, 0.21, metal);
      }
    }
  }
  const top = shapes.at(-1);
  for (let j = 0; j < 8; j++)
    tri(out, 'crown', [0, 453.6, 0], top[j], top[(j + 1) % 8], ice[(j + 2) % 6]);
  box(out, 'wall', [-12.1, 405.53, -12.1], [12.1, 441.9, 12.1], dark);
}
function doorway(out, a, b, y, height, count) {
  quad(
    out,
    'shaft',
    pointAt(a, y),
    pointAt(a, y + height),
    pointAt(b, y + height),
    pointAt(b, y),
    shadow,
  );
  beam(out, 'trim', pointAt(a, y + height), pointAt(b, y + height), 0.17, 0.2, metal);
  for (let bay = 0; bay <= count; bay++) {
    const p = lerp(a, b, bay / count);
    beam(out, 'trim', pointAt(p, y), pointAt(p, y + height), 0.15, 0.16, metal);
  }
}
function pavilion(out, outline, top, detail) {
  walls(out, 'wall', outline, -2.8, 0.2, stone);
  slab(out, 'shaft', outline, 0.2, top, blue[2]);
  if (!detail) return;
  const center = outline.reduce(
    ([ax, az], [x, z]) => [ax + x / outline.length, az + z / outline.length],
    [0, 0],
  );
  const outerBand = outline.map((p) => lerp(center, p, 1.011));
  for (const y of detail === 1 ? [8.2, top - 0.5] : [4.1, 8.2, 12.3, top - 0.5])
    walls(out, 'trim', outerBand, y - 0.12, y + 0.12, metal);
  if (detail === 1) return;
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    const panels = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail > 1 ? 2.5 : 5));
    for (let j = 0; j < panels; j++) {
      const p = lerp(a, b, j / panels);
      beam(out, 'trim', pointAt(p, 0.25), pointAt(p, top - 0.1), 0.22, 0.17, metal);
    }
  }
}
function canopy(out, outline, y, posts, low, detail, glass = false) {
  const slot = glass ? 'crown' : 'trim';
  slab(
    out,
    slot,
    outline,
    y,
    y + (glass ? 0.27 : 1.02),
    glass ? ice[1] : metal,
    glass ? ice[0] : soffit,
  );
  if (!detail) return;
  beamPath(
    out,
    'trim',
    outline.map((p) => pointAt(p, y)),
    0.26,
    0.31,
    metal,
    true,
  );
  for (const [x, z] of posts)
    beam(
      out,
      'trim',
      [x, low, z],
      [x + 0.16, y, z],
      glass ? 0.34 : 0.78,
      glass ? 0.34 : 0.65,
      metal,
    );
}
function lobby(out, detail) {
  walls(out, 'wall', podium, -2.8, 0.22, stone);
  slab(out, 'shaft', podium, 0.22, 15.25, blue[1]);
  slab(out, 'trim', podium, 14.95, 15.65, metal);
  pavilion(out, eastAnnex, 15.1, detail);
  pavilion(out, southAnnex, 22.4, detail);
  canopy(
    out,
    porte,
    10.35,
    [
      [-59, 17],
      [-56, 4],
      [-47, -8],
      [-42, 20],
    ],
    -0.1,
    detail,
  );
  canopy(
    out,
    gallery,
    6.6,
    [
      [32, 41],
      [35, 50],
      [46, 53],
      [53, 43],
      [47, 33],
      [40, 32],
    ],
    -0.12,
    detail,
    true,
  );
  slab(out, 'crown', galleryLink, 6.54, 6.81, ice[1], ice[0]);
  if (!detail) return;
  const westFloor = [
    [-30.5, -13],
    [-30.5, 20],
    [-45.5, 22.4],
    [-55.9, 18.8],
    [-47.9, -10.9],
  ].reverse();
  slab(out, 'wall', westFloor, 2.2, 2.73, stone);
  if (detail === 1) return;
  doorway(out, [-30.61, 17.5], [-30.55, -12.75], 2.73, 5.25, 9);
  doorway(out, [30.74, 27.33], [23.47, 35.08], 0.24, 4.55, 3);
  doorway(out, [11.55, 78.59], [4.88, 82.91], 0.23, 3.8, 3);
  for (const [a, b] of [
    [podium[0], podium[1]],
    [podium[2], podium[3]],
    [podium[3], podium[4]],
  ]) {
    const bays = detail > 1 ? 17 : 11;
    for (let i = 0; i < bays; i++) {
      const p = lerp(a, b, i / bays);
      beam(out, 'trim', pointAt(p, 0.25), pointAt(p, 15.2), 0.22, 0.23, metal);
    }
  }
}
function tower(out, detail) {
  lobby(out, detail);
  shell(out, detail);
  crystal(out, detail);
}
export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
