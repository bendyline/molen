/** Seven-storey concrete core inside a translucent, demountable media lattice. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam as drawBeam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box as drawBox,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const horizontalScale = [30.797 / 31.8, 31.299 / 31.8];
const heightScale = 31.57 / 28.8;
const posed = ([x, y, z]) => [x * horizontalScale[0], y * heightScale, z * horizontalScale[1]];
const box = (out, slot, low, high, tint) => drawBox(out, slot, posed(low), posed(high), tint);
const beam = (out, slot, a, b, width, height, tint) =>
  drawBeam(out, slot, posed(a), posed(b), width, height, tint);

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.55, metallic: 0.24 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.89, metallic: 0 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#566e71',
    name: 'smoky service glazing',
    roughness: 0.25,
    metallic: 0.16,
  },
  photovoltaic: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'blue-black photovoltaic panels',
    roughness: 0.38,
    metallic: 0.25,
  },
  veiling: {
    slot: 'window',
    localRef: 'palette:#bbc8c5',
    name: 'semi-transparent wire mesh fields',
    roughness: 0.61,
    metallic: 0.16,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.25],
    doubleSided: true,
  },
  dichroic: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dichroic entry glass',
    roughness: 0.25,
    metallic: 0.21,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.86],
    doubleSided: true,
  },
};
const slab = [0.36, 0.375, 0.361];
const steel = [0.32, 0.355, 0.36];
const shadow = [0.104, 0.128, 0.138];
const blueBlack = [0.014, 0.028, 0.058];
const dichroicTint = [
  [0.18, 0.52, 0.53],
  [0.29, 0.47, 0.73],
  [0.68, 0.72, 0.31],
  [0.46, 0.61, 0.23],
  [0.68, 0.4, 0.25],
  [0.3, 0.64, 0.66],
];
const shades = [
  [0.12, 0.164, 0.177],
  [0.154, 0.198, 0.209],
  [0.181, 0.218, 0.223],
];
const axis = [
  (x, y, d) => [x, y, d],
  (x, y, d) => [d, y, -x],
  (x, y, d) => [-x, y, -d],
  (x, y, d) => [-d, y, x],
];

function front(out, slot, map, x0, y0, x1, y1, d, tint) {
  const q = [map(x0, y0, d), map(x1, y0, d), map(x1, y1, d), map(x0, y1, d)].map(posed);
  quad(out, slot, q, normalFor(...q.slice(0, 3)), tint);
}

function core(out, detail) {
  box(out, 'base', [-15.9, -0.54, -15.9], [15.9, 0.18, 15.9], slab);
  box(out, 'glazing', [-12.45, 0.45, -12.45], [12.45, 26.85, 12.45], shadow);
  box(out, 'roof', [-12.55, 26.7, -12.55], [12.55, 27.24, 12.55], slab);
  box(out, 'concrete', [-8.5, 27.2, -6.1], [6.3, 28.4, 4.5], slab);
  box(out, 'concrete', [7.8, 27.19, -9.7], [11.4, 32.76 / heightScale, -6.1], slab);
  for (let floor = 0; floor < 7; floor++) {
    const y = 1.05 + floor * 3.64;
    box(out, 'concrete', [-13.04, y, -13.04], [13.04, y + 0.26, 13.04], slab);
    if (detail === 'skyline') continue;
    for (const place of axis) {
      for (let index = 0; index < 8; index++) {
        const x = -12.2 + index * 3.05;
        const tint = shades[(floor + index) % 3];
        front(out, 'glazing', place, x, y + 0.34, x + 2.88, y + 3.51, 12.49, tint);
      }
    }
  }
  if (detail === 'skyline') return;
  for (const [x0, z0] of [
    [-9, -9],
    [-4.2, -9],
    [0.6, -9],
    [5.4, -9],
  ]) {
    box(out, 'photovoltaic', [x0, 27.34, z0], [x0 + 4.2, 27.51, z0 + 3.2], blueBlack);
  }
  for (const [side, map] of axis.entries()) {
    const bays = [-13.65, -9.72, -5.8, -1.89, 2.03, 5.94, 9.86, 13.78];
    for (let i = 1; i < bays.length; i++) {
      const left = bays[i - 1],
        right = bays[i] - 0.065;
      const entrance = i === 6 && (side === 0 || side === 3);
      const tint = dichroicTint[(i + side * 2) % dichroicTint.length];
      front(
        out,
        entrance ? 'glazing' : 'dichroic',
        map,
        left,
        0.18,
        right,
        3.92,
        13.82,
        entrance ? shades[0] : tint,
      );
      if (!entrance) continue;
      const mid = (left + right) * 0.5;
      for (const x of [left + 0.22, mid, right - 0.22])
        beam(out, 'frame', map(x, 0.18, 13.9), map(x, 2.52, 13.9), 0.09, 0.081, steel);
      beam(
        out,
        'frame',
        map(left + 0.19, 2.53, 13.9),
        map(right - 0.19, 2.53, 13.9),
        0.1,
        0.08,
        steel,
      );
    }
  }
  box(out, 'frame', [-8.1, 4.06, 13.2], [8.08, 4.27, 14.0], steel);
}

function southPhotovoltaics(out, detail) {
  const map = axis[0];
  if (detail === 'skyline') {
    front(out, 'photovoltaic', map, -14.9, 24.94, 14.9, 28.22, 15.24, blueBlack);
    return;
  }
  const bays = detail === 'master' ? 15 : 10;
  for (let row = 0; row < 3; row++) {
    const y = 24.88 + row * 1.14;
    for (let i = 0; i < bays; i++) {
      const x = -14.9 + (i * 29.8) / bays;
      const tint = (i + row) % 3 === 1 ? [0.021, 0.041, 0.074] : blueBlack;
      front(out, 'photovoltaic', map, x, y, x + 29.8 / bays - 0.12, y + 1.02, 15.24, tint);
    }
  }
}

function cage(out, detail) {
  for (const [side, map] of axis.entries()) {
    const posts = detail === 'master' ? 9 : detail === 'district' ? 6 : 4;
    for (let k = 0; k < posts; k++) {
      const x = -15.08 + (k * 30.16) / (posts - 1);
      beam(out, 'frame', map(x, 0.46, 15.07), map(x, 28.8, 15.07), 0.18, 0.22, steel);
    }
    for (const y of [4.24, 7.94, 11.57, 15.17, 18.81, 22.47, 26.11, 28.67]) {
      beam(out, 'frame', map(-15.11, y, 15.1), map(15.11, y, 15.1), 0.13, 0.2, steel);
    }
    if (detail === 'skyline') {
      front(out, 'veiling', map, -15.01, 4.47, 15.01, 28.65, 15.13, shades[2]);
      continue;
    }
    const bay = detail === 'master' ? 8 : 5;
    for (let j = 0; j < bay; j++) {
      const x = -15.0 + (j * 30) / bay;
      if (side === 0 && (j === 1 || j === 2)) {
        front(out, 'veiling', map, x, 12.12, x + 30 / bay - 0.07, 28.6, 15.14, shades[1]);
      } else {
        front(
          out,
          'veiling',
          map,
          x,
          4.34,
          x + 30 / bay - 0.07,
          28.6,
          15.14,
          shades[(side + j) % 3],
        );
      }
      if (detail !== 'master') continue;
      const wires = 7;
      for (let i = 1; i < wires; i++) {
        const u = x + (i * (30 / bay)) / wires;
        const start = side === 0 && (j === 1 || j === 2) ? 12.12 : 4.34;
        front(out, 'frame', map, u, start, u + 0.023, 28.64, 15.17, shades[2]);
      }
    }
  }
}

function externalStairs(out, detail) {
  const decks = [
    { x: -12.45, stop: -5.45, z: 13.66, y: 4.48 },
    { x: -5.35, stop: 1.7, z: 13.66, y: 8.05 },
    { x: -12.1, stop: -5.2, z: 13.66, y: 11.66 },
  ];
  const lift = 3.5;
  for (const { x, stop, z, y } of decks) {
    beam(out, 'concrete', [x, y, z], [stop, y + lift, z], 1.61, 0.29, slab);
    if (detail === 'skyline') continue;
    const count = detail === 'master' ? 14 : 6;
    for (let j = 0; j < count; j++) {
      const x0 = x + ((stop - x) * j) / count;
      const width = (stop - x) / count;
      const top = y + (lift * (j + 1)) / count + 0.09;
      box(out, 'frame', [x0, top - 0.25, z - 0.75], [x0 + width + 0.015, top, z + 0.75], slab);
    }
    beam(
      out,
      'frame',
      [x, y + 0.98, z + 0.78],
      [stop, y + lift + 0.98, z + 0.78],
      0.08,
      0.11,
      steel,
    );
  }
  for (const y of [4.48, 8.04, 11.68, 15.18])
    box(out, 'concrete', [-5.45, y - 0.18, 12.27], [2.03, y, 14.73], slab);
}

function hypercube(out, detail) {
  core(out, detail);
  cage(out, detail);
  southPhotovoltaics(out, detail);
  externalStairs(out, detail);
}
export const buildModel = (out) => hypercube(out, 'master');
export const buildDistrict = (out) => hypercube(out, 'district');
export const buildSkyline = (out) => hypercube(out, 'skyline');
