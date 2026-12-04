import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.87 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73 },
  glass: {
    slot: 'window',
    localRef: 'palette:#779799',
    name: 'Blue-green glazing',
    roughness: 0.43,
  },
};
const stone = rgb('b3a990'),
  cream = rgb('c9c4ae'),
  frame = rgb('a6b0a3'),
  iron = rgb('788e84'),
  sheet = rgb('8e9b91'),
  glass = rgb('6f8e90'),
  pale = rgb('b9c5b7');
function B(out, slot, x, z, y, w, d, h, c) {
  box(out, slot, [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], c);
}
function Q(out, slot, points, c) {
  quad(out, slot, points, normalFor(...points), c);
}
function arch(n, z, eave = 10.25) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / n;
    return [12.4 * Math.cos(a), eave + (19.9 - eave) * Math.sin(a), z];
  });
}
function hall(out, center, detail) {
  const half = 24.65;
  const z0 = center - half,
    z1 = center + half;
  const segments = [6, 10, 14, 18][detail];
  const front = arch(segments, z1),
    rear = arch(segments, z0);
  for (let i = 0; i < segments; i++) {
    Q(out, 'roof', [front[i], rear[i], rear[i + 1], front[i + 1]], i % 4 === 0 ? frame : sheet);
    const inner = ([x, y, z]) => [x, y - 0.19, z];
    Q(out, 'roof', [front[i + 1], rear[i + 1], rear[i], front[i]].map(inner), iron);
  }
  if (!detail) {
    for (const x of [-12.29, 12.29]) B(out, 'glass', x, center, 1.27, 0.15, half * 2, 8.91, glass);
    for (const [z, points] of [
      [z0, rear],
      [z1, front],
    ]) {
      B(out, 'glass', 0, z, 1.22, 24.3, 0.16, 8.9, glass);
      for (let i = 0; i < segments; i++) {
        const a = points[i],
          b = points[i + 1];
        const strip = [[a[0], 9.98, z], [b[0], 9.98, z], b, a];
        Q(out, 'glass', z > center ? strip.reverse() : strip, glass);
      }
      for (const x of [-9.9, 0, 9.9])
        beam(out, 'iron', [x, 1.03, z], [x, 10.15, z], 0.24, 0.24, pale);
    }
    return;
  }
  const bays = [5, 6, 10, 12][detail];
  for (let i = 0; i <= bays; i++) {
    const z = z0 + (i * (z1 - z0)) / bays;
    if (detail || i === 0 || i === bays) {
      beamPath(out, 'iron', arch(segments, z), 0.18, 0.15, frame);
      if (detail > 1) beamPath(out, 'iron', arch(segments, z, 10.06), 0.11, 0.1, pale);
    }
    for (const x of [-12.29, 12.29]) {
      beam(out, 'iron', [x, 1.01, z], [x, 10.36, z], 0.3, 0.32, cream);
      if (i < bays) {
        const end = z + (z1 - z0) / bays;
        B(out, 'glass', x, (z + end) / 2, 1.27, 0.15, end - z - 0.18, 8.87, glass);
      }
    }
  }
  for (const x of [-12.29, 12.29])
    for (const y of [1.39, 5.62, 10.13])
      beam(out, 'iron', [x, y, z0], [x, y, z1], 0.21, 0.28, frame);
  for (const [z, points] of [
    [z0, rear],
    [z1, front],
  ]) {
    for (let i = 0; i < segments; i++) {
      const a = points[i],
        b = points[i + 1];
      const strip = [[a[0], 9.98, z], [b[0], 9.98, z], b, a];
      Q(out, 'glass', z > center ? strip.reverse() : strip, glass);
      if (detail) beam(out, 'iron', [a[0], 10.02, z], a, 0.09, 0.15, frame);
    }
    for (const x of [-9.92, -6.69, -3.36, 0, 3.36, 6.69, 9.92]) {
      beam(out, 'iron', [x, 1.02, z], [x, 10.12, z], 0.2, 0.24, cream);
      B(out, 'glass', x, z, 1.22, 3.11, 0.16, 8.5, glass);
    }
    beam(out, 'iron', [-12.3, 10.13, z], [12.3, 10.13, z], 0.27, 0.31, pale);
    beam(out, 'iron', [-12.3, 5.62, z], [12.3, 5.62, z], 0.16, 0.25, frame);
  }
}
function build(out, detail) {
  B(out, 'base', 0, 0, -0.31, 25, 100, 1.38, stone);
  hall(out, -25.09, detail);
  hall(out, 25.09, detail);
  for (const sign of [-1, 1]) {
    B(out, 'iron', 0, sign * 48.75, 8.9, 8.72, 1.21, 0.64, cream);
    B(out, 'base', 0, sign * 50.98, -0.09, 10.23, 2.41, 0.85, stone);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
