import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.91 },
  band: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.37 },
};
const light = rgb('c7aa91'),
  ochre = rgb('b79279'),
  pale = rgb('c6b49f');
const dark = rgb('515849'),
  glass = rgb('515e5c'),
  rail = rgb('7d7064');
const roof = rgb('a99b88'),
  base = rgb('9f9485');
const radius = 42.93,
  frontAngle = Math.PI / 2;

const p = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];

function shell(out, y0, y1, r0, r1, a, b, n, slot, color) {
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / n,
      v = a + ((b - a) * (i + 1)) / n;
    quad4(out, slot, p(v, r0, y0), p(u, r0, y0), p(u, r1, y1), p(v, r1, y1), color);
  }
}
function roofRing(out, y, inner, outer, n, color) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    quad4(out, 'roof', p(a, inner, y), p(b, inner, y), p(b, outer, y), p(a, outer, y), color);
  }
}
function disk(out, y, r, segments, color) {
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments,
      b = (2 * Math.PI * (i + 1)) / segments;
    tri(out, 'roof', [0, y, 0], p(b, r, y), p(a, r, y), color);
  }
}

function build(out, tier) {
  const n = tier === 2 ? 64 : tier === 1 ? 42 : 26;
  const half = 0.31;
  const tail = frontAngle + half,
    far = frontAngle - half + 2 * Math.PI;
  shell(out, 0, 0.55, 42.62, radius, 0, 2 * Math.PI, n, 'band', base);
  shell(out, 0.55, 10.62, radius, radius, tail, far, n, 'wall', ochre);
  const edges = [0.55, 4.21, 7.56, 10.62];
  if (tier)
    for (const y of edges.slice(1, 3)) {
      shell(out, y - 0.112, y + 0.112, radius + 0.05, radius + 0.05, tail, far, n, 'band', light);
    }
  shell(out, 10.62, 11.04, radius, radius, 0, 2 * Math.PI, n, 'band', pale);
  shell(out, 11.04, 14.8, radius, radius - 0.12, 0, 2 * Math.PI, n, 'wall', light);
  shell(out, 14.8, 15.25, radius - 0.12, radius - 0.1, 0, 2 * Math.PI, n, 'band', pale);
  shell(out, 15.25, 18.55, radius - 0.1, radius - 0.18, 0, 2 * Math.PI, n, 'wall', ochre);
  shell(out, 18.55, 19.08, radius - 0.18, 42.81, 0, 2 * Math.PI, n, 'band', pale);
  roofRing(out, 19.08, 18.5, 42.81, n, roof);

  shell(out, 19.04, 24.02, 18.5, 18.4, 0, 2 * Math.PI, n, 'glass', glass);
  shell(out, 24.02, 24.82, 18.45, 18.87, 0, 2 * Math.PI, n, 'band', pale);
  roofRing(out, 24.82, 11.57, 18.87, n, pale);
  shell(out, 20.7, 24.82, 11.57, 11.57, 2 * Math.PI, 0, n, 'steel', dark);
  disk(out, 20.62, 11.57, n, dark);
  if (tier) {
    const count = tier === 2 ? 43 : 24;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        d = ((2 * Math.PI) / count) * 0.2;
      shell(out, 19.08, 24.05, 18.57, 18.57, a - d, a + d, 1, 'steel', rail);
    }
  }
  const x = radius * Math.sin(half),
    z = radius * Math.cos(half);
  box(out, 'glass', [-x, 0.54, 34.95], [x, 10.66, 35.49], glass);
  box(out, 'roof', [-x, 10.36, 34.89], [x, 10.77, z], pale);
  box(out, 'band', [-x, 0, 34.9], [x, 0.55, z + 0.01], base);
  for (const s of [-1, 1]) {
    box(out, 'wall', [s * x - 0.25, 0.55, 34.96], [s * x + 0.25, 10.62, z], ochre);
    box(out, 'steel', [s * 8.11 - 0.43, 0.55, 39.52], [s * 8.11 + 0.43, 10.64, 40.38], rail);
  }
  if (tier) {
    const div = tier === 2 ? 17 : 11;
    for (let i = 0; i < div; i++) {
      const q = (i - (div - 1) / 2) * 1.42;
      box(out, 'steel', [q - 0.063, 0.56, 35.52], [q + 0.063, 10.55, 35.73], rail);
    }
    for (const y of [3.8, 7.68])
      box(out, 'steel', [-x, y - 0.043, 35.49], [x, y + 0.043, 35.73], rail);
  }
  if (tier === 2) {
    for (const a of [0.2, 0.77, 2.25, 2.81, 3.51, 4.1, 4.67, 5.27, 5.88]) {
      shell(
        out,
        13.01,
        16.95,
        radius + 0.015,
        radius + 0.015,
        a - 0.011,
        a + 0.011,
        1,
        'band',
        pale,
      );
    }
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
