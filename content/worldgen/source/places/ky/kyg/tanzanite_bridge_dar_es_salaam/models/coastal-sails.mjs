/** New Selander Bridge's five white sails and low coastal approach spans. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  mast: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.81 },
  rail: { graph: 'metal_painted', slot: 'trim', metallic: 0.25, roughness: 0.63 },
  stay: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.58 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.92 },
};
const white = [0.84, 0.84, 0.78],
  pale = [0.69, 0.7, 0.65],
  gray = [0.48, 0.5, 0.47];
const road = [0.29, 0.31, 0.29],
  steel = [0.65, 0.66, 0.62],
  paint = [0.86, 0.82, 0.7];
const towers = [-250, -125, 0, 125, 250];
const elevation = (x) => 13.3 + 4.8 * (1 - (x / 535) * (x / 535));
const offset = (x) => -8.3 * (x / 535) * (x / 535);
const evenly = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const at = (x, y, z) => [x, elevation(x) + y, z + offset(x)];

function girder(out, slot, a, b, z0, z1, y, depth, color) {
  const p0 = at(a, y, z0),
    p1 = at(b, y, z0),
    p2 = at(b, y, z1),
    p3 = at(a, y, z1);
  const drop = ([x, h, z]) => [x, h - depth, z];
  const [q0, q1, q2, q3] = [p0, p1, p2, p3].map(drop);
  for (const face of [
    [p3, p2, p1, p0],
    [q0, q1, q2, q3],
    [p0, p1, q1, q0],
    [p2, p3, q3, q2],
  ]) {
    quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
  }
}
function deck(out, tier) {
  const stations = evenly(-535, 495, [6, 20, 38][tier]);
  for (let i = 0; i < stations.length - 1; i++) {
    const [a, b] = [stations[i], stations[i + 1]];
    girder(out, 'concrete', a, b, -10.25, 10.25, 0, 2.1, pale);
    if (tier === 0) continue;
    girder(out, 'road', a, b, -8.6, 8.6, 0.05, 0.06, road);
    for (const sign of [-1, 1]) {
      const z = sign * 9.86;
      girder(out, 'rail', a, b, z - 0.145, z + 0.145, 1.07, 0.2, white);
    }
    if (tier === 2 && i % 2 === 0)
      for (const z of [-4.18, 0, 4.18]) {
        const face = [
          at(a, 0.12, z + 0.042),
          at(b, 0.12, z + 0.042),
          at(b, 0.12, z - 0.042),
          at(a, 0.12, z - 0.042),
        ];
        quad(out, 'road', face, normalFor(...face.slice(0, 3)), paint);
      }
  }
  for (const x of [-495, -455, -415, -375, 375, 415, 455]) {
    const z = offset(x);
    box(out, 'concrete', [x - 2.55, 0, z - 4.9], [x + 2.55, elevation(x) - 2.03, z + 4.9], gray);
  }
}
function sail(out, x, tier) {
  const base = elevation(x),
    z = offset(x);
  box(out, 'concrete', [x - 5.8, 0, z - 5.0], [x + 5.8, 4.1, z + 5.0], gray);
  beam(out, 'concrete', [x, 3.9, z], [x, base - 1.87, z], 5.25, 6.55, pale);
  const sections = [
    [0, -0.85, 0, 3.85, 2.85],
    [7, 0.72, 0.35, 3.55, 2.7],
    [17, 4.5, 0.88, 2.8, 1.97],
    [26, 8.6, 1.13, 1.86, 1.34],
    [32.8, 10.35, 1.47, 0.53, 0.53],
  ];
  const selected = tier === 0 ? [sections[0], sections[2], sections[4]] : sections;
  const corners = ([h, dx, dz, rx, rz]) => [
    [x + dx - rx, base + h, z + dz - rz],
    [x + dx + rx, base + h, z + dz - rz],
    [x + dx + rx, base + h, z + dz + rz],
    [x + dx - rx, base + h, z + dz + rz],
  ];
  for (let i = 0; i < selected.length - 1; i++) {
    const a = corners(selected[i]),
      b = corners(selected[i + 1]);
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      const p = [a[k], a[j], b[j], b[k]];
      quad(out, 'mast', p, normalFor(...p.slice(0, 3)), j === 2 ? white : pale);
    }
  }
  const top = corners(selected.at(-1)).reverse();
  quad(out, 'mast', top, normalFor(...top.slice(0, 3)), white);
  const n = [3, 5, 8][tier];
  const planes = tier === 0 ? [0] : [-1, 1];
  for (const sign of [-1, 1])
    for (const side of planes) {
      for (let i = 0; i < n; i++) {
        const h = 15.8 + (12.0 * i) / (n - 1);
        const mastX = x + 3.75 + (5.1 * i) / (n - 1);
        const dx = sign * (16.8 + (39.0 * i) / (n - 1));
        const tail = at(x + dx, 0.54, side * 6.3);
        const head = [mastX, base + h, z + 0.85 + 0.54 * side];
        tube(out, 'stay', tail, head, [0.24, 0.17, 0.11][tier], steel, [3, 4, 5][tier]);
      }
    }
}
function build(out, tier) {
  deck(out, tier);
  for (const x of towers) sail(out, x, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
