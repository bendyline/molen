/** Original model of the Geffen Theater sphere and its glazed rooftop terrace. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.28 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.78 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Pale museum terrace glazing',
    roughness: 0.34,
    metallic: 0.18,
  },
};
const shell = rgb('cfccc1');
const pale = rgb('e0ddd2');
const seam = rgb('b5b4aa');
const shadow = rgb('747a75');
const metal = rgb('a5afab');
const glass = ['8ba4a4', '98aeb0', '93a9a8', '7d999d', 'a5b6b6'].map(rgb);

function face(out, slot, pts, shade) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    pts,
    normalFor(...pts),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    shade,
  );
}

function bowl(out, detail, n) {
  const points = [
    [7.21, 9.1],
    [9.02, 12.44],
    [11.4, 16.0],
    [15.5, 19.96],
    [20.1, 22.18],
    [24.35, 22.86],
    [27.76, 22.56],
    [29.58, 22.02],
  ];
  const selected = detail ? points : points.filter((_, i) => i !== 1 && i !== 4);
  const rings = selected.map(([y, r]) => radialRing(y, r, r, n));
  loft(out, 'concrete', rings, shell);
  const ledge = (y, r) => radialRing(y, r, r, n);
  loft(out, 'concrete', [ledge(28.82, 22.16), ledge(29.76, 22.19), ledge(30.03, 21.86)], pale);
  if (detail >= 2) {
    for (const index of [2, 3, 4, 5, 6]) {
      const [y, r] = points[index];
      loft(out, 'concrete', [ledge(y - 0.044, r + 0.06), ledge(y + 0.044, r + 0.07)], seam, {
        cap: false,
      });
    }
  }
}

function canopy(out, detail, n) {
  const radii = [
    [30.96, 21.63],
    [33.15, 19.85],
    [35.94, 15.74],
    [38.31, 9.26],
    [39.7, 2.13],
  ];
  const levels = radii.map(([y, r]) => radialRing(y, r, r, n));
  for (let j = 0; j < levels.length - 1; j++) {
    const a = levels[j],
      b = levels[j + 1];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const tint = glass[detail ? (i + j * 3) % glass.length : j % glass.length];
      face(out, 'glass', [a[i], a[k], b[k]], tint);
      face(out, 'glass', [a[i], b[k], b[i]], tint);
      if (detail >= 2 && i % 2 === 0) beam(out, 'frame', a[i], b[i], 0.14, 0.12, metal);
    }
  }
  const top = levels.at(-1);
  out.addConvexPolygon('glass', 'palette:#ffffff', top, [0, 1, 0], ([x, , z]) => [x, z], glass[1]);
  for (let i = 0; i < n; i += detail ? 2 : 3) {
    const [x, , z] = levels[0][i];
    beam(out, 'frame', [x * 1.016, 29.63, z * 1.016], [x, 30.96, z], 0.2, 0.23, metal);
  }
}

function links(out, detail) {
  for (const [offset, y, begin, end] of [
    [-5.45, 14.65, 16.5, 33.4],
    [5.3, 24.65, 20.0, 34.7],
  ]) {
    const w = 2.45;
    box(out, 'concrete', [offset - w, y - 0.67, begin], [offset + w, y, end], pale);
    box(out, 'roof', [offset - w, y + 3.33, begin], [offset + w, y + 3.54, end], metal);
    box(out, 'glass', [offset - w, y, begin], [offset - w + 0.09, y + 3.28, end], glass[2]);
    box(out, 'glass', [offset + w - 0.09, y, begin], [offset + w, y + 3.28, end], glass[3]);
    const n = detail ? 9 : 4;
    for (const x of [offset - w, offset + w])
      for (let j = 0; j < n; j++) {
        const z = begin + 1.3 + ((end - begin - 1.85) * j) / (n - 1);
        beam(out, 'frame', [x, y, z], [x, y + 3.42, z], 0.12, 0.16, metal);
      }
  }
}

function buildSphere(out, detail) {
  const n = [12, 22, 34, 44][detail];
  for (const x of [-7.8, 7.8]) {
    for (const z of [-4.52, 4.52]) {
      box(out, 'concrete', [x - 1.22, -0.47, z - 3.05], [x + 1.22, 7.32, z + 3.05], pale);
      box(out, 'frame', [x - 1.37, 7.07, z - 3.08], [x + 1.37, 7.43, z + 3.08], shadow);
    }
  }
  bowl(out, detail, n);
  canopy(out, detail, n);
  links(out, detail);
}

export const buildSkyline = (out) => buildSphere(out, 0);
export const buildDistrict = (out) => buildSphere(out, 1);
export const buildStreet = (out) => buildSphere(out, 2);
export const buildCloseup = (out) => buildSphere(out, 3);
