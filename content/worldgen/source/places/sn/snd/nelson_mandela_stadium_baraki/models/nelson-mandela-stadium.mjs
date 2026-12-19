/** Baraki's football-only bowl, recessed concourse and pale continuous ring canopy. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  footing: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.86, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.81, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  roofEdge: { graph: 'metal_perforated_square', slot: 'trim', roughness: 0.66, metallic: 0.14 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.22 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'recessed concourse glazing',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.08,
  },
  pitch: {
    localRef: 'palette:#ffffff',
    name: 'natural turf and pitch markings',
    slot: 'foundation',
    roughness: 0.85,
    metallic: 0,
  },
  seat: {
    localRef: 'palette:#ffffff',
    name: 'Baraki stadium seating',
    slot: 'trim',
    roughness: 0.84,
    metallic: 0,
  },
};
const stone = [0.58, 0.58, 0.54];
const wall = [0.71, 0.7, 0.64];
const roof = [0.76, 0.77, 0.72];
const trim = [0.57, 0.61, 0.6];
const gray = [0.43, 0.47, 0.46];
const glass = [0.26, 0.36, 0.38];
const turf = [0.3, 0.48, 0.25];
const seats = [0.36, 0.55, 0.49];
const line = [0.87, 0.87, 0.82];
const tau = Math.PI * 2;
const at = (t, x, z, h, power = 1) => {
  const dx = Math.cos(t),
    dz = Math.sin(t);
  return [
    x * Math.sign(dx) * Math.pow(Math.abs(dx), power),
    h,
    z * Math.sign(dz) * Math.pow(Math.abs(dz), power),
  ];
};
function p(out, slot, pts, tint, flip = false) {
  const q = flip ? [...pts].reverse() : pts;
  quad(out, slot, q, normalFor(...q.slice(0, 3)), tint);
}
function band(out, slot, n, inner, outer, tint, flip = false) {
  for (let i = 0; i < n; i++) {
    const a = (tau * (i + 0.0001)) / n,
      b = (tau * (i + 1 - 0.0001)) / n;
    p(
      out,
      slot,
      [at(a, ...inner), at(a, ...outer), at(b, ...outer), at(b, ...inner)],
      typeof tint === 'function' ? tint(i) : tint,
      flip,
    );
  }
}
function field(out, n, level) {
  const slab = (slot, a, b, tint) => box(out, slot, a, b, tint);
  slab('pitch', [-37, 0, -57], [37, 0.25, 57], turf);
  const stripes = level === 'skyline' ? 4 : 8;
  for (let i = 0; i < stripes; i++) {
    const z = -52.5 + (105 * i) / stripes;
    if (i % 2) slab('pitch', [-34, 0.25, z], [34, 0.272, z + 105 / stripes], [0.32, 0.51, 0.26]);
  }
  for (const x of [-34, 34]) slab('pitch', [x - 0.06, 0.28, -52.5], [x + 0.06, 0.3, 52.5], line);
  for (const z of [-52.5, 0, 52.5]) slab('pitch', [-34, 0.28, z - 0.06], [34, 0.3, z + 0.06], line);
  band(out, 'pitch', Math.min(n, 24), [9.12, 9.12, 0.301], [9.19, 9.19, 0.301], line, true);
}
function build(out, level) {
  const n = level === 'master' ? 84 : level === 'district' ? 48 : 23;
  band(out, 'footing', n, [78, 92, 0, 0.86], [86, 99, 2, 0.86], stone);
  band(out, 'glass', n, [83.7, 97.8, 1.8, 0.86], [87.4, 101.4, 12.4, 0.86], glass);
  band(out, 'wall', n, [87.3, 101.3, 12.3, 0.86], [91.2, 105.3, 15.8, 0.86], wall);
  band(out, 'wall', n, [91.2, 105.3, 15.8, 0.86], [92, 106.2, 21.4, 0.86], wall);
  band(out, 'seat', n, [40, 57.8, 1.5, 0.44], [68.8, 78.3, 15.2, 0.72], seats, true);
  band(out, 'footing', n, [68.8, 78.3, 15.2, 0.72], [70.3, 80.4, 15.6, 0.72], stone, true);
  band(
    out,
    'seat',
    n,
    [70.3, 80.4, 15.6, 0.72],
    [87.6, 101.2, 26.7, 0.86],
    (i) => (i % 7 === 0 ? [0.47, 0.55, 0.49] : seats),
    true,
  );
  band(out, 'roof', n, [43, 63.1, 30, 0.42], [95, 109, 33.1, 0.86], roof, true);
  band(out, 'roofEdge', n, [95, 109, 33.1, 0.86], [94.1, 108.2, 25.85, 0.86], trim, true);
  band(out, 'frame', n, [43, 63.1, 30, 0.42], [43, 63.1, 28.15, 0.42], gray);
  const columns = level === 'master' ? 44 : level === 'district' ? 25 : 10;
  for (let i = 0; i < columns; i++) {
    const angle = (tau * i) / columns;
    const [x, _, z] = at(angle, 85.8, 100, 0, 0.86);
    box(out, 'footing', [x - 0.7, 0, z - 0.7], [x + 0.7, 12.4, z + 0.7], stone);
    if (level !== 'skyline') {
      const a = at(angle, 91, 105, 22.3, 0.86),
        b = at(angle, 46, 66, 29.4, 0.42);
      beam(out, 'frame', a, b, 0.48, 0.65, gray);
    }
  }
  for (const side of [-1, 1]) {
    const x0 = -13.5,
      x1 = 13.5,
      z = side * 101;
    box(
      out,
      'footing',
      [x0, 0, Math.min(z, z + side * 9)],
      [x1, 0.45, Math.max(z, z + side * 9)],
      stone,
    );
  }
  field(out, n, level);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
