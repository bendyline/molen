/** Polished periscope canopy on a conical stone throat with walkable plaza ramps. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87 },
  mirror: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Polished seamless stainless canopy',
    roughness: 0.18,
    metallic: 0.93,
  },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.4, roughness: 0.42 },
  solar: { slot: 'roof', graph: 'membrane', roughness: 0.69 },
  plant: {
    slot: 'trim',
    localRef: 'palette:#819457',
    name: 'Planting adjacent to entrance landing',
    roughness: 0.92,
  },
};
const stone = rgb('c7b9a0'),
  stoneEdge = rgb('b8ab91'),
  pave = rgb('d0c4ad'),
  shade = rgb('7c796b');
const silver = ['bcc5c2', 'a3b0b3', 'b7c1c2', 'aab6b5', 'c7cfcb'].map(rgb);
const panel = ['4e6167', '637578', '586b71'].map(rgb),
  top = rgb('bcc4bd'),
  leaf = rgb('879165');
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
function ellipse(rx, rz, y, t, dx = 0, dz = 0) {
  return [dx + rx * Math.cos(t), y, dz + rz * Math.sin(t)];
}
function canopy(out, detail) {
  const n = [20, 36, 52, 72][detail],
    m = [3, 5, 8, 11][detail];
  function profile(a, t) {
    const radius = 9.7 + 23.3 * Math.pow(t, 0.63);
    const rise = 1.2 + 10.1 * Math.pow(t, 0.84) + 1.17 * t * Math.cos(a - 0.63);
    return ellipse(radius, 0.88 * radius, rise, a, 2.3 * (1 - t), -3.4 * (1 - t));
  }
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    for (let j = 0; j < m; j++) {
      const x = j / m,
        y = (j + 1) / m;
      quad(
        out,
        'mirror',
        profile(a, x),
        profile(a, y),
        profile(b, y),
        profile(b, x),
        silver[(Math.floor((5 * i) / n) + Math.floor((3 * j) / m)) % 5],
      );
    }
    const lowA = profile(a, 1),
      lowB = profile(b, 1),
      highA = [lowA[0], lowA[1] + 0.38, lowA[2]],
      highB = [lowB[0], lowB[1] + 0.38, lowB[2]];
    quad(out, 'mirror', lowA, highA, highB, lowB, silver[4]);
    const crownA = ellipse(21.7, 17.8, 13.09 + 0.19 * Math.cos(a), a, 0.51, -1.04);
    const crownB = ellipse(21.7, 17.8, 13.09 + 0.19 * Math.cos(b), b, 0.51, -1.04);
    quad(out, 'mirror', highA, crownA, crownB, highB, top);
    tri(out, 'mirror', [0, 13.8, -0.45], crownB, crownA, silver[3]);
  }
  if (detail) {
    for (let i = 0; i < 2 + detail; i++) {
      const x = -8.6 + i * 4.16;
      for (let j = 0; j < 3 + detail; j++) {
        const z = -5.1 + j * 2.28;
        const p = [x, 13.86, z],
          q = [x + 3.64, 13.86, z],
          r = [x + 3.64, 13.87, z + 1.92],
          s = [x, 13.87, z + 1.92];
        quad(out, 'solar', p, s, r, q, panel[(i + j) % 3]);
      }
    }
  }
}
function plaza(out, detail) {
  const n = [20, 28, 42, 58][detail];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const outerA = ellipse(43.8, 38.4, 0.11, a, 1.1, -1.2),
      outerB = ellipse(43.8, 38.4, 0.11, b, 1.1, -1.2);
    const innerA = ellipse(15.9, 13.8, 0.1, a, 1.87, -2.7),
      innerB = ellipse(15.9, 13.8, 0.1, b, 1.87, -2.7);
    const fallA = ellipse(11.24, 9.5, -3.88, a, 2.3, -3.4),
      fallB = ellipse(11.24, 9.5, -3.88, b, 2.3, -3.4);
    const midA = ellipse(24.15, 23.1, 0.11, a, 1.1, -1.2);
    const midB = ellipse(24.15, 23.1, 0.11, b, 1.1, -1.2);
    quad(out, 'stone', outerA, midA, midB, outerB, i % 5 === 0 ? stone : pave);
    const entry = a < 1.98 && b > 1.22;
    if (!entry) quad(out, 'stone', midA, innerA, innerB, midB, i % 5 === 0 ? stone : pave);
    if (!entry) quad(out, 'stone', innerA, fallA, fallB, innerB, stone);
    const ringA = ellipse(9.69, 8.5, 1.22, a, 2.3, -3.4),
      ringB = ellipse(9.69, 8.5, 1.22, b, 2.3, -3.4);
    quad(out, 'stone', fallA, ringA, ringB, fallB, stoneEdge);
    if (detail && i % 2 === 0 && Math.sin(a) < 0.13)
      beam(out, 'metal', innerA, innerB, 0.13, 0.09, shade);
  }
  const steps = [7, 11, 15, 20][detail];
  for (let i = 0; i < steps; i++) {
    const z = 22.8 - (16.5 * i) / steps;
    const d = 16.5 / steps;
    const y = 0.1 - (3.62 * i) / steps;
    box(out, 'stone', [-6.13, -4.08, z - d], [6, y, z], pave);
  }
  for (const x of [-6.13, 6])
    beam(out, 'metal', [x, 0.88, 22.8], [x, -2.73, 6.28], 0.14, 0.15, shade);
  if (detail) {
    for (const x of [-19.8, 17.4]) {
      box(out, 'stone', [x - 3.6, 0.1, -13.58], [x + 3.6, 0.57, -8.4], stoneEdge);
      box(out, 'plant', [x - 3.14, 0.55, -13.09], [x + 3.13, 0.74, -8.8], leaf);
      for (let i = 0; i < detail * 3; i++) {
        const y = x - 2.82 + (5.1 * i) / (detail * 3 - 1),
          z = -11.5 + (i % 2) * 1.33;
        box(out, 'plant', [y - 0.42, 0.69, z - 0.33], [y + 0.44, 1.13, z + 0.37], leaf);
      }
    }
  }
}
function station(out, detail) {
  plaza(out, detail);
  canopy(out, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
