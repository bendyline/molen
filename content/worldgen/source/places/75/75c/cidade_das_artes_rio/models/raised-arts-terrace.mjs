/** Public exterior of the raised arts terrace in Barra da Tijuca. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { plate, ramps, stageTower } from './alignment.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94, metallic: 0 },
  frame: { slot: 'trim', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  slab: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.94, metallic: 0 },
  grayRoof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.41, metallic: 0.11 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.79, metallic: 0.25 },
};
const skin = rgb('bebbb0');
const shadow = rgb('a7a398');
const trim = rgb('d7d6cf');
const deck = rgb('b9b6aa');
const roof = rgb('a4a5a1');
const windowTone = rgb('667e83');
const railing = rgb('8e9999');
const pv = rgb('4a545c');
const deckY = 10;
const roofY = 30.0;

function face(out, material, points, color, hint) {
  let normal = normalFor(...points);
  if (hint && normal.reduce((sum, value, axis) => sum + value * hint[axis], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  const uv = points.map(([x, y, z]) => [x + z, y]);
  if (points.length === 3) out.addTriangle(material, 'palette:#ffffff', points, normal, uv, color);
  else out.addQuad(material, 'palette:#ffffff', points, normal, uv, color);
}

function loft(out, material, sections, color, caps = true) {
  for (let j = 1; j < sections.length; j++) {
    const lower = sections[j - 1];
    const upper = sections[j];
    for (let i = 0; i < upper.length; i++) {
      const next = (i + 1) % upper.length;
      face(out, material, [lower[i], upper[i], upper[next], lower[next]], color);
    }
  }
  if (!caps) return;
  for (const [ring, up] of [
    [sections[0], -1],
    [sections.at(-1), 1],
  ])
    for (let i = 2; i < ring.length; i++)
      face(out, material, [ring[0], ring[i - 1], ring[i]], color, [0, up, 0]);
}

function slab(out, material, ring, low, high, color, roofColor = color) {
  const sections = [low, high].map((y) => ring.map(([x, z]) => [x, y, z]));
  loft(out, material, sections, color, false);
  const [under, top] = sections;
  for (let i = 2; i < ring.length; i++) {
    face(out, material, [under[0], under[i - 1], under[i]], color, [0, -1, 0]);
    face(out, material, [top[0], top[i - 1], top[i]], roofColor, [0, 1, 0]);
  }
}

function between(a, b, u) {
  return a.map((value, axis) => value + (b[axis] - value) * u);
}

function platePoint(u, v) {
  return between(between(plate[0], plate[1], u), between(plate[3], plate[2], u), v);
}

function planPlace([px, py]) {
  const v = (py - 700) / 728;
  return platePoint((px - 430 - 422 * v) / 1896, v);
}

// Exterior wrap of each volume, digitized from the published outline at the +10 m terrace.
const concert = [
  [1550, 868],
  [1716, 777],
  [1956, 737],
  [2222, 742],
  [2428, 832],
  [2520, 1080],
  [2325, 1156],
  [1960, 1178],
  [1700, 1141],
  [1584, 1086],
];
const westSail = [
  [670, 755],
  [804, 725],
  [990, 735],
  [1170, 778],
  [1291, 843],
  [1119, 892],
  [944, 922],
  [780, 958],
  [695, 964],
];
const chamber = [
  [900, 1121],
  [1004, 1064],
  [1100, 1059],
  [1197, 1101],
  [1251, 1196],
  [1151, 1252],
  [1029, 1258],
  [924, 1220],
];
const southRooms = [
  [857, 1357],
  [1070, 1362],
  [1521, 1347],
  [1720, 1291],
  [2180, 1260],
  [2581, 1261],
  [2624, 1391],
  [2260, 1400],
  [1960, 1391],
  [1660, 1410],
  [1300, 1412],
  [888, 1404],
];

function curvedRing(points, detail) {
  const ring = points.map(([x, z]) => planPlace([x, z]));
  if (detail === 0) return ring;
  return ring.flatMap((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[(i + 1) % ring.length];
    const c = ring[(i + 2) % ring.length];
    const middle = p.map((v, j) => (-a[j] + 9 * v + 9 * b[j] - c[j]) / 16);
    return [p, middle];
  });
}

function hall(out, points, high, detail, taper, tilt, color) {
  const ring = curvedRing(points, detail);
  const center = ring.reduce(
    ([a, b], [x, z]) => [a + x / ring.length, b + z / ring.length],
    [0, 0],
  );
  const rings = [0, 0.56, 1].map((t) =>
    ring.map(([x, z]) => {
      const factor = t === 0 ? 0.88 : 1;
      const topY = high - taper(x);
      return [
        center[0] + (x - center[0]) * factor + tilt * t,
        deckY + (topY - deckY) * t,
        center[1] + (z - center[1]) * factor,
      ];
    }),
  );
  loft(out, 'concrete', rings, color);
}

function hull(out, points, low, shift, detail) {
  const ring = curvedRing(points, detail);
  const center = ring.reduce(
    ([a, b], [x, z]) => [a + x / ring.length, b + z / ring.length],
    [0, 0],
  );
  const slim = (y, s, dx) =>
    ring.map(([x, z]) => [
      center[0] + (x - center[0]) * s + dx,
      y,
      center[1] + (z - center[1]) * s,
    ]);
  loft(
    out,
    'concrete',
    [slim(low, 0.36, shift), slim(5.1, 0.68, shift * 0.56), slim(8.53, 1, 0)],
    shadow,
  );
}

function supports(out, detail) {
  for (const [u, v, dx, dz] of [
    [0.065, 0.23, 2, -1],
    [0.137, 0.73, -2, 2],
    [0.267, 0.17, -3, -1],
    [0.39, 0.73, 2, 2],
    [0.49, 0.22, -1, 2],
    [0.64, 0.74, 2, -2],
    [0.79, 0.4, 2, 0],
    [0.875, 0.78, -1, -2],
    [0.934, 0.19, -1, 2],
  ]) {
    const [x, z] = platePoint(u, v);
    beam(out, 'frame', [x, -3.7, z], [x + dx, 8.55, z + dz], 2.05, 2.6, skin);
  }
  for (const [u, v, dx, dz] of [
    [0.052, 0.17, 2, 1],
    [0.085, 0.8, 1, -2],
    [0.214, 0.13, -3, -1],
    [0.36, 0.135, 1, -2],
    [0.46, 0.72, -3, 3],
    [0.52, 0.16, 2, -1],
    [0.69, 0.753, 1, -2],
    [0.904, 0.738, -2, 3],
    [0.943, 0.23, 2, -1],
  ]) {
    const [x, z] = platePoint(u, v);
    beam(out, 'frame', [x, 9.86, z], [x + dx, 28.46, z + dz], 1.1, 1.3, trim);
  }
  if (detail > 0)
    for (const [u, v, span] of [
      [0.225, 0.07, 6],
      [0.347, 0.79, 11],
      [0.82, 0.09, 8],
    ]) {
      const [x, z] = platePoint(u, v);
      box(out, 'glass', [x - span / 2, 12.6, z - 2.5], [x + span / 2, 17.2, z + 2.5], windowTone);
      const bars = detail === 1 ? 4 : 7;
      for (let i = 0; i < bars; i++) {
        const xx = x - span / 2 + (span * i) / (bars - 1);
        box(out, 'frame', [xx - 0.06, 12.55, z + 2.47], [xx + 0.06, 17.25, z + 2.61], trim);
      }
    }
}

function edgeSections(ramp) {
  return ramp.points.map(([x, y, z], i) => {
    const before = ramp.points[Math.max(0, i - 1)];
    const after = ramp.points[Math.min(ramp.points.length - 1, i + 1)];
    const dx = after[0] - before[0],
      dz = after[2] - before[2];
    const scale = ramp.width / 2 / Math.hypot(dx, dz);
    return [
      [x - dz * scale, y, z + dx * scale],
      [x + dz * scale, y, z - dx * scale],
    ];
  });
}
function lower(point, d) {
  return [point[0], point[1] - d, point[2]];
}

function approach(out, path, detail) {
  const edges = edgeSections(path);
  const thickness = 0.39;
  for (let i = 1; i < edges.length; i++) {
    const [a, b] = edges[i - 1],
      [c, d] = edges[i];
    face(out, 'frame', [a, b, d, c], trim, [0, 1, 0]);
    face(
      out,
      'slab',
      [lower(a, thickness), lower(c, thickness), lower(d, thickness), lower(b, thickness)],
      deck,
      [0, -1, 0],
    );
    face(out, 'slab', [a, c, lower(c, thickness), lower(a, thickness)], deck);
    face(out, 'slab', [d, b, lower(b, thickness), lower(d, thickness)], deck);
  }
  const [endA, endB] = edges.at(-1);
  const toe = path.points.at(-1);
  const nextToToe = path.points.at(-2);
  const dx = toe[0] - nextToToe[0],
    dz = toe[2] - nextToToe[2];
  const endFactor = 1.6 / Math.hypot(dx, dz);
  const guide = (p) => [
    toe[0] + (p[0] - toe[0]) * 0.45 + dx * endFactor,
    toe[1] - 0.045,
    toe[2] + (p[2] - toe[2]) * 0.45 + dz * endFactor,
  ];
  const footA = guide(endA),
    footB = guide(endB);
  face(out, 'frame', [endA, endB, footB, footA], trim, [0, 1, 0]);
  face(out, 'slab', [endA, footA, lower(footA, thickness), lower(endA, thickness)], deck);
  face(out, 'slab', [footB, endB, lower(endB, thickness), lower(footB, thickness)], deck);
  face(out, 'slab', [footA, footB, lower(footB, thickness), lower(footA, thickness)], deck);
  // The tapering side members leave the public undercroft and the roadway unobstructed.
  for (const index of path.supports) {
    const [x, y, z] = path.points[index];
    beam(out, 'frame', [x, -3.7, z], [x + 0.35, y - 0.3, z], 1.55, 1.8, skin);
  }
  if (detail < 1) return;
  for (let side = 0; side < 2; side++) {
    for (let i = 1; i < edges.length; i++) {
      const a = edges[i - 1][side],
        b = edges[i][side];
      beam(out, 'metal', lower(a, -1.06), lower(b, -1.06), 0.072, 0.066, railing);
      for (const t of detail === 1 ? [0, 0.5] : [0, 0.25, 0.5, 0.75]) {
        const p = between(a, b, t);
        beam(out, 'metal', lower(p, 0.08), lower(p, -1.06), 0.052, 0.05, railing);
      }
    }
  }
}

function roofFeatures(out, detail) {
  if (detail === 0) return;
  for (let i = 0; i < 13; i++) {
    const v = 0.09 + i * 0.063;
    const partitions =
      v < 0.7
        ? [
            [0.045, 0.605],
            [0.818, 0.91],
          ]
        : [[0.1, 0.91]];
    for (const [u0, u1] of partitions) {
      const strip = [
        platePoint(u0, v),
        platePoint(u1, v),
        platePoint(u1, v + 0.023),
        platePoint(u0, v + 0.023),
      ];
      slab(out, 'metal', strip, roofY + 0.04, roofY + 0.56, pv);
    }
  }
  for (const [u, v, w, d] of [
    [0.45, 0.45, 6.4, 4],
    [0.35, 0.57, 5.4, 4.0],
    [0.4, 0.705, 4.7, 3.5],
    [0.7, 0.83, 7, 4.2],
  ]) {
    const [x, z] = platePoint(u, v);
    box(
      out,
      'frame',
      [x - w / 2, roofY - 0.03, z - d / 2],
      [x + w / 2, roofY + 0.96, z + d / 2],
      deck,
    );
  }
}

function build(out, detail) {
  slab(out, 'slab', plate, deckY - 1.7, deckY, deck, trim);
  slab(out, 'grayRoof', plate, roofY - 1.7, roofY, trim, roof);
  slab(out, 'concrete', stageTower, roofY - 0.02, 40, shadow, roof);
  hull(out, concert, -3.75, -2.3, detail);
  hull(out, westSail, -3.75, 2.2, detail);
  hall(out, concert, 28.62, detail, (x) => Math.max(0, (x + 42) * 0.14), -2.2, skin);
  hall(out, westSail, 28.6, detail, (x) => Math.max(0, (83 - x) * 0.19), 2.6, skin);
  hall(out, chamber, 25.6, detail, (x) => Math.abs(x - 47) * 0.07, -1.4, shadow);
  hall(out, southRooms, 20.3, detail, (x) => Math.max(0, (x - 50) * 0.035), 0, skin);
  supports(out, detail);
  for (const ramp of ramps) approach(out, ramp, detail);
  roofFeatures(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
