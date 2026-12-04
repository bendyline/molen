/** Leaf-like folded plates around the 69-metre enclosed crossing. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.38, roughness: 0.43 },
  facet: {
    slot: 'window',
    localRef: 'palette:#86aeb7',
    name: 'Translucent geometric bridge panels',
    baseColorFactor: [0.95, 0.99, 1, 0.79],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.37,
    metallic: 0.19,
  },
};
const shell = ['b1c5c2', '9ebabb', '87aeb6', 'bfcac6', '9ac3c9', 'c5d1c8'].map(rgb);
const white = rgb('dae0d5');
const dark = rgb('646f6b');
const track = rgb('abb6ad');
const edge = rgb('b5bfb7');
const accent = rgb('8bc2c3');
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
function blend(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
const deckGrade = (z) => 1.05 * Math.cos((Math.PI * z) / 69);
function point(zi, theta) {
  const w = Math.pow(Math.max(0, Math.cos((Math.PI * zi) / 69)), 0.8);
  const width = 1.76 + 2.11 * w;
  const xx = width * Math.cos(theta) + 0.43 * Math.sin((2 * Math.PI * zi) / 69) * Math.sin(theta);
  const yy = deckGrade(zi) + 0.22 + (3.58 + 3.5 * w) * Math.pow(Math.sin(theta), 0.78);
  return [xx, yy, zi];
}
function canopy(out, detail) {
  const length = [12, 20, 32, 42][detail],
    section = [6, 8, 10, 12][detail];
  const angle = (j) => 0.04 + ((Math.PI - 0.08) * j) / section;
  const zFor = (i) => -34.5 + (69 * i) / length;
  for (let i = 0; i < length; i++) {
    const z = zFor(i),
      z2 = zFor(i + 1);
    for (let j = 0; j < section; j++) {
      const p = point(z, angle(j)),
        q = point(z, angle(j + 1));
      const r = point(z2, angle(j + 1)),
        s = point(z2, angle(j));
      if (detail >= 1 && (j === 0 || j === section - 1) && i % 3 === 0) continue;
      const middle = blend(blend(p, q, 0.5), blend(r, s, 0.5), 0.5);
      const n = normalFor(p, q, r);
      const apex = middle.map((v, k) => v + n[k] * [0.04, 0.07, 0.09, 0.12][detail]);
      tri(out, 'facet', p, q, apex, shell[(i + j) % 6]);
      tri(out, 'facet', q, r, apex, shell[(i * 2 + j + 2) % 6]);
      tri(out, 'facet', r, s, apex, shell[(i + j + 3) % 6]);
      tri(out, 'facet', s, p, apex, shell[(i + 2 * j + 4) % 6]);
      if (detail >= 1 && i % 2 === 0) beam(out, 'frame', p, q, 0.11, 0.14, white);
      if (detail >= 2 && (i + j) % 2 === 0) beam(out, 'frame', p, r, 0.1, 0.1, white);
      if (detail >= 2 && (j === 0 || j === section - 2))
        beam(out, 'frame', p, s, 0.11, 0.11, accent);
    }
  }
  for (const z of [-34.43, 34.43])
    for (let j = 0; j < section; j++)
      beam(out, 'frame', point(z, angle(j)), point(z, angle(j + 1)), 0.22, 0.24, white);
}
function bridge(out, detail) {
  const n = [6, 10, 15, 20][detail];
  for (let i = 0; i < n; i++) {
    const z = -34.5 + (69 * i) / n,
      z2 = -34.5 + (69 * (i + 1)) / n;
    const a = deckGrade(z),
      b = deckGrade(z2);
    quad(out, 'deck', [-1.67, a, z], [-1.67, b, z2], [1.67, b, z2], [1.67, a, z], track);
    quad(
      out,
      'frame',
      [1.67, a - 0.47, z],
      [1.67, a, z],
      [1.67, b, z2],
      [1.67, b - 0.47, z2],
      dark,
    );
    quad(
      out,
      'frame',
      [-1.67, a - 0.47, z],
      [-1.67, b - 0.47, z2],
      [-1.67, b, z2],
      [-1.67, a, z],
      dark,
    );
    quad(
      out,
      'deck',
      [-1.67, a - 0.47, z],
      [1.67, a - 0.47, z],
      [1.67, b - 0.47, z2],
      [-1.67, b - 0.47, z2],
      edge,
    );
    for (const sign of [-1, 1]) {
      const x = sign * 1.46;
      beam(out, 'frame', [x, a + 1.06, z], [x, b + 1.06, z2], 0.08, 0.1, white);
      if (detail) beam(out, 'frame', [x, a + 0.14, z], [x, a + 1.07, z], 0.075, 0.075, edge);
    }
  }
  for (const z of [-34.45, 34.45])
    box(out, 'deck', [-1.88, -0.58, z - 0.12], [1.88, 0.06, z + 0.12], edge);
  canopy(out, detail);
}
export const buildSkyline = (out) => bridge(out, 0);
export const buildDistrict = (out) => bridge(out, 1);
export const buildStreet = (out) => bridge(out, 2);
export const buildCloseup = (out) => bridge(out, 3);
