/** Big Air Shougang's permanent ramp and adjacent steelworks cooling towers. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: { graph: 'membrane', slot: 'roof', roughness: 0.78, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.2 },
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.91, metallic: 0 },
  apron: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.13 },
};

const pale = [0.84, 0.87, 0.87];
const steel = [0.18, 0.23, 0.25];
const blue = [0.11, 0.36, 0.57];
const red = [0.64, 0.25, 0.12];
const redOrange = [0.73, 0.36, 0.16];
const yellow = [0.84, 0.62, 0.23];
const gray = [0.5, 0.51, 0.48];
const coolingConcrete = [0.54, 0.48, 0.41];
const glass = [0.12, 0.28, 0.35];
const tau = Math.PI * 2;

// The original 164 m venue envelope fixes scale. Intermediate sections are visual estimates.
const approach = [
  [-82, 60.1, 5.2],
  [-73, 60.1, 5.2],
  [-65, 55.9, 5.35],
  [-58, 48.7, 5.55],
  [-52, 40.6, 5.75],
  [-45, 32.2, 5.95],
  [-39, 24.3, 6.15],
  [-33, 18.25, 6.4],
  [-27, 15.0, 6.65],
  [-20, 14.0, 7.0],
  [-13, 14.4, 7.3],
  [-5, 17.25, 7.65],
];
const landing = [
  [1.5, 20.15, 10.4],
  [11, 19.45, 12.9],
  [19, 16.9, 14.4],
  [29, 12.35, 16.1],
  [39, 7.25, 17],
  [49, 3.2, 17],
  [60, 1.17, 16.8],
  [82, 0.34, 16.4],
];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function edge([x, y, width], side, depth, extra = 0) {
  const groundClearance = depth > 0 ? Math.min(1, y / 2.2) : 1;
  return [x, y - depth * groundClearance, side * (width + extra)];
}

function run(out, stations, detail) {
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    panel(out, 'deck', [edge(a, 1, 0), edge(b, 1, 0), edge(b, -1, 0), edge(a, -1, 0)], pale);
    panel(
      out,
      'steel',
      [edge(a, -1, 0.8), edge(b, -1, 0.8), edge(b, 1, 0.8), edge(a, 1, 0.8)],
      steel,
    );
    for (const side of [-1, 1]) {
      const outward = side > 0;
      const face = (upper, lower, slot, tint, overhang = 0) => {
        const vertices = [
          edge(a, side, lower, overhang),
          edge(b, side, lower, overhang),
          edge(b, side, upper, overhang),
          edge(a, side, upper, overhang),
        ];
        panel(out, slot, outward ? vertices : vertices.reverse(), tint);
      };
      face(0, 0.8, 'steel', steel);
      face(-0.76, 0.04, 'steel', blue, 0.07);
      face(0.8, 1.65, 'steel', i < 4 ? red : redOrange, 0.2);
      if (detail) face(1.56, 1.93, 'steel', yellow, 0.3);
    }
  }
}

function spanBracing(out, a, b, detailed) {
  for (const side of [-1, 1]) {
    const lowA = [a[0], 0.62, side * a[3]];
    const lowB = [b[0], 0.62, side * b[3]];
    const highA = [a[0], a[1], side * a[2]];
    const highB = [b[0], b[1], side * b[2]];
    beam(out, 'steel', lowA, highA, 0.72, 0.72, steel);
    beam(out, 'steel', lowB, highB, 0.72, 0.72, steel);
    beam(out, 'steel', lowA, highB, 0.59, 0.63, steel);
    if (detailed) beam(out, 'steel', lowB, highA, 0.48, 0.5, steel);
  }
}

function startTower(out, detailed) {
  for (const x of [-81.7, -74.3])
    for (const z of [-4.22, 4.22]) {
      box(out, 'apron', [x - 0.9, 0, z - 0.85], [x + 0.9, 0.59, z + 0.85], gray);
      box(out, 'steel', [x - 0.34, 0.59, z - 0.34], [x + 0.34, 59.7, z + 0.34], steel);
    }
  if (!detailed) return;
  for (let y = 5; y < 57; y += 6.6) {
    box(out, 'steel', [-81.6, y, -4.25], [-74.2, y + 0.28, 4.25], steel);
    for (const side of [-1, 1]) {
      beam(out, 'steel', [-81.7, y, side * 4.19], [-74.3, y + 5.8, side * 4.19], 0.31, 0.36, steel);
    }
  }
  box(out, 'glass', [-80.8, 0.6, -1.9], [-77.5, 54.7, 1.55], glass);
}

function coolingTower(out, x, z, radius, height, count, rows) {
  const radiusAt = (t) => radius * (0.53 + 0.47 * Math.pow(Math.abs((t - 0.74) / 0.74), 1.64));
  const ring = (t, inset) =>
    Array.from({ length: count }, (_, i) => {
      const theta = (-i / count) * tau;
      const r = radiusAt(t) - inset;
      return [x + r * Math.cos(theta), height * t, z + r * Math.sin(theta)];
    });
  for (let step = 1; step <= rows; step++) {
    const a = ring((step - 1) / rows, 0);
    const b = ring(step / rows, 0);
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      panel(
        out,
        'concrete',
        [a[i], a[j], b[j], b[i]],
        coolingConcrete.map((v) => v * (0.93 + (i % 5) * 0.019)),
      );
    }
  }
  const top = ring(1, 0);
  const internal = ring(1, 0.92);
  const below = internal.map(([px, y, pz]) => [px, y - 2.7, pz]);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    panel(out, 'concrete', [top[i], top[j], internal[j], internal[i]], gray);
    panel(out, 'concrete', [internal[i], internal[j], below[j], below[i]], gray);
  }
  out.addConvexPolygon('concrete', 'palette:#ffffff', below, [0, 1, 0], (p) => [p[0], p[2]], steel);
}

function venue(out, tier) {
  const master = tier === 'master';
  const sky = tier === 'skyline';
  run(out, sky ? approach.filter((_, i) => [0, 1, 4, 7, 9, 11].includes(i)) : approach, master);
  run(out, sky ? landing.filter((_, i) => [0, 2, 4, 6, 7].includes(i)) : landing, master);
  startTower(out, !sky);
  spanBracing(out, [-65, 54.7, 5.1, 3.25], [-45, 31.0, 5.8, 11.5], master);
  if (!sky) spanBracing(out, [-37, 20.9, 6.1, 5.15], [-17, 12.1, 7.05, 10.75], master);
  box(out, 'apron', [12, 0, 20], [29.8, 1.23, 31.2], gray);
  box(out, 'concrete', [15.25, 1.23, 22.45], [27.4, 12.0, 29.05], coolingConcrete);
  box(out, 'glass', [14.7, 12.0, 21.9], [28.1, 15.32, 29.92], glass);
  box(out, 'deck', [14.4, 15.32, 21.6], [28.4, 15.78, 30.15], gray);
  if (!sky) {
    for (let i = 0; i < (master ? 8 : 3); i++) {
      const step = master ? 0.88 : 2.33;
      box(
        out,
        'apron',
        [-7.8, 0, 38 + i * step],
        [55.8, (i + 1) * step * 0.48, 38 + (i + 1) * step],
        gray,
      );
    }
  }
  for (const [x, z, rx, height] of [
    [-104, -52, 19.1, 69.7],
    [-59, -65, 20.1, 70],
    [-12.5, -57, 21.6, 69.3],
    [35.1, -59, 20.4, 69.6],
  ]) {
    coolingTower(out, x, z, rx, height, master ? 32 : sky ? 12 : 20, master ? 13 : sky ? 3 : 7);
  }
}

export const buildMaster = (out) => venue(out, 'master');
export const buildDistrict = (out) => venue(out, 'district');
export const buildSkyline = (out) => venue(out, 'skyline');
